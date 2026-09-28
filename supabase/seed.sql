-- ============================================================================
-- PRAVI RESEARCH — SEED DATA FOR SUPABASE POSTGRESQL
-- GOLDEN PATH: STATUE OF UNITY 4-LANE EXPRESS CORRIDOR WITH RAILWAY CLEARANCE
-- ============================================================================

-- 1. ROLES (EXACTLY 4 CANONICAL APPLICATION ROLES)
INSERT INTO roles (id, name, description) VALUES
  ('GOVERNMENT_ADMIN', 'Government Administrator / IAS', 'Senior government executive overseeing overall infrastructure portfolio, budget variances, and executive decisions'),
  ('DEPARTMENT_OFFICER', 'Department Officer / Director', 'Nodal officer or department director managing requests, clearances, projects, or statutory actions for their department'),
  ('CONTRACTOR', 'Contractor / Bidder', 'EPC civil contractor bidding on tenders, executing site construction, and submitting completion evidence'),
  ('FIELD_ENGINEER', 'Field Engineer / Inspection Officer', 'On-site technical engineer performing quality audits, recording defects, creating work orders, and verifying rectifications')
ON CONFLICT (id) DO NOTHING;

-- 2. DEPARTMENTS
INSERT INTO departments (id, code, name, short_name, color) VALUES
  ('ADMIN', 'ADMIN', 'General Administration & Executive Portfolio Oversight', 'Govt Admin', 'slate'),
  ('TRANSPORT_HIGHWAYS', 'TRANSPORT_HIGHWAYS', 'Roads & Buildings Department (R&B)', 'R&B Dept', 'blue'),
  ('RAILWAYS', 'RAILWAYS', 'Western Railway Coordination Division', 'Railways', 'purple'),
  ('WATER_RESOURCES', 'WATER_RESOURCES', 'Urban Water & Sewerage Board', 'Water Resources', 'cyan'),
  ('POWER_ENERGY', 'POWER_ENERGY', 'State Electricity Transmission Co.', 'Electricity', 'amber'),
  ('TOURISM_SOU', 'TOURISM_SOU', 'Statue of Unity & Tourism Development Authority', 'SOU / Tourism', 'rose'),
  ('EDUCATION_INFRA', 'EDUCATION_INFRA', 'Public School Education Infrastructure', 'Education', 'indigo'),
  ('TRAFFIC_POLICE', 'TRAFFIC_POLICE', 'City Traffic Management Police', 'Traffic Police', 'orange'),
  ('REVENUE_LAND', 'REVENUE_LAND', 'Land Acquisition & Revenue Office', 'Land / Revenue', 'emerald')
ON CONFLICT (id) DO NOTHING;

-- 3. USERS (MAPPED TO THE 4 ROLES + DEPARTMENTS)
INSERT INTO users (id, name, email, role_id, department_id, designation, avatar) VALUES
  ('usr-exec-1', 'Dr. Vikramaditya Sharma, IAS', 'v.sharma@gujarat.gov.in', 'GOVERNMENT_ADMIN', 'ADMIN', 'Principal Secretary (Infrastructure & Project Delivery)', 'VS'),
  ('usr-sou-1', 'Shri Harshavardhan Vaghela', 'h.vaghela@sou-tourism.gov.in', 'DEPARTMENT_OFFICER', 'TOURISM_SOU', 'Chief Executive Officer (SOU Tourism Authority)', 'HV'),
  ('usr-pm-1', 'Er. Aarav Patel', 'aarav.patel@rnb.gujarat.gov.in', 'DEPARTMENT_OFFICER', 'TRANSPORT_HIGHWAYS', 'Executive Engineer & Highway Project Manager', 'AP'),
  ('usr-appr-rail', 'Smt. Meera Shah', 'meera.shah@railways.gov.in', 'DEPARTMENT_OFFICER', 'RAILWAYS', 'Chief Railway Safety & Clearance Officer', 'MS'),
  ('usr-contractor-1', 'Rohan Desai', 'rohan.desai@desai-infra.com', 'CONTRACTOR', 'TRANSPORT_HIGHWAYS', 'Lead EPC Contractor & Bidder', 'RD'),
  ('usr-field-1', 'Er. Kavya Mehta', 'kavya.mehta@rnb.gujarat.gov.in', 'FIELD_ENGINEER', 'TRANSPORT_HIGHWAYS', 'Senior Infrastructure Quality Inspector', 'KM')
ON CONFLICT (id) DO NOTHING;

-- 4. INFRASTRUCTURE REQUESTS
INSERT INTO infrastructure_requests (
  id, code, title, requesting_department_id, requestor_id, requestor_name, requestor_designation,
  contact_email, contact_phone, category, asset_type, purpose, description, location,
  expected_scope, priority, target_timeline, estimated_budget_inr, known_dependencies, documents,
  status, submitted_at
) VALUES (
  'req-sou-01',
  'REQ-2026-SOU-01',
  'Statue of Unity Express High-Speed Corridor Link',
  'TOURISM_SOU',
  'usr-sou-1',
  'Shri Harshavardhan Vaghela',
  'Chief Executive Officer (SOU Authority)',
  'h.vaghela@sou-tourism.gov.in',
  '+91 98250 11223',
  'TRANSPORT',
  'ROAD',
  'Seamless 4-lane high-speed vehicular connectivity between Vadodara Airport and Kevadia SOU Memorial Complex to handle peak tourist throughput.',
  'Construct a 28.4 km access-controlled 4-lane expressway connection with grade-separated railway overbridge (ROB) at Sabarmati-Kevadia rail section, integrated EV fast-charging stations, and smart corridor streetlighting.',
  '{"corridor": "Vadodara Outer Ring Road – Dabhoi Junction – Kevadia SOU Hub", "city": "Ekta Nagar / Kevadia", "state": "Gujarat", "coordinates": [21.8380, 73.7191]}'::jsonb,
  '28.4 km 4-lane dual carriageway, 1 major ROB over active Western Railway track, 3 culverts, 2 EV charging plazas.',
  'HIGH',
  '24 Months (Target Handover: Dec 2027)',
  3800000000,
  '["Western Railway Crossing Overbridge (ROB) Clearance", "Underground Water Pipeline Utility Shifting", "High-Tension 66kV Electrical Line Elevation", "Forest & Right-of-Way Land Sanction"]'::jsonb,
  '[{"id": "doc-req-1", "name": "SOU Tourism Influx & Traffic Feasibility Report.pdf", "size": "6.4 MB", "category": "FEASIBILITY"}, {"id": "doc-req-2", "name": "Preliminary Alignment Key Plan & Corridor Map.pdf", "size": "12.8 MB", "category": "CORRIDOR_MAP"}]'::jsonb,
  'SUBMITTED',
  '2026-09-25T10:00:00Z'
) ON CONFLICT (id) DO NOTHING;

-- 5. PROJECTS (GOLDEN PATH)
INSERT INTO projects (
  id, code, name, category, sub_category, owner_department_id, project_manager,
  infrastructure_request_id, location, status, lifecycle_stage, health,
  estimated_budget_inr, spent_budget_inr, start_date, target_completion_date,
  description, risk_level, risk_score, linked_asset_ids
) VALUES (
  'prj-sou-01',
  'PRJ-SOU-01',
  'Statue of Unity 4-Lane Express Corridor (Phase 1)',
  'TRANSPORT',
  'HIGHWAYS',
  'TRANSPORT_HIGHWAYS',
  'Er. Aarav Patel',
  'req-sou-01',
  '{"corridor": "Vadodara–Kevadia SOU Express Alignment", "city": "Ekta Nagar / Kevadia", "state": "Gujarat", "startCoordinates": [22.3072, 73.1812], "endCoordinates": [21.8380, 73.7191]}'::jsonb,
  'ACTIVE',
  'APPROVALS_DEPENDENCIES',
  'NEEDS_ATTENTION',
  3800000000,
  420000000,
  '2025-11-01',
  '2027-12-31',
  'High-density 4-lane tourism expressway upgrade featuring multi-modal Western Railway overpass bridge (ROB), underground utility ducts, and EV charging plazas.',
  'HIGH',
  72,
  '["ast-road-102", "ast-rail-44", "ast-water-204", "ast-ev-104"]'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- 6. DEPENDENCIES (Applicable only to this project)
INSERT INTO dependencies (
  id, code, project_id, title, description, required_department_id,
  target_date, status, blocker_status, approval_id, notes
) VALUES (
  'dep-rail-01',
  'DEP-WR-ROB-01',
  'prj-sou-01',
  'Western Railway Crossing Overbridge (ROB) Clearance',
  'Structural review and safety clearance required from Western Railway for constructing a 4-lane overbridge above active electrified track at km 48/2.',
  'RAILWAYS',
  '2026-10-15',
  'PENDING',
  'BLOCKING',
  'appr-rail-01',
  'Pending Western Railway Chief Safety Officer review. Foundation excavation cannot start within 30m of track center without NOC.'
),
(
  'dep-water-01',
  'DEP-WTR-SHF-01',
  'prj-sou-01',
  'Water Trunk Pipeline Shifting (600mm MS)',
  'Relocation of 600mm mild steel bulk water supply main running parallel to the new right-of-way between km 12.0 and km 14.5.',
  'WATER_RESOURCES',
  '2026-10-20',
  'PENDING',
  'POTENTIAL_BLOCKER',
  NULL,
  'Joint site inspection completed with Water Board engineers. Alignment estimate submitted.'
) ON CONFLICT (id) DO NOTHING;

-- 7. APPROVALS
INSERT INTO approvals (
  id, code, project_id, dependency_id, title, type,
  requesting_department_id, approving_department_id,
  assigned_approver_id, assigned_approver_name, status,
  submitted_at, documents
) VALUES (
  'appr-rail-01',
  'APP-2026-WR-001',
  'prj-sou-01',
  'dep-rail-01',
  'Western Railway Section Safety & ROB Structural Clearance',
  'RAILWAY_CLEARANCE',
  'TRANSPORT_HIGHWAYS',
  'RAILWAYS',
  'usr-appr-rail',
  'Smt. Meera Shah (Chief Railway Safety Officer)',
  'PENDING',
  '2026-09-20T11:00:00Z',
  '[{"id": "doc-app-1", "name": "General Arrangement Drawing (GAD) ROB-48.pdf", "size": "8.2 MB", "category": "TECHNICAL_DRAWING"}, {"id": "doc-app-2", "name": "Dynamic Load Simulation & Clearance Envelope Report.pdf", "size": "4.1 MB", "category": "SAFETY_REPORT"}]'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- 8. TENDERS
INSERT INTO tenders (
  id, code, project_id, title, issuing_department_id,
  scope_description, estimated_value_inr, earnest_money_deposit_inr,
  published_at, submission_deadline, status, documents
) VALUES (
  'tnd-sou-01',
  'TND-2026-SOU-HIGHWAY-01',
  'prj-sou-01',
  'EPC Tender: 28.4 km 4-Lane Carriageway & Overpass Package',
  'TRANSPORT_HIGHWAYS',
  'Engineering, Procurement and Construction (EPC) of 4-lane flexible/rigid dual pavement, grade separators, culverts, drainage networks, and safety installations.',
  2450000000,
  24500000,
  '2026-09-01T09:00:00Z',
  '2026-10-30T17:00:00Z',
  'APPLICATIONS_OPEN',
  '[{"id": "doc-tnd-1", "name": "Request For Proposal (RFP) & EPC Agreement.pdf", "size": "14.2 MB", "category": "RFP"}, {"id": "doc-tnd-2", "name": "Bill of Quantities (BOQ) Schedule A to H.xlsx", "size": "3.8 MB", "category": "BOQ"}]'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- 9. TENDER APPLICATIONS
INSERT INTO tender_applications (
  id, code, tender_id, contractor_id, contractor_name,
  bid_amount_inr, technical_score, financial_score, composite_score,
  status, proposal_summary, experience_years, completion_time_months,
  compliance_declared, documents
) VALUES (
  'app-tnd-01',
  'BID-2026-001',
  'tnd-sou-01',
  'usr-contractor-1',
  'Desai Heavy Civil & Highway Infrastructure Ltd.',
  2380000000,
  94.5,
  96.0,
  95.1,
  'SUBMITTED',
  'Full EPC bid proposal submitted with certified bank guarantee of INR 24.5M, Tier-1 slipform paver fleet deployment plan, and dedicated environmental mitigation officer.',
  18,
  22,
  TRUE,
  '[{"id": "doc-bid-1", "name": "Desai Infra Technical Qualification & Machinery Schedule.pdf", "size": "18.5 MB", "category": "TECHNICAL_BID"}, {"id": "doc-bid-2", "name": "EMD Bank Guarantee Stamp Verified.pdf", "size": "2.1 MB", "category": "EMD_GUARANTEE"}]'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- 10. ASSETS
INSERT INTO assets (
  id, code, name, type, department_id, department_name, condition, status, lifecycle_stage,
  risk, risk_score, health_score, installation_date, expected_lifespan_years,
  estimated_value_inr, location, next_inspection_due, primary_photo
) VALUES (
  'ast-road-102',
  'AST-RD-102',
  'Vadodara–Dabhoi Existing State Highway Pavement Section (km 12–28)',
  'ROAD',
  'TRANSPORT_HIGHWAYS',
  'Roads & Buildings Department (R&B)',
  'POOR',
  'MAINTENANCE_REQUIRED',
  'OPERATE',
  'HIGH',
  74,
  58,
  '2018-04-10',
  15,
  1200000000,
  '{"corridor": "SH-11 Corridor", "city": "Dabhoi / Vadodara", "state": "Gujarat", "coordinates": [22.1800, 73.4300]}'::jsonb,
  '2026-10-10',
  '/images/road.jpg'
),
(
  'ast-rail-44',
  'AST-RL-044',
  'Sabarmati-Kevadia Railway Intersection Span',
  'BRIDGE',
  'RAILWAYS',
  'Western Railway Coordination Division',
  'FAIR',
  'OPERATIONAL',
  'OPERATE',
  'MEDIUM',
  45,
  78,
  '2020-01-15',
  60,
  850000000,
  '{"corridor": "Western Railway Km 48/2", "city": "Kevadia", "state": "Gujarat", "coordinates": [21.8400, 73.7150]}'::jsonb,
  '2026-11-15',
  '/images/bridge.jpg'
) ON CONFLICT (id) DO NOTHING;

-- 11. INSPECTIONS
INSERT INTO inspections (
  id, code, asset_id, asset_code, asset_name, inspector_id, inspector_name,
  scheduled_date, conducted_date, type, status, condition_rating,
  structural_integrity_score, defects_identified, corrective_actions_required,
  follow_up_required, photos
) VALUES (
  'insp-101',
  'INSP-2026-089',
  'ast-road-102',
  'AST-RD-102',
  'Vadodara–Dabhoi Existing State Highway Pavement Section (km 12–28)',
  'usr-field-1',
  'Er. Kavya Mehta (Quality & Inspection)',
  '2026-09-22',
  '2026-09-22',
  'ROUTINE_SURVEILLANCE',
  'DEFECTS_FOUND',
  'POOR',
  58,
  '[{"id": "def-1", "severity": "HIGH", "type": "LONGITUDINAL_CRACKING", "location": "Km 16.4 Westbound Carriageway", "description": "Alligator cracking extending over 140 meters with 35mm rutting depths posing hydroplaning risks during monsoon.", "estimatedRemediationDays": 7}]'::jsonb,
  'Milling and hot-mix bituminous concrete resurfacing required prior to heavy traffic monsoon surges.',
  TRUE,
  '[{"id": "p-1", "url": "/demo/road-crack-evidence.jpg", "caption": "Deep fatigue cracking along wheel path at km 16.4"}]'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- 12. WORK ORDERS
INSERT INTO work_orders (
  id, code, asset_id, asset_code, asset_name, inspection_id,
  title, description, priority, status, contractor_id, contractor_name,
  assigned_to, estimated_cost_inr, scheduled_start_date, scheduled_end_date,
  before_photos
) VALUES (
  'wo-301',
  'WO-2026-042',
  'ast-road-102',
  'AST-RD-102',
  'Vadodara–Dabhoi Existing State Highway Pavement Section (km 12–28)',
  'insp-101',
  'Emergency Pavement Resurfacing & Rutting Rectification (km 16.2–16.8)',
  'Cold milling 50mm damaged surface course, tack coat application, and laying 50mm Bituminous Concrete (BC) Grade 1 with tack seal.',
  'HIGH',
  'IN_PROGRESS',
  'usr-contractor-1',
  'Desai Heavy Civil & Highway Infrastructure Ltd.',
  'Site Supervisor Vikram Solanki',
  4200000,
  '2026-09-24',
  '2026-10-02',
  '[{"id": "bp-1", "url": "/demo/road-crack-evidence.jpg", "caption": "Pre-repair rutting profile"}]'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- 13. NOTIFICATIONS
INSERT INTO notifications (
  id, recipient_user_id, recipient_role, type, title, message,
  related_entity_type, related_entity_id, link_url, read
) VALUES (
  'notif-1',
  'usr-appr-rail',
  'APPROVAL_OFFICER',
  'APPROVAL_REQUESTED',
  'Action Required: SOU ROB Clearance Application',
  'Roads & Buildings Department has submitted ROB General Arrangement Drawings (GAD) for Sabarmati-Kevadia rail section.',
  'APPROVAL',
  'appr-rail-01',
  '/portal/approvals',
  FALSE
),
(
  'notif-2',
  'usr-pm-1',
  'PROJECT_MANAGER',
  'DEPENDENCY_BLOCKED',
  'Blocker Alert: Western Railway NOC Pending',
  'Corridor construction foundation milestone is held pending Railway Clearance NOC sign-off.',
  'DEPENDENCY',
  'dep-rail-01',
  '/portal/dependencies',
  FALSE
) ON CONFLICT (id) DO NOTHING;

-- 14. AUDIT EVENTS
INSERT INTO audit_events (
  id, timestamp, actor_id, actor_name, actor_role, action,
  entity_type, entity_id, entity_name, details, previous_state, new_state
) VALUES (
  'aud-01',
  '2026-09-25T10:00:00Z',
  'usr-sou-1',
  'Shri Harshavardhan Vaghela',
  'SOU_HEAD',
  'REQUEST_SUBMITTED',
  'INFRASTRUCTURE_REQUEST',
  'req-sou-01',
  'REQ-2026-SOU-01',
  'Infrastructure proposal submitted for inter-departmental review and budget sanction.',
  'DRAFT',
  'SUBMITTED'
),
(
  'aud-02',
  '2026-09-26T14:30:00Z',
  'usr-pm-1',
  'Er. Aarav Patel',
  'PROJECT_MANAGER',
  'APPROVAL_REQUESTED',
  'APPROVAL',
  'appr-rail-01',
  'APP-2026-WR-001',
  'Statutory railway safety approval application dispatched to Western Railway Coordination Division.',
  'DRAFT',
  'PENDING'
) ON CONFLICT (id) DO NOTHING;

-- 15. PROJECT ASSIGNMENTS
INSERT INTO project_assignments (
  id, project_id, user_id, role_in_project, department_id, assigned_at
) VALUES (
  'pa-01',
  'prj-sou-01',
  'usr-pm-1',
  'LEAD_OFFICER',
  'TRANSPORT_HIGHWAYS',
  '2025-11-01T09:00:00Z'
),
(
  'pa-02',
  'prj-sou-01',
  'usr-appr-rail',
  'CLEARANCE_REVIEWER',
  'RAILWAYS',
  '2025-11-15T10:00:00Z'
),
(
  'pa-03',
  'prj-sou-01',
  'usr-contractor-1',
  'CONTRACTOR_LEAD',
  'TRANSPORT_HIGHWAYS',
  '2026-09-01T11:00:00Z'
),
(
  'pa-04',
  'prj-sou-01',
  'usr-field-1',
  'FIELD_SUPERVISOR',
  'TRANSPORT_HIGHWAYS',
  '2026-09-10T09:30:00Z'
) ON CONFLICT (id) DO NOTHING;

-- 16. TENDER EVALUATIONS (Government Internal Evaluation Record)
INSERT INTO tender_evaluations (
  id, tender_id, application_id, contractor_id, contractor_name,
  evaluator_id, evaluator_name, technical_score, financial_score, composite_score,
  recommendation, evaluation_notes, evaluated_at
) VALUES (
  'te-01',
  'tnd-sou-01',
  'app-tnd-01',
  'usr-contractor-1',
  'Desai Heavy Civil & Highway Infrastructure Ltd.',
  'usr-exec-1',
  'Dr. Vikramaditya Sharma, IAS',
  94.50,
  96.00,
  95.10,
  'RECOMMENDED_FOR_AWARD',
  'Evaluation committee confirms Tier-1 slipform machinery compliance, verified bank guarantee, and competitive bid within 3% of engineer estimate.',
  '2026-09-27T16:00:00Z'
) ON CONFLICT (id) DO NOTHING;
