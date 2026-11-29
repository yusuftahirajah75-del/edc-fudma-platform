# EDC FUDMA BACKEND SECURITY ARCHITECTURE & CONTROLS

**Institution:** Entrepreneurship Development Centre (EDC), Federal University Dutsin-Ma (FUDMA)  
**Official Slogan:** "OUR SKILLS, YOUR SOLUTIONS."  
**Standard Compliance:** OWASP Top 10 (2021+), PCI-DSS Payment Integration Guidelines  

---

## 1. THREAT MODELING & CORE DEFENSES

| Threat Category | Potential Attack Vector | EDC FUDMA Engineered Defense |
|---|---|---|
| **SQL Injection (SQLi)** | Malicious SQL syntax in query parameters or custom fields | Zero raw SQL concatenation. All database operations execute through Prisma ORM using parameterized binary protocol queries. |
| **Cross-Site Scripting (XSS)** | Malicious scripts in customer descriptions or proof notes | Strict `Helmet` Content Security Policy (CSP), JSON sanitization, and output encoding. Tokens stored in HTTP-only cookies inaccessible to JavaScript. |
| **Cross-Site Request Forgery (CSRF)** | Unauthorized actions submitted via external origin | HTTP-only cookies configured with `SameSite: 'lax'`, CORS origin whitelist enforcement, and credentials validation. |
| **Broken Authentication** | Credential stuffing, weak passwords, token tampering | Argon2/Bcrypt salted hashing (12 rounds). Strict password complexity (8+ chars, upper, lower, numbers). JWT signed with HMAC-SHA256 and expiration. |
| **Broken Access Control & IDOR** | Customer attempting to view other customers' orders or invoices | Ownership checks enforced at service layer (`request.customerId === user.id`). Multi-role RBAC enforced on backend endpoints. |
| **Unit Isolation Violation** | Tailoring staff viewing or modifying Bakery/Printing orders | Strict unit boundary checks (`requireUnitAccess` middleware and service-level assignedUnitId checks). |
| **Brute-Force & DoS** | Automated dictionary attacks against login and checkout | `express-rate-limit` enforces 15 attempts / 15 minutes on `/auth`, 10 checkouts / minute on `/orders`, and 300 requests / 15 mins globally. |
| **Malicious File Uploads** | Web shells (.php, .exe, .sh) disguised as artwork | Strict MIME & extension whitelist (JPEG, PNG, WebP, SVG, PDF, DOCX, ZIP). Random UUID filename generation. Restricted file downloads with access-role validation. |
| **Duplicate Payments & Replay** | Replaying Paystack webhook payloads | HMAC-SHA512 signature validation. Idempotent event registry in `PaymentEvent` table rejecting repeated events. |
| **Information Exposure** | Leaking stack traces, secrets, or internal DB schemas | Centralized `errorHandler` strips error details and stacks in `production` mode, returning standardized error envelopes. |

---

## 2. ROLE-BASED ACCESS CONTROL (RBAC) MATRIX

| Role | Catalog View | Place Orders | Custom Requests | Issue Quotes | Update Status | Process Payments | Admin Panel | System Config |
|---|---|---|---|---|---|---|---|---|
| `CUSTOMER` | Yes | Yes | Yes | No | No | No | No | No |
| `PRODUCTION_STAFF` | Yes | No | View Assigned | No | Assigned Units | No | No | No |
| `SALES_MANAGER` | Yes | Yes | Yes | Yes | Units | No | No | No |
| `UNIT_MANAGER` | Yes | Yes | Yes | Yes | Unit Operations| No | No | No |
| `FINANCE_OFFICER` | Yes | No | No | View | No | Verify & Refund | View Financials | No |
| `CUSTOMER_SUPPORT`| Yes | No | View | No | No | No | Support Tickets| No |
| `CENTER_ADMIN` | Full | Full | Full | Full | Full | Full | Full | Limited |
| `SUPER_ADMIN` | Full | Full | Full | Full | Full | Full | Full | Full |

---

## 3. INCIDENT RESPONSE & SECURITY CONTACTS

For security vulnerabilities, suspected unauthorized access, or audit disclosures, contact the FUDMA Directorate of ICT and EDC Security Team:
- **Email:** `security.edc@fudma.edu.ng`
- **Phone:** `+234 800 332 3836`

