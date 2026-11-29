# EDC FUDMA PLATFORM - DATABASE DESIGN DOCUMENTATION

**Institution:** Entrepreneurship Development Centre (EDC), Federal University Dutsin-Ma (FUDMA) Branch  
**Official Motto / Slogan:** "OUR SKILLS, YOUR SOLUTIONS."  
**Database Engine:** PostgreSQL 18.x  
**ORM:** Prisma ORM  
**Schema File:** `backend/prisma/schema.prisma`  

---

## 1. ARCHITECTURAL OVERVIEW & PRINCIPLES

The EDC FUDMA platform database is engineered with high referential integrity, strong normalization (3NF), strict financial precision, and comprehensive auditability.

### Key Architectural Tenets:
1. **Decimal Precision for Money:** No financial values (prices, totals, discounts, refunds, delivery fees) use floating-point types (`float` or `double`). All monetary columns use PostgreSQL `DECIMAL(12, 2)` mapped through Prisma `Decimal`.
2. **Explicit Role-Based & Unit-Based Scoping:** Supports multi-role access control (`SUPER_ADMIN`, `CENTER_ADMIN`, `UNIT_MANAGER`, `SALES_MANAGER`, `FINANCE_OFFICER`, `PRODUCTION_STAFF`, `CUSTOMER_SUPPORT`, `CUSTOMER`) and assigns staff to one or more of the 7 business units via `StaffUnitAssignment`.
3. **Quotation-First Commerce:** Unpriced or customized products undergo a formal quotation lifecycle (`PENDING_REVIEW` -> `QUOTATION_ISSUED` -> `ACCEPTED` -> `Order`), ensuring transparent pricing before payment.
4. **Immutable Audit Trails:** Status transitions on orders and payments are recorded in `OrderStatusHistory` and `PaymentEvent` tables with timestamps, actor IDs, and customer-visible messages.
5. **Safe Concurrency & Stock Consistency:** Inventory supports `quantityOnHand` and `reservedQuantity` with row-locking and atomic decrement transactions during checkout and fulfillment.

---

## 2. THE SEVEN OFFICIAL EDC BUSINESS UNITS

The database seeds and recognizes seven initial business units:
1. **Tailoring Unit (`TAILORING`)**: Lab coats, academic gowns, student uniforms, corporate attire, and bespoke sewing.
2. **Bakery Unit (`BAKERY`)**: Bread loaves, custom celebration cakes, doughnuts, meat pies, and event snacks.
3. **Hair Making Unit (`HAIR_MAKING`)**: Bespoke wigs, cornrows/braids, hair attachments, and hair care appointments.
4. **Printing Unit (`PRINTING`)**: Large format banners, flyers, handbills, student ID cards, university souvenirs, and design proofs.
5. **One Minute Passport (`PASSPORT`)**: Instant physical & digital passport photographs, walk-ins, and scheduled sessions.
6. **Shoe and Bags Unit (`SHOE_BAG`)**: Leather formal shoes, sandals, backpacks, corporate wallets, repairs, and bespoke leatherwork.
7. **Bedding Unit (`BEDDING`)**: Student bedsheets, executive duvets, orthopaedic pillows, blankets, and custom institutional bedding.

---

## 3. CORE ENTITY RELATIONSHIP DIAGRAM (ERD)

```mermaid
erDiagram
    USER ||--o| CUSTOMER_PROFILE : "has"
    USER ||--o| STAFF_PROFILE : "has"
    USER ||--o| CART : "owns"
    USER ||--o{ ORDER : "places"
    USER ||--o{ CUSTOM_ORDER_REQUEST : "submits"
    USER ||--o{ NOTIFICATION : "receives"
    USER ||--o{ AUDIT_LOG : "initiates"

    STAFF_PROFILE ||--o{ STAFF_UNIT_ASSIGNMENT : "assigned"
    UNIT ||--o{ STAFF_UNIT_ASSIGNMENT : "employs"
    UNIT ||--o{ CATEGORY : "categorizes"
    UNIT ||--o{ PRODUCT : "offers"
    UNIT ||--o{ ORDER : "fulfils"

    CATEGORY ||--o{ PRODUCT : "groups"
    PRODUCT ||--o{ PRODUCT_IMAGE : "has"
    PRODUCT ||--o{ PRODUCT_VARIANT : "has"
    PRODUCT ||--o| INVENTORY : "tracks"

    CART ||--o{ CART_ITEM : "contains"
    PRODUCT ||--o{ CART_ITEM : "in"
    PRODUCT_VARIANT ||--o{ CART_ITEM : "specifies"

    CUSTOM_ORDER_REQUEST ||--o{ QUOTATION : "generates"
    QUOTATION ||--o{ QUOTATION_ITEM : "itemizes"
    QUOTATION ||--o| ORDER : "converts to"

    ORDER ||--o{ ORDER_ITEM : "comprises"
    ORDER ||--o{ PAYMENT : "funded by"
    ORDER ||--o{ ORDER_STATUS_HISTORY : "tracks"
    ORDER ||--o{ PRODUCTION_UPDATE : "progresses"
    ORDER ||--o{ DESIGN_PROOF : "validates"
    ORDER ||--o| DELIVERY : "ships with"

    PAYMENT ||--o{ PAYMENT_EVENT : "logs"
    PAYMENT ||--o{ REFUND : "reverses"
```

---

## 4. DETAILED DATA DICTIONARY

### 4.1 Authentication & RBAC

#### `User`
| Field | Type | Attributes | Description |
|---|---|---|---|
| `id` | String (UUID) | Primary Key | Unique user identifier |
| `email` | String | Unique, Indexed | Customer or staff email address |
| `passwordHash` | String | Not Null | Argon2id / bcrypt salted hash |
| `fullName` | String | Not Null | User full legal name |
| `phoneNumber` | String | Nullable | Primary contact phone number |
| `role` | Enum `UserRole` | Default `CUSTOMER` | User role for permission checks |
| `isActive` | Boolean | Default `true` | Account active state |
| `isVerified` | Boolean | Default `false` | Email verification status |
| `createdAt` | DateTime | Default `now()` | Account creation timestamp |

#### `StaffProfile` & `StaffUnitAssignment`
- `StaffProfile` holds university staff designation, EDC staff number, and suspension status.
- `StaffUnitAssignment` connects a staff member to an EDC business unit with specific unit roles (`MANAGER`, `PRODUCTION`, `SALES`, `SUPERVISOR`). Enables strict unit isolation.

---

### 4.2 Product & Inventory Models

#### `Product`
- `basePrice`: `Decimal(12, 2)` (Nigerian Naira).
- `discountPrice`: `Decimal(12, 2)` (Optional promotion).
- `isQuotationOnly`: `Boolean`. If `true`, customers cannot directly purchase without a staff quote.
- `preparationTimeDays`: Production lead time in days.
- `publicationStatus`: `DRAFT`, `PUBLISHED`, `ARCHIVED`.

#### `Inventory`
- `quantityOnHand`: Total physical inventory in stock.
- `reservedQuantity`: Units locked in open checkout sessions / processing orders.
- `lowStockThreshold`: Reorder trigger point (defaults to 5 units).

---

### 4.3 Custom Orders, Quotations & Order Management

#### `CustomOrderRequest`
Stores unit-specific bespoke requests with structured specifications in PostgreSQL `JSONB`:
- **Tailoring:** clothing type, chest, waist, hips, length, fabric choice.
- **Bakery:** cake tiers, flavor (vanilla/red velvet/chocolate), inscription text, dietary flags.
- **Hair Making:** style (knotless braids, wig revamp), length (inches), attachment color.
- **Printing:** paper grammage, banner dimensions (ft), finish (gloss/matte), artwork files.
- **Shoes/Bags:** size, leather shade, custom embroidery or repair diagnostic.
- **Bedding:** mattress dimensions (4x6, 6x6, 7x7), thread count, sheet sets.

#### `Quotation` & `QuotationItem`
Staff review custom requests and create official quotations with line items, expiry date, subtotal, delivery fee, and net total. When accepted by the customer, it automatically transitions into a confirmed `Order`.

#### `Order`
Lifecycle States:
`DRAFT` -> `SUBMITTED` -> `AWAITING_REVIEW` -> `QUOTATION_SENT` -> `AWAITING_PAYMENT` -> `PAYMENT_PENDING` -> `PAID` -> `PROCESSING` -> `AWAITING_CUSTOMER_INFORMATION` -> `AWAITING_DESIGN_APPROVAL` -> `READY_FOR_PICKUP` -> `OUT_FOR_DELIVERY` -> `DELIVERED` -> `COMPLETED`  
Exceptions: `CANCELLED`, `REFUND_PENDING`, `REFUNDED`, `DISPUTED`.

---

### 4.4 Payments & Auditing

#### `Payment`
- Connects to Paystack via `paymentReference` and `paystackReference`.
- Supports verified direct bank transfers via `bankTransferProofUrl` and manual Finance Officer approval.
- Webhook events are logged idempotently in `PaymentEvent` table using unique event hashes.

#### `AuditLog`
Records critical administrative and financial activities with actor IP, User-Agent, entity UUID, previous state, and new state.

---

## 5. MIGRATION & MAINTENANCE PROCEDURES

1. Run migrations: `npx prisma migrate dev --name <migration_name>`
2. Seed initial data: `npm run seed`
3. Generate Prisma Client: `npx prisma generate`
4. Inspect database visually: `npx prisma studio`

