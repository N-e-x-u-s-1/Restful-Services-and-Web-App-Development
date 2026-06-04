# FSM — Fire Extinguisher Management System

RESTful microservices system for **TZW LTD** to manage fire safety equipment across commercial facilities.

## Stack

- **Frontend:** React 18 + Vite (TypeScript, Tailwind, React Router)
- **Backend:** Node.js, Express
- **Database:** PostgreSQL
- **Auth:** JWT + RBAC (admin, inspector, user)
- **Email:** Gmail SMTP (FSM app)
- **API Docs:** Swagger at `/api/docs`

## Quick start

### 1. Database

Ensure PostgreSQL is running. Default credentials in `backend/.env`:

- User: `postgres`
- Password: `postgres`
- Database: `fsm_db` (created automatically)

```bash
cd backend
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

API: http://localhost:3001  
Swagger: http://localhost:3001/api/docs

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:3000

Set `VITE_MOCK_AUTH=false` in `frontend/.env` (already configured).

### Seed accounts

| Email | Password | Role | Access |
|-------|----------|------|--------|
| admin@tzw.ltd | Admin@123 | admin | Full system access |
| inspector@tzw.ltd | Inspector@123 | inspector | Inspections, maintenance, reports |
| (register) | — | user | View inventory, schedule inspections |

## Project structure

```
RestFul T/
├── backend/          # Express API + PostgreSQL
├── frontend/         # React + Vite dashboard
├── instruction.md    # Requirements specification
├── docs/ERD.md           # Entity relationship diagram
├── docs/WORKFLOW.md      # End-to-end system workflow and compliance guide
├── docs/ACTIVITY_LOG.md      # Audit log (DB + activity.log file + Activity page)
├── docs/DATABASE_EXPORT.md   # Backup and restore instructions
├── docs/SWAGGER_TESTING.md   # Swagger Try-it-out bodies and parameters
├── docs/swagger-test-payloads.json  # Copy-paste JSON for Swagger
└── database/                 # SQL exports (fsm_db_backup.sql)
```

## API overview

| Service | Base path |
|---------|-----------|
| Auth | `/api/auth` |
| Users | `/api/users` |
| Extinguishers | `/api/extinguishers` |
| Inspections | `/api/inspections` |
| Maintenance | `/api/maintenance` |
| Reports | `/api/reports` |
| Notifications | `/api/notifications` |
| Activity log | `/api/activity` |

Report export: `GET /api/reports/export/{type}/{format}` where `type` = inventory|inspections|compliance|maintenance and `format` = csv|pdf.

## Testing checklist

1. **Swagger** — Open http://localhost:3001/api/docs. Use **Authorize** with a JWT from login. Example request bodies: [docs/SWAGGER_TESTING.md](docs/SWAGGER_TESTING.md) and [docs/swagger-test-payloads.json](docs/swagger-test-payloads.json).
2. **Register / verify** — Sign up, enter OTP from email, then log in.
3. **Forgot password** — `/forgot-password` sends a link to `/reset-password?token=...`.
4. **Dashboard** — Charts and stats load from `/api/reports/*`; notification bell polls `/api/notifications`.
5. **Schedule inspection** — Creates in-app notifications for inspectors/admins and sends email alerts.

## Database export (handover / backup)

```bash
cd backend
npm run db:export
```

Writes **`database/fsm_db_backup.sql`**. Restore with `npm run db:restore`. See [docs/DATABASE_EXPORT.md](docs/DATABASE_EXPORT.md).
