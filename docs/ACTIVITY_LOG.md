# FSM Activity Log

FSM records **every important action** performed in the application so admins and inspectors can audit what happened and when.

## Where logs are stored

| Location | Description |
|----------|-------------|
| **Database** | Table `activity_logs` — queryable via API and shown on the **Activity** page |
| **Log file** | `backend/logs/activity.log` — one line per action, appended automatically |
| **Export** | **Activity** page → **Download log file** (admin/inspector) → `.txt` export from the database |

The log file is gitignored (`*.log`). It is created on the server the first time an action is logged.

### Log file line format

Each line uses pipe-separated fields:

```
2026-06-03T14:30:00.000Z | Jane Inspector | inspector | extinguisher | create | Registered extinguisher FE-2024-105 at Building C
```

Fields: **timestamp · user name · role · category · action · message**

---

## What gets logged

| Category | Actions | Examples |
|----------|---------|----------|
| **auth** | register, login, logout, verify_email, password_reset | Sign up, sign in, sign out, email verified |
| **extinguisher** | create, update, delete | Register, edit, or remove a unit |
| **inspection** | schedule, complete, cancel | Schedule or finish an inspection |
| **maintenance** | create | Log maintenance on a unit |
| **profile** | update, password_change | Profile or password updates |
| **user** | role_change, delete | Admin team changes |
| **report** | export | CSV/PDF export from Reports |

---

## Viewing activity in the app

1. Sign in as **admin** or **inspector** (or any role with **Activity** in the sidebar).
2. Open **Dashboard → Activity**.
3. Filter by category (All, Auth, Extinguishers, etc.).
4. Use **Download log file** to export up to 1,000 recent entries as a text file.

The bell **notifications** are separate (personal alerts). **Activity** is the full audit trail for the organization.

---

## API

| Method | Path | Access |
|--------|------|--------|
| GET | `/api/activity` | Authenticated — list recent logs (`?category=inspection&limit=100`) |
| GET | `/api/activity/export` | Admin, inspector — download text export |
| GET | `/api/activity/file` | Admin — read raw `activity.log` from disk |

Logout is logged when the client calls `POST /api/auth/logout` (the sidebar does this before clearing the session).

---

## After deployment

Run migration if the table is new:

```bash
cd backend
npm run db:migrate
```

Restart the API. New actions will appear immediately on the Activity page and in `backend/logs/activity.log`.

See also [WORKFLOW.md](./WORKFLOW.md) for how activity fits into the overall system.
