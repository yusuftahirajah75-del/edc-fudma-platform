# EDC FUDMA FRONTEND INTEGRATION CONTRACT & DEVELOPER SPECIFICATION

**Institution:** Entrepreneurship Development Centre (EDC), Federal University Dutsin-Ma (FUDMA)  
**Official Motto & Slogan:** "OUR SKILLS, YOUR SOLUTIONS."  
**API Version:** `v1`  
**Base URL (Development):** `http://localhost:5000/api/v1`  
**Base URL (Production Render):** `https://edc-fudma-backend.onrender.com/api/v1`  

---

## 1. COMMUNICATION & AUTHENTICATION PROTOCOL

### 1.1 Cookie-Based Session Security
The backend sets secure HTTP-only cookies on successful authentication (`/api/v1/auth/login`, `/api/v1/auth/register`):
- `access_token` (JWT, 1-hour validity, HTTP-only, SameSite=lax)
- `refresh_token` (JWT, 7-day validity, HTTP-only, SameSite=lax)

**Frontend Requirement:** When using Axios or `fetch`, always enable credentials:
```typescript
// Axios instance configuration
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1',
  withCredentials: true // CRITICAL: Permits sending and receiving HTTP-only cookies
});

// Fetch API configuration
fetch('http://localhost:5000/api/v1/auth/me', {
  credentials: 'include' // CRITICAL
});
```

### 1.2 Authorization Header Fallback
For cross-origin setups or mobile clients where cookies are blocked, pass the JWT access token in the `Authorization` header:
`Authorization: Bearer <accessToken>`

---

## 2. STANDARDIZED API RESPONSE ENVELOPES

### 2.1 Success Response Envelope
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "totalPages": 3
  }
}
```

### 2.2 Error Response Envelope
```json
{
  "success": false,
  "message": "Validation failed on request parameters or body",
  "errors": [
    {
      "field": "email",
      "message": "Please enter a valid email address"
    }
  ]
}
```

---

## 3. SEVEN EDC BUSINESS UNITS CONTRACT

| Unit Code | Storefront Slug | Display Name | Custom Orders | Appointments | Standard Products |
|---|---|---|---|---|---|
| `TAILORING` | `tailoring-unit` | Tailoring Unit | Yes | Yes | Yes |
| `BAKERY` | `bakery-unit` | Bakery Unit | Yes | No | Yes |
| `HAIR_MAKING` | `hair-making-unit` | Hair Making Unit | Yes | Yes | Yes |
| `PRINTING` | `printing-unit` | Printing Unit | Yes | No | Yes |
| `PASSPORT` | `one-minute-passport` | One Minute Passport | Yes | Yes | Yes |
| `SHOE_BAG` | `shoe-and-bags-unit` | Shoe and Bags Unit | Yes | No | Yes |
| `BEDDING` | `bedding-unit` | Bedding Unit | Yes | No | Yes |

---

## 4. ENDPOINT DICTIONARY & INTERFACES

### 4.1 Authentication (`/auth`)

#### `POST /auth/register`
Creates a customer account and auto-provisions a persistent shopping cart.
- **Request Body:**
```json
{
  "email": "student@fudma.edu.ng",
  "password": "Password123!",
  "fullName": "Fatima Bello",
  "phoneNumber": "+2348030000000",
  "customerType": "STUDENT",
  "matricOrRegNumber": "FUDMA/2026/SCI/042",
  "department": "Biochemistry",
  "faculty": "Science",
  "address": "Hostel C, Room 22"
}
```
- **Response (201 Created):** Sets cookies and returns user details with `accessToken`.

#### `POST /auth/login`
- **Request Body:**
```json
{
  "email": "student@fudma.edu.ng",
  "password": "Password123!"
}
```
- **Response (200 OK):** Sets cookies and returns user profile, role, and unit assignments.

#### `GET /auth/me`
Validates active session and retrieves user object.
- **Headers:** Credentials cookie or `Authorization: Bearer <token>`
- **Response (200 OK):** Profile details and permissions.

#### `POST /auth/logout`
Clears HTTP-only cookies.

---

### 4.2 Product Marketplace & Catalog (`/products`)

#### `GET /products`
Browse, search, filter, and paginate catalog items.
- **Query Parameters:**
  - `q`: Search keyword across name, description, SKU.
  - `unitSlug`: Filter by unit (`tailoring-unit`, `bakery-unit`, etc.)
  - `unitId`: Filter by unit UUID.
  - `categorySlug`: Filter by category slug.
  - `isQuotationOnly`: `true` or `false`
  - `minPrice`: Minimum price in NGN
  - `maxPrice`: Maximum price in NGN
  - `sortBy`: `newest`, `price_asc`, `price_desc`
  - `page`: Page number (default: 1)
  - `limit`: Items per page (default: 20)
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "Products retrieved successfully.",
  "data": [
    {
      "id": "c7117189-1383-4a1d-a3d8-e160a00df81e",
      "name": "Official FUDMA Science Lab Coat",
      "slug": "fudma-science-lab-coat",
      "sku": "TAIL-LC-001",
      "basePrice": "6500.00",
      "discountPrice": null,
      "isQuotationOnly": false,
      "preparationTimeDays": 2,
      "unit": { "code": "TAILORING", "name": "Tailoring Unit" },
      "images": [{ "url": "https://...", "isPrimary": true }],
      "variants": [],
      "inventory": { "quantityOnHand": 45, "isTracked": true }
    }
  ],
  "meta": { "page": 1, "limit": 20, "total": 1, "totalPages": 1 }
}
```

#### `GET /products/slug/:slug`
Detailed product specification for product detail pages (PDP).

---

### 4.3 Persistent Shopping Cart (`/cart`)

#### `GET /cart`
Returns customer's persistent database cart with recalculation of unit prices, item subtotals, and stock sufficiency.

#### `POST /cart/items`
- **Request Body:**
```json
{
  "productId": "c7117189-1383-4a1d-a3d8-e160a00df81e",
  "variantId": null,
  "quantity": 2,
  "customizationNotes": "Size Large preferred"
}
```
*Note: Adding a product with `isQuotationOnly: true` returns HTTP 400 with a prompt to submit a Custom Order Request.*

#### `PUT /cart/items/:itemId`
Update item quantity. Validates against available warehouse inventory.

#### `DELETE /cart/items/:itemId`
Remove single item.

---

### 4.4 Custom Order Requests (`/custom-requests`)

Customers submit bespoke requirements. The backend validates structured JSON `specifications`:

#### Unit Specifications Reference:
1. **Tailoring (`requestType: "TAILORING_CUSTOM"`):**
```json
{
  "clothingType": "Academic Gown / Lab Coat / Uniform / Agbada",
  "chestInches": 40,
  "waistInches": 34,
  "hipsInches": 42,
  "lengthInches": 58,
  "shoulderInches": 18,
  "fabricChoice": "Cotton / Wool / Silk",
  "color": "Navy Blue"
}
```
2. **Bakery (`requestType: "BAKERY_CAKE"`):**
```json
{
  "cakeSize": "8-inch 2-tier",
  "flavor": "Red Velvet & Chocolate Swirl",
  "frosting": "Whipped Buttercream",
  "inscriptionText": "Congratulations Dr. Amina on Convocation!",
  "eventDate": "2026-11-20"
}
```
3. **Printing (`requestType: "PRINTING_PROOF"`):**
```json
{
  "printType": "Flex Banner / Flyer / ID Card / Souvenir Mug",
  "dimensions": "8ft x 4ft",
  "grammage": "380gsm flex",
  "finish": "Gloss with Eyelets",
  "quantity": 2
}
```

- **Request Endpoint:** `POST /api/v1/custom-requests`
- **Response (201 Created):** Returns generated `reference` (`COR-2026-XXXX`).

---

### 4.5 Quotations Workflow (`/quotations`)

1. **Staff issues quote:** Staff prepares line items, total amount, delivery fee, and `validUntil` date.
2. **Customer reviews quote:** `GET /api/v1/quotations/:id`
3. **Customer accepts quote:** `POST /api/v1/quotations/:id/accept`
   - Atomically transitions quote status to `ACCEPTED`.
   - Spawns a formal `Order` with status `AWAITING_PAYMENT`.
   - Returns both the quotation and order object.
4. **Customer rejects quote:** `POST /api/v1/quotations/:id/reject`
   - Body: `{ "rejectionReason": "Price exceeds budget" }`

---

### 4.6 Checkout & Payment Integration (`/orders`, `/payments`)

#### `POST /orders/checkout`
Converts persistent shopping cart into a confirmed order.
- **Request Body:**
```json
{
  "fulfillmentType": "CAMPUS_DELIVERY", // or "PICKUP"
  "deliveryDetails": {
    "recipientName": "Fatima Bello",
    "recipientPhone": "+2348030000000",
    "address": "Hostel C, Room 22",
    "campusLocation": "Take-off Campus"
  },
  "specialInstructions": "Call before arrival"
}
```
- **Response (201 Created):** Returns order with status `AWAITING_PAYMENT` and unique `orderNumber` (`ORD-2026-XXXX`).

#### `POST /payments/initialize`
Initiates a Paystack transaction.
- **Request Body:**
```json
{
  "orderId": "order-uuid-here",
  "paymentMethod": "PAYSTACK"
}
```
- **Response:**
```json
{
  "success": true,
  "data": {
    "paymentReference": "PAY-1793461045980-F84AF7C1",
    "authorizationUrl": "https://checkout.paystack.com/simulate/...",
    "amount": 7000.00,
    "currency": "NGN"
  }
}
```
**Frontend Action:** Redirect customer to `authorizationUrl` or open Paystack Popup. Upon completion, redirect to:
`/checkout/verify?reference=PAY-XXXX`

#### `GET /payments/verify/:reference`
Verifies payment with Paystack, marks order `PAID`, and issues official digital receipt.

---

### 4.7 Order Tracking (`/orders/track/:orderNumber`)
Public endpoint accessible without authentication. Returns live production stages, delivery tracking, and timestamps.
- **Request:** `GET /api/v1/orders/track/ORD-2026-XXXX`

---

### 4.8 Secure File Uploads (`/uploads`)
Multipart form-data upload for artwork, measurements, receipts, and proofs.
- **Headers:** `Content-Type: multipart/form-data`, Auth Token
- **Field Name:** `file`
- **Body Field:** `accessRole: "PUBLIC"` or `"AUTHENTICATED"`
- **Response (201 Created):** Returns `{ url: "/api/v1/uploads/<storageKey>", storageKey: "..." }`

