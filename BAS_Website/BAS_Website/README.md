# BAS Website (బొర్సు ఆత్మీయ సంస్థ)
Frontend (Telugu, `public/`) + Backend (Node/Express, `server.js`, `seed.js`). Data: `data/db.json` (or Redis/KV on Vercel), photos: `uploads/`.

## Run Locally
    npm install
    npm start        # http://localhost:3000

### Default Seed Accounts
- **Admin:** phone `admin`, password `admin123`
- **Sample Approved Family Member:** phone `9848011111`, password `member123`
- **Sample Pending Member Request:** phone `9848022222` (appears in Admin Panel for approval)

**Before going live set:** `ADMIN_PHONE`, `ADMIN_PASS`, `JWT_SECRET` env variables.
For Vercel deployment, connect **Redis** (`REDIS_URL`) or **Upstash Redis / Vercel KV** (`KV_REST_API_URL`, `KV_REST_API_TOKEN`) so registrations and updates persist across serverless invocations.

## Notes
- Payments are DEMO only (no gateway). Records get a `DEMO` transaction ID.
- Backup = copy `data/` and `uploads/` folders.
- Full requirements: `docs/PROJECT_SPEC.md`
