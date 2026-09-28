# PRAVI — Infrastructure Project & Coordination Platform

> **P**lanning, **R**eview, **A**pprovals, **V**erification & **I**nfrastructure Management  
> Enterprise Multi-Department Infrastructure Governance & Asset Lifecycle Coordination System

[![Next.js](https://img.shields.io/badge/Next.js-15.1-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8?logo=tailwind-css)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ecf8e?logo=supabase)](https://supabase.com/)

---

## 🏛️ Executive Summary

**PRAVI** is a mission-critical infrastructure coordination and project management system developed for state governments and regional statutory authorities. Designed to eliminate inter-departmental silos, bureaucratic clearance bottlenecks, and fragmented asset records, PRAVI automates the complete lifecycle:

$$\text{Request} \longrightarrow \text{Technical Review} \longrightarrow \text{Clearances} \longrightarrow \text{Tender} \longrightarrow \text{Award} \longrightarrow \text{Construction} \longrightarrow \text{Inspection} \longrightarrow \text{Asset Registry} \longrightarrow \text{Maintenance}$$

Unlike traditional monolithic tracking sheets or cosmetic dashboards, PRAVI is an **active, role-governed operational platform** backed by **Supabase PostgreSQL** as its single persistent source of truth, enforcing statutory dependencies, sealed commercial bidding, on-site inspection audits, and real-time financial tracking.

---

## 🌟 Key Capabilities

### 1. Inter-Departmental Dependency & Clearance Engine
- **Statutory Blockers**: Projects cannot arbitrarily skip phases; statutory dependencies (e.g., Western Railway Overpass Safety Sanction, Forest NOC, Utility Shifting) enforce approval gates before procurement or civil works proceed.
- **Cross-Agency Handshakes**: When the Statue of Unity Authority submits a corridor proposal, clearances are automatically routed to the Western Railway Division and Roads & Buildings (R&B) Department.

### 2. Sealed Competitive E-Tendering & Privacy Architecture
- **Strict Bid Isolation**: Competing contractors can only view their own submitted proposals and encrypted bid amounts.
- **Evaluator Access Control**: Tender evaluation summaries and competitor pricing remain strictly sealed from bidders and field staff until official award sign-off.
- **Automated Workflow Progression**: Awarding an approved bid automatically transitions the parent project into the execution and construction phase.

### 3. Field Quality Surveillance & Work Order Maintenance
- **Digital Inspection Audits**: Field engineers record condition ratings (`EXCELLENT` to `CRITICAL`), structural integrity scores, defect findings, and photographic evidence.
- **Closed-Loop Rectifications**: Detected defects automatically generate corrective work orders dispatched to EPC contractors. Upgrades require dual-signoff and post-rectification field verification before asset health scores are restored.

### 4. Live Multi-Persona Demo Switcher
Switch stakeholder perspectives instantly with zero logout latency via the top-right **Viewing As** control:
- 🏛️ **Government Administrator / IAS**: Portfolio health oversight, aggregate expenditure, overdue alerts, and inter-departmental blockages.
- 🏞️ **SOU Director / Tourism Authority**: Sponsoring agency view for corridor demand intake and status tracking.
- 🛣️ **R&B Executive Engineer**: Core project manager dashboard, stage progression, and tender contract awards.
- 🚆 **Railway Clearance Officer**: Statutory safety NOC review, drawing examination, and conditional clearance approvals.
- 🏗️ **Lead EPC Contractor**: Tender discovery, encrypted bid proposal submission, and maintenance execution notes.
- 👷 **Senior Field Engineer**: On-site structural inspections, defect logging, and maintenance verification.

---

## 🛠️ Architecture & Tech Stack

```mermaid
graph TD
  A[Client Browser / Next.js 15 UI] -->|REST API Requests| B[Next.js App Router API Layer]
  B -->|Role Auth & Tender Sanitizer| C[Server Security & Auth Engine]
  C -->|Typed Repository Facade| D[SupabaseService / DataStore]
  D -->|PostgreSQL Queries & Realtime| E[(Supabase PostgreSQL)]
  D -->|Multipart Binary Uploads| F[Supabase Storage: pravi-documents]
```

- **Frontend & Fullstack Framework**: [Next.js 15.1](https://nextjs.org/) (App Router with 49 static and server-rendered routes)
- **UI Components & Icons**: React 19, Tailwind CSS, Lucide React, Clsx, Tailwind-Merge
- **Primary Database**: [Supabase PostgreSQL](https://supabase.com/) with 16 relational tables, UUIDs, check constraints, foreign keys, and performant indexes
- **Object Storage**: Supabase Storage (`pravi-documents` bucket for feasibility studies, GAD drawings, and inspection photos)
- **No Mock Fallback**: Strict production database connectivity — all API routes fail loudly with informative diagnostics if Supabase is unreachable.

---

## 🗄️ Database Relational Schema

The PostgreSQL schema (`supabase/schema.sql`) implements 16 relational tables:

```
├── roles                     (Canonical roles: GOVERNMENT_ADMIN, DEPARTMENT_OFFICER, CONTRACTOR, FIELD_ENGINEER)
├── departments               (9 nodal agencies: ADMIN, TRANSPORT_HIGHWAYS, RAILWAYS, TOURISM_SOU, etc.)
├── users                     (Mapped officers, directors, contractors, and inspectors)
├── infrastructure_requests   (Intake proposals with priority, scope, budget, and coordinates)
├── projects                  (Core projects with lifecycle stage, risk scores, and expenditure)
├── dependencies              (Inter-departmental clearance milestones with BLOCKING status)
├── approvals                 (Statutory approvals with decision justification and condition notes)
├── tenders                   (E-tenders with estimated value, EMD, deadlines, and award status)
├── tender_applications       (Contractor bids, technical scores, and financial proposals)
├── tender_evaluations        (Government evaluation committees and award recommendations)
├── assets                    (Operational infrastructure registry with health scores and lifespan)
├── inspections               (Surveillance reports, condition ratings, and defect logs)
├── work_orders               (Maintenance orders with cost tracking, before/after photos)
├── documents                 (Uploaded project files, drawings, and certificates)
├── notifications             (Role-directed inbox alerts and actionable workflow links)
└── audit_events              (Immutable timeline audit trail tracking all governance actions)
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js**: v18.18+ or v20+ (Node v22+ recommended)
- **npm** or **pnpm**
- A **Supabase** project (cloud instance or local CLI)

### 2. Clone and Install Dependencies
```bash
git clone https://github.com/your-username/pravi-infrastructure-platform.git
cd pravi-infrastructure-platform
npm install
```

### 3. Configure Environment Variables
Create a `.env.local` file in the project root:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Optional Next.js Configuration
NODE_ENV=development
```

### 4. Initialize Database Schema & Seed Data
1. Navigate to the **SQL Editor** in your Supabase dashboard.
2. Run the script in [`supabase/schema.sql`](./supabase/schema.sql) to create the 16 core tables, constraints, and indexes.
3. Run the script in [`supabase/seed.sql`](./supabase/seed.sql) to seed the canonical golden-path dataset (Statue of Unity Express Corridor link, Western Railway clearance, assets, and users).

### 5. Run the Application
```bash
# Run development server
npm run dev

# Run production build & verify clean compilation
npm run build

# Start production server
npm start
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Verification & Audit Scripts

PRAVI includes automated TypeScript verification scripts under `scratch/`:

```bash
# 1. Verify direct Supabase initialization and measure roundtrip latency
npx tsx --env-file=.env.local scratch/prove-supabase-init.ts

# 2. Verify sealed tender privacy & access control (16 test assertions)
npx tsx --env-file=.env.local scratch/test-tender-privacy.ts

# 3. Test Supabase Storage document and photo uploads
npx tsx --env-file=.env.local scratch/test-storage-upload.ts

# 4. Run complete 11-step runtime persistence audit across all personas
npx tsx --env-file=.env.local scratch/verify-all-persistence.ts
```

---

## 🎯 Golden Path Walkthrough Guide

Follow these steps to demonstrate the end-to-end multi-stakeholder capability:

1. **Intake (`SOU Director`)**:
   - Switch persona to **SOU Director**.
   - Navigate to `/inter-departmental` and review `REQ-2026-SOU-01` (Statue of Unity Express Corridor).
2. **Review & Project Initiation (`R&B Officer`)**:
   - Switch persona to **R&B Officer**.
   - Open `/inter-departmental` and approve the request, converting it into active project `PRJ-SOU-01`.
   - Observe automatic seeding of the Western Railway crossing dependency and the EPC tender.
3. **Statutory Clearance (`Railway Officer`)**:
   - Switch persona to **Railway Officer**.
   - The top banner alerts you to 1 pending clearance.
   - Navigate to `/portal/approvals`, open `APP-2026-WR-001`, and click **Grant Statutory Clearance**.
   - The project's blocking dependency resolves immediately in Supabase PostgreSQL.
4. **Bidding & Award (`Contractor` &rarr; `R&B Officer`)**:
   - Switch persona to **Contractor**.
   - Open `/tenders`, find the active highway tender, and submit a sealed bid with proposed schedule.
   - Switch back to **R&B Officer**, review the submitted bids, and click **Award Contract**.
   - The project automatically advances to `EXECUTION_CONSTRUCTION`.
5. **Quality Audit & Rectification (`Field Engineer`)**:
   - Switch persona to **Field Engineer**.
   - Navigate to `/portal/assets/ast-road-102` (Asset 360).
   - Submit a condition inspection flagging pavement microcracking (`FAIR`).
   - Issue a corrective work order to the EPC contractor.
   - Once contractor logs completion, perform field sign-off to upgrade asset condition back to `GOOD`.
6. **Executive Oversight (`Government Administrator / IAS`)**:
   - Switch persona to **Government Administrator / IAS**.
   - View `/portal/projects` and summary KPI cards: aggregate budget variance, active bottlenecks, and overdue projects calculated directly from live database tables.

---

## 📋 API Reference

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/projects` | `GET` | List infrastructure projects with status and category filters |
| `/api/projects/[id]` | `GET`, `PATCH` | Fetch or update project details, linked assets, and approvals |
| `/api/projects/[id]/advance-stage` | `POST` | Advance lifecycle stage with dependency validation checks |
| `/api/requests` | `GET`, `POST` | Query or submit inter-departmental infrastructure requests |
| `/api/requests/[id]/convert-to-project` | `POST` | Authorize proposal and instantiate active project with dependencies |
| `/api/approvals` | `GET` | List statutory clearances by project, department, or status |
| `/api/approvals/[id]` | `GET`, `POST` | Review and decide clearance (`APPROVED`, `CONDITIONALLY_APPROVED`, `REJECTED`) |
| `/api/tenders` | `GET` | List active, open, and awarded tenders |
| `/api/tenders/[id]` | `GET` | Fetch tender details (sanitized according to authenticated persona) |
| `/api/tenders/[id]/apply` | `POST` | Submit contractor sealed commercial and technical proposal |
| `/api/tenders/[id]/award` | `POST` | Official tender award by authorized department project manager |
| `/api/assets` | `GET`, `POST` | Asset registry queries by department, condition, and risk |
| `/api/assets/[id]` | `GET`, `PATCH` | Comprehensive Asset 360 view with inspections and work orders |
| `/api/inspections` | `GET`, `POST` | Query surveillance records or submit on-site inspection findings |
| `/api/maintenance` | `GET`, `POST` | Query or create rectification work orders |
| `/api/maintenance/[id]` | `GET`, `PATCH` | Contractor completion or field engineer verification sign-off |
| `/api/upload` | `POST` | Multipart upload to Supabase Storage `pravi-documents` bucket |
| `/api/summary` | `GET` | Dynamic aggregate portfolio statistics from PostgreSQL tables |
| `/api/audit` | `GET` | Query governance timeline audit logs by entity and actor |

---

## 📄 License

This project is licensed under the Apache 2.0 License. See the [LICENSE](LICENSE) file for details.
