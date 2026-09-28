-- ============================================================================
-- PRAVI RESEARCH — INFRASTRUCTURE PROJECT & COORDINATION PLATFORM
-- POSTGRESQL SCHEMA FOR SUPABASE
-- 15 CORE TABLES WITH UUIDs, FOREIGN KEYS, TIMESTAMPS, CHECK CONSTRAINTS
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. ROLES TABLE
CREATE TABLE IF NOT EXISTS roles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. DEPARTMENTS TABLE
CREATE TABLE IF NOT EXISTS departments (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT 'blue',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role_id TEXT NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
  department_id TEXT NOT NULL REFERENCES departments(id) ON DELETE RESTRICT,
  designation TEXT NOT NULL,
  avatar TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. INFRASTRUCTURE REQUESTS TABLE
CREATE TABLE IF NOT EXISTS infrastructure_requests (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  requesting_department_id TEXT NOT NULL REFERENCES departments(id),
  requestor_id TEXT REFERENCES users(id),
  requestor_name TEXT NOT NULL,
  requestor_designation TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  contact_phone TEXT,
  category TEXT NOT NULL,
  asset_type TEXT NOT NULL,
  purpose TEXT NOT NULL,
  description TEXT NOT NULL,
  location JSONB NOT NULL,
  expected_scope TEXT,
  priority TEXT NOT NULL CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
  target_timeline TEXT,
  estimated_budget_inr NUMERIC(15, 2) NOT NULL,
  known_dependencies JSONB DEFAULT '[]'::jsonb,
  documents JSONB DEFAULT '[]'::jsonb,
  status TEXT NOT NULL CHECK (status IN ('DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'CONVERTED_TO_PROJECT')),
  converted_project_id TEXT,
  rejection_reason TEXT,
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. PROJECTS TABLE
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  sub_category TEXT,
  owner_department_id TEXT NOT NULL REFERENCES departments(id),
  project_manager TEXT NOT NULL,
  infrastructure_request_id TEXT REFERENCES infrastructure_requests(id),
  location JSONB NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED')),
  lifecycle_stage TEXT NOT NULL CHECK (lifecycle_stage IN (
    'PROPOSAL_INTAKE', 'FEASIBILITY_CLEARANCE', 'APPROVALS_DEPENDENCIES', 
    'PROCUREMENT_TENDER', 'EXECUTION_CONSTRUCTION', 'SURVEILLANCE_INSPECTION', 
    'OPERATIONAL_MAINTENANCE', 'DECOMMISSION_RENEWAL'
  )),
  health TEXT NOT NULL CHECK (health IN ('GOOD', 'NEEDS_ATTENTION', 'AT_RISK', 'CRITICAL')),
  estimated_budget_inr NUMERIC(15, 2) NOT NULL,
  spent_budget_inr NUMERIC(15, 2) DEFAULT 0,
  start_date DATE NOT NULL,
  target_completion_date DATE NOT NULL,
  actual_completion_date DATE,
  description TEXT NOT NULL,
  risk_level TEXT NOT NULL CHECK (risk_level IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
  risk_score INTEGER DEFAULT 0,
  linked_asset_ids JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. DEPENDENCIES TABLE
CREATE TABLE IF NOT EXISTS dependencies (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  required_department_id TEXT NOT NULL REFERENCES departments(id),
  target_date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('PENDING', 'IN_REVIEW', 'APPROVED', 'REJECTED')),
  blocker_status TEXT NOT NULL CHECK (blocker_status IN ('NON_BLOCKING', 'POTENTIAL_BLOCKER', 'BLOCKING')),
  approval_id TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. APPROVALS TABLE
CREATE TABLE IF NOT EXISTS approvals (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  dependency_id TEXT REFERENCES dependencies(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN (
    'RAILWAY_CLEARANCE', 'LAND_ACQUISITION', 'ENVIRONMENTAL_NOC', 'BUDGET_SANCTION', 
    'UTILITY_SHIFTING', 'TRAFFIC_DIVERSION', 'TECHNICAL_SANCTION', 'FIRE_SAFETY'
  )),
  requesting_department_id TEXT NOT NULL REFERENCES departments(id),
  approving_department_id TEXT NOT NULL REFERENCES departments(id),
  assigned_approver_id TEXT REFERENCES users(id),
  assigned_approver_name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'CONDITIONALLY_APPROVED')),
  condition_notes TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  reviewer_id TEXT REFERENCES users(id),
  reviewer_name TEXT,
  documents JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. TENDERS TABLE
CREATE TABLE IF NOT EXISTS tenders (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  issuing_department_id TEXT NOT NULL REFERENCES departments(id),
  scope_description TEXT NOT NULL,
  estimated_value_inr NUMERIC(15, 2) NOT NULL,
  earnest_money_deposit_inr NUMERIC(15, 2) NOT NULL,
  published_at TIMESTAMPTZ NOT NULL,
  submission_deadline TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL CHECK (status IN (
    'DRAFT', 'PUBLISHED', 'OPEN', 'APPLICATIONS_OPEN', 'UNDER_EVALUATION', 'AWARDED', 'CANCELLED'
  )),
  awarded_contractor_id TEXT,
  awarded_contractor_name TEXT,
  awarded_amount_inr NUMERIC(15, 2),
  awarded_at TIMESTAMPTZ,
  documents JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. TENDER APPLICATIONS TABLE
CREATE TABLE IF NOT EXISTS tender_applications (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  tender_id TEXT NOT NULL REFERENCES tenders(id) ON DELETE CASCADE,
  contractor_id TEXT NOT NULL,
  contractor_name TEXT NOT NULL,
  bid_amount_inr NUMERIC(15, 2) NOT NULL,
  technical_score NUMERIC(5, 2),
  financial_score NUMERIC(5, 2),
  composite_score NUMERIC(5, 2),
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status TEXT NOT NULL CHECK (status IN ('SUBMITTED', 'UNDER_REVIEW', 'SHORTLISTED', 'REJECTED', 'AWARDED')),
  proposal_summary TEXT NOT NULL,
  experience_years INTEGER NOT NULL,
  completion_time_months INTEGER NOT NULL,
  compliance_declared BOOLEAN DEFAULT TRUE,
  documents JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. INSPECTIONS TABLE
CREATE TABLE IF NOT EXISTS inspections (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  asset_id TEXT NOT NULL,
  asset_code TEXT NOT NULL,
  asset_name TEXT NOT NULL,
  inspector_id TEXT NOT NULL REFERENCES users(id),
  inspector_name TEXT NOT NULL,
  scheduled_date DATE NOT NULL,
  conducted_date DATE,
  type TEXT NOT NULL CHECK (type IN (
    'ROUTINE_SURVEILLANCE', 'SAFETY_AUDIT', 'DEFECT_INVESTIGATION', 
    'POST_WEATHER_CHECK', 'HANDOVER_VERIFICATION', 'ANNUAL_INTEGRITY'
  )),
  status TEXT NOT NULL CHECK (status IN ('SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'DEFECTS_FOUND', 'CANCELLED')),
  condition_rating TEXT CHECK (condition_rating IN ('EXCELLENT', 'GOOD', 'FAIR', 'POOR', 'CRITICAL')),
  structural_integrity_score INTEGER,
  defects_identified JSONB DEFAULT '[]'::jsonb,
  corrective_actions_required TEXT,
  follow_up_required BOOLEAN DEFAULT FALSE,
  photos JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. WORK ORDERS TABLE
CREATE TABLE IF NOT EXISTS work_orders (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  asset_id TEXT NOT NULL,
  asset_code TEXT NOT NULL,
  asset_name TEXT NOT NULL,
  inspection_id TEXT REFERENCES inspections(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  priority TEXT NOT NULL CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'EMERGENCY')),
  status TEXT NOT NULL CHECK (status IN ('OPEN', 'IN_PROGRESS', 'COMPLETED', 'VERIFIED', 'CANCELLED')),
  contractor_id TEXT NOT NULL,
  contractor_name TEXT NOT NULL,
  assigned_to TEXT NOT NULL,
  estimated_cost_inr NUMERIC(15, 2) NOT NULL,
  actual_cost_inr NUMERIC(15, 2),
  scheduled_start_date DATE NOT NULL,
  scheduled_end_date DATE NOT NULL,
  actual_completion_date TIMESTAMPTZ,
  contractor_notes TEXT,
  before_photos JSONB DEFAULT '[]'::jsonb,
  after_photos JSONB DEFAULT '[]'::jsonb,
  verified_by_id TEXT REFERENCES users(id),
  verified_by_name TEXT,
  verified_at TIMESTAMPTZ,
  verification_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. ASSETS TABLE
CREATE TABLE IF NOT EXISTS assets (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN (
    'ROAD', 'BRIDGE', 'WATER_PIPELINE', 'POWER_GRID', 'BUILDING', 
    'DRAINAGE', 'EV_STATION', 'TRAFFIC_SIGNAL'
  )),
  department_id TEXT NOT NULL REFERENCES departments(id),
  department_name TEXT NOT NULL,
  condition TEXT NOT NULL CHECK (condition IN ('EXCELLENT', 'GOOD', 'FAIR', 'POOR', 'CRITICAL')),
  status TEXT NOT NULL CHECK (status IN ('OPERATIONAL', 'MAINTENANCE_REQUIRED', 'UNDER_MAINTENANCE', 'DECOMMISSIONED')),
  lifecycle_stage TEXT NOT NULL CHECK (lifecycle_stage IN ('PLAN', 'DESIGN', 'BUILD', 'OPERATE', 'MAINTAIN', 'RENEW', 'REPLACE')),
  risk TEXT NOT NULL CHECK (risk IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
  risk_score INTEGER DEFAULT 0,
  health_score INTEGER DEFAULT 100,
  installation_date DATE NOT NULL,
  expected_lifespan_years INTEGER NOT NULL,
  estimated_value_inr NUMERIC(15, 2) NOT NULL,
  location JSONB NOT NULL,
  last_inspected_at TIMESTAMPTZ,
  next_inspection_due DATE NOT NULL,
  open_issues_count INTEGER DEFAULT 0,
  pending_work_orders_count INTEGER DEFAULT 0,
  primary_photo TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. DOCUMENTS TABLE
CREATE TABLE IF NOT EXISTS documents (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  size TEXT NOT NULL,
  url TEXT,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  uploaded_by TEXT,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  recipient_user_id TEXT REFERENCES users(id),
  recipient_role TEXT NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  related_entity_type TEXT NOT NULL,
  related_entity_id TEXT NOT NULL,
  link_url TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. AUDIT EVENTS TABLE
CREATE TABLE IF NOT EXISTS audit_events (
  id TEXT PRIMARY KEY,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actor_id TEXT NOT NULL,
  actor_name TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  entity_name TEXT NOT NULL,
  details TEXT NOT NULL,
  previous_state TEXT,
  new_state TEXT
);

-- 16. PROJECT ASSIGNMENTS TABLE (Role & Project Scope Mapping)
CREATE TABLE IF NOT EXISTS project_assignments (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_in_project TEXT NOT NULL CHECK (role_in_project IN (
    'LEAD_OFFICER', 'CLEARANCE_REVIEWER', 'CONTRACTOR_LEAD', 'FIELD_SUPERVISOR', 'AUDITOR'
  )),
  department_id TEXT NOT NULL REFERENCES departments(id),
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 17. TENDER EVALUATIONS TABLE (Separates Govt Evaluation from Contractor Bids)
CREATE TABLE IF NOT EXISTS tender_evaluations (
  id TEXT PRIMARY KEY,
  tender_id TEXT NOT NULL REFERENCES tenders(id) ON DELETE CASCADE,
  application_id TEXT NOT NULL REFERENCES tender_applications(id) ON DELETE CASCADE,
  contractor_id TEXT NOT NULL,
  contractor_name TEXT NOT NULL,
  evaluator_id TEXT NOT NULL REFERENCES users(id),
  evaluator_name TEXT NOT NULL,
  technical_score NUMERIC(5, 2) NOT NULL,
  financial_score NUMERIC(5, 2) NOT NULL,
  composite_score NUMERIC(5, 2) NOT NULL,
  recommendation TEXT NOT NULL CHECK (recommendation IN (
    'RECOMMENDED_FOR_AWARD', 'QUALIFIED', 'DISQUALIFIED'
  )),
  evaluation_notes TEXT NOT NULL,
  evaluated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_requests_code ON infrastructure_requests(code);
CREATE INDEX IF NOT EXISTS idx_projects_code ON projects(code);
CREATE INDEX IF NOT EXISTS idx_dependencies_project ON dependencies(project_id);
CREATE INDEX IF NOT EXISTS idx_approvals_project ON approvals(project_id);
CREATE INDEX IF NOT EXISTS idx_tenders_project ON tenders(project_id);
CREATE INDEX IF NOT EXISTS idx_inspections_asset ON inspections(asset_id);
CREATE INDEX IF NOT EXISTS idx_workorders_asset ON work_orders(asset_id);
CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON notifications(recipient_role, read);
CREATE INDEX IF NOT EXISTS idx_audit_entity ON audit_events(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_project_assignments_user ON project_assignments(user_id, project_id);
CREATE INDEX IF NOT EXISTS idx_tender_evaluations_tender ON tender_evaluations(tender_id);
