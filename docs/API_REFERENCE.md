# EDC FUDMA REST API REFERENCE

**Base API URI:** `http://localhost:5000/api/v1`  
**Interactive Swagger UI:** `http://localhost:5000/api/docs`  
**Authentication Header:** Sent automatically via HTTP-only signed cookies (`access_token`) or Bearer token: `Authorization: Bearer <access_token>`  
**Response Structure:**
```json
{
  "success": true,
  "message": "Operation description string",
  "data": { ... },
  "meta": { "total": 42, "page": 1, "limit": 20 }
}
```

---

## 1. AUTHENTICATION & ACCESS CONTROL (`/auth`)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/auth/register` | Register new customer account (Student, Staff, Public) | Public |
| `POST` | `/auth/login` | Authenticate with email and password; issues cookies | Public |
| `POST` | `/auth/logout` | Clears authentication cookies and invalidates session | Authenticated |
| `GET` | `/auth/me` | Fetch authenticated user details, role, and profile | Authenticated |
| `POST` | `/auth/change-password` | Update user password with current password confirmation | Authenticated |
| `POST` | `/auth/request-password-reset`| Request password reset email | Public |
| `POST` | `/auth/reset-password` | Set new password with verified token | Public |

---

## 2. BUSINESS UNITS (`/units`)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/units` | List all 7 official business units with metadata | Public |
| `GET` | `/units/:slug` | Retrieve single unit details by slug (e.g. `tailoring-unit`) | Public |
| `PUT` | `/units/:id` | Update unit description, contact details, or flags | Super Admin / Center Admin |

---

## 3. PRODUCT MARKETPLACE & INVENTORY (`/products`)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/products` | List published products with search, unit, category filters | Public |
| `GET` | `/products/:slug` | Get product details, variants, images, and stock status | Public |
| `POST` | `/products` | Create a new product listing with pricing and specifications | Admin / Unit Manager |
| `PUT` | `/products/:id` | Update product details, base price, or publication status | Admin / Unit Manager |
| `DELETE` | `/products/:id` | Soft-delete / archive product from catalog | Admin / Unit Manager |
| `PUT` | `/products/:id/inventory` | Adjust stock level with required audit justification string | Admin / Unit Manager |

---

## 4. PERSISTENT SHOPPING CART (`/cart`)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/cart` | Retrieve authenticated customer's current cart and items | Customer |
| `POST` | `/cart/items` | Add product or variant to cart with quantity | Customer |
| `PUT` | `/cart/items/:id` | Update quantity of a cart item | Customer |
| `DELETE` | `/cart/items/:id` | Remove item from cart | Customer |
| `DELETE` | `/cart` | Clear entire shopping cart | Customer |

---

## 5. ORDER MANAGEMENT (`/orders`)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/orders` | Convert current cart into a confirmed order | Customer |
| `GET` | `/orders/my-orders` | List logged-in customer's order history | Customer |
| `GET` | `/orders/:id` | View detailed order breakdown, items, and tracking status | Order Owner / Staff |
| `GET` | `/orders/track/:orderNumber`| Public tracking stepper by Order Number and email | Public |
| `PUT` | `/orders/:id/status` | Advance production stage (`IN_PRODUCTION`, `READY_FOR_PICKUP`) | Staff Assigned to Unit |
| `PUT` | `/orders/:id/assign` | Assign order to specific workshop staff artisan | Unit Manager |

---

## 6. BESPOKE CUSTOM REQUESTS & QUOTATIONS (`/custom-requests`, `/quotations`)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/custom-requests` | Submit custom tailoring, baking, printing, or shoe specs | Customer |
| `GET` | `/custom-requests/my-requests` | View customer's submitted custom requests | Customer |
| `GET` | `/custom-requests` | View all inbound custom requests for assigned unit | Staff / Admin |
| `POST` | `/quotations` | Issue official itemized quotation for custom request | Unit Manager / Admin |
| `GET` | `/quotations/my-quotations` | List quotations received by logged-in customer | Customer |
| `PUT` | `/quotations/:id/accept` | Customer accepts quote; auto-generates active Order | Customer |
| `PUT` | `/quotations/:id/decline`| Customer declines quote with feedback reason | Customer |

---

## 7. PAYMENTS & FINANCIAL RECONCILIATION (`/payments`)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/payments/initialize` | Initialize automated Paystack checkout for an order | Customer |
| `GET` | `/payments/verify/:reference` | Verify Paystack payment reference and update Order | Customer / Staff |
| `POST` | `/payments/bank-transfer` | Submit university bank transfer slip and payer details | Customer |
| `GET` | `/payments/bank-transfers`| List pending bank transfers for financial audit | Finance Officer / Admin |
| `PUT` | `/payments/bank-transfer/verify`| Approve or reject submitted bank payment slip | Finance Officer / Admin |
| `POST` | `/payments/refunds/request` | Submit customer refund request for cancelled order | Customer |
| `PUT` | `/payments/refunds/process` | Approve or deny refund request with audit reason | Finance Officer / Super Admin |

---

## 8. DESIGN PROOFS & WORKSHOP ARTISANS (`/production`)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/production/proofs` | Upload digital design proof (for Printing / Regalia) | Unit Staff |
| `PUT` | `/production/proofs/:id/review`| Customer approves design proof or requests alterations | Customer |
| `POST` | `/production/updates` | Post stage update with craftsman progress photos | Unit Staff |

---

## 9. APPOINTMENTS (`/appointments`)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/appointments` | Schedule session for Passport Studio or Hair Salon | Customer |
| `GET` | `/appointments/my-appointments` | List logged-in customer's booked appointments | Customer |
| `GET` | `/appointments` | List unit appointments for the day/week | Unit Staff / Admin |
| `PUT` | `/appointments/:id/status` | Mark appointment as `COMPLETED`, `CANCELLED`, or `NOSHOW` | Unit Staff / Admin |

---

## 10. SYSTEM GOVERNANCE & ANALYTICS (`/analytics`, `/admin`)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/analytics/overview` | Fetch live revenue, active orders, and unit metrics | Super Admin / Center Admin |
| `GET` | `/admin/audit-logs` | Retrieve immutable audit logs of price and stock changes | Super Admin |
| `GET` | `/admin/settings` | Retrieve system operational settings | Admin |
| `PUT` | `/admin/settings` | Update system operational settings (delivery fee, etc.) | Super Admin |
| `POST` | `/admin/staff` | Provision new staff profile and assign unit | Super Admin |
| `POST` | `/uploads` | Upload product photo, artwork, or bank slip (10MB max) | Authenticated |

