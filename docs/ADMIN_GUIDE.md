# EDC FUDMA BACKEND ADMINISTRATION & OPERATIONS MANUAL

**Institution:** Entrepreneurship Development Centre (EDC), Federal University Dutsin-Ma (FUDMA)  
**Official Slogan:** "OUR SKILLS, YOUR SOLUTIONS."  

---

## 1. FIRST-ADMINISTRATOR SECURE PROVISIONING

To prevent public default administrator credentials, the platform requires an explicit, one-time bootstrap procedure.

### Executing the Bootstrap Command
From the backend directory:
```bash
# Provision root administrator with auto-generated secure credentials
npm run bootstrap:admin
```

The script verifies that no `SUPER_ADMIN` currently exists in the database. If absent, it creates the root account and prints a temporary password.

---

## 2. STAFF PROVISIONING & BUSINESS UNIT ASSIGNMENT

Once signed in as `SUPER_ADMIN` or `CENTER_ADMIN`:

### 2.1 Provisioning New Staff Member
Use `POST /api/v1/admin/staff`:
```json
{
  "userId": "uuid-of-registered-user",
  "staffNumber": "EDC/TAIL/2026/001",
  "designation": "Master Tailor & Cutting Specialist",
  "department": "Apparel & Garment Production",
  "assignedUnitIds": [
    "tailoring-unit-uuid"
  ],
  "roleInUnit": "PRODUCTION"
}
```

### 2.2 Unit Isolation Principles
- Staff assigned to **Tailoring** can only view and update Tailoring orders, proofs, and inventory.
- Staff assigned to **Bakery** can only view and process Bakery batches.
- Cross-unit access is reserved exclusively for `SUPER_ADMIN` and `CENTER_ADMIN`.

---

## 3. CUSTOM ORDER & QUOTATION LIFECYCLE MANAGEMENT

1. **Review Inbound Custom Requests:**
   - Endpoint: `GET /api/v1/custom-requests?status=PENDING_REVIEW`
   - Review customer measurements, flavors, fabric choices, or artwork files.
2. **Issue Official Quotation:**
   - Endpoint: `POST /api/v1/quotations`
   - Include clear line items, materials, quantities, unit prices, approved delivery fees, and expiry date (typically 14 days).
3. **Automatic Order Conversion:**
   - When the customer accepts the quotation, the system automatically transitions the quote to `ACCEPTED` and generates a confirmed `Order` with status `AWAITING_PAYMENT`.
   - Modifying accepted quotations is strictly blocked by the database.

---

## 4. FINANCIAL OPERATIONS & PAYMENT VERIFICATION

### 4.1 Paystack Automated Transactions
- Paystack transactions initialize via `/api/v1/payments/initialize`.
- Verified directly via webhooks or `/api/v1/payments/verify/:reference`.
- Real verified payments update order status to `PAID`.

### 4.2 Manual Bank Transfers (University Account)
- When activated, customers can submit bank payment slips via `/api/v1/payments/bank-transfer`.
- Transferred funds remain in status `PENDING` until a **Finance Officer** verifies receipt in the university bank portal.
- Verify transfer: `PUT /api/v1/payments/bank-transfer/verify` (`{ "paymentId": "...", "status": "APPROVE" }`).

### 4.3 Refunds
- Customers request refunds via `/api/v1/payments/refunds/request`.
- Finance officers review and approve via `/api/v1/payments/refunds/process`.

---

## 5. BUSINESS ANALYTICS & MONITORING

Access real-time database analytics via `/api/v1/analytics/overview`:
- **Verified Revenue:** Net sum of confirmed transactions. Never includes pending or failed attempts.
- **Active Workload:** Orders currently in production, proof approval, or delivery.
- **Orders by Unit:** Volume breakdown across all 7 EDC units.
- **Inventory Alerts:** Lists products at or below their reorder threshold (`quantityOnHand <= lowStockThreshold`).
- **Audit Logs:** Full immutable log of price changes, stock adjustments, and administrative promotions accessible via `/api/v1/admin/audit-logs`.

---

## 6. DEFAULT EVALUATION & DEMONSTRATION ACCOUNTS

The following accounts are pre-seeded in the database for demonstration, QA testing, and immediate sign-in:

### 6.1 Super Administrator Account (Full Administrative Dashboard Access)
- **Portal URL:** `http://localhost:3000/login` or `http://localhost:3000/admin`
- **Email:** `admin@fudma.edu.ng`
- **Password:** `AdminPassword123!`
- **Role:** `SUPER_ADMIN`
- **Designation:** Director, EDC FUDMA
- **Capabilities:** Complete center management, staff provisioning, price approval, cross-unit oversight, system settings, and audit logs.

### 6.2 Student Customer Account (Public Website & Customer Portal)
- **Portal URL:** `http://localhost:3000/login`
- **Email:** `student@fudma.edu.ng`
- **Password:** `StudentPassword123!`
- **Role:** `CUSTOMER` (Student)
- **Matric No:** `FUDMA/2026/SCI/042`
- **Department:** Computer Science, Faculty of Science
- **Capabilities:** Browse 7 units, place standard orders, submit custom sewing/baking/printing requests, view quotations, track active orders, book studio appointments.

### 6.3 Staff Customer Account (University Staff Buyer)
- **Portal URL:** `http://localhost:3000/login`
- **Email:** `staff.customer@fudma.edu.ng`
- **Password:** `StaffPassword123!`
- **Role:** `CUSTOMER` (Staff)
- **Staff No:** `FUDMA/STF/2018/88`
- **Department:** Economics, Faculty of Social Sciences

### 6.4 Unit Manager Account (Tailoring & Garments Unit)
- **Portal URL:** `http://localhost:3000/login`
- **Email:** `tailor.manager@fudma.edu.ng`
- **Password:** `TailorPassword123!`
- **Role:** `UNIT_MANAGER`
- **Assigned Unit:** `TAILORING`
- **Capabilities:** Unit-specific orders, inventory adjustments, custom request review, proof approvals.


