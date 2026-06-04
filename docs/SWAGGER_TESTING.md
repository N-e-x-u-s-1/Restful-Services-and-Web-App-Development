# Swagger UI — test guide (titles, bodies & parameters)

Open **http://localhost:3001/api/docs**. Each row below uses the **same title** shown in Swagger (e.g. **List extinguishers**).

Copy-paste JSON: **[swagger-test-payloads.json](swagger-test-payloads.json)** (`endpoints[]` — each item has `title`, `method`, `path`, `body`, `query`, `pathParams`).

## Quick setup

1. **Login** — find **Login** under **Auth** → use body below → copy `token`.
2. **Authorize** — `Bearer YOUR_TOKEN_HERE`
3. **IDs** — run a **List …** endpoint first; copy `id` from the response into path params.

### Seed accounts

| Role      | Email              | Password        |
|-----------|--------------------|-----------------|
| Admin     | `admin@tzw.ltd`    | `Admin@123`     |
| Inspector | `inspector@tzw.ltd`| `Inspector@123` |

---

## Endpoint index (Swagger title → path)

| Swagger title | Method | Path |
|---------------|--------|------|
| Health check | GET | `/health` |
| Register a new user | POST | `/api/auth/register` |
| Login | POST | `/api/auth/login` |
| Logout | POST | `/api/auth/logout` |
| Verify email with OTP | POST | `/api/auth/verify-email` |
| Resend verification OTP | POST | `/api/auth/resend-otp` |
| Request password reset email | POST | `/api/auth/forgot-password` |
| Reset password with token | POST | `/api/auth/reset-password` |
| Get current user profile | GET | `/api/users/profile` |
| Update profile | PATCH | `/api/users/profile` |
| Change password | POST | `/api/users/change-password` |
| List all users (admin) | GET | `/api/users` |
| Update user role (admin) | PATCH | `/api/users/{id}/role` |
| Delete user (admin) | DELETE | `/api/users/{id}` |
| **List extinguishers** | **GET** | **`/api/extinguishers`** |
| Get extinguisher by ID | GET | `/api/extinguishers/{id}` |
| Register extinguisher (admin, inspector) | POST | `/api/extinguishers` |
| Update extinguisher (admin, inspector) | PUT | `/api/extinguishers/{id}` |
| Delete extinguisher (admin) | DELETE | `/api/extinguishers/{id}` |
| List inspections | GET | `/api/inspections` |
| Schedule inspection | POST | `/api/inspections` |
| Complete inspection (admin, inspector) | PATCH | `/api/inspections/{id}/complete` |
| Cancel inspection (admin, inspector) | DELETE | `/api/inspections/{id}` |
| List maintenance logs (admin, inspector) | GET | `/api/maintenance` |
| Log maintenance (admin, inspector) | POST | `/api/maintenance` |
| Dashboard stats | GET | `/api/reports/dashboard` |
| Inventory report (admin, inspector) | GET | `/api/reports/inventory` |
| Inspection report (admin, inspector) | GET | `/api/reports/inspections` |
| Compliance report (admin, inspector) | GET | `/api/reports/compliance` |
| Maintenance report (admin, inspector) | GET | `/api/reports/maintenance` |
| Export report as CSV or PDF | GET | `/api/reports/export/{type}/{format}` |
| Get user notifications | GET | `/api/notifications` |
| Unread notification count | GET | `/api/notifications/unread-count` |
| Mark all notifications as read | PATCH | `/api/notifications/read-all` |
| Mark notification as read | PATCH | `/api/notifications/{id}/read` |
| List activity log entries | GET | `/api/activity` |
| Export activity log as text | GET | `/api/activity/export` |
| Download on-disk activity log file (admin) | GET | `/api/activity/file` |

---

## Health

### Health check

`GET /health` · Auth: no · Body: none · Expected: **200**

---

## Auth

### Register a new user

`POST /api/auth/register` · Auth: no

```json
{
  "firstName": "Test",
  "lastName": "User",
  "email": "testuser@example.com",
  "password": "TestPass123"
}
```

Expected: **201** or **409**

### Login

`POST /api/auth/login` · Auth: no

```json
{
  "email": "admin@tzw.ltd",
  "password": "Admin@123"
}
```

Expected: **200** (`token`, `user`) · **403** if email not verified

### Logout (optional Bearer token for audit log)

`POST /api/auth/logout` · Body: none · Expected: **200**

### Verify email with OTP

`POST /api/auth/verify-email`

```json
{
  "email": "testuser@example.com",
  "otp": "123456"
}
```

### Resend verification OTP

`POST /api/auth/resend-otp`

```json
{
  "email": "testuser@example.com"
}
```

### Request password reset email

`POST /api/auth/forgot-password`

```json
{
  "email": "admin@tzw.ltd"
}
```

### Reset password with token

`POST /api/auth/reset-password`

```json
{
  "token": "paste-reset-token-from-email",
  "password": "NewSecurePass123"
}
```

---

## Users · Authorize required

### Get current user profile

`GET /api/users/profile` · Body: none · Expected: **200**

### Update profile

`PATCH /api/users/profile`

```json
{
  "firstName": "System",
  "lastName": "Administrator",
  "email": "admin@tzw.ltd"
}
```

### Change password

`POST /api/users/change-password`

```json
{
  "currentPassword": "Admin@123",
  "newPassword": "Admin@12345"
}
```

### List all users (admin)

`GET /api/users` · Body: none · Expected: **200** — copy `id` for role/delete

### Update user role (admin)

`PATCH /api/users/{id}/role` · Path: `id` = user UUID

```json
{
  "role": "inspector"
}
```

### Delete user (admin)

`DELETE /api/users/{id}` · Path: `id` = another user (not yourself) · Body: none

---

## Extinguishers · Authorize required

### List extinguishers

`GET /api/extinguishers` · Tag in Swagger: **Extinguishers**

**Query (optional — leave blank to return all):**

| Parameter | Example |
|-----------|---------|
| `status` | `Active` |
| `search` | `FE-2024` |

**Request body:** none  

**Expected:** **200** — array of extinguishers; copy any `id` for **Get extinguisher by ID**

---

### Get extinguisher by ID

`GET /api/extinguishers/{id}`

**Path:** `id` = UUID from **List extinguishers** (e.g. first item in the array)

**Request body:** none  

**Expected:** **200** (full object) · **404** (not found) · **400** (invalid UUID)

---

### Register extinguisher (admin, inspector)

`POST /api/extinguishers`

```json
{
  "serialNumber": "FE-TEST-999",
  "location": "Swagger Test - Room 101",
  "type": "CO2",
  "size": "5 lb",
  "installationDate": "2025-01-01",
  "expiryDate": "2029-01-01",
  "status": "Active"
}
```

Expected: **201** · **409** duplicate serial

### Update extinguisher (admin, inspector)

`PUT /api/extinguishers/{id}` · Path: `id` = UUID

```json
{
  "serialNumber": "FE-TEST-999",
  "location": "Swagger Test - Room 102 (updated)",
  "type": "CO2",
  "size": "9 lb",
  "installationDate": "2025-01-01",
  "expiryDate": "2029-06-01",
  "status": "Active"
}
```

### Delete extinguisher (admin)

`DELETE /api/extinguishers/{id}` · Path: `id` = UUID · Body: none

---

## Inspections · Authorize required

### List inspections

`GET /api/inspections` · Query optional: `status` = `Pending` | `Completed` · Body: none

### Schedule inspection

`POST /api/inspections` · Use `extinguisherId` from **List extinguishers**

```json
{
  "extinguisherId": "PASTE-EXTINGUISHER-UUID",
  "scheduledDate": "2026-07-15",
  "scheduledTime": "10:00",
  "inspectorId": null
}
```

### Complete inspection (admin, inspector)

`PATCH /api/inspections/{id}/complete`

```json
{
  "resultNotes": "Pressure OK. Tag replaced. Passed inspection."
}
```

Or `{}` if no notes.

### Cancel inspection (admin, inspector)

`DELETE /api/inspections/{id}` · Body: none

---

## Maintenance · Authorize required

### List maintenance logs (admin, inspector)

`GET /api/maintenance` · Query optional: `extinguisherId` · Body: none

### Log maintenance (admin, inspector)

`POST /api/maintenance`

```json
{
  "extinguisherId": "PASTE-EXTINGUISHER-UUID",
  "actionTaken": "Recharged cylinder and replaced hose",
  "maintenanceDate": "2026-06-01",
  "issuesIdentified": "Low pressure gauge reading",
  "notes": "Test entry from Swagger"
}
```

---

## Reports · Authorize required

### Dashboard stats

`GET /api/reports/dashboard` · Body: none

### Inventory report (admin, inspector)

`GET /api/reports/inventory` · Query optional: `period` = `daily` | `monthly` | `yearly`

### Inspection report (admin, inspector)

`GET /api/reports/inspections` · Body: none

### Compliance report (admin, inspector)

`GET /api/reports/compliance` · Body: none · Returns **expired extinguishers only** (`expiredCount`, `expired[]`)

### Maintenance report (admin, inspector)

`GET /api/reports/maintenance` · Body: none

### Export report as CSV or PDF (admin, inspector)

`GET /api/reports/export/{type}/{format}`

| Path `type` | Path `format` |
|-------------|---------------|
| `inventory` | `csv` |
| `compliance` | `pdf` |

Body: none

---

## Notifications · Authorize required

### Get user notifications

`GET /api/notifications` · Body: none

### Unread notification count

`GET /api/notifications/unread-count` · Body: none

### Mark all notifications as read

`PATCH /api/notifications/read-all` · Body: none

### Mark notification as read

`PATCH /api/notifications/{id}/read` · Path: `id` from notifications list · Body: none

---

## Activity · Authorize required

### List activity log entries

`GET /api/activity` · Query optional: `limit`, `category` · Body: none

### Export activity log as text (admin, inspector)

`GET /api/activity/export` · Body: none

### Download on-disk activity log file (admin)

`GET /api/activity/file` · Body: none

---

## Suggested test order

1. **Health check** → `GET /health`
2. **Login** → Authorize
3. **List extinguishers** → copy `id`
4. **Get extinguisher by ID**
5. **Get current user profile**
6. **Dashboard stats** · **Compliance report**
7. **Schedule inspection** → **Complete inspection**

```powershell
cd "c:\Users\Admin RCA\Desktop\RestFul T\backend"
npm run test:api
```
