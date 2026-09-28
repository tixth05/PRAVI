import { UserProfile, Tender, TenderApplication, TenderEvaluation } from '@/types';
import { DEMO_USERS } from './constants';

/**
 * Extract authenticated user profile from request cookies or headers.
 * Respects 'pravi_persona_id' cookie or 'x-user-id' header.
 */
export function getServerUser(request?: Request): UserProfile | null {
  if (!request) return null;

  try {
    // 1. Check custom header
    const headerUserId = request.headers.get('x-user-id');
    if (headerUserId) {
      const match = DEMO_USERS.find(u => u.id === headerUserId);
      if (match) return match;
    }

    // 2. Check cookies
    const cookieHeader = request.headers.get('cookie') || '';
    const cookies = Object.fromEntries(
      cookieHeader.split(';').map(c => {
        const [k, ...v] = c.trim().split('=');
        return [k, v.join('=')];
      })
    );

    const personaId = cookies['pravi_persona_id'];
    if (personaId) {
      const match = DEMO_USERS.find(u => u.id === personaId);
      if (match) return match;
    }
  } catch (err) {
    console.error('Error resolving server user:', err);
  }

  return null;
}

/**
 * Department Officers and Government Admins can review all competitive bids
 * after submission or during evaluation.
 */
export function canViewAllTenderBids(user: UserProfile | null): boolean {
  if (!user) return false;
  if (user.role === 'GOVERNMENT_ADMIN') return true;
  if (user.role === 'DEPARTMENT_OFFICER' && (user.department === 'TRANSPORT_HIGHWAYS' || user.department === 'ADMIN')) return true;
  return false;
}

/**
 * Check if the user is authorized to award contracts.
 */
export function canAwardTender(user: UserProfile | null, tender?: Tender | null): boolean {
  if (!user) return false;
  if (user.role === 'GOVERNMENT_ADMIN') return true;
  if (user.role === 'DEPARTMENT_OFFICER') {
    if (user.department === 'ADMIN' || user.department === 'TRANSPORT_HIGHWAYS') return true;
    if (tender && (tender.department === user.department || (tender as any).departmentId === user.department)) return true;
  }
  return false;
}

/**
 * Strict server-side tender privacy filter.
 * Ensures contractors never see competitor bids, field engineers never see commercial bids, and public never sees any bids.
 */
export function sanitizeTenderForUser<T extends Tender & { applications?: TenderApplication[]; evaluations?: TenderEvaluation[] }>(
  tender: T,
  user: UserProfile | null
): T {
  // If user has full administrative / departmental tender authority
  if (canViewAllTenderBids(user)) {
    return tender;
  }

  // If user is a contractor, show ONLY their own bid (and no competitor data)
  if (user && user.role === 'CONTRACTOR') {
    const myApplications = (tender.applications || []).filter(a => a.contractorId === user.id);
    const myEvaluations = (tender.evaluations || []).filter(e => 
      myApplications.some(a => a.id === e.applicationId)
    );

    return {
      ...tender,
      applications: myApplications,
      evaluations: myEvaluations,
      // If the tender is not yet awarded, do not leak awarded contractor info
      ...(tender.status !== 'AWARDED' ? {
        awardedContractorId: undefined,
        awardedContractorName: undefined,
        awardedAmountInr: undefined,
        awardedAt: undefined,
      } : {})
    };
  }

  // If user is a Field Engineer: zero commercial bids (only technical specs, no commercial pricing)
  if (user && user.role === 'FIELD_ENGINEER') {
    return {
      ...tender,
      applications: [],
      evaluations: [],
      awardedAmountInr: undefined,
    };
  }

  // Public / unauthenticated user: ZERO private applications or evaluations
  return {
    ...tender,
    applications: [],
    evaluations: [],
    // Awarded details are only public after award
    ...(tender.status !== 'AWARDED' ? {
      awardedContractorId: undefined,
      awardedContractorName: undefined,
      awardedAmountInr: undefined,
      awardedAt: undefined,
    } : {})
  };
}
