# BAS Website (బొర్సు ఆత్మీయ సంస్థ)
Frontend (Telugu, `public/`) + Backend (Node/Express, `server.js`). Data: `data/db.json`, photos: `uploads/`.

## Run
    npm install
    npm start        # http://localhost:3000

Default admin: phone `admin`, password `admin123`.
**Before going live set:** `ADMIN_PHONE`, `ADMIN_PASS`, `JWT_SECRET` env variables (admin account is created on first start, so set them before the first run).
Example: `ADMIN_PASS=MyStrongPass JWT_SECRET=longrandomtext npm start`

## Notes
- Payments are DEMO only (no gateway). Records get a DEMO transaction ID.
- Backup = copy `data/` and `uploads/` folders.
- Deploy: any VPS / Render / Railway with Node 18+ (keep `data/` and `uploads/` on persistent disk).
- Full requirements: `docs/PROJECT_SPEC.md`
