# EDC FUDMA COMMERCE & BUSINESS OPERATIONS - REST API DOCUMENTATION

**Institution:** Entrepreneurship Development Centre (EDC), Federal University Dutsin-Ma (FUDMA)  
**Official Slogan:** "OUR SKILLS, YOUR SOLUTIONS."  
**API Version:** `v1`  
**Root Path:** `/api/v1`  

---

## 1. GLOBAL SYSTEM SPECIFICATIONS

- **Content-Type:** `application/json` (except `/api/v1/uploads` which uses `multipart/form-data`)
- **Authentication:** HTTP-only cookies (`access_token`) or `Authorization: Bearer <token>`
- **Response Structure:** RFC 7807 compatible JSON envelopes with `success`, `message`, `data`, and `meta`.

---

## 2. SYSTEM ENDPOINTS ROUTE MAP

| Endpoint | Method | Role Required | Summary |
|---|---|---|---|
| `/health` | GET | Public | Database latency, uptime, and system health status |
| `/auth/register` | POST | Public | Customer registration with auto-provisioned cart |
| `/auth/login` | POST | Public | User authentication with secure HTTP-only cookies |
| `/auth/logout` | POST | Authenticated | Session destruction and cookie clearance |
| `/auth/me` | GET | Authenticated | Fetch active user profile and roles |
| `/auth/change-password` | POST | Authenticated | Password rotation |
| `/auth/request-password-reset` | POST | Public | Password recovery dispatch |
| `/auth/reset-password` | POST | Public | Password reset confirmation with token |
| `/users/profile` | PUT | Authenticated | Update user name, phone, customer profile |
| `/units` | GET | Public | List all 7 EDC official business units |
| `/units/:slug` | GET | Public | Get business unit storefront by slug |
| `/units/id/:id` | GET | Public | Get business unit details by UUID |
| `/units/:id` | PUT | UNIT_MANAGER, ADMIN | Update business unit details |
| `/units/:id/staff` | GET | UNIT_MANAGER, ADMIN | List staff assigned to unit |
| `/categories` | GET | Public | List catalog categories (filter by unitId) |
| `/categories/:id` | GET | Public | Get category details and products |
| `/categories` | POST | UNIT_MANAGER, ADMIN | Create new category |
| `/categories/:id` | PUT | UNIT_MANAGER, ADMIN | Update category |
| `/categories/:id` | DELETE | UNIT_MANAGER, ADMIN | Archive category |
| `/products` | GET | Public | Search, filter by price, unit, quotation flag |
| `/products/slug/:slug` | GET | Public | Product details page with variants and stock |
| `/products/id/:id` | GET | Public | Product details by UUID |
| `/products` | POST | UNIT_MANAGER, ADMIN | Create product with initial inventory |
| `/products/:id` | PUT | UNIT_MANAGER, ADMIN | Update product (audits price changes) |
| `/products/:id` | DELETE | UNIT_MANAGER, ADMIN | Archive product |
| `/products/:id/variants` | POST | UNIT_MANAGER, ADMIN | Add variant (size, color, material) |
| `/products/:id/images` | POST | UNIT_MANAGER, ADMIN | Attach product image |
| `/inventory` | GET | STAFF, ADMIN | List inventory levels (filter low-stock) |
| `/inventory/:productId` | PUT | UNIT_MANAGER, ADMIN | Adjust stock quantity with audit reason |
| `/cart` | GET | CUSTOMER | Retrieve persistent cart with server calculations |
| `/cart/items` | POST | CUSTOMER | Add product to cart (validates inventory) |
| `/cart/items/:itemId` | PUT | CUSTOMER | Update item quantity in cart |
| `/cart/items/:itemId` | DELETE | CUSTOMER | Remove item from cart |
| `/cart` | DELETE | CUSTOMER | Clear shopping cart |
| `/custom-requests` | POST | CUSTOMER | Submit unit-specific custom order request |
| `/custom-requests` | GET | Authenticated | List custom orders (customer or staff scoped) |
| `/custom-requests/:id` | GET | Authenticated | Get custom order request details |
| `/custom-requests/:id/review`| PUT | STAFF, ADMIN | Staff reviews and updates custom request |
| `/quotations` | POST | SALES, STAFF, ADMIN | Issue formal quotation with line items |
| `/quotations` | GET | Authenticated | List quotations (scoped by customer or unit) |
| `/quotations/:id` | GET | Authenticated | Get quotation details |
| `/quotations/:id/accept` | POST | CUSTOMER | Accept quote -> converts directly to Order |
| `/quotations/:id/reject` | POST | CUSTOMER | Reject quote with reason |
| `/orders/checkout` | POST | CUSTOMER | Checkout from persistent cart |
| `/orders` | GET | Authenticated | List orders (scoped by user role / unit) |
| `/orders/:id` | GET | Authenticated | Order detail with history, proofs, delivery |
| `/orders/track/:orderNumber` | GET | Public | Order tracking timeline by reference |
| `/orders/:id/status` | PUT | STAFF, ADMIN | Advance order status via state machine |
| `/orders/:id/assign` | POST | UNIT_MANAGER, ADMIN | Assign staff member to order production |
| `/payments/initialize` | POST | CUSTOMER | Initialize Paystack transaction |
| `/payments/verify/:reference` | GET, POST | Public / Auth | Backend Paystack verification & receipt |
| `/payments/bank-transfer` | POST | CUSTOMER | Submit proof of bank transfer |
| `/payments/bank-transfer/verify` | PUT | FINANCE, ADMIN | Finance officer verifies bank transfer |
| `/payments/refunds/request` | POST | CUSTOMER | Request order refund |
| `/payments/refunds/process` | PUT | FINANCE, ADMIN | Process refund approval / rejection |
| `/webhooks/paystack` | POST | Public (HMAC) | Paystack webhook event handler (idempotent) |
| `/appointments` | POST | CUSTOMER | Book studio / salon appointment |
| `/appointments` | GET | Authenticated | List appointments |
| `/appointments/:id/status` | PUT | Authenticated | Confirm or cancel appointment |
| `/production/:orderId/updates`| POST | PRODUCTION, ADMIN | Log production stage & progress % |
| `/production/proofs` | POST | PRODUCTION, ADMIN | Upload design proof (v1, v2) |
| `/production/proofs/:id/review`| PUT | CUSTOMER, ADMIN | Customer approves or rejects proof |
| `/deliveries/track/:code` | GET | Public | Track package delivery by tracking code |
| `/deliveries/:id/status` | PUT | STAFF, ADMIN | Update delivery status (dispatched, delivered) |
| `/notifications` | GET | Authenticated | List user notifications & unread count |
| `/notifications/:id/read` | PUT | Authenticated | Mark notification read |
| `/notifications/read-all` | PUT | Authenticated | Mark all notifications read |
| `/support/tickets` | POST | CUSTOMER | Open support inquiry ticket |
| `/support/tickets` | GET | Authenticated | List support tickets |
| `/support/tickets/:id` | GET | Authenticated | Ticket conversation thread |
| `/support/tickets/:id/messages`| POST | Authenticated | Reply to ticket |
| `/support/tickets/:id/status` | PUT | SUPPORT, ADMIN | Resolve or close ticket |
| `/reviews/product/:id` | GET | Public | Get product customer reviews |
| `/reviews` | POST | CUSTOMER | Submit review for product or order |
| `/uploads` | POST | Authenticated | Upload file (image, PDF, design file) |
| `/uploads/:storageKey` | GET | Public / Auth | Download / stream uploaded file |
| `/admin/users` | GET | SUPER_ADMIN, ADMIN | List all system users with search |
| `/admin/users/:id/role` | PUT | SUPER_ADMIN, ADMIN | Change user role |
| `/admin/staff` | POST | SUPER_ADMIN, ADMIN | Provision staff profile & unit assignments |
| `/admin/staff/:id/unit-assignments`| PUT| SUPER_ADMIN, ADMIN | Modify staff unit assignments |
| `/admin/audit-logs` | GET | SUPER_ADMIN, ADMIN | System audit trails |
| `/admin/settings` | GET, PUT | SUPER_ADMIN, ADMIN | View and update EDC system settings |
| `/analytics/overview` | GET | MANAGEMENT, FINANCE| Verified revenue, workload, repeat rate |
| `/analytics/revenue-by-unit` | GET| MANAGEMENT, FINANCE| Verified revenue grouped by 7 units |
| `/analytics/top-products` | GET | MANAGEMENT, FINANCE| Best selling products by volume & revenue |

---

## 3. ORDER STATUS STATE MACHINE

Transitions strictly validated by `OrdersService.updateOrderStatus`:
```
SUBMITTED -> AWAITING_REVIEW -> QUOTATION_SENT -> AWAITING_PAYMENT
                                                         |
                                                  PAYMENT_PENDING
                                                         |
                                                       PAID
                                                         |
                             +---------------------------+---------------------------+
                             |                           |                           |
                 AWAITING_CUSTOMER_INFO       AWAITING_DESIGN_APPROVAL          PROCESSING
                             |                           |                           |
                             +---------------------------+---------------------------+
                                                         |
                                            +------------+------------+
                                            |                         |
                                     READY_FOR_PICKUP         OUT_FOR_DELIVERY
                                            |                         |
                                            +------------+------------+
                                                         |
                                                     DELIVERED
                                                         |
                                                     COMPLETED
```
Terminal / Exception States: `CANCELLED`, `REFUND_PENDING`, `REFUNDED`, `DISPUTED`.

