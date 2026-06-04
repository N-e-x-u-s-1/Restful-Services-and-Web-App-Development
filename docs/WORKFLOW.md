# FSM System Workflow

This document describes how **TZW LTD’s Fire Extinguisher Management (FSM)** system works end to end: who does what, how data moves through the app, and how reports fit in.

For the database structure, see [ERD.md](./ERD.md).

---

## 1. System overview

FSM is a web application with:

| Layer | Technology | Purpose |
|--------|------------|---------|
| Frontend | React + Vite | Landing page, auth, dashboard |
| Backend | Node.js + Express | REST API, JWT auth, RBAC |
| Database | PostgreSQL | Users, extinguishers, inspections, maintenance, notifications |

```mermaid
flowchart LR
  subgraph users [People]
    Admin[Admin]
    Inspector[Inspector]
    User[Facility User]
  end
  subgraph app [FSM Application]
    UI[React Dashboard]
    API[Express API]
    DB[(PostgreSQL)]
  end
  Admin --> UI
  Inspector --> UI
  User --> UI
  UI --> API
  API --> DB
```

---

## 2. User roles and access

| Role | Typical person | Can do |
|------|----------------|--------|
| **admin** | System / safety manager | Everything: users, settings, full CRUD on extinguishers, reports, team management |
| **inspector** | Field inspector | Inspections, complete inspections, log maintenance, view/export reports |
| **user** | Facility staff | View inventory, schedule inspections (cannot delete units or manage team) |

Authorization is enforced with **JWT** tokens and **role-based checks** on each API route.

---

## 3. Authentication workflow

```mermaid
sequenceDiagram
  participant U as User
  participant FE as Frontend
  participant API as API
  participant DB as Database
  participant Mail as Email SMTP

  U->>FE: Sign up
  FE->>API: POST /api/auth/register
  API->>DB: Create user (unverified)
  API->>Mail: Send OTP
  U->>FE: Enter OTP
  FE->>API: POST /api/auth/verify-email
  API->>DB: Mark email_verified
  API->>FE: JWT + user profile

  U->>FE: Login
  FE->>API: POST /api/auth/login
  API->>DB: Validate credentials
  API->>FE: JWT (stored in sessionStorage)
  FE->>FE: Redirect to /dashboard
```

**Session behavior:** The token lives in **sessionStorage**, so closing the browser tab ends the session and the user must sign in again.

**Password recovery:** Forgot password → email link → reset password → login with toast confirmation.

---

## 4. Fire extinguisher lifecycle

Every unit in inventory has:

- **Serial number** (unique)
- **Location**, **type**, **size**
- **Installation date** and **expiry date**
- **Status** (operational state)

### Status values

| Status | Meaning |
|--------|---------|
| **Active** | In service; expiry date is in the future (or unit is otherwise compliant) |
| **Pending Inspection** | Scheduled or due for inspection |
| **Under Maintenance** | Being serviced, recharged, or repaired |
| **Expired** | Past expiry date or no longer compliant for use |
| **Decommissioned** | Removed from active duty (retired, scrapped, archived) |

```mermaid
stateDiagram-v2
  [*] --> Active: Register unit
  Active --> PendingInspection: Schedule inspection
  PendingInspection --> Active: Inspection OK
  Active --> UnderMaintenance: Service needed
  UnderMaintenance --> Active: Maintenance complete
  Active --> Expired: Past expiry_date
  Expired --> UnderMaintenance: Refurbish / recharge
  Active --> Decommissioned: Retire unit
  Expired --> Decommissioned: Dispose
  Decommissioned --> [*]
```

### Admin / authorized user actions

1. **Register** — `POST /api/extinguishers` (admin-level create permission).
2. **List / filter** — Dashboard **Extinguishers** page; filter by status or search serial/location.
3. **Update** — Edit fields or change status after inspection/maintenance.
4. **Delete** — Remove record (admin only).

---

## 5. Inspection workflow

```mermaid
sequenceDiagram
  participant Staff as User or Admin
  participant Insp as Inspector
  participant API as API
  participant DB as Database

  Staff->>API: POST /api/inspections (unit, date, time)
  API->>DB: Insert inspection (Pending)
  API->>DB: Create notifications for inspectors/admins

  Insp->>API: GET /api/inspections
  Insp->>API: PATCH /api/inspections/:id/complete
  API->>DB: status = Completed, completed_at set
```

**Steps in the UI:**

1. Go to **Inspections** → **Schedule inspection**.
2. Choose extinguisher, date, and time.
3. Inspectors see the job in the table; **Complete** marks it done.
4. Overdue items appear in **Reports → Inspections** when `scheduled_date` is before today and status is still **Pending**.

---

## 6. Maintenance workflow

```mermaid
flowchart TD
  A[Inspector opens Maintenance] --> B[Log maintenance modal]
  B --> C[Select unit, action, date]
  C --> D[Optional issues + notes]
  D --> E[POST /api/maintenance]
  E --> F[Row in maintenance_logs]
  F --> G[Unit status may stay or move to Under Maintenance / Active]
```

**Typical actions:** pressure check, recharge, hydrostatic test, seal replacement, annual service, repair.

Maintenance history feeds the **Maintenance report** and dashboard activity metrics.

---

## 7. Compliance — what it is and how FSM uses it

**Compliance** in FSM means: *“Are our fire extinguishers legally and operationally fit for use based on expiry and status?”*

The system does **not** replace your local fire code; it **tracks** the data you need to stay audit-ready:

- **Expiry dates** on each extinguisher
- **Status** (expired units are flagged for replacement)
- **Inspection and maintenance history** (supporting evidence)

### Compliance API (`GET /api/reports/compliance`)

The backend returns **expired extinguishers only**:

| Field | How it is computed |
|--------|---------------------|
| **expiredCount** | Count of units where `expiry_date < today` **or** `status = 'Expired'` |
| **expired** | Full list (serial, location, type, size, expiry, status) for the UI |

### Compliance report in the UI

On **Reports & Analytics**:

- **Compliance card** — shows the number of expired units.
- **Export CSV / PDF** — `GET /api/reports/export/compliance/{csv|pdf}` downloads **only expired** units (same filter as the API), with serial number, location, type, size, expiry date, and status.

**Who can view/export:** admin and inspector.

### Practical use

1. Review the compliance card for expired count.
2. Replace or decommission expired units.
3. Export PDF/CSV for audits (expired list only).

---

## 8. Other reports

| Report | Endpoint | What it shows |
|--------|----------|----------------|
| **Inventory** | `/api/reports/inventory` | Totals, counts by status and type, optional period filter |
| **Inspections** | `/api/reports/inspections` | Pending, completed, overdue counts + recent list |
| **Compliance** | `/api/reports/compliance` | Expired extinguishers only (see above) |
| **Maintenance** | `/api/reports/maintenance` | Recent logs and frequency per unit |

All support **CSV** and **PDF** export via `/api/reports/export/:type/:format`.

---

## 9. Activity log (audit trail)

Every major action is written to:

- **`activity_logs`** in PostgreSQL (shown on **Dashboard → Activity**)
- **`backend/logs/activity.log`** on the server (one line per action)

Logged events include sign-in/out, extinguisher CRUD, inspections, maintenance, profile changes, team updates, and report exports. See [ACTIVITY_LOG.md](./ACTIVITY_LOG.md) for the full list and export options.

---

## 10. Notifications

When inspections are scheduled (and for other system events), the **Notification** service:

- Writes rows to `notifications` for relevant users
- Can send email alerts (when SMTP is configured)

The **bell icon** in the dashboard polls `/api/notifications` for unread items.

---

## 11. Typical day for each role

### Admin

1. Log in → dashboard overview.
2. Review expired units on the compliance report.
3. Assign or confirm inspections; manage team roles on **Team**.
4. Export compliance or inventory report for records.
5. Adjust **Settings** (organization preferences).

### Inspector

1. Log in → check **Inspections** (pending/overdue).
2. Complete inspections in the field.
3. **Log maintenance** after service visits.
4. Export inspection or maintenance reports if needed.

### User (facility)

1. Log in → view **Extinguishers** and status.
2. **Schedule inspection** when a unit needs checking.
3. View **Activity** / notifications for updates.

---

## 12. Database seed data

After migration, run:

```bash
cd backend
npm run db:seed
```

This creates:

- `admin@tzw.ltd` / `Admin@123`
- `inspector@tzw.ltd` / `Inspector@123`
- **20 sample extinguishers** covering all five statuses (upsert by serial number — safe to re-run)
- Sample inspection and maintenance rows

Check inventory breakdown in the seed console output.

---

## 13. API map (quick reference)

| Area | Base path |
|------|-----------|
| Auth | `/api/auth` |
| Users / profile | `/api/users` |
| Extinguishers | `/api/extinguishers` |
| Inspections | `/api/inspections` |
| Maintenance | `/api/maintenance` |
| Reports | `/api/reports` |
| Notifications | `/api/notifications` |
| API docs | `/api/docs` (Swagger) |

---

## 14. End-to-end data flow summary

```mermaid
flowchart TB
  subgraph register [1. Register equipment]
    R1[Add extinguisher]
    R2[(fire_extinguishers)]
    R1 --> R2
  end
  subgraph operate [2. Operate and monitor]
    I1[Schedule inspection]
    I2[(inspections)]
    M1[Log maintenance]
    M2[(maintenance_logs)]
    I1 --> I2
    M1 --> M2
  end
  subgraph comply [3. Compliance and reporting]
    C1[Expiry + status rules]
    C2[Compliance report]
    C3[Export PDF/CSV]
    R2 --> C1
    C1 --> C2
    C2 --> C3
  end
  register --> operate
  operate --> comply
```

---

*TZW LTD · FSM Platform — inventory, inspections, maintenance, compliance, and reporting in one workflow.*
