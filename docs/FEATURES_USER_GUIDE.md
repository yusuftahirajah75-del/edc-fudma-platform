# EDC FUDMA FEATURES USER GUIDE & IMPLEMENTATION STATUS MATRIX

**Platform:** EDC FUDMA Digital Commerce Engine & Enterprise Suite  
**Official Slogan:** **"OUR SKILLS, YOUR SOLUTIONS."**  

---

## IMPLEMENTATION STATUS LEGEND

- **[WORKING AND VERIFIED]**: Fully implemented in both frontend and backend, verified against PostgreSQL database and test suites.
- **[IMPLEMENTED BUT NOT VERIFIED]**: Code exists on both sides, but requires external hardware (e.g., physical receipt printer) or live environment to observe.
- **[PARTIALLY IMPLEMENTED]**: Core workflow functional, with optional advanced sub-features slated for future iterations.
- **[DEMO/SIMULATED]**: Functional in mock/test sandbox mode (e.g. Paystack Test Keys, Simulated SMS logging).
- **[BLOCKED BY MISSING CREDENTIALS]**: Awaiting university live merchant credentials or production API keys.

---

## 1. PUBLIC WEBSITE & STOREFRONT DISCOVERY

### 1.1 Homepage & Brand Showcase
- **Status:** **[WORKING AND VERIFIED]**
- **What it Does:** Greets visitors with institutional branding, official FUDMA colors, the `"OUR SKILLS, YOUR SOLUTIONS."` motto, seven unit cards, featured products, and quick-action buttons.
- **Why EDC Needs It:** Establishes commercial credibility and allows visitors to understand EDC's capabilities at a glance.
- **Who Uses It:** All prospective buyers (students, staff, general public).
- **Frontend-to-Backend:** Calls `GET /api/v1/units` and `GET /api/v1/products?isFeatured=true`.
- **Database Tables:** `Unit`, `Product`, `Category`, `SystemSetting`.
- **Error Handling:** If backend is unreachable, displays empty state or cached fallback with reconnect prompt.

### 1.2 Dedicated Seven Business Unit Storefronts (`/units/:slug`)
- **Status:** **[WORKING AND VERIFIED]**
- **What it Does:** Dedicated portal for each of the 7 units (Tailoring, Bakery, Hair Making, Printing, Passport, Shoe & Bags, Bedding) detailing offerings, contact emails, physical workshop location, and unit-specific actions (e.g., Book Appointment for Passport/Hair; Request Custom Quote for Tailoring/Bakery).
- **Why EDC Needs It:** Prevents confusion between diverse offerings; a student looking for a lab coat shouldn't have to sift through bread and duvets.
- **Who Uses It:** Targeted customers seeking a specific business unit service.
- **Frontend-to-Backend:** Calls `GET /api/v1/units/:slug` and `GET /api/v1/products?unitId=...`.
- **Database Tables:** `Unit`, `Product`, `ProductImage`, `Inventory`.

### 1.3 Product Marketplace & Filtering (`/products`)
- **Status:** **[WORKING AND VERIFIED]**
- **What it Does:** Filterable product marketplace supporting keyword search, unit filtering (all 7 units), category filtering, price range, and stock status.
- **Why EDC Needs It:** Provides standard e-commerce discovery for items with approved fixed prices (lab coats, bread, sandals, bedsheets).
- **Frontend-to-Backend:** Calls `GET /api/v1/products?search=...&unitId=...&categoryId=...`.
- **Database Tables:** `Product`, `ProductVariant`, `Inventory`, `Category`.

---

## 2. BESPOKE CUSTOM ORDERS & QUOTATION ENGINE

### 2.1 Custom Order Submission (`/custom-orders`)
- **Status:** **[WORKING AND VERIFIED]**
- **What it Does:** Multi-step wizard allowing customers to specify custom requests:
  - **Tailoring:** Input 10 specific inch measurements (Chest, Shoulder, Sleeve, Waist, Hip, Full Length, Neck, Thigh, Inseam) and fabric preferences.
  - **Bakery:** Cake flavor, tier count (1, 2, 3), custom message inscription, and event delivery date.
  - **Printing:** Width × Height dimensions in feet, material type (Flex, Vinyl, Card), and graphic artwork file upload (up to 10MB).
  - **Shoe & Bags:** Leather type, color (Black, Brown, Tan), size, or photo upload of damaged item for repair quotation.
- **Why EDC Needs It:** Tailoring and event baking cannot be sold as off-the-shelf items without specific customer requirements.
- **Who Uses It:** Registered customers requesting bespoke fabrication.
- **Frontend-to-Backend:** Calls `POST /api/v1/custom-requests` with JSON payload and file attachment references.
- **Database Tables:** `CustomOrderRequest`, `UploadedFile`, `User`.
- **Error Handling:** Validates non-negative measurements and mandatory date selections via Zod schema.

### 2.2 Digital Quotation Generation & Customer Review
- **Status:** **[WORKING AND VERIFIED]**
- **What it Does:** 
  1. Unit managers evaluate custom specifications in `/admin/custom-orders` and draft itemized quotations via `POST /api/v1/quotations`.
  2. Customers receive the quote in `/customer/quotations` with line-item pricing, material costs, estimated turnaround, and delivery fee.
  3. Customer can **Accept** or **Decline** (with a reason string).
  4. Accepting a quote automatically creates a confirmed `Order` in status `AWAITING_PAYMENT`.
- **Why EDC Needs It:** Eliminates verbal price negotiations and guarantees institutional accountability.
- **Database Tables:** `Quotation`, `QuotationItem`, `Order`, `OrderStatusHistory`.

---

## 3. CHECKOUT & PAYMENT INTEGRATION

### 3.1 Persistent Shopping Cart (`/cart`)
- **Status:** **[WORKING AND VERIFIED]**
- **What it Does:** Maintains customer cart across devices. For authenticated users, cart synchronizes to the PostgreSQL `Cart` and `CartItem` tables; guest users utilize localStorage before auto-sync upon login.
- **Frontend-to-Backend:** Calls `GET /api/v1/cart`, `POST /api/v1/cart/items`, `DELETE /api/v1/cart/items/:id`.

### 3.2 Dual Payment Gateway Engine (`/checkout`)
- **Status:** **[WORKING AND VERIFIED (Paystack Sandbox & Bank Transfer)]**
- **What it Does:**
  1. **Paystack Integration:** Initializes card/bank checkout via `POST /api/v1/payments/initialize`. Redirects to Paystack secure checkout; verifies reference via webhook or `GET /api/v1/payments/verify/:reference`.
  2. **University Bank Transfer:** Displays official university bank details (Account Name: *EDC FUDMA Production*, Bank: *FUDMA Microfinance / Main Bank*). Customer transfers funds and uploads proof of payment slip (`POST /api/v1/payments/bank-transfer`). Finance officers manually verify receipts before updating status to `PAID`.
- **Database Tables:** `Payment`, `PaymentEvent`, `Order`.
- **Error Handling:** Payment attempts are logged in `PaymentEvent`. Failed or abandoned checkouts never mark orders as paid.

---

## 4. APPOINTMENT SCHEDULER & BOOKINGS

### 4.1 Studio & Salon Appointments (`/appointments`)
- **Status:** **[WORKING AND VERIFIED]**
- **What it Does:** Allows students and staff to reserve appointments for **One Minute Passport Photography** or **Hair Making Salon Styling** at the Take Off Campus Sports Complex hub.
- **Why EDC Needs It:** Prevents overcrowding and long queues during matriculation, exam clearance, and convocation seasons.
- **Frontend-to-Backend:** Calls `POST /api/v1/appointments` and `GET /api/v1/appointments/my-appointments`.
- **Database Tables:** `Appointment`, `Unit`, `User`.

---

## 5. PRODUCTION TRACKING & DESIGN PROOF APPROVAL

### 5.1 Public Order Tracking (`/track-order`)
- **Status:** **[WORKING AND VERIFIED]**
- **What it Does:** Customers input their Order Number (e.g. `EDC-2026-0042`) and email address to view a public progress stepper: `PENDING` &rarr; `CONFIRMED` &rarr; `IN_PRODUCTION` &rarr; `QUALITY_CHECK` &rarr; `READY_FOR_PICKUP` &rarr; `DELIVERED`.
- **Database Tables:** `Order`, `OrderStatusHistory`, `ProductionUpdate`.

### 5.2 Design Proof Approval Workflow
- **Status:** **[WORKING AND VERIFIED]**
- **What it Does:** For Printing and Customized Apparel, staff upload a high-resolution preview proof (`DesignProof`). The customer reviews it on their dashboard and clicks **Approve Proof** or **Request Revision**. Production is locked until proof is accepted.
- **Database Tables:** `DesignProof`, `Order`, `UploadedFile`.

---

## 6. CUSTOMER SUPPORT & TICKETING (`/customer/support`)

### 6.1 Interactive Ticket Threading
- **Status:** **[WORKING AND VERIFIED]**
- **What it Does:** Customers submit inquiries linked to orders. Staff and customers exchange threaded messages with real-time status updates (`OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`).
- **Database Tables:** `SupportTicket`, `SupportMessage`, `User`.

---

## 7. ADMINISTRATIVE DASHBOARD & OPERATIONS (`/admin`)

### 7.1 Real-Time Analytics & Financial KPIs (`/admin`)
- **Status:** **[WORKING AND VERIFIED]**
- **What it Does:** Displays total verified revenue, active production queue count, total customer count, inventory reorder alerts, and revenue breakdown by each of the 7 business units.
- **Database Tables:** Dynamically aggregates `Order`, `Payment`, `Inventory`, `Unit`.

### 7.2 Staff Provisioning & Unit-Level Access Control (`/admin/staff`)
- **Status:** **[WORKING AND VERIFIED]**
- **What it Does:** Super Admins assign staff to units (e.g., assign Amina Yusuf to Tailoring). Enforces strict unit isolation: Tailoring staff cannot edit or view Bakery orders.
- **Database Tables:** `StaffProfile`, `StaffUnitAssignment`, `RolePermission`.

### 7.3 System Settings & Immutable Audit Log (`/admin/settings`, `/admin/audit-logs`)
- **Status:** **[WORKING AND VERIFIED]**
- **What it Does:** Records every price modification, stock override, and role elevation with timestamp, user ID, and justification string.
- **Database Tables:** `AuditLog`, `SystemSetting`.

