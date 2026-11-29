# EDC FUDMA PLATFORM — RENDER CLOUD DEPLOYMENT, MIGRATION, BACKUP & SECURITY GUIDE

**Institution:** Entrepreneurship Development Centre (EDC), Federal University Dutsin-Ma (FUDMA)  
**Official Slogan:** **OUR SKILLS, YOUR SOLUTIONS.**

---

## 1. Render Cloud Deployment Architecture

The platform is architected for zero-cost or production hosting on **Render** using three independent resources defined in [`render.yaml`](../render.yaml):

1. **Render Static Site (`edc-fudma-frontend`)** — Serves the compiled React 18 + Vite production bundle (`frontend/dist`) over Render's global CDN.
2. **Render Free Web Service (`edc-fudma-backend`)** — Runs the Node.js + Express + Prisma API engine (`backend/dist/index.js`).
3. **Render Free PostgreSQL (`edc-fudma-db`)** — Managed PostgreSQL 16+ database storing all 35 relational tables.

---

## 2. Exact Render Dashboard Configuration

You can deploy either automatically via **Render Blueprint (`New +` → `Blueprint` → select repository with `render.yaml`)** or manually using the exact settings below:

### A. PostgreSQL Database (`edc-fudma-db`)
- **Name:** `edc-fudma-db`
- **Database:** `edc_fudma_db`
- **User:** `edc_admin`
- **Region:** `Frankfurt (EU Central)` (or closest region)
- **Plan:** `Free`
- **Action after creation:** Copy the **Internal Database URL** (for the backend service in the same region) and **External Database URL** (if running migrations/seeds remotely).

### B. Backend Web Service (`edc-fudma-backend`)
- **Runtime:** `Node`
- **Root Directory:** `backend`
- **Build Command:** `npm install && npx prisma generate && npm run build`
- **Start Command:** `npx prisma migrate deploy && npm start`
- **Health Check Path:** `/api/v1/health`
- **Plan:** `Free`
- **Environment Variables:**
  - `NODE_ENV` = `production`
  - `PORT` = `10000`
  - `API_PREFIX` = `/api/v1`
  - `DATABASE_URL` = *(Internal Database URL from `edc-fudma-db`)*
  - `JWT_ACCESS_SECRET` = *(32+ char random cryptographic secret)*
  - `JWT_REFRESH_SECRET` = *(32+ char random cryptographic secret)*
  - `JWT_ACCESS_EXPIRATION` = `7d`
  - `JWT_REFRESH_EXPIRATION` = `7d`
  - `COOKIE_SECRET` = *(32+ char random cryptographic secret)*
  - `FRONTEND_URL` = `https://<your-frontend-subdomain>.onrender.com`
  - `CORS_ORIGIN` = `https://<your-frontend-subdomain>.onrender.com`
  - `PAYSTACK_BASE_URL` = `https://api.paystack.co`
  - `PAYSTACK_SECRET_KEY` = `sk_test_...` *(or authorized `sk_live_...`)*
  - `PAYSTACK_PUBLIC_KEY` = `pk_test_...` *(or authorized `pk_live_...`)*
  - `PAYSTACK_WEBHOOK_SECRET` = *(Your Paystack Webhook Secret)*

### C. Frontend Static Site (`edc-fudma-frontend`)
- **Root Directory:** `frontend`
- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `dist`
- **Environment Variables:**
  - `VITE_API_BASE_URL` = `https://<your-backend-subdomain>.onrender.com/api/v1`
  - `VITE_PAYSTACK_PUBLIC_KEY` = `pk_test_...`
- **Redirects / Rewrites Tab (SPA Fallback Routing):**
  - **Source:** `/*`
  - **Destination:** `/index.html`
  - **Action:** `Rewrite (200)`

---

## 3. Production Database Migration & Initial Seeding Procedure

### Step 1: Automated Schema Migrations
Every deployment of `edc-fudma-backend` executes:
```bash
npx prisma migrate deploy
```
This applies all pending SQL migrations in `backend/prisma/migrations/` (`20261031000000_init_edc_fudma_schema`) idempotently without ever dropping or resetting customer tables.

### Step 2: Seeding the 7 Official Business Units & Catalog
Once the first deployment succeeds, seed the 7 business units, categories, initial products, product images, and default accounts using either the Render Shell or locally against the Render External Database URL:
```bash
cd backend
DATABASE_URL="<RENDER_EXTERNAL_DATABASE_URL>" npm run seed
```

---

## 4. Database Backup & Disaster Recovery Instructions

Because Render Free PostgreSQL databases expire after their free retention period unless upgraded or backed up, perform regular encrypted logical backups using `pg_dump`:

### Creating a Full Compressed Database Backup
```bash
pg_dump --format=custom --no-acl --no-owner \
  --dbname="<RENDER_EXTERNAL_DATABASE_URL>" \
  --file="edc_fudma_backup_$(date +%Y%m%d_%H%M%S).dump"
```

### Restoring from a Backup
```bash
pg_restore --clean --if-exists --no-acl --no-owner \
  --dbname="<TARGET_DATABASE_URL>" \
  "edc_fudma_backup_YYYYMMDD_HHMMSS.dump"
```

---

## 5. Production Security Checklist

- [x] **No Secrets in Frontend:** Only `VITE_API_BASE_URL` and `VITE_PAYSTACK_PUBLIC_KEY` are exposed to the Vite bundle.
- [x] **No `.env` Committed:** `.gitignore` strictly excludes `.env`, `.env.*`, private keys, and upload directories.
- [x] **Cross-Origin Auth Hardened:** Express `trust proxy` enabled (`app.set('trust proxy', 1)`), `SameSite=None; Secure; HttpOnly` cookies in production, plus `Authorization: Bearer` header support.
- [x] **CORS Whitelist:** Restricts browser requests in production to `FRONTEND_URL`, `CORS_ORIGIN`, and authorized `.onrender.com` domains.
- [x] **Paystack Webhook Security:** Raw body HMAC-SHA512 signature verification (`x-paystack-signature`) and `PaymentEvent` idempotency deduplication.
- [x] **Non-Destructive Migrations:** `npx prisma migrate deploy` used in production; `migrate reset` and `--force-reset` are prohibited.
- [x] **Ephemeral Disk Resilience:** File uploads validate MIME type and 10MB limit, enforce role-based download checks, and self-heal small files from PostgreSQL if Render Free restarts the container.
