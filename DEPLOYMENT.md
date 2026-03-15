# Deployment Guide

This project can be deployed on Vercel with a free domain and connected to your private domain.

## Important Note About Database on Vercel

This backend currently uses SQLite. On Vercel Serverless, local files are not persistent between invocations.

- For demo/testing: this project now auto-uses `/tmp/fleet.db` on Vercel.
- Optional: you can still set `DB_PATH=/tmp/fleet.db` explicitly.
- For production: move to a managed database (for example Postgres on Neon/Supabase/Railway).

If you keep SQLite on Vercel, your data may reset after cold starts or redeployments.

## 1) Deploy To Vercel Free Domain

1. Push this repository to GitHub.
2. Go to Vercel Dashboard > Add New > Project.
3. Import the GitHub repository.
4. Keep root directory as repository root.
5. Optional Environment Variables:
   - `DB_PATH=/tmp/fleet.db`
   - `PORT=3000` (optional, not required by Vercel, but harmless)
6. Deploy.

After deploy, Vercel gives you a free domain like:

- `https://your-project-name.vercel.app`

### What was added for Vercel

- `vercel.json`: rewrites `/api/*` to serverless API and `/` to `login.html`
- `api/index.js`: Vercel serverless entry point
- root `package.json`: dependencies needed for serverless build

## 2) Connect Your Private Domain (On Vercel)

1. Open your project in Vercel.
2. Go to Settings > Domains.
3. Add your private domain (example: `fleet.yourcompany.com`).
4. In your DNS provider, add records exactly as Vercel requests:
   - Usually CNAME for subdomain: `fleet` -> `cname.vercel-dns.com`
   - Or A record for apex domain if requested by Vercel
5. Wait for DNS propagation.
6. Confirm domain status becomes Valid in Vercel.

Vercel automatically provisions HTTPS certificates.

## 3) Recommended Production Setup

For production reliability with your private domain:

1. Keep frontend on Vercel.
2. Deploy backend on a service with persistent disk or managed DB (Railway/Render/Fly.io).
3. Set `EXTERNAL_API_BASE=https://api.yourdomain.com` in Vercel project environment variables.
4. Redeploy Vercel. All `/api/*` calls are then proxied to your persistent backend automatically.
5. Optional: later migrate SQLite to Postgres for scale.

### Render Quick Setup (persistent SQLite)

1. Push this repo (includes `render.yaml`).
2. In Render, create Blueprint from repo.
3. Set `CORS_ORIGIN=https://your-vercel-domain.vercel.app,https://fleet.yourcompany.com`.
4. Deploy and copy backend URL (for example `https://vehicle-fleet-api.onrender.com`).
5. In Vercel, set:
   - `EXTERNAL_API_BASE=https://vehicle-fleet-api.onrender.com`
6. Redeploy Vercel.

## 4) CLI Alternative

If you prefer CLI:

1. Install Vercel CLI: `npm i -g vercel`
2. From repository root: `vercel`
3. For production deploy: `vercel --prod`
4. Add domain via CLI: `vercel domains add fleet.yourcompany.com`

## 5) Post-Deploy Checks

- Open `/login.html` and sign in.
- Check API health:
  - `/api/health`
- Create one vehicle and refresh to verify current data behavior.

If data disappears, that confirms the expected non-persistent SQLite behavior on Vercel.
