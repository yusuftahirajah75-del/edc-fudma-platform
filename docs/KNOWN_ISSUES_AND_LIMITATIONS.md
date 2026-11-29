# EDC FUDMA KNOWN ISSUES, SANDBOX LIMITATIONS & PRODUCTION CHECKLIST

**Platform:** EDC FUDMA Digital Commerce Engine & Enterprise Suite  
**Official Slogan:** **"OUR SKILLS, YOUR SOLUTIONS."**  

---

## 1. KNOWN LIMITATIONS & DEVELOPMENT SANDBOX CONFIGURATIONS

### 1. Paystack Sandbox Test Keys
- **Current Status:** The backend environment (`backend/.env`) is configured with placeholder Paystack test keys (`sk_test_placeholder...`).
- **Impact:** Card payments and Paystack checkouts function in sandbox simulation mode. Live credit/debit card transactions cannot be executed until university management attaches its official corporate Paystack API keys.
- **Workaround / Remediation:** 
  - For live commercial deployment, the University Bursary must provide:
    - `PAYSTACK_SECRET_KEY=sk_live_...`
    - `PAYSTACK_PUBLIC_KEY=pk_live_...`
    - `PAYSTACK_WEBHOOK_SECRET=whsec_...`
  - In the interim, manual university bank transfers are fully operational and verified by Finance Officers.

### 2. File Uploads on Local Storage
- **Current Status:** Files are stored in the local file system under `edc-fudma-platform/backend/uploads/`.
- **Impact:** Works seamlessly for local and single-server deployments. On ephemeral container platforms (e.g. basic Render or Heroku free dynos), uploads will be cleared upon server restart unless a persistent disk volume is mounted.
- **Remediation:** Mount a Render Persistent Disk at `/uploads` or configure an S3-compatible cloud storage adapter (e.g., AWS S3, Cloudinary, or Supabase Storage).

### 3. Outbound SMS Delivery
- **Current Status:** Notification dispatches are logged to structured Winston log files (`logs/combined.log`).
- **Impact:** Customers see updates instantly when logging into the web portal, but do not receive cellular SMS messages on their phones.
- **Remediation:** Connect a Nigerian SMS gateway provider (e.g., Termii, Twilio, or FUDMA Bulk SMS) by injecting the SMS dispatch API token into `backend/src/config/env.ts`.

### 4. Direct Browser Cross-Port Calls in Development
- **Current Status:** Resolved via the Vite dev server proxy configuration (`vite.config.ts`) and relative API base URL (`VITE_API_BASE_URL=/api/v1`).
- **Recommendation:** Maintain the Vite proxy in development so that browser requests stay on the same origin (`http://localhost:3000`), avoiding any cross-port cookie or CORS preflight failures.

---

## 2. PRODUCTION LAUNCH CHECKLIST

Before exposing the platform to the public on `https://edc.fudma.edu.ng`:

- [ ] **Database:** Configure production PostgreSQL database with SSL enabled (`sslmode=require`).
- [ ] **Secrets:** Generate cryptographically secure 64-character hex strings for `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, and `COOKIE_SECRET`.
- [ ] **Payments:** Insert official live Paystack merchant keys (`sk_live_...`) into production `.env`.
- [ ] **Domain & CORS:** Set `FRONTEND_URL=https://edc.fudma.edu.ng` and configure HTTPS SSL certificate via Let's Encrypt / Cloudflare.
- [ ] **Storage:** Mount persistent disk volume or configure S3 bucket for `/uploads`.
- [ ] **Root Administrator:** Run `npm run bootstrap:admin` on the production server to initialize the initial root administrator credentials.
- [ ] **Verification:** Run `npm test` on both backend and frontend to ensure all 48 automated test cases pass with 100% success.

