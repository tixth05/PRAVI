import { supabase } from './supabase';
import {
  Project,
  Asset,
  Dependency,
  Approval,
  Inspection,
  WorkOrder,
  AuditEvent,
  UserRole,
  InfrastructureRequest,
  Tender,
  TenderApplication,
  TenderEvaluation,
  Notification,
  DepartmentCode
} from '@/types';

function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase client is not initialized. Please verify NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY in your environment.');
  }
  return supabase;
}

// -------------------------------------------------------------
// MAPPERS: Database (snake_case) <--> Domain Model (camelCase)
// -------------------------------------------------------------

function mapDbRequest(r: any): InfrastructureRequest {
  return {
    id: r.id,
    code: r.code,
    title: r.title,
    requestingDepartment: r.requesting_department_id as DepartmentCode,
    requestingDepartmentName: getDeptName(r.requesting_department_id),
    requestorId: r.requestor_id,
    requestorName: r.requestor_name,
    requestorDesignation: r.requestor_designation,
    contactEmail: r.contact_email,
    contactPhone: r.contact_phone || '',
    category: r.category,
    assetType: r.asset_type,
    purpose: r.purpose,
    description: r.description,
    location: r.location || { corridor: '', city: '', state: '', coordinates: [21.838, 73.719] },
    expectedScope: r.expected_scope || '',
    priority: r.priority,
    targetTimeline: r.target_timeline || '',
    estimatedBudgetInr: Number(r.estimated_budget_inr) || 0,
    knownDependencies: r.known_dependencies || [],
    documents: r.documents || [],
    status: r.status,
    convertedProjectId: r.converted_project_id,
    rejectionReason: r.rejection_reason,
    submittedAt: r.submitted_at || r.created_at,
    createdAt: r.created_at,
    updatedAt: r.updated_at
  };
}

function mapDbProject(p: any): Project {
  return {
    id: p.id,
    code: p.code,
    name: p.name,
    category: p.category,
    subCategory: p.sub_category,
    ownerDepartment: p.owner_department_id as DepartmentCode,
    ownerDepartmentName: getDeptName(p.owner_department_id),
    sponsoringDepartment: 'TOURISM_SOU',
    sponsoringDepartmentName: 'Statue of Unity & Tourism Authority',
    projectManager: p.project_manager,
    infrastructureRequestId: p.infrastructure_request_id,
    location: p.location || { corridor: '', city: '', state: '', startCoordinates: [22.3, 73.1], endCoordinates: [21.8, 73.7] },
    status: p.status,
    lifecycleStage: p.lifecycle_stage,
    health: p.health,
    estimatedBudgetInr: Number(p.estimated_budget_inr) || 0,
    spentBudgetInr: Number(p.spent_budget_inr) || 0,
    startDate: p.start_date,
    targetCompletionDate: p.target_completion_date,
    actualCompletionDate: p.actual_completion_date,
    description: p.description,
    riskLevel: p.risk_level,
    riskScore: p.risk_score || 0,
    linkedAssetIds: p.linked_asset_ids || [],
    createdAt: p.created_at,
    updatedAt: p.updated_at
  };
}

function mapDbApproval(a: any): Approval {
  return {
    id: a.id,
    code: a.code,
    projectId: a.project_id,
    projectName: a.project_name || 'Statue of Unity 4-Lane Express Corridor (Phase 1)',
    dependencyId: a.dependency_id,
    title: a.title,
    type: a.type,
    department: a.approving_department_id as DepartmentCode,
    departmentName: getDeptName(a.approving_department_id),
    assignedOfficerId: a.assigned_approver_id,
    assignedOfficerName: a.assigned_approver_name,
    status: a.status,
    requestedDate: (a.submitted_at || a.created_at || '').split('T')[0],
    reviewedDate: a.reviewed_at ? a.reviewed_at.split('T')[0] : undefined,
    reviewedBy: a.reviewer_name,
    conditionNotes: a.condition_notes,
    comments: a.condition_notes,
    documents: a.documents || [],
    requiredStage: 'TENDER',
    isBlocking: true
  };
}

function mapDbDependency(d: any): Dependency {
  return {
    id: d.id,
    code: d.code,
    projectId: d.project_id,
    projectName: 'Statue of Unity 4-Lane Express Corridor (Phase 1)',
    title: d.title,
    description: d.description,
    relatedAssetId: 'ast-rail-44',
    relatedAssetName: 'Western Railway Section Track RT-44',
    department: d.required_department_id as DepartmentCode,
    departmentName: getDeptName(d.required_department_id),
    dependencyType: 'CROSSING_APPROVAL',
    status: d.status,
    blockerStatus: d.blocker_status,
    ownerId: 'usr-appr-rail',
    ownerName: 'Smt. Meera Shah',
    ownerRole: 'Chief Railway Safety Officer',
    dueDate: d.target_date,
    requiredForStage: 'TENDER',
    approvalId: d.approval_id,
    comments: d.notes,
    documents: [],
    updatedAt: d.updated_at || d.created_at
  };
}

function mapDbTender(t: any, applications: any[] = []): Tender {
  return {
    id: t.id,
    code: t.code,
    projectId: t.project_id,
    projectName: 'Statue of Unity 4-Lane Express Corridor (Phase 1)',
    department: t.issuing_department_id as DepartmentCode,
    departmentName: getDeptName(t.issuing_department_id),
    title: t.title,
    description: t.scope_description,
    scopeOfWork: t.scope_description,
    category: 'TRANSPORT',
    estimatedValueInr: Number(t.estimated_value_inr) || 0,
    earnestMoneyDepositInr: Number(t.earnest_money_deposit_inr) || 0,
    publishDate: (t.published_at || t.created_at || '').split('T')[0],
    submissionDeadline: (t.submission_deadline || '').split('T')[0],
    status: t.status,
    requiredDocuments: [
      'Class 1 Government Contractor Registration Certificate',
      'Audited Financial Turnover of Last 3 Years (> ₹150 Cr)',
      'Experience Certificate of 2+ Highway/ROB Projects',
      'Technical Method Statement & Safety Plan'
    ],
    applicationsCount: applications.length,
    awardedContractorId: t.awarded_contractor_id,
    awardedContractorName: t.awarded_contractor_name,
    awardedAmountInr: t.awarded_amount_inr ? Number(t.awarded_amount_inr) : undefined,
    awardedAt: t.awarded_at,
    createdAt: t.created_at,
    updatedAt: t.updated_at
  };
}

function mapDbApplication(a: any): TenderApplication {
  const bidAmt = Number(a.bid_amount_inr) || 0;
  return {
    id: a.id,
    code: a.code,
    tenderId: a.tender_id,
    tenderCode: a.tender_code || 'TND-2026-SOU-01',
    tenderTitle: 'EPC Construction of 4-Lane Express Corridor & ROB',
    contractorId: a.contractor_id,
    contractorName: a.contractor_name,
    contractorRegistrationNo: 'GUJ-R&B-CL1-2024',
    contactPerson: a.contractor_name,
    contactEmail: 'rohan.desai@desai-infra.com',
    contactPhone: '+91 98250 88990',
    commercialBidInr: bidAmt,
    bidAmountInr: bidAmt,
    technicalEligibilityCompliant: a.compliance_declared ?? true,
    proposedTimelineMonths: a.completion_time_months || 22,
    completionTimeMonths: a.completion_time_months || 22,
    experienceYears: a.experience_years || 15,
    proposalSummary: a.proposal_summary || '',
    complianceDeclared: a.compliance_declared ?? true,
    technicalScore: a.technical_score ? Number(a.technical_score) : undefined,
    financialScore: a.financial_score ? Number(a.financial_score) : undefined,
    compositeScore: a.composite_score ? Number(a.composite_score) : undefined,
    submittedAt: a.submitted_at || a.created_at,
    status: a.status,
    documents: a.documents || []
  };
}

function mapDbAsset(ast: any): Asset {
  return {
    id: ast.id,
    code: ast.code,
    name: ast.name,
    category: 'TRANSPORT',
    type: ast.type,
    ownerDepartment: ast.department_id as DepartmentCode,
    ownerDepartmentName: ast.department_name || getDeptName(ast.department_id),
    department: ast.department_id as DepartmentCode,
    departmentName: ast.department_name || getDeptName(ast.department_id),
    responsiblePerson: 'Er. Aarav Patel',
    location: ast.location || { address: 'SOU Express Corridor', city: 'Ekta Nagar', state: 'Gujarat', coordinates: [21.838, 73.719] },
    condition: ast.condition,
    healthScore: ast.health_score || 85,
    criticality: 'CRITICAL',
    risk: ast.risk || 'LOW',
    riskLevel: ast.risk,
    riskScore: ast.risk_score || 0,
    status: ast.status || 'OPERATIONAL',
    installationDate: ast.installation_date,
    lastInspectedDate: ast.last_inspected_at ? ast.last_inspected_at.split('T')[0] : ast.installation_date,
    nextInspectionDueDate: ast.next_inspection_due,
    estimatedCostInr: Number(ast.estimated_value_inr) || 0,
    estimatedValueInr: Number(ast.estimated_value_inr) || 0,
    lifecycleStage: ast.lifecycle_stage,
    attributes: { type: 'ROAD', data: { lengthKm: 28.4, widthMeters: 14, lanes: 4, surfaceType: 'ASPHALT', trafficImportance: 'HIGH_CORRIDOR' } },
    documents: [],
    openIssuesCount: ast.open_issues_count || 0,
    pendingWorkOrdersCount: ast.pending_work_orders_count || 0,
    primaryPhoto: ast.primary_photo || '/assets/placeholder-bridge.jpg',
    metadata: ast.metadata || {},
    createdAt: ast.created_at,
    updatedAt: ast.updated_at
  };
}

function mapDbInspection(i: any): Inspection {
  return {
    id: i.id,
    code: i.code,
    assetId: i.asset_id,
    assetCode: i.asset_code,
    assetName: i.asset_name,
    inspectorId: i.inspector_id,
    inspectorName: i.inspector_name,
    inspectorRole: 'Senior Infrastructure Quality Inspector',
    scheduledDate: i.scheduled_date,
    conductedDate: i.conducted_date,
    type: i.type,
    status: i.status,
    conditionRating: i.condition_rating,
    structuralIntegrityScore: i.structural_integrity_score || 85,
    defectsIdentified: i.defects_identified || [],
    correctiveActionsRequired: i.corrective_actions_required || '',
    followUpRequired: i.follow_up_required ?? false,
    photos: i.photos || [],
    createdAt: i.created_at,
    updatedAt: i.updated_at
  };
}

function mapDbWorkOrder(w: any): WorkOrder {
  return {
    id: w.id,
    code: w.code,
    assetId: w.asset_id,
    assetCode: w.asset_code,
    assetName: w.asset_name,
    inspectionId: w.inspection_id,
    title: w.title,
    description: w.description,
    priority: w.priority,
    status: w.status,
    contractorId: w.contractor_id,
    contractorName: w.contractor_name,
    assignedTo: w.assigned_to,
    estimatedCostInr: Number(w.estimated_cost_inr) || 0,
    actualCostInr: w.actual_cost_inr ? Number(w.actual_cost_inr) : undefined,
    scheduledStartDate: w.scheduled_start_date,
    scheduledEndDate: w.scheduled_end_date,
    actualCompletionDate: w.actual_completion_date,
    contractorNotes: w.contractor_notes,
    beforePhotos: w.before_photos || [],
    afterPhotos: w.after_photos || [],
    verifiedById: w.verified_by_id,
    verifiedByName: w.verified_by_name,
    verifiedAt: w.verified_at,
    verificationNotes: w.verification_notes,
    createdAt: w.created_at,
    updatedAt: w.updated_at
  };
}

function mapDbNotification(n: any): Notification {
  return {
    id: n.id,
    recipientUserId: n.recipient_user_id,
    recipientRole: n.recipient_role,
    type: n.type,
    title: n.title,
    message: n.message,
    relatedEntityType: n.related_entity_type,
    relatedEntityId: n.related_entity_id,
    linkUrl: n.link_url,
    read: n.read ?? false,
    createdAt: n.created_at
  };
}

function mapDbAudit(a: any): AuditEvent {
  return {
    id: a.id,
    timestamp: a.timestamp,
    actorId: a.actor_id,
    actorName: a.actor_name,
    actorRole: a.actor_role,
    action: a.action,
    entityType: a.entity_type,
    entityId: a.entity_id,
    entityName: a.entity_name,
    details: a.details,
    previousState: a.previous_state,
    newState: a.new_state
  };
}

function getDeptName(code: string): string {
  const map: Record<string, string> = {
    ADMIN: 'General Administration & Executive Portfolio Oversight',
    TRANSPORT_HIGHWAYS: 'Roads & Buildings Department (R&B)',
    RAILWAYS: 'Western Railway Coordination Division',
    WATER_RESOURCES: 'Urban Water & Sewerage Board',
    POWER_ENERGY: 'State Electricity Transmission Co.',
    TOURISM_SOU: 'Statue of Unity & Tourism Development Authority',
    EDUCATION_INFRA: 'Public School Education Infrastructure',
    TRAFFIC_POLICE: 'City Traffic Management Police',
    REVENUE_LAND: 'Land Acquisition & Revenue Office'
  };
  return map[code] || code;
}

// -------------------------------------------------------------
// CORE SERVICE CLASS (DIRECT SUPABASE POSTGRESQL PERSISTENCE)
// -------------------------------------------------------------

export class SupabaseService {
  // AUDIT LOGS
  async getAuditLogs(entityType?: string, entityId?: string): Promise<AuditEvent[]> {
    const client = requireSupabase();
    let query = client.from('audit_events').select('*').order('timestamp', { ascending: false });
    if (entityType && entityType !== 'ALL') {
      query = query.eq('entity_type', entityType);
    }
    if (entityId) {
      query = query.eq('entity_id', entityId);
    }
    const { data, error } = await query;
    if (error) throw new Error(`Supabase query failed on audit_events: ${error.message}`);
    return (data || []).map(mapDbAudit);
  }

  async logAudit(event: Omit<AuditEvent, 'id' | 'timestamp'>): Promise<AuditEvent> {
    const client = requireSupabase();
    const newEvent: any = {
      id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      actor_id: event.actorId,
      actor_name: event.actorName,
      actor_role: event.actorRole,
      action: event.action,
      entity_type: event.entityType,
      entity_id: event.entityId,
      entity_name: event.entityName,
      details: event.details,
      previous_state: event.previousState || null,
      new_state: event.newState || null
    };
    const { data, error } = await client.from('audit_events').insert(newEvent).select().single();
    if (error) throw new Error(`Supabase insert failed on audit_events: ${error.message}`);
    return mapDbAudit(data);
  }

  // NOTIFICATIONS
  async getNotifications(userId?: string, role?: UserRole): Promise<Notification[]> {
    const client = requireSupabase();
    let query = client.from('notifications').select('*').order('created_at', { ascending: false });
    const { data, error } = await query;
    if (error) throw new Error(`Supabase query failed on notifications: ${error.message}`);
    let list = (data || []).map(mapDbNotification);
    if (userId || role) {
      list = list.filter(n => !n.recipientUserId || n.recipientUserId === userId || n.recipientRole === role);
    }
    return list;
  }

  async createNotification(data: Omit<Notification, 'id' | 'createdAt' | 'read'>): Promise<Notification> {
    const client = requireSupabase();
    const newNotif = {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      recipient_user_id: data.recipientUserId || null,
      recipient_role: data.recipientRole,
      type: data.type,
      title: data.title,
      message: data.message,
      related_entity_type: data.relatedEntityType,
      related_entity_id: data.relatedEntityId,
      link_url: data.linkUrl,
      read: false,
      created_at: new Date().toISOString()
    };
    const { data: inserted, error } = await client.from('notifications').insert(newNotif).select().single();
    if (error) throw new Error(`Supabase insert failed on notifications: ${error.message}`);
    return mapDbNotification(inserted);
  }

  async markNotificationRead(id: string): Promise<boolean> {
    const client = requireSupabase();
    const { error } = await client.from('notifications').update({ read: true }).eq('id', id);
    if (error) throw new Error(`Supabase update failed on notifications: ${error.message}`);
    return true;
  }

  // INFRASTRUCTURE REQUESTS
  async getRequests(department?: string, status?: string): Promise<InfrastructureRequest[]> {
    const client = requireSupabase();
    let query = client.from('infrastructure_requests').select('*').order('created_at', { ascending: false });
    if (department && department !== 'ALL') {
      query = query.eq('requesting_department_id', department);
    }
    if (status && status !== 'ALL') {
      query = query.eq('status', status);
    }
    const { data, error } = await query;
    if (error) throw new Error(`Supabase query failed on infrastructure_requests: ${error.message}`);
    return (data || []).map(mapDbRequest);
  }

  async getRequestById(id: string): Promise<InfrastructureRequest | null> {
    const client = requireSupabase();
    const { data, error } = await client.from('infrastructure_requests').select('*').eq('id', id).maybeSingle();
    if (error) throw new Error(`Supabase query failed on infrastructure_requests: ${error.message}`);
    return data ? mapDbRequest(data) : null;
  }

  async createRequest(
    data: Omit<InfrastructureRequest, 'id' | 'code' | 'status' | 'submittedAt' | 'createdAt' | 'updatedAt'>,
    actor: { id: string; name: string; role: UserRole }
  ): Promise<InfrastructureRequest> {
    const client = requireSupabase();
    const code = `REQ-2026-SOU-${Math.floor(10 + Math.random() * 90)}`;
    const newId = `req-${Date.now()}`;
    const row = {
      id: newId,
      code,
      title: data.title,
      requesting_department_id: data.requestingDepartment,
      requestor_id: actor.id || 'usr-sou-1',
      requestor_name: data.requestorName || actor.name,
      requestor_designation: data.requestorDesignation || 'Officer',
      contact_email: data.contactEmail || 'office@gujarat.gov.in',
      contact_phone: data.contactPhone || '+91 98250 11223',
      category: data.category || 'TRANSPORT',
      asset_type: data.assetType || 'ROAD',
      purpose: data.purpose || data.title,
      description: data.description || data.purpose,
      location: data.location || { corridor: 'State Highway', city: 'Gujarat', state: 'Gujarat', coordinates: [21.838, 73.719] },
      expected_scope: data.expectedScope || '',
      priority: data.priority || 'HIGH',
      target_timeline: data.targetTimeline || '24 Months',
      estimated_budget_inr: data.estimatedBudgetInr || 100000000,
      known_dependencies: data.knownDependencies || [],
      documents: data.documents || [],
      status: 'SUBMITTED',
      submitted_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const { data: inserted, error } = await client.from('infrastructure_requests').insert(row).select().single();
    if (error) throw new Error(`Supabase insert failed on infrastructure_requests: ${error.message}`);

    await this.logAudit({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'INFRASTRUCTURE_REQUEST_SUBMITTED',
      entityType: 'REQUEST',
      entityId: newId,
      entityName: row.title,
      details: `New request ${code} submitted by ${row.requestor_name}`
    });

    await this.createNotification({
      recipientRole: 'DEPARTMENT_OFFICER',
      type: 'REQUEST_SUBMITTED',
      title: 'New Inter-Departmental Request Received',
      message: `${row.requestor_name} submitted "${row.title}". Technical & Feasibility review required.`,
      relatedEntityType: 'REQUEST',
      relatedEntityId: newId,
      linkUrl: `/inter-departmental`
    });

    return mapDbRequest(inserted);
  }

  async updateRequest(id: string, updates: Partial<InfrastructureRequest>): Promise<InfrastructureRequest | null> {
    const client = requireSupabase();
    const dbUpdates: any = { updated_at: new Date().toISOString() };
    if (updates.status) dbUpdates.status = updates.status;
    if (updates.rejectionReason) dbUpdates.rejection_reason = updates.rejectionReason;
    if (updates.convertedProjectId) dbUpdates.converted_project_id = updates.convertedProjectId;

    const { data, error } = await client.from('infrastructure_requests').update(dbUpdates).eq('id', id).select().maybeSingle();
    if (error) throw new Error(`Supabase update failed on infrastructure_requests: ${error.message}`);
    return data ? mapDbRequest(data) : null;
  }

  async convertRequestToProject(
    requestId: string,
    overrides: { projectName?: string; estimatedBudgetInr?: number; targetCompletionDate?: string },
    actor: { id: string; name: string; role: UserRole }
  ): Promise<{ project: Project; request: InfrastructureRequest } | null> {
    const client = requireSupabase();
    const req = await this.getRequestById(requestId);
    if (!req) return null;

    const projId = `prj-${Date.now()}`;
    const projCode = `PRJ-SOU-${Math.floor(10 + Math.random() * 90)}`;
    const budget = overrides.estimatedBudgetInr || req.estimatedBudgetInr || 3800000000;

    const projectRow = {
      id: projId,
      code: projCode,
      name: overrides.projectName || req.title,
      category: req.category || 'TRANSPORT',
      sub_category: 'HIGHWAYS',
      owner_department_id: 'TRANSPORT_HIGHWAYS',
      project_manager: actor.name,
      infrastructure_request_id: req.id,
      location: req.location || { corridor: 'SOU Corridor', city: 'Ekta Nagar', state: 'Gujarat', startCoordinates: [22.3, 73.1], endCoordinates: [21.8, 73.7] },
      status: 'ACTIVE',
      lifecycle_stage: 'APPROVALS_DEPENDENCIES',
      health: 'NEEDS_ATTENTION',
      estimated_budget_inr: budget,
      spent_budget_inr: 420000000,
      start_date: new Date().toISOString().split('T')[0],
      target_completion_date: overrides.targetCompletionDate || '2027-12-31',
      description: req.description,
      risk_level: 'HIGH',
      risk_score: 72,
      linked_asset_ids: ['ast-road-102', 'ast-rail-44'],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const { data: projectData, error: projErr } = await client.from('projects').insert(projectRow).select().single();
    if (projErr) throw new Error(`Supabase insert failed on projects: ${projErr.message}`);

    // Update request
    const { data: updatedReqData, error: reqErr } = await client.from('infrastructure_requests').update({
      status: 'CONVERTED_TO_PROJECT',
      converted_project_id: projId,
      updated_at: new Date().toISOString()
    }).eq('id', req.id).select().single();
    if (reqErr) throw new Error(`Supabase update failed on infrastructure_requests: ${reqErr.message}`);

    // Seed Railway Dependency
    const depId = `dep-rail-${Date.now()}`;
    const depCode = `DEP-2026-WR-${Math.floor(100 + Math.random() * 900)}`;
    await client.from('dependencies').insert({
      id: depId,
      code: depCode,
      project_id: projId,
      title: 'Western Railway Overpass Bridge (ROB) Crossing & Safety Sanction',
      description: 'Mandatory structural clearance NOC from Western Railway Coordination Division for Grade Separator Overbridge.',
      required_department_id: 'RAILWAYS',
      target_date: '2026-10-15',
      status: 'PENDING',
      blocker_status: 'BLOCKING',
      notes: 'Structural design & GAD drawings submitted for safety review.',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });

    // Seed Railway Approval
    const apprId = `appr-rail-${Date.now()}`;
    const apprCode = `APP-2026-WR-${Math.floor(100 + Math.random() * 900)}`;
    await client.from('approvals').insert({
      id: apprId,
      code: apprCode,
      project_id: projId,
      dependency_id: depId,
      title: 'Western Railway Section Safety & ROB Structural Clearance',
      type: 'RAILWAY_CLEARANCE',
      requesting_department_id: 'TRANSPORT_HIGHWAYS',
      approving_department_id: 'RAILWAYS',
      assigned_approver_id: 'usr-appr-rail',
      assigned_approver_name: 'Smt. Meera Shah (Chief Railway Safety Officer)',
      status: 'PENDING',
      submitted_at: new Date().toISOString(),
      documents: [{ name: 'ROB Clearance GAD Drawings.pdf', url: '#' }],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });

    // Seed Tender
    const tenderId = `tnd-${Date.now()}`;
    const tenderCode = `TND-2026-SOU-${Math.floor(10 + Math.random() * 90)}`;
    await client.from('tenders').insert({
      id: tenderId,
      code: tenderCode,
      project_id: projId,
      title: `EPC Construction of 4-Lane ${projectRow.name} & Railway Overpass (ROB)`,
      issuing_department_id: 'TRANSPORT_HIGHWAYS',
      scope_description: 'Earthwork, sub-base, Bituminous Concrete paving, 1 ROB over Western Railway track, drainage culverts, highway signage and lighting.',
      estimated_value_inr: 2850000000,
      earnest_money_deposit_inr: 28500000,
      published_at: new Date().toISOString(),
      submission_deadline: '2026-10-30T17:00:00Z',
      status: 'APPLICATIONS_OPEN',
      documents: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });

    // Audit and notify
    await this.logAudit({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'REQUEST_CONVERTED_TO_PROJECT',
      entityType: 'PROJECT',
      entityId: projId,
      entityName: projectRow.name,
      details: `Converted ${req.code} into active Project ${projCode}. Seeded Railway Approval ${apprCode}.`
    });

    await this.createNotification({
      recipientRole: 'DEPARTMENT_OFFICER',
      type: 'PROJECT_CREATED',
      title: `Project ${projCode} Initiated`,
      message: `Project ${projectRow.name} initiated from approved request. Cross-department clearances scheduled.`,
      relatedEntityType: 'PROJECT',
      relatedEntityId: projId,
      linkUrl: `/portal/projects/${projId}`
    });

    return {
      project: mapDbProject(projectData),
      request: mapDbRequest(updatedReqData)
    };
  }

  // PROJECTS
  async getProjects(category?: string, status?: string, lifecycleStage?: string): Promise<Project[]> {
    const client = requireSupabase();
    let query = client.from('projects').select('*').order('created_at', { ascending: false });
    if (category && category !== 'ALL') query = query.eq('category', category);
    if (status && status !== 'ALL') query = query.eq('status', status);
    if (lifecycleStage && lifecycleStage !== 'ALL') query = query.eq('lifecycle_stage', lifecycleStage);
    const { data, error } = await query;
    if (error) throw new Error(`Supabase query failed on projects: ${error.message}`);
    return (data || []).map(mapDbProject);
  }

  async getProjectById(id: string): Promise<Project | null> {
    const client = requireSupabase();
    const { data, error } = await client.from('projects').select('*').eq('id', id).maybeSingle();
    if (error) throw new Error(`Supabase query failed on projects: ${error.message}`);
    return data ? mapDbProject(data) : null;
  }

  async createProject(data: any, actor: { id: string; name: string; role: UserRole }): Promise<Project> {
    const client = requireSupabase();
    const projId = data.id || `prj-${Date.now()}`;
    const code = data.code || `PRJ-SOU-${Math.floor(10 + Math.random() * 90)}`;
    const row = {
      id: projId,
      code,
      name: data.name,
      category: data.category || 'TRANSPORT',
      sub_category: data.subCategory || 'HIGHWAYS',
      owner_department_id: data.ownerDepartment || 'TRANSPORT_HIGHWAYS',
      project_manager: data.projectManager || actor.name,
      infrastructure_request_id: data.infrastructureRequestId || null,
      location: data.location || { corridor: 'SOU Corridor', city: 'Ekta Nagar', state: 'Gujarat', startCoordinates: [22.3, 73.1], endCoordinates: [21.8, 73.7] },
      status: data.status || 'ACTIVE',
      lifecycle_stage: data.lifecycleStage || 'APPROVALS_DEPENDENCIES',
      health: data.health || 'GOOD',
      estimated_budget_inr: data.estimatedBudgetInr || 100000000,
      spent_budget_inr: data.spentBudgetInr || 0,
      start_date: data.startDate || new Date().toISOString().split('T')[0],
      target_completion_date: data.targetCompletionDate || '2027-12-31',
      description: data.description || '',
      risk_level: data.riskLevel || 'MEDIUM',
      risk_score: data.riskScore || 40,
      linked_asset_ids: data.linkedAssetIds || [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const { data: inserted, error } = await client.from('projects').insert(row).select().single();
    if (error) throw new Error(`Supabase insert failed on projects: ${error.message}`);

    await this.logAudit({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'PROJECT_CREATED',
      entityType: 'PROJECT',
      entityId: projId,
      entityName: row.name,
      details: `Created new project ${code}`
    });

    return mapDbProject(inserted);
  }

  async updateProject(id: string, updates: Partial<Project>, actor?: { id: string; name: string; role: UserRole }): Promise<Project | null> {
    const client = requireSupabase();
    const dbUpdates: any = { updated_at: new Date().toISOString() };
    if (updates.name) dbUpdates.name = updates.name;
    if (updates.status) dbUpdates.status = updates.status;
    if (updates.lifecycleStage) dbUpdates.lifecycle_stage = updates.lifecycleStage;
    if (updates.health) dbUpdates.health = updates.health;
    if (updates.spentBudgetInr !== undefined) dbUpdates.spent_budget_inr = updates.spentBudgetInr;
    if (updates.estimatedBudgetInr !== undefined) dbUpdates.estimated_budget_inr = updates.estimatedBudgetInr;
    if (updates.riskLevel) dbUpdates.risk_level = updates.riskLevel;
    if (updates.riskScore !== undefined) dbUpdates.risk_score = updates.riskScore;

    const { data, error } = await client.from('projects').update(dbUpdates).eq('id', id).select().maybeSingle();
    if (error) throw new Error(`Supabase update failed on projects: ${error.message}`);
    if (!data) return null;

    if (actor) {
      await this.logAudit({
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        action: 'PROJECT_UPDATED',
        entityType: 'PROJECT',
        entityId: id,
        entityName: data.name,
        details: `Updated project fields: ${Object.keys(updates).join(', ')}`
      });
    }

    return mapDbProject(data);
  }

  // DEPENDENCIES
  async getDependencies(projectId?: string): Promise<Dependency[]> {
    const client = requireSupabase();
    let query = client.from('dependencies').select('*').order('created_at', { ascending: false });
    if (projectId) query = query.eq('project_id', projectId);
    const { data, error } = await query;
    if (error) throw new Error(`Supabase query failed on dependencies: ${error.message}`);
    return (data || []).map(mapDbDependency);
  }

  async getDependencyById(id: string): Promise<Dependency | null> {
    const client = requireSupabase();
    const { data, error } = await client.from('dependencies').select('*').eq('id', id).maybeSingle();
    if (error) throw new Error(`Supabase query failed on dependencies: ${error.message}`);
    return data ? mapDbDependency(data) : null;
  }

  async updateDependency(id: string, updates: Partial<Dependency>, actor?: { id: string; name: string; role: UserRole }): Promise<Dependency | null> {
    const client = requireSupabase();
    const dbUpdates: any = { updated_at: new Date().toISOString() };
    if (updates.status) dbUpdates.status = updates.status;
    if (updates.blockerStatus) dbUpdates.blocker_status = updates.blockerStatus;
    if (updates.comments) dbUpdates.notes = updates.comments;

    const { data, error } = await client.from('dependencies').update(dbUpdates).eq('id', id).select().maybeSingle();
    if (error) throw new Error(`Supabase update failed on dependencies: ${error.message}`);
    return data ? mapDbDependency(data) : null;
  }

  // APPROVALS
  async getApprovals(projectId?: string, department?: string, status?: string): Promise<Approval[]> {
    const client = requireSupabase();
    let query = client.from('approvals').select('*').order('created_at', { ascending: false });
    if (projectId) query = query.eq('project_id', projectId);
    if (department && department !== 'ALL') query = query.eq('approving_department_id', department);
    if (status && status !== 'ALL') query = query.eq('status', status);
    const { data, error } = await query;
    if (error) throw new Error(`Supabase query failed on approvals: ${error.message}`);
    return (data || []).map(mapDbApproval);
  }

  async getApprovalById(id: string): Promise<Approval | null> {
    const client = requireSupabase();
    const { data, error } = await client.from('approvals').select('*').eq('id', id).maybeSingle();
    if (error) throw new Error(`Supabase query failed on approvals: ${error.message}`);
    return data ? mapDbApproval(data) : null;
  }

  async decideApproval(
    id: string,
    decision: 'APPROVED' | 'REJECTED' | 'CONDITIONALLY_APPROVED',
    notes: string,
    actor: { id: string; name: string; role: UserRole }
  ): Promise<Approval | null> {
    const client = requireSupabase();
    const appr = await this.getApprovalById(id);
    if (!appr) return null;

    const dbUpdates: any = {
      status: decision,
      condition_notes: notes,
      reviewed_at: new Date().toISOString(),
      reviewer_id: actor.id || 'usr-appr-rail',
      reviewer_name: actor.name,
      updated_at: new Date().toISOString()
    };

    const { data: updatedAppr, error: apprErr } = await client.from('approvals').update(dbUpdates).eq('id', id).select().single();
    if (apprErr) throw new Error(`Supabase update failed on approvals: ${apprErr.message}`);

    // If approved, update linked dependency to approved/non-blocking
    if (appr.dependencyId && (decision === 'APPROVED' || decision === 'CONDITIONALLY_APPROVED')) {
      await client.from('dependencies').update({
        status: 'APPROVED',
        blocker_status: 'NON_BLOCKING',
        notes: `Statutory clearance granted by ${actor.name}. Conditions: ${notes || 'None'}`,
        updated_at: new Date().toISOString()
      }).eq('id', appr.dependencyId);
    }

    await this.logAudit({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: `APPROVAL_${decision}`,
      entityType: 'APPROVAL',
      entityId: id,
      entityName: appr.title,
      details: `${actor.name} (${actor.role}) decided ${decision} for ${appr.title}. Notes: ${notes || 'None'}`
    });

    await this.createNotification({
      recipientRole: 'DEPARTMENT_OFFICER',
      type: 'APPROVAL_DECIDED',
      title: `Statutory Clearance ${decision}`,
      message: `${appr.title} was ${decision.toLowerCase()} by ${actor.name}.`,
      relatedEntityType: 'APPROVAL',
      relatedEntityId: id,
      linkUrl: `/portal/projects/${appr.projectId}?tab=approvals`
    });

    return mapDbApproval(updatedAppr);
  }

  // TENDERS
  async getTenders(department?: string, status?: string): Promise<Tender[]> {
    const client = requireSupabase();
    let query = client.from('tenders').select('*').order('created_at', { ascending: false });
    if (department && department !== 'ALL') query = query.eq('issuing_department_id', department);
    if (status && status !== 'ALL') query = query.eq('status', status);
    const { data, error } = await query;
    if (error) throw new Error(`Supabase query failed on tenders: ${error.message}`);

    const { data: apps } = await client.from('tender_applications').select('id, tender_id');
    const appsMap: Record<string, number> = {};
    (apps || []).forEach(a => {
      appsMap[a.tender_id] = (appsMap[a.tender_id] || 0) + 1;
    });

    return (data || []).map(t => {
      const tender = mapDbTender(t);
      tender.applicationsCount = appsMap[t.id] || 0;
      return tender;
    });
  }

  async getTenderById(id: string): Promise<Tender | null> {
    const client = requireSupabase();
    const { data, error } = await client.from('tenders').select('*').eq('id', id).maybeSingle();
    if (error) throw new Error(`Supabase query failed on tenders: ${error.message}`);
    if (!data) return null;

    const { data: apps } = await client.from('tender_applications').select('*').eq('tender_id', id);
    return mapDbTender(data, apps || []);
  }

  async applyToTender(
    tenderId: string,
    applicationData: Omit<TenderApplication, 'id' | 'tenderId' | 'submittedAt' | 'status'>,
    actor: { id: string; name: string; role: UserRole }
  ): Promise<TenderApplication> {
    const client = requireSupabase();
    const tender = await this.getTenderById(tenderId);
    if (!tender) throw new Error('Tender not found');

    const appId = `app-tnd-${Date.now()}`;
    const appCode = `BID-2026-${Math.floor(100 + Math.random() * 900)}`;

    const row = {
      id: appId,
      code: appCode,
      tender_id: tenderId,
      contractor_id: actor.id || 'usr-contractor-1',
      contractor_name: applicationData.contractorName || actor.name,
      bid_amount_inr: applicationData.bidAmountInr || applicationData.commercialBidInr || 0,
      technical_score: 88,
      financial_score: 92,
      composite_score: 89.6,
      submitted_at: new Date().toISOString(),
      status: 'SUBMITTED',
      proposal_summary: applicationData.proposalSummary || 'Technical & financial proposal for EPC execution.',
      experience_years: applicationData.experienceYears || 15,
      completion_time_months: applicationData.completionTimeMonths || 22,
      compliance_declared: applicationData.complianceDeclared ?? true,
      documents: applicationData.documents || [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const { data: inserted, error } = await client.from('tender_applications').insert(row).select().single();
    if (error) throw new Error(`Supabase insert failed on tender_applications: ${error.message}`);

    await this.logAudit({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'TENDER_APPLICATION_SUBMITTED',
      entityType: 'TENDER',
      entityId: tenderId,
      entityName: tender.title,
      details: `${row.contractor_name} submitted formal bid of ₹${((row.bid_amount_inr || 0) / 10000000).toFixed(2)} Cr for tender ${tender.code}`
    });

    await this.createNotification({
      recipientRole: 'DEPARTMENT_OFFICER',
      type: 'TENDER_BID_RECEIVED',
      title: 'New Tender Bid Received',
      message: `${row.contractor_name} submitted a sealed bid for ${tender.code}.`,
      relatedEntityType: 'TENDER',
      relatedEntityId: tenderId,
      linkUrl: `/portal/projects/${tender.projectId}?tab=tenders`
    });

    return mapDbApplication(inserted);
  }

  async awardTender(
    tenderId: string,
    applicationId: string,
    actor: { id: string; name: string; role: UserRole }
  ): Promise<boolean> {
    const client = requireSupabase();
    const tender = await this.getTenderById(tenderId);
    if (!tender) throw new Error('Tender not found');

    const { data: appData, error: appErr } = await client.from('tender_applications').select('*').eq('id', applicationId).single();
    if (appErr || !appData) throw new Error('Tender application not found');

    // Update Tender
    const { error: tenderErr } = await client.from('tenders').update({
      status: 'AWARDED',
      awarded_contractor_id: appData.contractor_id,
      awarded_contractor_name: appData.contractor_name,
      awarded_amount_inr: appData.bid_amount_inr,
      awarded_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }).eq('id', tenderId);
    if (tenderErr) throw new Error(`Supabase update failed on tenders: ${tenderErr.message}`);

    // Update Applications
    await client.from('tender_applications').update({ status: 'AWARDED', updated_at: new Date().toISOString() }).eq('id', applicationId);
    await client.from('tender_applications').update({ status: 'REJECTED', updated_at: new Date().toISOString() }).eq('tender_id', tenderId).neq('id', applicationId);

    // Update Project to EXECUTION_CONSTRUCTION
    if (tender.projectId) {
      await client.from('projects').update({
        lifecycle_stage: 'EXECUTION_CONSTRUCTION',
        health: 'GOOD',
        updated_at: new Date().toISOString()
      }).eq('id', tender.projectId);
    }

    await this.logAudit({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'TENDER_AWARDED',
      entityType: 'TENDER',
      entityId: tenderId,
      entityName: tender.title,
      details: `Awarded tender to ${appData.contractor_name} at bid amount ₹${(appData.bid_amount_inr / 10000000).toFixed(2)} Cr.`
    });

    await this.createNotification({
      recipientRole: 'CONTRACTOR',
      type: 'TENDER_AWARDED',
      title: 'Tender Awarded!',
      message: `Congratulations! ${tender.title} has been officially awarded to ${appData.contractor_name}.`,
      relatedEntityType: 'TENDER',
      relatedEntityId: tenderId,
      linkUrl: `/tenders/${tenderId}`
    });

    return true;
  }

  // ASSETS
  async getAssets(department?: string, condition?: string, risk?: string): Promise<Asset[]> {
    const client = requireSupabase();
    let query = client.from('assets').select('*').order('created_at', { ascending: false });
    if (department && department !== 'ALL') query = query.eq('department_id', department);
    if (condition && condition !== 'ALL') query = query.eq('condition', condition);
    if (risk && risk !== 'ALL') query = query.eq('risk', risk);
    const { data, error } = await query;
    if (error) throw new Error(`Supabase query failed on assets: ${error.message}`);
    return (data || []).map(mapDbAsset);
  }

  async getAssetById(id: string): Promise<Asset | null> {
    const client = requireSupabase();
    const { data, error } = await client.from('assets').select('*').eq('id', id).maybeSingle();
    if (error) throw new Error(`Supabase query failed on assets: ${error.message}`);
    return data ? mapDbAsset(data) : null;
  }

  async createAsset(asset: any, actor?: { id: string; name: string; role: UserRole }): Promise<Asset> {
    const client = requireSupabase();
    const assetId = asset.id || `ast-${Date.now()}`;
    const code = asset.code || `AST-${Date.now().toString().slice(-4)}`;
    const row = {
      id: assetId,
      code,
      name: asset.name,
      type: asset.type || 'ROAD',
      department_id: asset.department || 'TRANSPORT_HIGHWAYS',
      department_name: getDeptName(asset.department || 'TRANSPORT_HIGHWAYS'),
      condition: asset.condition || 'GOOD',
      status: asset.status || 'OPERATIONAL',
      lifecycle_stage: asset.lifecycleStage || 'OPERATE',
      risk: asset.riskLevel || 'LOW',
      risk_score: asset.riskScore || 20,
      health_score: asset.healthScore || 90,
      installation_date: asset.installationDate || new Date().toISOString().split('T')[0],
      expected_lifespan_years: asset.expectedLifespanYears || 30,
      estimated_value_inr: asset.estimatedValueInr || 50000000,
      location: asset.location || { corridor: 'SOU Corridor', city: 'Ekta Nagar', state: 'Gujarat', coordinates: [21.838, 73.719] },
      last_inspected_at: new Date().toISOString(),
      next_inspection_due: asset.nextInspectionDueDate || '2027-01-01',
      open_issues_count: 0,
      pending_work_orders_count: 0,
      primary_photo: asset.primaryPhoto || '/assets/placeholder-bridge.jpg',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const { data: inserted, error } = await client.from('assets').insert(row).select().single();
    if (error) throw new Error(`Supabase insert failed on assets: ${error.message}`);

    if (actor) {
      await this.logAudit({
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        action: 'ASSET_CREATED',
        entityType: 'ASSET',
        entityId: assetId,
        entityName: row.name,
        details: `Registered asset ${code} into infrastructure registry.`
      });
    }

    return mapDbAsset(inserted);
  }

  async updateAsset(id: string, updates: Partial<Asset>, actor?: { id: string; name: string; role: UserRole }): Promise<Asset | null> {
    const client = requireSupabase();
    const dbUpdates: any = { updated_at: new Date().toISOString() };
    if (updates.condition) dbUpdates.condition = updates.condition;
    if (updates.healthScore !== undefined) dbUpdates.health_score = updates.healthScore;
    if (updates.riskLevel) dbUpdates.risk = updates.riskLevel;
    if (updates.riskScore !== undefined) dbUpdates.risk_score = updates.riskScore;
    if (updates.lastInspectedDate) dbUpdates.last_inspected_at = new Date(updates.lastInspectedDate).toISOString();
    if (updates.nextInspectionDueDate) dbUpdates.next_inspection_due = updates.nextInspectionDueDate;
    if (updates.openIssuesCount !== undefined) dbUpdates.open_issues_count = updates.openIssuesCount;
    if (updates.pendingWorkOrdersCount !== undefined) dbUpdates.pending_work_orders_count = updates.pendingWorkOrdersCount;

    const { data, error } = await client.from('assets').update(dbUpdates).eq('id', id).select().maybeSingle();
    if (error) throw new Error(`Supabase update failed on assets: ${error.message}`);
    if (!data) return null;

    if (actor) {
      await this.logAudit({
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        action: 'ASSET_UPDATED',
        entityType: 'ASSET',
        entityId: id,
        entityName: data.name,
        details: `Asset condition updated to ${data.condition}, risk score ${data.risk_score}`
      });
    }

    return mapDbAsset(data);
  }

  // INSPECTIONS
  async getInspections(assetId?: string): Promise<Inspection[]> {
    const client = requireSupabase();
    let query = client.from('inspections').select('*').order('created_at', { ascending: false });
    if (assetId) query = query.eq('asset_id', assetId);
    const { data, error } = await query;
    if (error) throw new Error(`Supabase query failed on inspections: ${error.message}`);
    return (data || []).map(mapDbInspection);
  }

  async getInspectionById(id: string): Promise<Inspection | null> {
    const client = requireSupabase();
    const { data, error } = await client.from('inspections').select('*').eq('id', id).maybeSingle();
    if (error) throw new Error(`Supabase query failed on inspections: ${error.message}`);
    return data ? mapDbInspection(data) : null;
  }

  async submitInspection(
    inspectionId: string,
    data: any,
    actor: { id: string; name: string; role: UserRole }
  ): Promise<{ inspection: Inspection; asset: Asset | null }> {
    const client = requireSupabase();
    const id = inspectionId || `insp-${Date.now()}`;
    const code = `INSP-2026-${Math.floor(100 + Math.random() * 900)}`;

    const asset = await this.getAssetById(data.assetId || 'ast-road-102');
    const assetName = asset ? asset.name : (data.assetName || 'Express Corridor Highway');
    const assetCode = asset ? asset.code : 'AST-ROAD-102';

    const row = {
      id,
      code,
      asset_id: data.assetId || 'ast-road-102',
      asset_code: assetCode,
      asset_name: assetName,
      inspector_id: actor.id || 'usr-field-1',
      inspector_name: actor.name,
      scheduled_date: new Date().toISOString().split('T')[0],
      conducted_date: new Date().toISOString().split('T')[0],
      type: data.type || 'ROUTINE_SURVEILLANCE',
      status: (data.conditionRating === 'POOR' || data.conditionRating === 'CRITICAL') ? 'DEFECTS_FOUND' : 'COMPLETED',
      condition_rating: data.conditionRating || 'GOOD',
      structural_integrity_score: data.structuralIntegrityScore || 80,
      defects_identified: data.defectsIdentified || [],
      corrective_actions_required: data.correctiveActionsRequired || '',
      follow_up_required: data.followUpRequired ?? false,
      photos: data.photos || [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const { data: inserted, error: inspErr } = await client.from('inspections').upsert(row).select().single();
    if (inspErr) throw new Error(`Supabase upsert failed on inspections: ${inspErr.message}`);

    // Update Asset condition and risk
    let updatedAsset: Asset | null = null;
    if (data.assetId) {
      const riskScore = data.conditionRating === 'CRITICAL' ? 88 : data.conditionRating === 'POOR' ? 68 : 25;
      const riskLevel = data.conditionRating === 'CRITICAL' ? 'CRITICAL' : data.conditionRating === 'POOR' ? 'HIGH' : 'LOW';
      updatedAsset = await this.updateAsset(data.assetId, {
        condition: data.conditionRating,
        riskScore,
        riskLevel,
        lastInspectedDate: new Date().toISOString().split('T')[0]
      });
    }

    await this.logAudit({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'INSPECTION_SUBMITTED',
      entityType: 'INSPECTION',
      entityId: id,
      entityName: `${row.type} on ${assetName}`,
      details: `Field Engineer ${actor.name} submitted inspection with rating ${row.condition_rating} (${row.structural_integrity_score}% integrity).`
    });

    return {
      inspection: mapDbInspection(inserted),
      asset: updatedAsset
    };
  }

  // WORK ORDERS
  async getWorkOrders(assetId?: string, status?: string): Promise<WorkOrder[]> {
    const client = requireSupabase();
    let query = client.from('work_orders').select('*').order('created_at', { ascending: false });
    if (assetId) query = query.eq('asset_id', assetId);
    if (status && status !== 'ALL') query = query.eq('status', status);
    const { data, error } = await query;
    if (error) throw new Error(`Supabase query failed on work_orders: ${error.message}`);
    return (data || []).map(mapDbWorkOrder);
  }

  async getWorkOrderById(id: string): Promise<WorkOrder | null> {
    const client = requireSupabase();
    const { data, error } = await client.from('work_orders').select('*').eq('id', id).maybeSingle();
    if (error) throw new Error(`Supabase query failed on work_orders: ${error.message}`);
    return data ? mapDbWorkOrder(data) : null;
  }

  async createWorkOrder(data: any, actor: { id: string; name: string; role: UserRole }): Promise<WorkOrder> {
    const client = requireSupabase();
    const id = `wo-${Date.now()}`;
    const code = `WO-2026-${Math.floor(100 + Math.random() * 900)}`;

    const row = {
      id,
      code,
      asset_id: data.assetId || 'ast-road-102',
      asset_code: data.assetCode || 'AST-ROAD-102',
      asset_name: data.assetName || 'Vadodara-Kevadia Express Corridor',
      inspection_id: data.inspectionId || null,
      title: data.title || 'Corrective Rectification Work Order',
      description: data.description || 'Pavement resurfacing & joint sealant rectification.',
      priority: data.priority || 'MEDIUM',
      status: 'OPEN',
      contractor_id: data.contractorId || 'usr-contractor-1',
      contractor_name: data.contractorName || 'Desai Infrastructure Pvt Ltd',
      assigned_to: data.assignedTo || 'Site Execution Team',
      estimated_cost_inr: data.estimatedCostInr || 2500000,
      scheduled_start_date: data.scheduledStartDate || new Date().toISOString().split('T')[0],
      scheduled_end_date: data.scheduledEndDate || '2026-10-31',
      before_photos: data.beforePhotos || [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const { data: inserted, error } = await client.from('work_orders').insert(row).select().single();
    if (error) throw new Error(`Supabase insert failed on work_orders: ${error.message}`);

    await this.logAudit({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'WORK_ORDER_ISSUED',
      entityType: 'WORK_ORDER',
      entityId: id,
      entityName: row.title,
      details: `Work Order ${code} issued to ${row.contractor_name} (₹${(row.estimated_cost_inr / 100000).toFixed(2)} Lakhs)`
    });

    return mapDbWorkOrder(inserted);
  }

  async completeWorkOrder(
    id: string,
    data: { actualCostInr?: number; contractorNotes?: string; afterPhotos?: any[] },
    actor: { id: string; name: string; role: UserRole }
  ): Promise<WorkOrder | null> {
    const client = requireSupabase();
    const dbUpdates: any = {
      status: 'COMPLETED',
      actual_cost_inr: data.actualCostInr || 2400000,
      actual_completion_date: new Date().toISOString(),
      contractor_notes: data.contractorNotes || 'Work completed per specifications.',
      after_photos: data.afterPhotos || [],
      updated_at: new Date().toISOString()
    };

    const { data: updated, error } = await client.from('work_orders').update(dbUpdates).eq('id', id).select().maybeSingle();
    if (error) throw new Error(`Supabase update failed on work_orders: ${error.message}`);
    if (!updated) return null;

    await this.logAudit({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'WORK_ORDER_COMPLETED',
      entityType: 'WORK_ORDER',
      entityId: id,
      entityName: updated.title,
      details: `Contractor ${actor.name} marked work order completed. Rectification photos submitted.`
    });

    return mapDbWorkOrder(updated);
  }

  async verifyWorkOrder(
    id: string,
    data: { verificationNotes?: string },
    actor: { id: string; name: string; role: UserRole }
  ): Promise<WorkOrder | null> {
    const client = requireSupabase();
    const dbUpdates: any = {
      status: 'VERIFIED',
      verified_by_id: actor.id || 'usr-field-1',
      verified_by_name: actor.name,
      verified_at: new Date().toISOString(),
      verification_notes: data.verificationNotes || 'Field verification inspection completed and accepted.',
      updated_at: new Date().toISOString()
    };

    const { data: updated, error } = await client.from('work_orders').update(dbUpdates).eq('id', id).select().maybeSingle();
    if (error) throw new Error(`Supabase update failed on work_orders: ${error.message}`);
    if (!updated) return null;

    // Upgrade asset condition back to GOOD
    if (updated.asset_id) {
      await this.updateAsset(updated.asset_id, {
        condition: 'GOOD',
        riskLevel: 'LOW',
        riskScore: 20
      });
    }

    await this.logAudit({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'WORK_ORDER_VERIFIED',
      entityType: 'WORK_ORDER',
      entityId: id,
      entityName: updated.title,
      details: `Field Engineer ${actor.name} verified rectification quality and closed work order.`
    });

    return mapDbWorkOrder(updated);
  }

  // DYNAMIC KPI COMPUTATIONS FROM SUPABASE TABLES
  async getSummaryStats(): Promise<{
    totalProjects: number;
    activeProjects: number;
    completedProjects: number;
    atRiskProjects: number;
    criticalIssues: number;
    pendingApprovals: number;
    totalBudget: number;
    spentBudget: number;
    budgetVariance: number;
    overdueProjects: number;
    blockedProjects: number;
    totalAssets: number;
    criticalAssets: number;
  }> {
    const client = requireSupabase();

    const { data: projects, error: projErr } = await client.from('projects').select('id, status, health, estimated_budget_inr, spent_budget_inr, target_completion_date');
    if (projErr) throw new Error(`Supabase query failed for projects KPI: ${projErr.message}`);

    const { count: pendingApprovals, error: apprErr } = await client.from('approvals').select('*', { count: 'exact', head: true }).eq('status', 'PENDING');
    if (apprErr) throw new Error(`Supabase query failed for approvals KPI: ${apprErr.message}`);

    const { data: assets, error: assetErr } = await client.from('assets').select('id, condition');
    if (assetErr) throw new Error(`Supabase query failed for assets KPI: ${assetErr.message}`);

    const { data: blockingDeps } = await client.from('dependencies').select('project_id').eq('blocker_status', 'BLOCKING').neq('status', 'APPROVED');
    const blockedProjectIds = new Set((blockingDeps || []).map(d => d.project_id));

    const today = new Date().toISOString().split('T')[0];
    let totalBudget = 0;
    let spentBudget = 0;
    let active = 0;
    let completed = 0;
    let atRisk = 0;
    let overdue = 0;

    (projects || []).forEach(p => {
      const est = Number(p.estimated_budget_inr) || 0;
      const spent = Number(p.spent_budget_inr) || 0;
      totalBudget += est;
      spentBudget += spent;

      if (p.status === 'ACTIVE') active++;
      if (p.status === 'COMPLETED') completed++;
      if (p.health === 'CRITICAL' || p.health === 'AT_RISK') atRisk++;
      if (p.status !== 'COMPLETED' && p.target_completion_date && p.target_completion_date < today) overdue++;
    });

    const totalAssets = assets?.length || 0;
    const criticalAssets = assets?.filter(a => a.condition === 'CRITICAL' || a.condition === 'POOR').length || 0;

    return {
      totalProjects: projects?.length || 0,
      activeProjects: active,
      completedProjects: completed,
      atRiskProjects: atRisk,
      criticalIssues: criticalAssets,
      pendingApprovals: pendingApprovals || 0,
      totalBudget,
      spentBudget,
      budgetVariance: totalBudget - spentBudget,
      overdueProjects: overdue,
      blockedProjects: blockedProjectIds.size,
      totalAssets,
      criticalAssets
    };
  }

  // RESET DEMO / SEED
  async resetToDemo(): Promise<void> {
    const client = requireSupabase();
    // Ensure the golden path project is active and dependencies set
    await client.from('projects').update({
      lifecycle_stage: 'APPROVALS_DEPENDENCIES',
      health: 'NEEDS_ATTENTION',
      updated_at: new Date().toISOString()
    }).eq('id', 'prj-sou-01');

    await client.from('dependencies').update({
      status: 'PENDING',
      blocker_status: 'BLOCKING',
      updated_at: new Date().toISOString()
    }).eq('id', 'dep-rail-01');

    await client.from('approvals').update({
      status: 'PENDING',
      condition_notes: null,
      reviewed_at: null,
      reviewer_name: null,
      updated_at: new Date().toISOString()
    }).eq('id', 'appr-rail-01');

    await client.from('tenders').update({
      status: 'APPLICATIONS_OPEN',
      awarded_contractor_id: null,
      awarded_contractor_name: null,
      awarded_amount_inr: null,
      awarded_at: null,
      updated_at: new Date().toISOString()
    }).eq('id', 'tnd-sou-01');
  }
}

export const supabaseService = new SupabaseService();
