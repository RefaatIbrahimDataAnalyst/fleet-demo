# Live Walkthrough: Fix 404 + Deploy on Vercel + Private Domain

Use this exact checklist while clicking in Vercel.

## A) Fix the current 404 NOT_FOUND

Most common reason: wrong project root or old deployment before `vercel.json` existed.

1. Open Vercel Dashboard -> your project.
2. Go to Settings -> General.
3. Confirm **Root Directory** is the repository root (the folder that contains `login.html`, `vercel.json`, and `api/`).
4. If Root Directory is `backend/`, change it to repository root and save.
5. Go to Deployments -> click **Redeploy** latest commit.
6. After deploy, test these URLs:
   - `/`
   - `/login`
   - `/login.html`
   - `/api/health`

Expected:
- `/` opens login page.
- `/api/health` returns JSON success.

## B) Vercel project settings (recommended)

1. Settings -> Environment Variables
2. Add:
   - `DB_PATH` = `/tmp/fleet.db` (demo only)
3. Redeploy.

## C) Connect your private domain

1. Settings -> Domains -> Add `fleet.yourcompany.com`.
2. Vercel shows required DNS records.
3. In your DNS provider, add exactly what Vercel asks:
   - usually CNAME `fleet` -> `cname.vercel-dns.com`
4. Wait for verification.
5. Confirm HTTPS shows as enabled.

## D) Quick troubleshooting if 404 persists

1. Confirm deployment contains files at root (`login.html`, `dashboard.html`).
2. Confirm [vercel.json](vercel.json) exists in project root.
3. Confirm no typo in domain path.
4. Check Functions tab for `api/index.js`.
5. If function missing, redeploy after pushing latest code.

## E) Local check before push

From repository root:

```bash
npm install
cd backend
npm install
npm start
```

Open `http://localhost:3000/login.html` and verify login/API work.
