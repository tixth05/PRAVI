import { LifecycleTemplate, UserProfile, DepartmentCode, AssetType, LifecycleStageKey } from '@/types';

export const DEPARTMENTS: Record<DepartmentCode, { code: DepartmentCode; name: string; shortName: string; color: string }> = {
  ADMIN: { code: 'ADMIN', name: 'General Administration & Infrastructure Oversight (CMO/IAS)', shortName: 'Govt Admin', color: 'slate' },
  TRANSPORT_HIGHWAYS: { code: 'TRANSPORT_HIGHWAYS', name: 'Roads & Buildings Department (R&B)', shortName: 'R&B Dept', color: 'blue' },
  RAILWAYS: { code: 'RAILWAYS', name: 'Western Railway Coordination Division', shortName: 'Railways', color: 'purple' },
  WATER_RESOURCES: { code: 'WATER_RESOURCES', name: 'Urban Water & Sewerage Board', shortName: 'Water Resources', color: 'cyan' },
  POWER_ENERGY: { code: 'POWER_ENERGY', name: 'State Electricity Transmission Co.', shortName: 'Electricity', color: 'amber' },
  TRAFFIC_POLICE: { code: 'TRAFFIC_POLICE', name: 'City Traffic Management Police', shortName: 'Traffic Police', color: 'orange' },
  REVENUE_LAND: { code: 'REVENUE_LAND', name: 'Land Acquisition & Revenue Office', shortName: 'Land / Revenue', color: 'emerald' },
  EDUCATION_INFRA: { code: 'EDUCATION_INFRA', name: 'Public School Education Infrastructure', shortName: 'Education', color: 'indigo' },
  TOURISM_SOU: { code: 'TOURISM_SOU', name: 'Statue of Unity & Tourism Development Authority', shortName: 'SOU / Tourism', color: 'rose' },
};

export const DEMO_USERS: UserProfile[] = [
  {
    id: 'usr-exec-1',
    name: 'Dr. Vikramaditya Sharma, IAS',
    email: 'v.sharma@gujarat.gov.in',
    role: 'GOVERNMENT_ADMIN',
    department: 'ADMIN',
    departmentName: 'General Administration & Executive Portfolio Oversight',
    designation: 'Principal Secretary (Infrastructure & Project Delivery)',
    avatar: 'VS',
    personaLabel: 'Government Administrator / IAS'
  },
  {
    id: 'usr-sou-1',
    name: 'Shri Harshavardhan Vaghela',
    email: 'h.vaghela@sou-tourism.gov.in',
    role: 'DEPARTMENT_OFFICER',
    department: 'TOURISM_SOU',
    departmentName: 'Statue of Unity & Tourism Authority',
    designation: 'Chief Executive Officer (SOU Tourism Authority)',
    avatar: 'HV',
    personaLabel: 'SOU Director'
  },
  {
    id: 'usr-pm-1',
    name: 'Er. Aarav Patel',
    email: 'aarav.patel@rnb.gujarat.gov.in',
    role: 'DEPARTMENT_OFFICER',
    department: 'TRANSPORT_HIGHWAYS',
    departmentName: 'Roads & Buildings Department (R&B)',
    designation: 'Executive Engineer & Highway Project Manager',
    avatar: 'AP',
    personaLabel: 'R&B Officer'
  },
  {
    id: 'usr-appr-rail',
    name: 'Smt. Meera Shah',
    email: 'meera.shah@railways.gov.in',
    role: 'DEPARTMENT_OFFICER',
    department: 'RAILWAYS',
    departmentName: 'Western Railway Coordination Division',
    designation: 'Chief Railway Safety & Clearance Officer',
    avatar: 'MS',
    personaLabel: 'Railway Officer'
  },
  {
    id: 'usr-contractor-1',
    name: 'Rohan Desai',
    email: 'rohan.desai@desai-infra.com',
    role: 'CONTRACTOR',
    department: 'TRANSPORT_HIGHWAYS',
    departmentName: 'Desai Heavy Civil & Highway Infrastructure Ltd.',
    designation: 'Lead EPC Contractor & Bidder',
    avatar: 'RD',
    personaLabel: 'Contractor'
  },
  {
    id: 'usr-field-1',
    name: 'Er. Kavya Mehta',
    email: 'kavya.mehta@rnb.gujarat.gov.in',
    role: 'FIELD_ENGINEER',
    department: 'TRANSPORT_HIGHWAYS',
    departmentName: 'Quality Control & Field Surveillance Wing',
    designation: 'Senior Infrastructure Quality Inspector',
    avatar: 'KM',
    personaLabel: 'Field Engineer'
  }
];

export const LIFECYCLE_STAGE_LABELS: Record<LifecycleStageKey, { label: string; short: string; phase: 'PLANNING' | 'EXECUTION' | 'OPERATION' | 'RETIREMENT' }> = {
  NEED: { label: 'Infrastructure Need Identification', short: 'Need', phase: 'PLANNING' },
  REQUESTED: { label: 'Inter-Dept Request Submitted', short: 'Requested', phase: 'PLANNING' },
  UNDER_REVIEW: { label: 'Technical & Feasibility Review', short: 'Review', phase: 'PLANNING' },
  FEASIBILITY: { label: 'DPR & Alignment Feasibility', short: 'Feasibility', phase: 'PLANNING' },
  PLAN: { label: 'Route Planning & Budget Sanction', short: 'Plan', phase: 'PLANNING' },
  DESIGN: { label: 'Detailed Engineering Design (DPR)', short: 'Design', phase: 'PLANNING' },
  APPROVALS_DEPENDENCIES: { label: 'Statutory Clearances & NOCs', short: 'Approvals & NOC', phase: 'PLANNING' },
  TENDER: { label: 'Tender Publication & Bidding', short: 'Tender', phase: 'EXECUTION' },
  PROCURE: { label: 'EPC Procurement & Tendering', short: 'Procure', phase: 'EXECUTION' },
  AWARDED: { label: 'Contract Awarded & Execution Order', short: 'Awarded', phase: 'EXECUTION' },
  BUILD_INSTALL: { label: 'Construction & Civil Works', short: 'Construction', phase: 'EXECUTION' },
  INSPECT_TEST: { label: 'Pre-Commissioning Quality & Safety Audit', short: 'Inspect/Test', phase: 'EXECUTION' },
  COMMISSION: { label: 'Public Handover & Commissioning', short: 'Commission', phase: 'EXECUTION' },
  OPERATE: { label: 'In-Service Operation', short: 'Operate', phase: 'OPERATION' },
  INSPECT_MONITOR: { label: 'Periodic Surveillance & Monitoring', short: 'Surveillance', phase: 'OPERATION' },
  MAINTAIN_REPAIR: { label: 'Maintenance & Rehabilitation', short: 'Maintain', phase: 'OPERATION' },
  UPGRADE_REHABILITATE: { label: 'Capacity Upgrade / Overhaul', short: 'Upgrade', phase: 'OPERATION' },
  REPLACE: { label: 'Asset Replacement', short: 'Replace', phase: 'RETIREMENT' },
  RETIRE: { label: 'Decommission & Retirement', short: 'Retire', phase: 'RETIREMENT' },
};

export const DEFAULT_PROJECT_LIFECYCLE: LifecycleTemplate = {
  id: 'template-sou-corridor',
  assetType: 'PROJECT',
  name: 'Highway & Tourism Connectivity Corridor Lifecycle',
  description: 'Multi-agency statutory NOC clearance, e-tendering, and construction lifecycle',
  stages: [
    { key: 'REQUESTED', label: '1. Inter-Dept Infrastructure Request', order: 1, description: 'Submitted by SOU / Tourism Authority' },
    { key: 'UNDER_REVIEW', label: '2. R&B Technical & Feasibility Review', order: 2, description: 'Route alignment and traffic density verification' },
    { key: 'APPROVALS_DEPENDENCIES', label: '3. Statutory Clearances & NOCs', order: 3, description: 'Western Railways Overpass NOC, Water utility shifting NOC, Power clearance' },
    { key: 'TENDER', label: '4. e-Tendering & Contractor Bidding', order: 4, description: 'Competitive EPC tender applications & technical evaluation' },
    { key: 'BUILD_INSTALL', label: '5. Civil Construction & ROB Overpass', order: 5, description: 'High-density pavement construction & bridge erection' },
    { key: 'INSPECT_TEST', label: '6. Field Quality Audit & Testing', order: 6, description: 'Pavement roughness, load deflection, and road safety audit' },
    { key: 'COMMISSION', label: '7. Commercial Handover & Opening', order: 7, description: 'Public traffic opening & asset handover' },
    { key: 'OPERATE', label: '8. Operational In-Service Surveillance', order: 8, description: 'Ongoing traffic operations and maintenance' }
  ]
};

export const ASSET_LIFECYCLE_TEMPLATES: Record<AssetType, LifecycleTemplate> = {
  ROAD: {
    id: 'template-road',
    assetType: 'ROAD',
    name: 'Highway / Road Lifecycle',
    description: 'Continuous structural surveillance, overlay and drainage lifecycle',
    stages: [
      { key: 'PLAN', label: 'Alignment & Geometric Planning', order: 1, description: 'Right of Way delineation' },
      { key: 'DESIGN', label: 'Pavement Design', order: 2, description: 'Flexible/Rigid structural design' },
      { key: 'APPROVALS_DEPENDENCIES', label: 'Clearance & Utilities NOC', order: 3, description: 'Utility shifting NOCs' },
      { key: 'BUILD_INSTALL', label: 'Sub-base & Surface Laying', order: 4, description: 'Bituminous concrete execution' },
      { key: 'INSPECT_TEST', label: 'Roughness & Deflection Testing', order: 5, description: 'BBD & IRI compliance' },
      { key: 'OPERATE', label: 'In-Service Operation', order: 6, description: 'Vehicular transit' },
      { key: 'INSPECT_MONITOR', label: 'Road Condition Surveillance', order: 7, description: 'Visual distress survey' },
      { key: 'MAINTAIN_REPAIR', label: 'Patchwork & Resurfacing', order: 8, description: 'Surface rehabilitation' },
      { key: 'UPGRADE_REHABILITATE', label: 'Lane Expansion / Overhaul', order: 9, description: 'Capacity enhancement' },
      { key: 'RETIRE', label: 'De-gazetting / Alignment Replaced', order: 10, description: 'Decommissioning' }
    ]
  },
  BRIDGE: {
    id: 'template-bridge',
    assetType: 'BRIDGE',
    name: 'Bridge / ROB / RUB Lifecycle',
    description: 'Structural safety, pier foundation, girder launching and railway block sanction lifecycle',
    stages: [
      { key: 'PLAN', label: 'Hydrological & Rail Span Survey', order: 1, description: 'Clearance envelope sizing' },
      { key: 'DESIGN', label: 'Composite Girder & Pier Design', order: 2, description: 'Structural load analysis' },
      { key: 'APPROVALS_DEPENDENCIES', label: 'CRS Railway Safety Sanction', order: 3, description: 'Railway Commissioner NOC' },
      { key: 'BUILD_INSTALL', label: 'Pier Piling & Girder Launching', order: 4, description: 'Heavy crane girder erection' },
      { key: 'INSPECT_TEST', label: 'Dynamic Load & Deflection Test', order: 5, description: 'Proof load testing' },
      { key: 'OPERATE', label: 'Open to Vehicular Traffic', order: 6, description: 'Continuous structural monitoring' },
      { key: 'MAINTAIN_REPAIR', label: 'Expansion Joint & Bearing Servicing', order: 7, description: 'Elastomeric pad replacement' }
    ]
  },
  RAILWAY_TRACK: {
    id: 'template-rail',
    assetType: 'RAILWAY_TRACK',
    name: 'Railway Track / Rail Infrastructure Lifecycle',
    description: 'High-safety track geometry surveillance and ultrasonic flaw detection',
    stages: [
      { key: 'PLAN', label: 'Track Alignment & Gradient Study', order: 1, description: 'Railway corridor route' },
      { key: 'DESIGN', label: 'Permanent Way & Signaling DPR', order: 2, description: 'Ballast, sleeper & OHE design' },
      { key: 'APPROVALS_DEPENDENCIES', label: 'CRS Statutory Safety Sanction', order: 3, description: 'Commissioner of Railway Safety approval' },
      { key: 'BUILD_INSTALL', label: 'Track Linking & Ballasting', order: 4, description: 'Sleepers & rails installation' },
      { key: 'INSPECT_TEST', label: 'Oscillograph Car & Speed Trial', order: 5, description: 'Track recording car dynamic test' },
      { key: 'OPERATE', label: 'Commercial Rail Transit', order: 6, description: 'Scheduled train operations' },
      { key: 'INSPECT_MONITOR', label: 'USFD & Track Geometry Surveillance', order: 7, description: 'Ultrasonic testing & laser track survey' },
      { key: 'MAINTAIN_REPAIR', label: 'Tamping, Deep Screening & Rail Grinding', order: 8, description: 'Mechanized maintenance' },
      { key: 'REPLACE', label: 'Track Renewal (CTR/TRR)', order: 9, description: 'Complete track renewal' }
    ]
  },
  WATER_PIPELINE: {
    id: 'template-water',
    assetType: 'WATER_PIPELINE',
    name: 'Bulk Water Trunk Pipeline Lifecycle',
    description: 'Hydraulic pressure testing, cathodic protection and non-revenue water surveillance',
    stages: [
      { key: 'PLAN', label: 'Hydraulic Gradient & Water Demand Plan', order: 1, description: 'Capacity sizing' },
      { key: 'DESIGN', label: 'Surge Analysis & Pipe Specification', order: 2, description: 'DI/MS wall thickness' },
      { key: 'APPROVALS_DEPENDENCIES', label: 'Road Crossing & Forest Clearances', order: 3, description: 'Utility corridor NOC' },
      { key: 'BUILD_INSTALL', label: 'Trenching, Laying & Jointing', order: 4, description: 'Pipe bed preparation and welding' },
      { key: 'INSPECT_TEST', label: 'Hydrostatic Pressure & Leak Testing', order: 5, description: '1.5x working pressure test' },
      { key: 'COMMISSION', label: 'Disinfection & Trunk Charging', order: 6, description: 'Chlorination and filling' },
      { key: 'OPERATE', label: 'Bulk Water Supply Service', order: 7, description: 'Continuous potable transmission' },
      { key: 'INSPECT_MONITOR', label: 'Acoustic Leak & Flow Audits', order: 8, description: 'SCADA flow balance verification' },
      { key: 'MAINTAIN_REPAIR', label: 'Valve Overhauls & Leak Sealing', order: 9, description: 'Sluice/air valve servicing' },
      { key: 'RETIRE', label: 'Line Decommissioning', order: 10, description: 'Safe abandonment or extraction' }
    ]
  },
  EV_CHARGER: {
    id: 'template-ev',
    assetType: 'EV_CHARGER',
    name: 'Fast EV Charging Station Lifecycle',
    description: 'High-frequency telemetry monitoring, electrical safety certification and cable maintenance',
    stages: [
      { key: 'PLAN', label: 'Grid Feasibility & Site Selection', order: 1, description: 'Transformer load estimation' },
      { key: 'DESIGN', label: 'Electrical Layout & Substation Hookup', order: 2, description: 'SLD and power factor design' },
      { key: 'APPROVALS_DEPENDENCIES', label: 'DISCOM Connection & CEIG Clearance', order: 3, description: 'Chief Electrical Inspectorate sanction' },
      { key: 'BUILD_INSTALL', label: 'Plinth Civil Work & Dispenser Mounting', order: 4, description: 'Cable trenching & charger anchoring' },
      { key: 'INSPECT_TEST', label: 'Earth Resistance & OCPP Protocol Testing', order: 5, description: 'Safety tripping and backend handshake' },
      { key: 'COMMISSION', label: 'Grid Energization & App Integration', order: 6, description: 'Public booking app listing' },
      { key: 'OPERATE', label: 'Public Charging Dispensation', order: 7, description: '24x7 active power dispensing' },
      { key: 'INSPECT_MONITOR', label: 'Telemetry Monitoring & Gun Wear Audit', order: 8, description: 'Connector pin and insulation check' },
      { key: 'MAINTAIN_REPAIR', label: 'Power Module & Cable Replacement', order: 9, description: 'Converter servicing & contactor cleaning' },
      { key: 'REPLACE', label: 'High-Power Next-Gen Upgrade', order: 10, description: 'CCS 350kW technology replacement' }
    ]
  },
  SCHOOL_BUILDING: {
    id: 'template-school',
    assetType: 'SCHOOL_BUILDING',
    name: 'Public School & Educational Infrastructure Lifecycle',
    description: 'Periodic structural stability audits, fire safety compliance and classroom upkeep',
    stages: [
      { key: 'PLAN', label: 'Student Demographic & Classroom Sizing', order: 1, description: 'Enrollment capacity plan' },
      { key: 'DESIGN', label: 'Architectural & Seismic Resistant Design', order: 2, description: 'NBC Zone compliant drawings' },
      { key: 'APPROVALS_DEPENDENCIES', label: 'Municipal Sanction & Fire NOC', order: 3, description: 'Town planning building approval' },
      { key: 'BUILD_INSTALL', label: 'RCC Frame & Finishing Construction', order: 4, description: 'Civil construction, plumbing & wiring' },
      { key: 'INSPECT_TEST', label: 'Structural Safety & Fire Drill Audit', order: 5, description: 'Occupancy fitness certificate' },
      { key: 'COMMISSION', label: 'Inauguration & Academic Handover', order: 6, description: 'Classroom deployment' },
      { key: 'OPERATE', label: 'Active Educational Institution', order: 7, description: 'Daily student occupancy' },
      { key: 'INSPECT_MONITOR', label: 'Annual Structural & Safety Audit', order: 8, description: 'Monsoon seepage & electrical check' },
      { key: 'MAINTAIN_REPAIR', label: 'Whitewash, Waterproofing & Repairs', order: 9, description: 'Summer break annual maintenance' },
      { key: 'UPGRADE_REHABILITATE', label: 'Smart Classroom & Lab Expansion', order: 10, description: 'Vertical floor expansion' }
    ]
  }
};
