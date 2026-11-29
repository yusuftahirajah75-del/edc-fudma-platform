# EDC FUDMA ADMINISTRATOR & OPERATIONS MANUAL

**Audience:** EDC Director, Unit Managers, Finance Officers, Production Supervisors, Support Staff  
**Official Motto:** **"OUR SKILLS, YOUR SOLUTIONS."**  
**Administration Portal:** `http://localhost:3000/admin`  

---

## 1. ROLE-BASED ACCESS CONTROL (RBAC) MATRIX

The platform enforces strict role boundaries on the backend:

| Role Identifier | Description & Operational Scope | Permitted Actions |
|---|---|---|
| `SUPER_ADMIN` | Root Administrator (Director of EDC FUDMA) | Full cross-unit control, staff provisioning, price approval, system settings, financial reports, audit logs. |
| `CENTER_ADMIN` | Deputy Director / Administrative Manager | Overall center management, staff supervision, cross-unit order oversight, customer dispute handling. |
| `UNIT_MANAGER` | Supervisor of a specific Unit (e.g. Tailoring Manager) | Manage assigned unit catalog, review unit custom orders, issue quotations, assign unit craftsmen, update inventory. |
| `SALES_MANAGER` | Commercial & Quotations Officer | Customer intake, draft quotations, order conversion, sales pipeline monitoring. |
| `FINANCE_OFFICER` | University Financial Reconciliation Officer | Verify manual bank transfer receipts, review Paystack settlements, approve authorized refunds. |
| `PRODUCTION_STAFF` | Workshop Master Artisan / Student Craftsman | View assigned orders, upload production updates, post design proofs, mark orders for pickup. |
| `CUSTOMER_SUPPORT` | Student & Client Helpdesk Representative | Handle support tickets, answer inquiries, route issues to unit supervisors. |
| `CUSTOMER` | Student, Staff, Corporate Buyer | Browse storefronts, submit orders, accept quotes, make payments, track status. |

---

## 2. SECURE LOG-IN & SESSION PROTOCOLS

1. Navigate to [`http://localhost:3000/login`](http://localhost:3000/login).
2. Enter your authorized university email (e.g. `admin@fudma.edu.ng`) and password.
3. Upon authentication:
   - Administrators & Staff are redirected automatically to the **Administrative Dashboard** (`/admin`).
   - Sessions are protected by signed, encrypted HTTP-only cookies (`access_token`, `refresh_token`), preventing script-based theft.
4. **Session Timeout:** Access tokens expire after 1 hour; background silent refresh preserves active sessions up to 7 days.
5. **Secure Logout:** Always click **Sign Out** in the user dropdown when leaving a shared university workstation.

---

## 3. MANAGING PRODUCTS & INVENTORY

### 3.1 Adding a New Product to the Catalog
1. Navigate to **Catalog Control &rarr; Products** (`/admin/products`).
2. Click **"Add New Product"**.
3. Fill out required fields:
   - **Product Name:** e.g. *Official FUDMA Convocation Regalia (B.Sc)*
   - **Business Unit:** Select from the 7 official units (e.g. `Tailoring Unit`).
   - **Category:** Select or create category (e.g. `Academic Regalia`).
   - **SKU (Stock Keeping Unit):** Unique code (e.g. `TAIL-REG-001`).
   - **Base Price:** Enter numeric value (e.g. `18500.00`). If item is quotation-only, check **"Quotation-Based Only"**.
   - **Preparation Lead Time:** e.g. `3 days`.
   - **Publication Status:** `PUBLISHED` or `DRAFT`.
4. Upload high-resolution product photography (PNG, JPG, WebP up to 10MB).
5. Click **"Save Product"**. The database creates the record and initializes an inventory tracking record.

### 3.2 Inventory & Stock Adjustment
1. In the product list, inspect the **Stock on Hand** column.
2. Click **"Adjust Stock"** on any item.
3. Enter new quantity and a mandatory **Audit Reason** (e.g. *Received 50 yards of lab coat drill material from supplier*).
4. Save. The system records the adjustment in the immutable `AuditLog` table.
5. **Low Stock Alerts:** When quantity falls below the threshold (default: 5 units), an amber alert displays on the executive dashboard.

---

## 4. MANAGING CUSTOM ORDERS & ISSUING QUOTATIONS

1. Navigate to **Custom Orders** (`/admin/custom-orders`).
2. Filter by unit (e.g. `Printing Unit`) or status (`PENDING_REVIEW`).
3. Click on a request to view customer specifications:
   - Tailoring measurements.
   - Cake flavor, tiers, and inscription.
   - Banner dimensions and artwork downloads.
4. Click **"Issue Official Quotation"**:
   - Add line items with unit prices and quantities.
   - Add campus delivery fee (default: `₦500.00`).
   - Specify quote expiry date (default: 14 days).
5. Click **"Send Quotation"**.
6. The customer receives the quote in their portal. If accepted, it auto-converts to an active `Order`.

---

## 5. FINANCIAL OPERATIONS & PAYMENT RECONCILIATION

### 5.1 Paystack Automated Transactions
- Automated payments update orders to `PAID` immediately upon successful transaction verification.
- View transaction reference, payer email, and gateway fees under **Payments** (`/admin/payments`).

### 5.2 Manual University Bank Transfer Verification
1. Customers choosing bank transfer submit their payment slip via `/checkout`.
2. The order is created in status `AWAITING_PAYMENT` with a linked `Payment` record in status `PENDING`.
3. Under `/admin/payments/bank-transfers`, the Finance Officer reviews:
   - Payer name and account number.
   - Bank name, transfer date, and transaction reference.
   - Uploaded bank teller or mobile app receipt image.
4. Verify with the university bank portal statement.
5. Click **"Approve Transfer"** &rarr; Order updates to `PAID`. Or click **"Reject"** with an explanation if funds were not received.

---

## 6. PRODUCTION WORKFLOW & PROOF APPROVAL

1. Open **Order Management &rarr; Orders** (`/admin/orders`).
2. Filter for orders in status `PAID`.
3. **Assign Craftsman:** Assign the order to a specific staff artisan or student apprentice in that unit.
4. **Design Proof Approval (Printing & Bespoke):**
   - Click **"Upload Design Proof"**.
   - Attach digital sample for the customer to review.
   - Wait for customer approval before operating production machinery.
5. **Update Stages:** Advance status from `IN_PRODUCTION` &rarr; `QUALITY_CHECK` &rarr; `READY_FOR_PICKUP`.
6. Once the student or staff member collects the item at the Take Off Campus Sports Complex hub, click **"Mark as Collected / Delivered"**.

---

## 7. RESOLVING CUSTOMER SUPPORT TICKETS

1. Navigate to **Customer Support** (`/admin/support`).
2. Review inbound tickets categorized by *Order Inquiry*, *Fitting Adjustment*, or *General Inquiry*.
3. Reply directly in the ticket thread; customers see the response in real time on their portal.
4. Once resolved, mark status as `RESOLVED`.

