# EDC FUDMA SYSTEM ARCHITECTURE & TECHNICAL BLUEPRINT

**Platform:** EDC FUDMA Digital Commerce Engine & Enterprise Operations Suite  
**Official Motto & Slogan:** **"OUR SKILLS, YOUR SOLUTIONS."**  
**Repository Working Directory:** `edc-fudma-platform/`  

---

## 1. ARCHITECTURAL OVERVIEW

The platform employs a decoupled, production-grade client-server architecture:
- **Frontend Client (`frontend/`):** A modern Single Page Application (SPA) built with React 18, Vite, TypeScript Strict Mode, and Tailwind CSS. Runs on port `3000`.
- **Backend API Engine (`backend/`):** A robust RESTful API service built with Node.js LTS, Express.js, TypeScript Strict Mode, and Prisma ORM. Runs on port `5000`.
- **Database Layer:** PostgreSQL LTS database (`edc_fudma_db`) featuring 35 normalized relational models, foreign keys, indexes, and high-precision `Decimal(12, 2)` monetary values.
- **Payment Gateway:** Paystack integration supporting debit cards, bank transfers, USSD, and automated webhook verification, alongside manual university account bank transfer slip uploads.
- **Storage Subsystem:** Local sandboxed file upload engine (`uploads/`) with strict MIME-type validation, unique UUID renaming, and anti-traversal security headers.

---

## 2. FULL-STACK INTERACTION ARCHITECTURE

```mermaid
flowchart TD
    subgraph ClientLayer ["Client Layer (Web & Mobile Browser)"]
        Browser["User Browser\n(Student, Staff, Admin)"]
    end

    subgraph FrontendApp ["Frontend Application (Vite Dev Server / Static CDN) - Port 3000"]
        SPA["React 18 SPA\nReact Router + TanStack Query\nTailwind CSS"]
        ViteProxy["Vite Server Proxy\nRoutes /api and /uploads\nSame-Origin Isolation"]
    end

    subgraph BackendAPI ["Backend Engine (Express + TypeScript) - Port 5000"]
        Middlewares["Security Middleware Stack\nHelmet • CORS • Rate Limiter\nCookie Parser • JSON Body Parser"]
        AuthModule["Auth & RBAC Guards\nJWT Verify • Unit Isolation Check"]
        BusinessModules["Business Logic Controllers & Services\nUnits • Products • Cart • Orders\nCustomRequests • Quotes • Payments"]
        FileService["Multer Upload Engine\nMIME & Magic-Byte Guard\nSandboxed /uploads"]
    end

    subgraph PersistenceLayer ["Persistence Layer"]
        PrismaORM["Prisma Client ORM\nType-safe SQL Generation\nDecimal Financial Support"]
        PostgresDB[("PostgreSQL Database (edc_fudma_db)\n35 Normalized Models\nFK Constraints & Indexes")]
    end

    subgraph ExternalServices ["External Services"]
        PaystackAPI["Paystack Payment Gateway\nWebhook Notifications\nCard & Bank Verification"]
    end

    Browser -->|HTTP Requests| SPA
    SPA -->|/api/v1 Calls| ViteProxy
    ViteProxy -->|Proxy Forward| Middlewares
    Middlewares --> AuthModule
    AuthModule --> BusinessModules
    BusinessModules --> FileService
    BusinessModules -->|DB Transactions| PrismaORM
    PrismaORM -->|SQL Queries| PostgresDB
    BusinessModules -->|Initialize / Verify| PaystackAPI
    PaystackAPI -.->|Webhook Events| Middlewares
```

---

## 3. REPOSITORY TOPOLOGY & FOLDER STRUCTURE

```
edc-fudma-platform/
├── backend/                             # Express + TypeScript API Server
│   ├── prisma/
│   │   ├── schema.prisma               # 35 PostgreSQL models & relations
│   │   ├── seed.ts                     # Database seeder (Units, categories, products)
│   │   └── seedUsers.ts                # Seeder for demo/admin accounts
│   ├── src/
│   │   ├── app.ts                      # Express app configuration & middleware
│   │   ├── index.ts                    # Server startup & graceful shutdown
│   │   ├── config/                     # Environment, Prisma client, Logger (Winston)
│   │   ├── middleware/                 # Auth, roles, error handler, rate limit
│   │   ├── modules/                    # Feature modules (Controller, Service, Schema, Routes)
│   │   │   ├── admin/                  # Administrative operations, audit logs, staff
│   │   │   ├── analytics/              # Revenue, sales, and inventory KPIs
│   │   │   ├── appointments/           # Studio & salon booking management
│   │   │   ├── auth/                   # Registration, login, cookies, tokens
│   │   │   ├── cart/                   # Persistent user cart operations
│   │   │   ├── customRequests/         # Custom order submissions & evaluations
│   │   │   ├── orders/                 # Order lifecycle, items, status transitions
│   │   │   ├── payments/               # Paystack and bank transfer verification
│   │   │   ├── production/             # Workshop stages & proof review
│   │   │   ├── products/               # Product catalog, variants, inventory
│   │   │   ├── quotations/             # Itemized quotation generation & acceptance
│   │   │   ├── support/                # Customer tickets and live messages
│   │   │   ├── units/                  # Seven official EDC business units
│   │   │   └── uploads/                # File upload endpoints & file serving
│   │   ├── utils/                      # Password hashing, JWT utils, errors
│   │   └── tests/                      # Jest & Supertest integration suites
│   ├── dist/                           # Compiled production Node.js bundle
│   └── uploads/                        # Sandboxed directory for uploaded files
│
├── frontend/                            # React 18 + Vite SPA
│   ├── src/
│   │   ├── components/                 # Reusable UI components (Button, Modal, Navbar, etc.)
│   │   ├── features/                   # AuthContext, CartContext providers
│   │   ├── layouts/                    # RootLayout, DashboardLayout, AdminLayout
│   │   ├── lib/                        # Axios client instance, date formatters, cn utils
│   │   ├── pages/                      # Page components
│   │   │   ├── public/                 # Home, Products, Units, About, Contact, Track
│   │   │   ├── customer/               # Customer Portal (Orders, Quotes, Custom, Tickets)
│   │   │   └── admin/                  # Admin Dashboard (Overview, Units, Orders, Settings)
│   │   ├── routes/                     # AppRoutes & ProtectedRoute guards
│   │   ├── services/                   # Typed API service modules (Axios wrappers)
│   │   └── types/                      # TypeScript interfaces, enums, DTOs
│   ├── public/                         # Static assets, favicon, logos
│   └── vite.config.ts                  # Vite configuration with proxy for /api & /uploads
│
└── docs/                               # Comprehensive project documentation
```

---

## 4. DATABASE MODELS & RELATIONSHIPS SUMMARY

The database schema (`backend/prisma/schema.prisma`) comprises 35 normalized models grouped into logical domains:

1. **Identity & Access:** `User`, `CustomerProfile`, `StaffProfile`, `Role`, `Permission`, `RolePermission`, `StaffUnitAssignment`.
2. **Business Units & Catalog:** `Unit`, `Category`, `Product`, `ProductImage`, `ProductVariant`, `Inventory`.
3. **Cart & Ordering:** `Cart`, `CartItem`, `Order`, `OrderItem`, `OrderStatusHistory`, `OrderAssignment`.
4. **Custom Production & Quotes:** `CustomOrderRequest`, `ServiceRequest`, `Quotation`, `QuotationItem`, `ProductionUpdate`, `DesignProof`.
5. **Finance & Transactions:** `Payment`, `PaymentEvent`, `Refund`.
6. **Support & Customer Engagement:** `Appointment`, `SupportTicket`, `SupportMessage`, `Review`, `Notification`.
7. **System Governance:** `UploadedFile`, `AuditLog`, `SystemSetting`.

### Relational Integrity Principles
- **No Cascading Financial Deletions:** Deleting a user or product never cascades to delete confirmed `Order`, `Payment`, or `Quotation` records.
- **Immutable Financial Data:** `Quotation` and `Payment` line items are locked upon customer acceptance or payment success.
- **Unit Isolation:** Every `Product`, `CustomOrderRequest`, and `OrderAssignment` is tagged with a `unitId`, preventing cross-unit visibility.

