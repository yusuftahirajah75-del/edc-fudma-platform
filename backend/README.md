# EDC FUDMA Backend Engine
## Commerce, Custom Orders, Production Workflow, Payments & RBAC API

**Institution:** Entrepreneurship Development Centre (EDC), Federal University Dutsin-Ma (FUDMA) Branch  
**Official Slogan:** **OUR SKILLS, YOUR SOLUTIONS.**

---

## 1. Overview
The EDC FUDMA backend is a modular Node.js + Express + TypeScript + Prisma ORM service backed by PostgreSQL. It powers all 7 EDC business units (`TAILORING`, `BAKERY`, `HAIR_MAKING`, `PRINTING`, `PASSPORT`, `SHOE_BAG`, `BEDDING`) with:
- Dual-mode JWT authentication (`Authorization: Bearer <token>` + HTTP-only signed cookies with production `SameSite=None; Secure`)
- 8-role RBAC and unit-level access isolation (`requireRole`, `requireUnitAccess`)
- 35 normalized Prisma models using `Decimal(12, 2)` for all monetary fields
- ACID transaction boundaries for checkout, stock reservation, quotation acceptance, payment verification, and refunds
- Paystack API initialization, server-side verification, and HMAC-SHA512 idempotent webhook processing
- Resilient file upload handling with MIME/size validation, access control, and PostgreSQL audit-backed self-healing for Render Free ephemeral disks

---

## 2. Environment Variables

Copy `.env.example` to `.env` for local development:

```bash
cp .env.example .env
```

Never commit `.env` or secret keys to Git.

| Variable | Required | Description |
| :--- | :---: | :--- |
| `NODE_ENV` | Yes | `development`, `test`, or `production` |
| `PORT` | Yes | HTTP server port (`5000` locally, `10000` on Render) |
| `API_PREFIX` | Yes | API mount path (default: `/api/v1`) |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_ACCESS_SECRET` | Yes | Minimum 16-character secret for signing access tokens |
| `JWT_REFRESH_SECRET` | Yes | Minimum 16-character secret for signing refresh tokens |
| `JWT_ACCESS_EXPIRATION` | No | Access token lifetime (default: `7d`) |
| `JWT_REFRESH_EXPIRATION` | No | Refresh token lifetime (default: `7d`) |
| `COOKIE_SECRET` | Yes | Minimum 16-character secret for signing HTTP-only cookies |
| `FRONTEND_URL` | Yes | Deployed frontend URL(s) for CORS & Paystack callbacks |
| `CORS_ORIGIN` | Yes | Comma-separated allowed frontend origin(s) |
| `PAYSTACK_SECRET_KEY` | Yes | Paystack secret key (server-side only) |
| `PAYSTACK_PUBLIC_KEY` | Yes | Paystack public key |
| `PAYSTACK_WEBHOOK_SECRET` | Yes | Paystack webhook HMAC-SHA512 secret |
| `UPLOAD_DIR` | No | Local upload folder (default: `./uploads`) |
| `MAX_FILE_SIZE_MB` | No | Max upload size in MB (default: `10`) |

---

## 3. Database Migrations & Seeding

### Production Migration Deployment (Safe, Non-Destructive)
```bash
npx prisma generate
npx prisma migrate deploy
```
> **Warning:** Never run `prisma migrate reset` or `prisma db push --force-reset` against production databases.

### Seeding Official 7 Units, Catalog & Default Accounts
```bash
npm run seed
```

### Bootstrapping Initial Super Administrator
```bash
ADMIN_BOOTSTRAP_EMAIL="director.edc@fudma.edu.ng" \
ADMIN_BOOTSTRAP_NAME="EDC FUDMA Director" \
npm run bootstrap:admin
```

---

## 4. Build, Run & Test Scripts

```bash
# Install dependencies
npm install

# Run in development watch mode
npm run dev

# Compile TypeScript to ./dist
npm run build

# Start compiled production server
npm start

# Execute Jest + Supertest automated API test suites
npm test
```

