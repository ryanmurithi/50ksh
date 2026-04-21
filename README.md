# ForecastKE – Kenya's Prediction Hub

Full-stack crowd forecasting platform. Users predict outcomes with virtual points; probabilities are derived from total points staked. No real money.

## Stack

- **Frontend:** Next.js 14 (App Router), TypeScript, TailwindCSS, Framer Motion, Recharts, Socket.io-client
- **Backend:** Node.js, Express, TypeScript, PostgreSQL (Prisma), JWT, Socket.io
- **Hosting:** Vercel (frontend), Railway/Render (backend + DB)

## Quick start

### 1. Database

Create a PostgreSQL database and set `DATABASE_URL` in `backend/.env`.

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env: DATABASE_URL, JWT_SECRET, FRONTEND_URL
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

Runs at http://localhost:4000.

### 3. Frontend

```bash
cd frontend
cp .env.local.example .env.local
# Edit .env.local: NEXT_PUBLIC_API_URL, NEXT_PUBLIC_SOCKET_URL
npm install
npm run dev
```

Runs at http://localhost:3000.

### 4. First admin user

Set a user to ADMIN in the database:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'your@email.com';
```

## Scripts

- **Monorepo root:** `npm run dev` – runs backend + frontend concurrently
- **Backend:** `npm run dev`, `npm run db:migrate`, `npm run db:studio`
- **Frontend:** `npm run dev`, `npm run build`

## Features

- Auth: register, login, JWT (cookie + header), profile
- Markets: list, trending, single, create/edit/resolve/delete (admin)
- Predictions: place (min 10 pts), probability from pool, payout on resolve
- Comments: threaded, image URL, emoji reactions
- Leaderboard: by points, accuracy, streak
- User profiles: stats, prediction history, activity chart
- Admin: users (ban), markets (resolve), stats
- Real-time: Socket.io for live probability on market page

## Env vars

**Backend (.env)**  
`DATABASE_URL`, `JWT_SECRET`, `PORT`, `FRONTEND_URL`, `CLOUDINARY_URL` (optional)

**Frontend (.env.local)**  
`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SOCKET_URL`
