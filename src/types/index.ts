export type UserRole = 
  | 'GOVERNMENT_ADMIN'      // Role 1: Government Administrator / IAS
  | 'DEPARTMENT_OFFICER'     // Role 2: Department Officer / Director
  | 'CONTRACTOR'            // Role 3: Contractor
  | 'FIELD_ENGINEER'        // Role 4: Field Engineer / Inspection Officer
  // Legacy aliases for backward-compatibility with existing audit events
  | 'EXECUTIVE'
  | 'PROJECT_MANAGER'
  | 'APPROVAL_OFFICER'
  | 'FIELD_INSPECTOR'
  | 'MAINTENANCE_CONTRACTOR'
  | 'SOU_HEAD'
  | 'ADMIN';

export type DepartmentCode =
  | 'ADMIN'
  | 'TRANSPORT_HIGHWAYS'
  | 'RAILWAYS'
  | 'WATER_RESOURCES'
  | 'POWER_ENERGY'
  | 'TRAFFIC_POLICE'
  | 'REVENUE_LAND'
  | 'EDUCATION_INFRA'
  | 'TOURISM_SOU';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: DepartmentCode;
  departmentName: string;
  designation: string;
  avatar?: string;
  personaLabel?: string;
}

export interface ProjectAssignment {
  id: string;
  projectId: string;
  userId: string;
  userName?: string;
  roleInProject: 'LEAD_OFFICER' | 'CLEARANCE_REVIEWER' | 'CONTRACTOR_LEAD' | 'FIELD_SUPERVISOR' | 'AUDITOR';
  departmentId: DepartmentCode;
  assignedAt: string;
}

export interface TenderEvaluation {
  id: string;
  tenderId: string;
  applicationId: string;
  contractorId: string;
  contractorName: string;
  evaluatorId: string;
  evaluatorName: string;
  technicalScore: number;
  financialScore: number;
  compositeScore: number;
  recommendation: 'RECOMMENDED_FOR_AWARD' | 'QUALIFIED' | 'DISQUALIFIED';
  evaluationNotes: string;
  evaluatedAt: string;
}

export type AssetCategory =
  | 'TRANSPORT'
  | 'RAIL'
  | 'UTILITY'
  | 'ENERGY'
  | 'SOCIAL';

export type AssetType =
  | 'ROAD'
  | 'RAILWAY_TRACK'
  | 'WATER_PIPELINE'
  | 'EV_CHARGER'
  | 'SCHOOL_BUILDING'
  | 'BRIDGE';

export type ConditionRating = 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR' | 'CRITICAL';
export type CriticalityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type LifecycleStageKey =
  | 'NEED'
  | 'REQUESTED'
  | 'UNDER_REVIEW'
  | 'FEASIBILITY'
  | 'PLAN'
  | 'DESIGN'
  | 'APPROVALS_DEPENDENCIES'
  | 'PROCURE'
  | 'TENDER'
  | 'AWARDED'
  | 'BUILD_INSTALL'
  | 'INSPECT_TEST'
  | 'COMMISSION'
  | 'OPERATE'
  | 'INSPECT_MONITOR'
  | 'MAINTAIN_REPAIR'
  | 'UPGRADE_REHABILITATE'
  | 'REPLACE'
  | 'RETIRE';

export interface LifecycleStageConfig {
  key: LifecycleStageKey;
  label: string;
  order: number;
  description: string;
  requiredApprovals?: string[];
  estimatedDurationDays?: number;
}

export interface LifecycleTemplate {
  id: string;
  assetType: AssetType | 'PROJECT';
  name: string;
  description: string;
  stages: LifecycleStageConfig[];
}

// INFRASTRUCTURE REQUEST MODEL
export type InfrastructureRequestStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'FEASIBILITY'
  | 'APPROVED'
  | 'REJECTED'
  | 'CONVERTED_TO_PROJECT';

export type InfrastructureRequestPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface InfrastructureRequest {
  id: string;
  code: string; // e.g. REQ-2026-001
  title: string;
  requestingDepartment: DepartmentCode;
  requestingDepartmentName: string;
  requestorId?: string;
  requestorName: string;
  requestorDesignation: string;
  contactEmail: string;
  contactPhone: string;
  category: AssetCategory;
  assetType: AssetType;
  purpose: string;
  description: string;
  location: {
    corridor: string;
    city: string;
    state: string;
    coordinates?: [number, number];
  };
  expectedScope: string;
  priority: InfrastructureRequestPriority;
  targetTimeline: string;
  estimatedBudgetInr?: number;
  knownDependencies: string[];
  documents: { id: string; name: string; size: string; category: string }[];
  status: InfrastructureRequestStatus;
  submittedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
  rejectionReason?: string;
  convertedProjectId?: string;
  createdAt: string;
  updatedAt: string;
}

export type DependencyStatus = 
  | 'PENDING'
  | 'IN_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'BLOCKED'
  | 'COMPLETED';

export type BlockerStatus = 'BLOCKING' | 'NON_BLOCKING';

export interface Dependency {
  id: string;
  code?: string;
  approvalId?: string;
  projectId: string;
  projectName?: string;
  title: string;
  description: string;
  relatedAssetId?: string;
  relatedAssetName?: string;
  department: DepartmentCode;
  departmentName: string;
  dependencyType: 'CROSSING_APPROVAL' | 'UTILITY_RELOCATION' | 'CLEARANCE' | 'TRAFFIC_DIVERSION' | 'LAND_ACQUISITION' | 'ENVIRONMENTAL';
  status: DependencyStatus;
  blockerStatus: BlockerStatus;
  ownerId: string;
  ownerName: string;
  ownerRole: string;
  dueDate: string;
  completedAt?: string;
  requiredForStage: LifecycleStageKey;
  comments: string;
  documents: { id: string; name: string; url: string; size: string; type: string }[];
  updatedAt: string;
}

export type ApprovalStatus = 'PENDING' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED';

export type ApprovalType = 
  | 'RAILWAY_CLEARANCE'
  | 'LAND_ACQUISITION'
  | 'ENVIRONMENTAL_NOC'
  | 'BUDGET_SANCTION'
  | 'UTILITY_SHIFTING'
  | 'TRAFFIC_DIVERSION'
  | 'TECHNICAL_SANCTION'
  | 'FIRE_SAFETY';

export interface Approval {
  id: string;
  code?: string;
  projectId: string;
  projectName?: string;
  dependencyId?: string;
  title: string;
  type?: ApprovalType;
  department: DepartmentCode;
  departmentName: string;
  assignedOfficerId: string;
  assignedOfficerName: string;
  status: ApprovalStatus;
  requestedDate: string;
  decisionDate?: string;
  decisionNotes?: string;
  conditions?: string;
  reviewedDate?: string;
  reviewedBy?: string;
  conditionNotes?: string;
  comments?: string;
  documents: { id: string; name: string; url: string }[];
  requiredStage: LifecycleStageKey;
  isBlocking: boolean;
}

// TENDER AND CONTRACTOR APPLICATION MODEL
export type TenderStatus = 'DRAFT' | 'OPEN' | 'APPLICATIONS_OPEN' | 'EVALUATION' | 'AWARDED' | 'CLOSED';
export type TenderApplicationStatus = 'DRAFT' | 'SUBMITTED' | 'UNDER_REVIEW' | 'SHORTLISTED' | 'AWARDED' | 'REJECTED';

export interface TenderApplication {
  id: string;
  code?: string;
  tenderId: string;
  tenderCode?: string;
  tenderTitle?: string;
  contractorId: string;
  contractorName: string;
  contractorRegistrationNo?: string;
  contactPerson?: string;
  contactEmail?: string;
  contactPhone?: string;
  commercialBidInr: number;
  bidAmountInr?: number;
  technicalEligibilityCompliant?: boolean;
  proposedTimelineMonths?: number;
  completionTimeMonths?: number;
  experienceYears?: number;
  proposalSummary?: string;
  complianceDeclared?: boolean;
  technicalScore?: number;
  financialScore?: number;
  compositeScore?: number;
  documents: any[];
  status: TenderApplicationStatus;
  submittedAt: string;
  evaluatedAt?: string;
  evaluationNotes?: string;
}

export interface Tender {
  id: string;
  code: string; // e.g. TND-2026-SOU-01
  projectId: string;
  projectName: string;
  department: DepartmentCode;
  departmentName: string;
  title: string;
  description: string;
  scopeOfWork: string;
  category: AssetCategory;
  estimatedValueInr: number;
  earnestMoneyDepositInr: number;
  publishDate: string;
  submissionDeadline: string;
  status: TenderStatus;
  awardedContractorId?: string;
  awardedContractorName?: string;
  awardedAmountInr?: number;
  awardedAt?: string;
  requiredDocuments: string[];
  applicationsCount: number;
  applications?: TenderApplication[];
  createdAt: string;
  updatedAt: string;
}

// NOTIFICATION MODEL
export type NotificationType = 
  | 'REQUEST_SUBMITTED'
  | 'REQUEST_APPROVED'
  | 'PROJECT_CREATED'
  | 'APPROVAL_REQUIRED'
  | 'APPROVAL_GRANTED'
  | 'APPROVAL_REJECTED'
  | 'APPROVAL_DECIDED'
  | 'TENDER_PUBLISHED'
  | 'BID_SUBMITTED'
  | 'TENDER_BID_RECEIVED'
  | 'TENDER_AWARDED'
  | 'INSPECTION_DUE'
  | 'WORK_ORDER_ASSIGNED'
  | 'WORK_ORDER_VERIFIED'
  | 'SYSTEM_ALERT';

export interface Notification {
  id: string;
  recipientUserId?: string;
  recipientRole?: UserRole;
  recipientDepartment?: DepartmentCode;
  type: NotificationType;
  title: string;
  message: string;
  relatedEntityType: 'REQUEST' | 'PROJECT' | 'APPROVAL' | 'DEPENDENCY' | 'TENDER' | 'INSPECTION' | 'WORK_ORDER' | 'ASSET';
  relatedEntityId: string;
  linkUrl: string;
  read: boolean;
  createdAt: string;
}

export interface RoadAttributes {
  lengthKm: number;
  widthMeters: number;
  lanes: number;
  surfaceType: 'ASPHALT' | 'CONCRETE' | 'GRAVEL';
  trafficImportance: 'HIGH_CORRIDOR' | 'ARTERIAL' | 'FEEDER' | 'RURAL';
  lastPavingDate?: string;
}

export interface RailwayAttributes {
  trackGauge: 'BROAD_GAUGE' | 'STANDARD_GAUGE' | 'METER_GAUGE';
  electrified: boolean;
  maxSpeedKmph: number;
  crossingsCount: number;
  signalingType: 'AUTOMATIC_BLOCK' | 'ELECTRONIC_INTERLOCKING' | 'ABSOLUTE_MANUAL';
}

export interface WaterPipelineAttributes {
  diameterMm: number;
  lengthKm: number;
  material: 'DUCTILE_IRON' | 'HDPE' | 'MS_STEEL' | 'RCC';
  pressureRatingBar: number;
  flowCapacityMld: number;
  leakHistoryCount: number;
}

export interface EVChargerAttributes {
  powerCapacityKw: number;
  connectorType: 'CCS2' | 'CHAdeMO' | 'TYPE_2_AC' | 'GB_T';
  portsCount: number;
  gridConnectionKv: number;
  operator: string;
  availabilityPercent: number;
  utilizationHoursPerDay: number;
  energyDeliveredKwh: number;
  uptimePercent: number;
  faultCount: number;
}

export interface SchoolBuildingAttributes {
  totalBuiltAreaSqFt: number;
  floors: number;
  studentCapacity: number;
  constructionYear: number;
  structuralCondition: ConditionRating;
  electricalCondition: ConditionRating;
  plumbingCondition: ConditionRating;
  occupancyCurrent: number;
  fireSafetyNocValid: boolean;
  accessibilityRamp: boolean;
}

export type AssetSpecificAttributes = 
  | { type: 'ROAD'; data: RoadAttributes }
  | { type: 'RAILWAY_TRACK'; data: RailwayAttributes }
  | { type: 'WATER_PIPELINE'; data: WaterPipelineAttributes }
  | { type: 'EV_CHARGER'; data: EVChargerAttributes }
  | { type: 'SCHOOL_BUILDING'; data: SchoolBuildingAttributes };

export interface Asset {
  id: string;
  code: string; // e.g. R-102, RT-44
  name: string;
  category: AssetCategory;
  type: AssetType;
  ownerDepartment: DepartmentCode;
  ownerDepartmentName: string;
  responsiblePerson: string;
  location: {
    address: string;
    city: string;
    state: string;
    coordinates: [number, number]; // [lat, lng]
    corridorName?: string;
  };
  installationDate: string;
  commissionDate?: string;
  lifecycleStage: LifecycleStageKey;
  condition: ConditionRating;
  risk: RiskLevel;
  riskScore: number; // 0-100
  criticality: CriticalityLevel;
  status: 'OPERATIONAL' | 'UNDER_MAINTENANCE' | 'PLANNED' | 'CONSTRUCTION' | 'DECOMMISSIONED';
  vendor?: string;
  estimatedCostInr: number;
  warrantyValidUntil?: string;
  attributes: AssetSpecificAttributes;
  documents: { id: string; name: string; url: string; category: string }[];
  projectId?: string;
  department?: DepartmentCode;
  departmentName?: string;
  healthScore?: number;
  riskLevel?: RiskLevel;
  lastInspectedDate?: string;
  nextInspectionDueDate?: string;
  estimatedValueInr?: number;
  openIssuesCount?: number;
  pendingWorkOrdersCount?: number;
  primaryPhoto?: string;
  metadata?: any;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  code: string; // e.g. PRJ-SOU-01
  name: string;
  category: AssetCategory;
  ownerDepartment: DepartmentCode;
  ownerDepartmentName: string;
  sponsoringDepartment?: DepartmentCode;
  sponsoringDepartmentName?: string;
  projectManager: string;
  infrastructureRequestId?: string;
  subCategory?: 'HIGHWAYS' | 'ROADS' | 'BRIDGES' | 'BUILDINGS';
  location: {
    corridor: string;
    city: string;
    state: string;
    startCoordinates: [number, number];
    endCoordinates: [number, number];
  };
  status: 'ACTIVE' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED';
  lifecycleStage: LifecycleStageKey;
  health: 'HEALTHY' | 'NEEDS_ATTENTION' | 'CRITICAL';
  estimatedBudgetInr: number;
  spentBudgetInr: number;
  startDate: string;
  targetCompletionDate: string;
  actualCompletionDate?: string;
  description: string;
  riskLevel: RiskLevel;
  riskScore: number;
  linkedAssetIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface InspectionFinding {
  id: string;
  category: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  locationMarker?: string;
  recommendedAction: string;
}

export interface Inspection {
  id: string;
  code?: string;
  assetId: string;
  assetCode: string;
  assetName: string;
  assetType?: AssetType;
  projectId?: string;
  inspectorId: string;
  inspectorName: string;
  inspectorRole?: string;
  scheduledDate: string;
  inspectionDate?: string;
  conductedDate?: string;
  completedDate?: string;
  type?: any;
  status: any;
  overallCondition?: ConditionRating;
  conditionRating?: ConditionRating;
  structuralIntegrityScore?: number;
  checklist?: { item: string; checked: boolean; notes?: string }[];
  findings?: InspectionFinding[];
  defectsIdentified?: any[];
  correctiveActionsRequired?: string;
  followUpRequired?: boolean;
  evidencePhotos?: { id: string; url: string; caption: string; timestamp: string }[];
  photos?: any[];
  generalNotes?: string;
  notes?: string;
  recommendedAction?: string;
  followUpMaintenanceNeeded?: boolean;
  maintenancePriority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  generatedWorkOrderId?: string;
  createdAt: string;
  updatedAt?: string;
}

export type WorkOrderStatus = 'DRAFT' | 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'VERIFIED' | 'CANCELLED';
export type WorkOrderPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | 'EMERGENCY';

export interface WorkOrder {
  id: string;
  code: string; // e.g. WO-2026-089
  title: string;
  description?: string;
  assetId: string;
  assetCode: string;
  assetName: string;
  assetType?: AssetType;
  projectId?: string;
  inspectionId?: string;
  priority: any;
  status: any;
  assignedContractor?: string;
  contractorId?: string;
  contractorName?: string;
  assignedTo?: string;
  assignedTeam?: string;
  assignedDate?: string;
  scheduledStartDate?: string;
  scheduledEndDate?: string;
  targetCompletionDate?: string;
  actualCompletionDate?: string;
  instructions?: string;
  scopeOfWork?: string;
  estimatedCostInr: number;
  actualCostInr?: number;
  beforePhotos?: any[];
  afterPhotos?: any[];
  contractorNotes?: string;
  verifiedById?: string;
  verifiedByName?: string;
  verifiedAt?: string;
  verificationNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RiskFactor {
  factor: string;
  impact: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  scoreContribution: number;
  details: string;
  recommendation: string;
}

export interface RiskAssessment {
  entityId: string;
  entityType: 'ASSET' | 'PROJECT';
  overallRisk: RiskLevel;
  totalScore: number;
  factors: RiskFactor[];
  lastAssessedAt: string;
  assessedBy: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  entityType: 'PROJECT' | 'ASSET' | 'DEPENDENCY' | 'APPROVAL' | 'INSPECTION' | 'WORK_ORDER' | 'LIFECYCLE' | 'REQUEST' | 'TENDER';
  entityId: string;
  entityName: string;
  details: string;
  previousState?: string;
  newState?: string;
}
