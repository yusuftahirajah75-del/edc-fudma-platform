# ENTREPRENEURSHIP DEVELOPMENT CENTRE (EDC) — FUDMA BRANCH
## Digital Marketplace, Custom Order Engine, Payment & Enterprise Operations Platform

**Institution:** Federal University Dutsin-Ma (FUDMA), Katsina State, Nigeria  
**Official Motto & Slogan:** **OUR SKILLS, YOUR SOLUTIONS.**  
**Status:** Production Ready (Full-Stack Monorepo + Render Cloud Blueprint)

---

## 1. EXECUTIVE OVERVIEW
This repository contains the complete customer-facing e-commerce frontend, administrative operations suite, and backend API engine for the **Entrepreneurship Development Centre (EDC)** at Federal University Dutsin-Ma.

The platform digitizes all **seven official EDC business units**:
1. **Tailoring Unit (`TAILORING`):** Academic regalia, science lab coats, student uniforms, corporate apparel, and bespoke sewing.
2. **Bakery Unit (`BAKERY`):** Daily fresh loaves, conference catering, meat pies, and bespoke multi-tier celebration cakes.
3. **Hair Making Unit (`HAIR_MAKING`):** Hand-tied frontal wigs, salon styling, treatments, and student salon appointments.
4. **Printing Unit (`PRINTING`):** Large-format flex banners, glossy flyers, university PVC ID cards, and academic publications.
5. **One Minute Passport (`PASSPORT`):** Standard 60-second digital/physical passport photographs and visa biometric photography.
6. **Shoe and Bags Unit (`SHOE_BAG`):** Artisan handcrafted leather shoes, sandals, laptop bags, wallets, and leather restorations.
7. **Bedding Unit (`BEDDING`):** University hostel bedding packages, luxury fiber duvets, orthopaedic pillows, and bespoke linens.

---

## 2. FULL-STACK ARCHITECTURE

### Frontend (`./frontend`)
- **Stack:** React 18, TypeScript (Strict Mode), Vite 5, Tailwind CSS 3, React Router v6, TanStack Query, React Hook Form, Zod, Lucide Icons.
- **Capabilities:** Public storefront, 7 dedicated unit pages, product search & filtering, verified product image galleries, custom order request builder, real-time order tracker, 1-click & credential authentication, customer portal, and staff administrative console.
- **Documentation:** See [`frontend/README.md`](./frontend/README.md).

### Backend (`./backend`)
- **Stack:** Node.js, Express.js, TypeScript (Strict Mode), Prisma ORM, PostgreSQL (`DECIMAL(12,2)` monetary accuracy), Zod validation, Helmet, Rate Limiting, Multer, Jest + Supertest.
- **Capabilities:** Dual-mode authentication (`Authorization: Bearer` + HTTP-only cookies with `SameSite=None; Secure` in production), 8-role RBAC with unit isolation, ACID checkout and inventory reservation, custom requests & quotations, Paystack checkout & idempotent HMAC-SHA512 webhook verification, and resilient file uploads.
- **Documentation:** See [`backend/README.md`](./backend/README.md).

---

## 3. REPOSITORY STRUCTURE

```text
edc-fudma-platform/
├── frontend/                     # React 18 + TypeScript + Vite SPA
│   ├── public/_redirects         # Render Static Site SPA fallback rule
│   ├── src/                      # Components, Pages, Contexts, Services, Tests
│   ├── .env.example              # Frontend environment template
│   └── README.md                 # Frontend build & deployment guide
├── backend/                      # Express + TypeScript + Prisma API Engine
│   ├── prisma/
│   │   ├── schema.prisma         # 35 relational models & enums
│   │   ├── migrations/           # Production SQL migrations for `prisma migrate deploy`
│   │   ├── seed.ts               # Seeder for all 7 units, categories & products
│   │   ├── seedProductImages.ts  # 28 verified product-specific Unsplash images
│   │   └── seedUsers.ts          # Default Admin, Unit Manager & Student accounts
│   ├── src/                      # 22 domain modules, middleware, routes, tests
│   ├── .env.example              # Backend environment template
│   └── README.md                 # Backend API, migration & test guide
├── docs/
│   ├── DEPLOYMENT.md             # Render Cloud configuration, migration & backup guide
│   ├── SECURITY.md               # OWASP defenses & RBAC matrix
│   ├── API_DOCUMENTATION.md      # Complete REST endpoint reference
│   ├── DATABASE_DESIGN.md        # PostgreSQL schema & ERD dictionary
│   └── ADMIN_GUIDE.md            # Operations & administrative handbook
├── render.yaml                   # Render Blueprint (Static Site + Web Service + PostgreSQL)
├── docker-compose.yml            # Local container orchestration
└── README.md
```

---

## 4. LOCAL QUICKSTART

### 4.1 Backend Setup
```bash
cd backend
npm install
cp .env.example .env

# Apply production migrations & seed the 7 units + catalog
npx prisma migrate deploy
npm run seed

# Start backend on http://localhost:5000
npm run dev
```

### 4.2 Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env

# Start frontend on http://localhost:3000
npm run dev
```

---

## 5. RENDER CLOUD DEPLOYMENT

Complete step-by-step instructions for deploying the **Render Static Site**, **Render Free Web Service**, and **Render Free PostgreSQL Database** (including `render.yaml` Blueprint usage, `prisma migrate deploy`, `pg_dump` backups, and the production security checklist) are provided in [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md).
