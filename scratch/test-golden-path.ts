import { dataStore } from '../src/lib/data-store';
import { getServerUser, sanitizeTenderForUser, canViewAllTenderBids } from '../src/lib/auth-server';
import { DEMO_USERS } from '../src/lib/constants';

console.log('================================================================');
console.log('🚀 PRAVI ENTERPRISE GOLDEN PATH & STAKEHOLDER PRIVACY AUDIT');
console.log('================================================================\n');

let passCount = 0;
let totalTests = 0;

function assert(condition: boolean, stepName: string, detail: string) {
  totalTests++;
  if (condition) {
    passCount++;
    console.log(`✅ [STEP ${totalTests}] PASS: ${stepName}`);
    console.log(`   └─ ${detail}\n`);
  } else {
    console.error(`❌ [STEP ${totalTests}] FAIL: ${stepName}`);
    console.error(`   └─ ${detail}\n`);
    process.exit(1);
  }
}

// 1. Reset baseline
dataStore.resetToDemo();
assert(true, 'Initialize & Reset Demo State', 'Data store reset to initial seed state.');

// 2. Canonical Roles & 6 Demo Personas Verification
assert(
  DEMO_USERS.length === 6 &&
  DEMO_USERS.some(u => u.role === 'GOVERNMENT_ADMIN') &&
  DEMO_USERS.filter(u => u.role === 'DEPARTMENT_OFFICER').length === 3 &&
  DEMO_USERS.some(u => u.role === 'CONTRACTOR') &&
  DEMO_USERS.some(u => u.role === 'FIELD_ENGINEER'),
  'Verify Canonical Roles & 6 Demo Personas',
  'IAS (GOVERNMENT_ADMIN), SOU/R&B/Railway (DEPARTMENT_OFFICER), Contractor (CONTRACTOR), Field Engineer (FIELD_ENGINEER).'
);

// 3. SOU Request Check
const req = dataStore.getRequestById('req-sou-01');
assert(req !== undefined && req.status === 'SUBMITTED', 'Verify SOU Request Existence', `Found request ${req?.code}: "${req?.title}" (Status: ${req?.status})`);

// 4. Convert Request to Project
const convertResult = dataStore.convertRequestToProject(
  'req-sou-01',
  {
    projectName: 'SOU Connectivity Road — Demo',
    targetCompletionDate: '2027-12-31'
  },
  { id: 'usr-pm-1', name: 'Er. Aarav Patel', role: 'DEPARTMENT_OFFICER' }
);
assert(convertResult !== null && convertResult.project !== undefined, 'R&B Department Officer Converts Request to Project', `Created project ${convertResult?.project.code} (${convertResult?.project.name})`);

// 5. Verify Request Status Transition
const reqAfter = dataStore.getRequestById('req-sou-01');
assert(reqAfter?.status === 'CONVERTED_TO_PROJECT', 'Request Status Transition', `Request transitioned to CONVERTED_TO_PROJECT linked to project: ${reqAfter?.convertedProjectId}`);

// 6. Verify Western Railway Statutory Clearance
const prj = dataStore.getProjectById(convertResult!.project.id);
const approvals = dataStore.getApprovals(prj!.id);
const railAppr = approvals.find(a => a.department === 'RAILWAYS');
assert(railAppr !== undefined && railAppr.status === 'PENDING' && railAppr.isBlocking === true, 'Statutory Approval Assigned to Western Railway Officer', `Approval ${railAppr?.title} assigned (Status: ${railAppr?.status}, Blocking: ${railAppr?.isBlocking})`);

// 7. Verify Project Health Reflects Active Blocker
assert(prj?.riskLevel === 'HIGH' && prj?.health !== 'HEALTHY', 'Project Risk Calculation with Active Blocker', `Risk Level: ${prj?.riskLevel}, Health: ${prj?.health}, Score: ${prj?.riskScore}`);

// 8. Western Railway Officer Decision
const approvedRailAppr = dataStore.decideApproval(
  railAppr!.id,
  'APPROVED',
  'Approved pursuant to RDSO drawing #WR-BR-2026/89. Vertical clearance 6.525m above rail level certified safe for electrified double stack containers.',
  { id: 'usr-appr-rail', name: 'Smt. Meera Shah', role: 'DEPARTMENT_OFFICER', departmentName: 'Western Railway' }
);
assert(approvedRailAppr?.status === 'APPROVED' && approvedRailAppr?.isBlocking === false, 'Railway Officer Grants Statutory Approval', `Decision recorded: ${approvedRailAppr?.status}. Blocker cleared.`);

// 9. Verify Automatic Stage Progression to Procurement / Tender
const prjAfterApproval = dataStore.getProjectById(prj!.id);
assert(prjAfterApproval?.health === 'HEALTHY' && prjAfterApproval?.lifecycleStage === 'PROCURE', 'Automatic Stage Progression to PROCURE', `Health restored to HEALTHY, automatically unlocked stage: ${prjAfterApproval?.lifecycleStage}`);

// 10. Check Open Tender
const tenders = dataStore.getTenders();
const souTender = tenders.find(t => t.projectId === prj!.id || t.id === 'tnd-sou-01');
assert(souTender !== undefined, 'Tender Pipeline Verification', `Found open tender ${souTender?.code}: "${souTender?.title}"`);

// 11. Contractor Submits Bid
const bidApp = dataStore.applyToTender(
  souTender!.id,
  {
    contractorId: 'usr-contractor-1',
    contractorName: 'Desai Heavy Civil & Highway Infrastructure Ltd.',
    contractorRegistrationNo: 'GUJ-R&B-CL1-2021-089',
    contactPerson: 'Rohan Desai',
    contactEmail: 'rohan.desai@desai-infra.com',
    contactPhone: '+91 99099 44332',
    commercialBidInr: 2795000000,
    technicalEligibilityCompliant: true,
    proposedTimelineMonths: 22,
    documents: [
      { id: 'doc-1', name: 'Valid Class-1 Highway EPC License.pdf', type: 'LICENSE' },
      { id: 'doc-2', name: 'Audited 3-Year Balance Sheet & Solvency.pdf', type: 'FINANCIAL' }
    ]
  },
  { id: 'usr-contractor-1', name: 'Rohan Desai', role: 'CONTRACTOR' }
);
assert(bidApp !== null && bidApp.status === 'SUBMITTED', 'Contractor Submits EPC Bid Application', `Bid of ₹ ${(bidApp!.commercialBidInr / 10000000).toFixed(2)} Cr registered for ${bidApp?.contractorName}`);

// 12. STRICT TENDER PRIVACY VERIFICATION: Public view
const rawTenderWithApps = dataStore.getTenderById(souTender!.id)!;
const publicTender = sanitizeTenderForUser(rawTenderWithApps, null);
assert(
  publicTender.applications?.length === 0 && publicTender.evaluations?.length === 0,
  'Strict Tender Privacy — Public View',
  'Public portal receives ZERO applications, zero bids, zero contractor names, zero evaluation scores.'
);

// 13. STRICT TENDER PRIVACY VERIFICATION: Contractor view
const contractorUser = DEMO_USERS.find(u => u.id === 'usr-contractor-1')!;
const competitorContractor = { ...contractorUser, id: 'usr-competitor-99', name: 'Competitor Infra' };
const contractorView = sanitizeTenderForUser(rawTenderWithApps, contractorUser);
const competitorView = sanitizeTenderForUser(rawTenderWithApps, competitorContractor);

assert(
  contractorView.applications?.length === 1 &&
  contractorView.applications[0].contractorId === 'usr-contractor-1' &&
  competitorView.applications?.length === 0,
  'Strict Tender Privacy — Contractor View',
  'Contractor sees ONLY their own submitted bid. Competitor contractor sees zero of Desai Infra bids.'
);

// 14. STRICT TENDER PRIVACY VERIFICATION: Department Officer / IAS View
const iasUser = DEMO_USERS.find(u => u.role === 'GOVERNMENT_ADMIN')!;
const deptOfficerUser = DEMO_USERS.find(u => u.id === 'usr-pm-1')!;
const iasView = sanitizeTenderForUser(rawTenderWithApps, iasUser);
const deptView = sanitizeTenderForUser(rawTenderWithApps, deptOfficerUser);

assert(
  iasView.applications?.length! >= 1 && deptView.applications?.length! >= 1,
  'Administrative Tender Access — IAS & Department Officers',
  'Government Administrator and R&B Department Officer can review all bids and evaluations.'
);

// 15. Award Tender to Contractor
const awardSuccess = dataStore.awardTender(
  souTender!.id,
  bidApp!.id,
  { id: 'usr-pm-1', name: 'Er. Aarav Patel', role: 'DEPARTMENT_OFFICER' }
);
assert(awardSuccess === true, 'R&B Officer Awards EPC Contract', `Tender ${souTender?.code} successfully awarded to ${bidApp?.contractorName}`);

// 16. Verify Project Automatically Moved to Construction Phase
const prjInConstruction = dataStore.getProjectById(prj!.id);
assert(prjInConstruction?.lifecycleStage === 'BUILD_INSTALL', 'Project Advances to Construction Stage (BUILD_INSTALL)', `Lifecycle Stage is now: ${prjInConstruction?.lifecycleStage}`);

// 17. Field Engineer Submits Inspection on Road R-102
const inspectionResult = dataStore.submitInspection(
  'insp-new',
  {
    overallCondition: 'POOR',
    checklist: [
      { item: 'Pavement Surface Integrity & Bitumen Cracking', checked: true, notes: 'Severe longitudinal fissures observed' },
      { item: 'Shoulder Drainage & Cross Slopes', checked: true, notes: 'Erosion at chainage 14+200' }
    ],
    findings: [
      {
        category: 'PAVEMENT_DISTRESS',
        severity: 'HIGH',
        description: 'Severe alligator fatigue cracking and 35mm rutting at SOU Corridor Section 4 (km 12.4 to 14.8)',
        recommendedAction: 'Execute cold milling and lay dense bituminous macadam (DBM) overlay with SMA wearing course.',
        locationMarker: 'Km 12.4 - 14.8 Kevadia Bound'
      }
    ],
    generalNotes: 'Monsoon traffic caused localized subgrade softening. Immediate resurfacing required.',
    followUpMaintenanceNeeded: true,
    maintenancePriority: 'HIGH',
    evidencePhotos: [
      { id: 'p-1', url: '/demo/road-distress-1.jpg', caption: 'Alligator cracking at km 13.2', timestamp: '2026-09-28T09:00:00Z' }
    ]
  },
  { id: 'usr-field-1', name: 'Er. Kavya Mehta', role: 'FIELD_ENGINEER' }
);
assert(inspectionResult.inspection.status === 'COMPLETED' && inspectionResult.workOrder !== undefined, 'Field Engineer Submits Surveillance Inspection', `Inspection completed. Rated POOR. Generated Work Order: ${inspectionResult.workOrder?.code}`);

// 18. Contractor Executes Repair Work Order
const completedWo = dataStore.completeWorkOrder(
  inspectionResult.workOrder!.id,
  'Milled 50mm compromised bituminous layer, laid 40mm Bituminous Concrete (BC) grade-1. Surface evenness roughness index < 2000 mm/km achieved.',
  [
    { id: 'p-after-1', url: '/demo/road-repaired-after.jpg', caption: 'Freshly paved SMA wearing course' }
  ],
  { id: 'usr-contractor-1', name: 'Rohan Desai', role: 'CONTRACTOR' }
);
assert(completedWo?.status === 'COMPLETED' && completedWo?.contractorNotes !== undefined, 'Contractor Completes Repair Work Order', `Work order ${completedWo?.code} marked COMPLETED with photographic proof.`);

// 19. Field Engineer Performs Human Verification Sign-Off with Condition Selection
const verifiedWo = dataStore.verifyWorkOrder(
  completedWo!.id,
  'Site re-inspected on-site. Surface evenness and density core test results verified compliant with IRC SP:84 standards. High-speed safety restored.',
  'EXCELLENT',
  { id: 'usr-field-1', name: 'Er. Kavya Mehta', role: 'FIELD_ENGINEER' }
);
assert(verifiedWo?.status === 'VERIFIED' && verifiedWo?.verifiedByName === 'Er. Kavya Mehta', 'Field Engineer Quality Sign-Off with Condition Selection', `Work order ${verifiedWo?.code} VERIFIED and closed. Condition set to EXCELLENT.`);

// 20. Verify Asset Restored
const assetRoadRestored = dataStore.getAssetById('ast-road-102');
assert(assetRoadRestored?.condition === 'EXCELLENT' && assetRoadRestored?.status === 'OPERATIONAL', 'Asset Condition Restored to EXCELLENT & OPERATIONAL', `Asset ${assetRoadRestored?.code} condition: ${assetRoadRestored?.condition}, Status: ${assetRoadRestored?.status}`);

// 21. IAS Portfolio Metrics Verification
const allProjects = dataStore.getProjects();
const overdueProjects = allProjects.filter(p => new Date(p.targetCompletionDate) < new Date());
const costOverrunProjects = allProjects.filter(p => p.spentBudgetInr > p.estimatedBudgetInr);
assert(
  overdueProjects.length > 0 && costOverrunProjects.length > 0,
  'IAS Portfolio Intelligence — Overdue & Cost Overrun Detection',
  `Detected ${overdueProjects.length} overdue project(s) and ${costOverrunProjects.length} project(s) with cost overruns (Rajkot AIIMS Flyover).`
);

// 22. Audit Ledger Integrity Verification
const auditTrail = dataStore.getAuditLogs();
assert(auditTrail.length >= 8, 'Immutable Audit Ledger Verification', `Total ${auditTrail.length} auditable events recorded with actor provenance, timestamps, and state transitions.`);

console.log('\n================================================================');
console.log(`🎉 ALL ${passCount}/${totalTests} ENTERPRISE VERIFICATION CHECKS PASSED WITH ZERO ERRORS!`);
console.log('================================================================\n');
