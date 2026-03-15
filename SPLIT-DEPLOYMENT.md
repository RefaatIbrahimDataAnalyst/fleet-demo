# Split Deployment (Recommended): Frontend on Vercel + Backend on Render/Railway

This gives persistent data with minimal code changes.

## Architecture

- Frontend: Vercel (static HTML/CSS/JS)
- Backend API: Render or Railway (Node.js + SQLite on persistent disk, or Postgres later)
- Domain:
  - `fleet.yourcompany.com` -> Vercel
  - `api.fleet.yourcompany.com` -> Render/Railway backend

## 1) Deploy backend first (Render option)

### Render setup

1. Create Web Service from your repo.
2. Service root: `backend`.
3. Build command: `npm install`.
4. Start command: `npm start`.
5. Add a persistent disk (for SQLite), mount path for example `/var/data`.
6. Set env vars:
   - `DB_PATH=/var/data/fleet.db`
   - `PORT=10000` (Render provides port anyway)
   - `CORS_ORIGIN=https://fleet.yourcompany.com,https://www.fleet.yourcompany.com`
7. Deploy and test:
   - `https://<render-service>.onrender.com/api/health`

## 2) Point frontend to backend domain

This project now supports API base from localStorage or meta tag.

For immediate setup, open browser console on frontend and run:

```js
localStorage.setItem('fleetApiBase', 'https://api.fleet.yourcompany.com');
location.reload();
```

(For a permanent per-page config, add a meta tag: `<meta name="fleet-api-base" content="https://api.fleet.yourcompany.com">`.)

## 3) Deploy frontend on Vercel

1. In Vercel, import repository root (not `backend/`).
2. Deploy.
3. Verify:
   - `/login`
   - `/dashboard`

## 4) Domain setup

1. Vercel: add `fleet.yourcompany.com`.
2. Render/Railway: add `api.fleet.yourcompany.com` as custom domain.
3. DNS records:
   - `fleet` -> Vercel target
   - `api.fleet` -> Render/Railway target
4. Wait for SSL on both.

## 5) Security baseline

- Keep `CORS_ORIGIN` restricted to your frontend domains.
- Use HTTPS domains only.
- Rotate credentials if exposed during testing.
