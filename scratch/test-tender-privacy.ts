/**
 * Automated Security & Privacy Test Suite for PRAVI Tenders & Bidding Pipeline
 * Tests 1-9: Strict Server-Side Separation & Authorization Enforcement
 */

import { dataStore } from '../src/lib/data-store';
import { sanitizeTenderForUser, canAwardTender } from '../src/lib/auth-server';
import { DEMO_USERS } from '../src/lib/constants';
import { UserProfile } from '../src/types';

let passed = 0;
let failed = 0;

function assert(condition: boolean, testName: string, detail?: string) {
  if (condition) {
    console.log(`✅ PASS: [${testName}]`);
    passed++;
  } else {
    console.error(`❌ FAIL: [${testName}] - ${detail || 'Assertion failed'}`);
    failed++;
  }
}

async function runTests() {
  console.log('================================================================');
  console.log('🔒 RUNNING TENDER PRIVACY & ACCESS CONTROL SECURITY SUITE (TESTS 1-9)');
  console.log('================================================================\n');

  // Reset store
  dataStore.resetToDemo();

  const tenders = dataStore.getTenders();
  const testTender = tenders[0];
  if (!testTender) {
    console.error('No tenders found in data store');
    process.exit(1);
  }

  const iasUser = DEMO_USERS.find(u => u.role === 'GOVERNMENT_ADMIN')!;
  const rbOfficer = DEMO_USERS.find(u => u.role === 'DEPARTMENT_OFFICER' && u.department === 'TRANSPORT_HIGHWAYS')!;
  const railwayOfficer = DEMO_USERS.find(u => u.role === 'DEPARTMENT_OFFICER' && u.department === 'RAILWAYS')!;
  const contractor = DEMO_USERS.find(u => u.role === 'CONTRACTOR')!;
  const fieldEngineer = DEMO_USERS.find(u => u.role === 'FIELD_ENGINEER')!;

  // Submit two bids: one from test contractor, one from competitor
  dataStore.applyToTender(testTender.id, {
    contractorId: contractor.id,
    contractorName: contractor.name,
    contractorRegistrationNo: 'G-PWD-EPC-CLASS1-2024-8891',
    commercialBidInr: 2795000000,
    proposedTimelineMonths: 18,
    technicalEligibilityCompliant: true,
  }, { id: contractor.id, name: contractor.name, role: contractor.role });

  dataStore.applyToTender(testTender.id, {
    contractorId: 'usr-competitor-99',
    contractorName: 'Larsen & Toubro Heavy Civil Infrastructure',
    contractorRegistrationNo: 'L&T-INFRA-2024-001',
    commercialBidInr: 2840000000,
    proposedTimelineMonths: 20,
    technicalEligibilityCompliant: true,
  }, { id: 'usr-competitor-99', name: 'L&T', role: 'CONTRACTOR' });

  const rawTenderWithBids = dataStore.getTenderById(testTender.id)!;
  assert(rawTenderWithBids.applications.length >= 2, 'Setup: Tender has at least 2 competitive bids submitted');

  // TEST 1: Public / Unauthenticated User Sanitization
  console.log('\n--- TEST 1: Public / Unauthenticated Access ---');
  const publicView = sanitizeTenderForUser(rawTenderWithBids, null);
  assert(
    publicView.applications.length === 0,
    'Test 1.1: Public view returns exactly 0 contractor bid applications',
    `Expected 0, got ${publicView.applications.length}`
  );
  assert(
    publicView.evaluations.length === 0,
    'Test 1.2: Public view returns exactly 0 internal evaluation sheets'
  );
  assert(
    publicView.awardedContractorName === undefined || rawTenderWithBids.status === 'AWARDED',
    'Test 1.3: Public view does not leak unawarded contractor identity'
  );

  // TEST 2: Contractor View (Only Own Bid, Zero Competitor Bids)
  console.log('\n--- TEST 2: Contractor Data Isolation ---');
  const contractorView = sanitizeTenderForUser(rawTenderWithBids, contractor);
  assert(
    contractorView.applications.length > 0 && contractorView.applications.every(a => a.contractorId === contractor.id),
    'Test 2.1: Contractor view returns strictly only their own applications',
    `Found ${contractorView.applications.length} applications, all belonging to ${contractor.id}`
  );
  assert(
    contractorView.applications[0].contractorId === contractor.id,
    'Test 2.2: Contractor view contains ONLY the authenticated contractor application'
  );
  const competitorLeaked = contractorView.applications.some(a => a.contractorId === 'usr-competitor-99' || a.contractorName.includes('Larsen'));
  assert(
    !competitorLeaked,
    'Test 2.3: Zero competitor bids, names, or prices leaked to contractor'
  );

  // TEST 3: Field Engineer View (No Commercial Bids)
  console.log('\n--- TEST 3: Field Engineer View ---');
  const feView = sanitizeTenderForUser(rawTenderWithBids, fieldEngineer);
  assert(
    feView.applications.length === 0 || feView.applications.every(a => !a.commercialBidInr),
    'Test 3.1: Field engineer view has zero commercial bid pricing leaked'
  );

  // TEST 4: Authorized Department Officer & IAS Full Access
  console.log('\n--- TEST 4: Administrative Full Access ---');
  const iasView = sanitizeTenderForUser(rawTenderWithBids, iasUser);
  assert(
    iasView.applications.length >= 2,
    'Test 4.1: IAS administrator sees all competitive bids for evaluation'
  );
  const rbView = sanitizeTenderForUser(rawTenderWithBids, rbOfficer);
  assert(
    rbView.applications.length >= 2,
    'Test 4.2: Nodal R&B department officer sees all competitive bids for evaluation'
  );

  // TEST 5: Award Permission Check - Unauthenticated
  console.log('\n--- TEST 5: Award Permission - Unauthenticated ---');
  assert(
    canAwardTender(null, rawTenderWithBids) === false,
    'Test 5: canAwardTender(null) strictly returns FALSE'
  );

  // TEST 6: Award Permission Check - Contractor
  console.log('\n--- TEST 6: Award Permission - Contractor ---');
  assert(
    canAwardTender(contractor, rawTenderWithBids) === false,
    'Test 6: canAwardTender(contractor) strictly returns FALSE (403)'
  );

  // TEST 7: Award Permission Check - Field Engineer
  console.log('\n--- TEST 7: Award Permission - Field Engineer ---');
  assert(
    canAwardTender(fieldEngineer, rawTenderWithBids) === false,
    'Test 7: canAwardTender(fieldEngineer) strictly returns FALSE (403)'
  );

  // TEST 8: Award Permission Check - Cross-Department Officer
  console.log('\n--- TEST 8: Award Permission - Unauthorized Department Officer ---');
  assert(
    canAwardTender(railwayOfficer, rawTenderWithBids) === false,
    'Test 8: canAwardTender(railwayOfficer for highway tender) strictly returns FALSE (403)'
  );

  // TEST 9: Award Permission Check - Authorized Officer & Admin
  console.log('\n--- TEST 9: Award Permission - Authorized Authority ---');
  assert(
    canAwardTender(rbOfficer, rawTenderWithBids) === true,
    'Test 9.1: canAwardTender(rbOfficer for highway tender) returns TRUE'
  );
  assert(
    canAwardTender(iasUser, rawTenderWithBids) === true,
    'Test 9.2: canAwardTender(iasUser) returns TRUE'
  );

  console.log('\n================================================================');
  console.log(`SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('================================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Test run failed:', err);
  process.exit(1);
});
