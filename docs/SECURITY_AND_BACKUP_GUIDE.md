# EDC FUDMA SECURITY, DATA PROTECTION & BACKUP POLICY

**Entity:** Entrepreneurship Development Centre (EDC), Federal University Dutsin-Ma (FUDMA)  
**Classification:** Institutional Commercial Software Security Architecture  
**Official Slogan:** **"OUR SKILLS, YOUR SOLUTIONS."**  

---

## 1. COMPREHENSIVE SECURITY DEFENSE ARCHITECTURE

```
[ Browser Client ]
       │  (HTTPS TLS 1.3 / SameSite=Lax / HttpOnly Cookies)
       ▼
[ Security Middleware Stack ]
       ├── Helmet (X-Content-Type-Options, CSP, HSTS, X-Frame-Options)
       ├── Express Rate Limiting (100 req/15min on auth; anti-brute force)
       ├── CORS Protection (Strict origin whitelist: localhost:3000, edc.fudma.edu.ng)
       └── Input Validation (Strict Zod Schema Sanitization)
       ▼
[ Authentication & Authorization Guard ]
       ├── Argon2id / Bcrypt (Salt rounds = 12, resistant to rainbow tables)
       ├── Dual JWT Architecture (Access token 1h; Refresh token 7d)
       └── Strict Unit Isolation (Staff limited strictly to assigned business units)
       ▼
[ Data Layer & Financial Integrity ]
       ├── PostgreSQL Normalized Schema (Cascade protection on financial data)
       ├── Decimal(12, 2) Storage (Eliminates floating-point rounding bugs)
       └── Immutable AuditLog Table (Every sensitive change requires audit rationale)
```

---

## 2. HOW CORE ASSETS ARE PROTECTED

### 2.1 Customer Accounts & Passwords
- **No Plaintext Passwords:** Passwords are hashed using `bcryptjs` with 12 salt rounds before hitting the database.
- **Complexity Enforced:** Passwords require a minimum of 8 characters, at least one uppercase letter, one lowercase letter, and one number.
- **Credential Storage:** User credentials are stored exclusively in the PostgreSQL database. Default administrator credentials are not hardcoded.

### 2.2 Session Security & Cookie Protection
- **No LocalStorage Token Leakage:** Authentication tokens (`access_token`, `refresh_token`) are delivered via HTTP-only, Signed Cookies.
- **XSS Immunity:** JavaScript running in the browser cannot read HTTP-only cookies, preventing session hijacking via malicious scripts.
- **CSRF Mitigation:** SameSite configuration (`SameSite=lax` in development; `SameSite=strict` in production) combined with CORS validation prevents unauthorized cross-site requests.

### 2.3 Uploaded File Protection
- **Storage Location:** Uploads are stored in a sandboxed directory (`backend/uploads/`) segregated from system code.
- **File Validation:** Multer middleware validates incoming files against an allowed MIME-type whitelist (Images: `jpeg`, `png`, `webp`; Documents: `pdf`, `ai`, `cdr`).
- **Filename Sanitization:** Files are renamed to cryptographically unique UUIDs upon receipt (e.g. `d3b07384-d113-4632.png`), eliminating directory traversal attacks (`../../`).
- **Size Caps:** Hard limit of 10MB enforced at both reverse proxy and application level.

### 2.4 Financial Records & Payment Integrity
- **Decimals for Monetary Values:** Prisma models use `Decimal(12, 2)` for prices, subtotals, and fees. Floating-point arithmetic (`0.1 + 0.2 = 0.30000000000000004`) is strictly forbidden.
- **Double-Entry Reconciliation:** Every payment transaction generates an immutable `PaymentEvent` log. 
- **Bank Transfer Verification:** Bank transfers remain in `PENDING` status until an authorized Finance Officer validates the credit in the university bank portal.

### 2.5 Staff Permissions & Unit Isolation
- **Unit Boundaries:** A manager assigned to the Tailoring Unit cannot approve Bakery cake requests or view Printing Unit design proofs.
- **Super Admin Oversight:** Privilege elevation and staff creation are restricted to users with the `SUPER_ADMIN` role.

---

## 3. AUDIT OF SECURITY WEAKNESSES & REMEDIATION PLAN

| Risk / Weakness Identified | Current Status | Impact Level | Practical Remediation Recommendation |
|---|---|---|---|
| **Paystack Test Keys in Development** | Uses `sk_test_...` sandbox keys | High (in Production) | Before public launch, replace `.env` keys with verified FUDMA Corporate Merchant Live Keys (`sk_live_...`). |
| **Local Disk Upload Storage** | Uploads saved to `./uploads` on local disk | Medium | For multi-instance scaling on cloud platforms (e.g. Render), mount a persistent disk volume or integrate AWS S3 / Cloudinary. |
| **Simulated SMS Dispatch** | Notifications logged to Winston log files | Low | Connect an official university SMS gateway (e.g. Termii, Twilio, or FUDMA Bulk SMS) to deliver live SMS alerts to Nigerian phone numbers. |
| **Database Encryption at Rest** | Default PostgreSQL tablespace | Medium | In production, enable PostgreSQL transparent tablespace encryption (TDE) or utilize managed AWS RDS / Supabase with encryption enabled. |

---

## 4. AUTOMATED BACKUP & DISASTER RECOVERY POLICY

### 4.1 Daily Automated Backup Schedule
Execute the following automated PowerShell scheduled task or Linux cron job nightly at 02:00 AM:
```powershell
# Automated Nightly PostgreSQL Backup
$Date = Get-Date -Format 'yyyy-MM-dd_HH-mm-ss'
$BackupDir = "C:\EDC_Backups"
if (!(Test-Path $BackupDir)) { New-Item -ItemType Directory -Path $BackupDir }

# Dump complete database
pg_dump -U postgres -h localhost -d edc_fudma_db -F c -b -v -f "$BackupDir\edc_fudma_db_$Date.dump"

# Prune backups older than 30 days
Get-ChildItem -Path $BackupDir -Filter "*.dump" | Where-Object { $_.CreationTime -lt (Get-Date).AddDays(-30) } | Remove-Item
```

### 4.2 Disaster Recovery Procedure (Recovery Time Objective < 15 Minutes)
1. Provision a fresh PostgreSQL instance.
2. Create empty database: `CREATE DATABASE edc_fudma_db;`.
3. Restore from latest verified dump:
   ```bash
   pg_restore -U postgres -h localhost -d edc_fudma_db -v edc_fudma_db_LATEST.dump
   ```
4. Verify table integrity: `npx prisma db pull`.
5. Start backend service: `npm run start`.

