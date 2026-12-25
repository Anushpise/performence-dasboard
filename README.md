# NexOpps AgencyOS

**NexOpps AgencyOS** is a modern, SaaS-based, multi-tenant operating system purpose-built for performance marketing and digital marketing agencies.

It solves the 3 biggest problems performance agencies face:
1. **Unified Multi-Channel Lead Tracking**: Instant ingestion and attribution from Meta Ads, Google Ads, website forms, and REST webhooks.
2. **Client Reporting & White-Label Management**: Dedicated client logins, real-time ad spend, CPL & conversion dashboards, and automated on-demand PDF report generation.
3. **Lead Follow-Up Automation**: Automatic round-robin assignment, instant WhatsApp & email dispatch, follow-up SLA reminders, and missed lead alerts.

---

## 🚀 Key Features

### 1. Lead Management & Attribution
* **Multi-Source Capture**: Direct webhooks and form endpoints for Meta Lead Ads, Google Ads, website contact forms, and custom APIs.
* **Pipeline Telemetry**: Track quality (`HOT`, `WARM`, `COLD`), pipeline status (`NEW`, `QUALIFIED`, `CONTACTED`, `IN_PROGRESS`, `CONVERTED`, `LOST`), and UTM attribution (`utm_source`, `utm_campaign`, etc.).
* **Kanban & Table Views**: Interactive draggable/clickable pipeline cards and data table with multi-dimensional filtering.
* **Activity & Audit Trail**: Comprehensive drawer timeline logging call summaries, notes, WhatsApp messages, and status transitions.
* **Direct Actions**: 1-click WhatsApp messaging (`wa.me`), phone dialing, and follow-up scheduling.

### 2. Client Management & Executive Reporting
* **Multi-Client & Project Portfolios**: Manage clients, campaign assignments, budgets, and portal permissions.
* **White-Label Client Portal**: Dedicated portal login where clients see only their campaigns, leads, and ROAS with the agency's custom branding, logo, and colors.
* **Automated PDF Reports**: High-fidelity executive performance PDF generation powered by PDFKit ready to download and share.
* **Scheduled Reporting**: Weekly or monthly automated executive report dispatch to client stakeholders.

### 3. Lead Automation & SLA Rules Engine
* **Automated Round-Robin Assignment**: Intelligently routes incoming leads to the least-loaded sales representative.
* **Simulated WhatsApp & Email Dispatches**: Fires instant welcome messages and brochures upon lead capture.
* **Missed Lead SLA Alerts**: Flags leads not contacted within the 15-minute target SLA and displays priority alert banners across dashboards.
* **Visual Rule Builder**: Configure custom triggers (`LEAD_CREATED`, `STATUS_CHANGED`, `QUALITY_SCORE_HOT`) with configurable actions.

---

## 🛠️ Technical Stack

* **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide React, Recharts.
* **Backend**: Node.js, Express, TypeScript, Prisma ORM, JWT, Bcrypt, PDFKit.
* **Database**: PostgreSQL (Multi-tenant architecture with tenant isolation).
* **Security**: JWT authentication, role-based access control (RBAC), password hashing with bcrypt, masked external API secrets.
* **Integrations**: Meta Marketing API, Google Ads API, WhatsApp Business Cloud API, Inbound Webhooks.

---

## 👥 User Roles & Demo Accounts

All accounts use the password: `Password@123`

| Role | Email | Description |
| :--- | :--- | :--- |
| **Super Admin** | `admin@nexopps.io` | Master platform administrator with cross-tenant oversight. |
| **Agency Owner** | `owner@apexgrowth.io` | Full agency ownership, white-label settings, and revenue metrics. |
| **Agency Manager** | `manager@apexgrowth.io` | Client oversight, workflow automation rules, and campaign sync. |
| **Marketing Exec** | `marketing@apexgrowth.io` | Ad spend monitoring, campaign creation, and executive reports. |
| **Sales Exec** | `sales@apexgrowth.io` | Inbound pipeline closer, WhatsApp outreach, and SLA follow-ups. |
| **Client** | `client@starlight.io` | Dedicated client portal for *Starlight E-Commerce* showing live ROI. |

> **Pro-Tip**: Use the **"Viewing as: [Role]"** 1-click switcher in the top navigation bar to test each role's view instantly without manually re-logging in.

---

## 🌐 Quick Start

### 1. Start Backend Server
```bash
cd server
npm install
npx prisma db push
npm run seed
npm run dev
```
Backend runs at `http://localhost:5001`.

### 2. Start Frontend Client
```bash
cd client
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

---

## 📡 Webhook Lead Simulator

Test real-time lead ingestion from the UI by navigating to the **Integrations Hub** tab or firing a POST request:

```bash
POST http://localhost:5001/api/webhooks/simulate-lead
Content-Type: application/json

{
  "source": "META_ADS",
  "quality": "HOT",
  "firstName": "Sarah",
  "lastName": "Connor",
  "email": "sarah.connor@cyberdyne.io",
  "phone": "+1 (415) 555-8912",
  "company": "Cyberdyne Systems"
}
```
This will immediately create the lead in PostgreSQL, execute the round-robin assignment rule, dispatch a simulated WhatsApp template, and create an urgent 15-minute SLA follow-up task.
