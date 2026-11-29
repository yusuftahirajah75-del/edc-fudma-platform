# EDC FUDMA TECHNICAL MAINTENANCE & DEVOPS GUIDE

**Audience:** Platform Developers, Systems Administrators, DevOps Engineers  
**Official Slogan:** **"OUR SKILLS, YOUR SOLUTIONS."**  

---

## 1. RUNNING THE SYSTEM LOCALLY

The platform runs as two companion services in development:

### Terminal 1 — Start the Express Backend API (Port 5000)
```powershell
# Navigate to backend directory
cd "c:\Users\Web developer\Desktop\EDC\edc-fudma-platform\backend"

# Start the TypeScript development server with hot-reload
npm run dev
```
- **Port:** `http://localhost:5000`
- **Health Check:** `http://localhost:5000/api/v1/health`
- **Swagger Documentation:** `http://localhost:5000/api/docs`

### Terminal 2 — Start the React Frontend Application (Port 3000)
```powershell
# Navigate to frontend directory
cd "c:\Users\Web developer\Desktop\EDC\edc-fudma-platform\frontend"

# Start the Vite development server
npm run dev
```
- **Port:** `http://localhost:3000`
- **Proxy Configuration:** Vite automatically proxies `/api` and `/uploads` requests to `http://localhost:5000`.

---

## 2. ENVIRONMENT VARIABLES CONFIGURATION MATRIX

### Backend Environment Variables (`backend/.env`)
| Variable Key | Description | Development Default | Production Recommendation |
|---|---|---|---|
| `PORT` | HTTP port for Express server | `5000` | Provided by cloud host (e.g., Render `$PORT`) |
| `NODE_ENV` | Runtime environment | `development` | `production` |
| `API_PREFIX` | Base URI routing prefix | `/api/v1` | `/api/v1` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5432/edc_fudma_db` | Managed PostgreSQL URI with SSL (`sslmode=require`) |
| `JWT_ACCESS_SECRET` | Secret for signing access tokens | `edc_fudma_super_secret...` | 64-char cryptographically random hex string |
| `JWT_REFRESH_SECRET`| Secret for signing refresh tokens | `edc_fudma_super_secret...` | 64-char cryptographically random hex string |
| `COOKIE_SECRET` | Secret for signing HTTP cookies | `edc_fudma_cookie_secret...`| 64-char cryptographically random hex string |
| `FRONTEND_URL` | Allowed CORS frontend origin | `http://localhost:3000` | Production domain `https://edc.fudma.edu.ng` |
| `PAYSTACK_SECRET_KEY`| Paystack secret API key | `sk_test_placeholder...` | Real Paystack Live Secret Key (`sk_live_...`) |
| `PAYSTACK_PUBLIC_KEY`| Paystack public key | `pk_test_placeholder...` | Real Paystack Live Public Key (`pk_live_...`) |
| `UPLOAD_DIR` | Directory for uploaded media | `./uploads` | Sandboxed local disk or cloud bucket mount |

### Frontend Environment Variables (`frontend/.env`)
| Variable Key | Description | Value |
|---|---|---|
| `VITE_API_BASE_URL` | Base API endpoint for Axios | `/api/v1` (Proxied via Vite in dev; absolute in prod) |
| `VITE_EDC_NAME` | Official institution title | `"Entrepreneurship Development Centre, Federal University Dutsin-Ma"` |
| `VITE_EDC_SLOGAN` | Official university slogan | `"OUR SKILLS, YOUR SOLUTIONS."` |
| `VITE_EDC_LOCATION` | Physical campus address | `"Sports Complex Take Off Campus, Federal University Dutsin-Ma, Dutsin-Ma"` |
| `VITE_EDC_PHONE_PRIMARY`| Primary contact hotline | `"+234 803 695 2915"` |
| `VITE_EDC_PHONE_SECONDARY`| Secondary hotline | `"07040433707"` |
| `VITE_EDC_WHATSAPP` | Official WhatsApp number | `"2348036952915"` |

---

## 3. DATABASE MANAGEMENT & POSTGRESQL MIGRATIONS

### 3.1 Applying Schema Changes Safely
When modifying `backend/prisma/schema.prisma`:
```powershell
cd edc-fudma-platform\backend

# 1. Generate updated TypeScript Prisma Client types
npx prisma generate

# 2. In Development: Create and apply a migration
npx prisma migrate dev --name describe_your_changes

# 3. In Production: Apply pending migrations without resetting data
npx prisma migrate deploy
```
> [!WARNING]
> Never run `prisma migrate reset` in a staging or production environment, as this permanently drops all tables and data.

### 3.2 Database GUI with Prisma Studio
To inspect raw rows, view foreign keys, or edit settings visually:
```powershell
cd edc-fudma-platform\backend
npx prisma studio
```
Opens an interactive administrative database manager at `http://localhost:5555`.

### 3.3 Database Backup & Disaster Recovery Protocols
Automate daily backups using PostgreSQL native `pg_dump`:
```powershell
# Backup database to compressed SQL archive
pg_dump -U postgres -h localhost -d edc_fudma_db -F c -b -v -f "edc_fudma_backup_$(Get-Date -Format 'yyyyMMdd_HHmmss').dump"

# Restore database from backup archive
pg_restore -U postgres -h localhost -d edc_fudma_db -v "edc_fudma_backup_20261031.dump"
```

---

## 4. VERIFICATION & QUALITY ASSURANCE BEFORE DEPLOYMENT

Always run both test suites before committing or pushing changes to the repository:

```powershell
# 1. Run Backend Automated Integration Tests (38 tests)
cd edc-fudma-platform\backend
npm test

# 2. Verify Backend TypeScript Compilation (0 errors)
npm run build

# 3. Run Frontend Component & Unit Tests (10 tests)
cd edc-fudma-platform\frontend
npm test

# 4. Verify Frontend TypeScript Compilation (0 errors)
npx tsc --noEmit
```

---

## 5. DIAGNOSING & RESOLVING COMMON ERRORS

### Error 1: "Network Error" on Sign-In
- **Cause:** Backend server on port `5000` is offline or crashed.
- **Fix:** Open Terminal 1, navigate to `edc-fudma-platform/backend`, and run `npm run dev`. Verify output: `🚀 EDC FUDMA BACKEND ENGINE SUCCESSFULLY STARTED on Port: 5000`.

### Error 2: "Port 5000 is Already in Use"
- **Cause:** A previous Node.js process is lingering in the background.
- **Fix:**
  ```powershell
  # Find process listening on port 5000
  netstat -ano | findstr :5000
  # Terminate process by PID (e.g., 14784)
  taskkill /PID 14784 /F
  ```

### Error 3: Database Connection Refused
- **Cause:** Local PostgreSQL service is stopped.
- **Fix:** Open Windows Services (`services.msc`) and start `postgresql-x64-18`, or run `net start postgresql-x64-18` in an elevated terminal.

