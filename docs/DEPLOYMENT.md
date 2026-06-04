# Deployment Guide — FSM

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Gmail app password configured in `backend/.env`

## Production checklist

1. Set strong `JWT_SECRET` in `backend/.env`
2. Use production PostgreSQL credentials (`DB_PASSWORD`, etc.)
3. Set `FRONTEND_URL` to your deployed frontend URL (for CORS and password reset links)
4. Set `VITE_API_URL` in `frontend/.env` to your API URL
5. Run migrations: `npm run db:migrate` in `backend/`
6. Optional seed: `npm run db:seed`

## Run services

**Backend:**
```bash
cd backend
npm install
npm run db:migrate
npm start
```

**Frontend (React + Vite):**
```bash
cd frontend
npm install
npm run build
npm run preview   # or serve dist/ with any static host
```

Development:
```bash
npm run dev   # http://localhost:3000
```

## Database export

```bash
cd backend
npm run db:export    # writes database/fsm_db_backup.sql
npm run db:restore   # restore from that file
```

See [DATABASE_EXPORT.md](./DATABASE_EXPORT.md).

## Swagger

Open `http://<api-host>:3001/api/docs` for interactive API documentation.
