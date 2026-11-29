# EDC FUDMA Frontend Application
## Customer E-Commerce Marketplace, Custom Order Portal & Administrative Dashboard

**Institution:** Entrepreneurship Development Centre (EDC), Federal University Dutsin-Ma (FUDMA) Branch  
**Official Slogan:** **OUR SKILLS, YOUR SOLUTIONS.**

---

## 1. Overview
The EDC FUDMA frontend is a responsive React 18 + TypeScript + Vite single-page application providing:
- **Public Storefront:** Hero branding, 7 official business-unit storefronts (`Tailoring`, `Bakery`, `Hair Making`, `Printing`, `One Minute Passport`, `Shoe and Bags`, `Bedding`), product search/filtering, product detail galleries, custom order request builder, public order tracker, and institutional contact pages.
- **Customer Portal:** 1-click and credential authentication, persistent cart, checkout (Paystack & bank transfer), order history, custom order tracking, quotations review, appointments, and support tickets.
- **Administrative & Unit Operations Suite:** Real-time revenue analytics across all 7 units, 1-click inline order status management, custom request review, quotation builder, product and inventory management, finance verification, and staff management.

---

## 2. Technology Stack
- **Framework:** React 18.3 + TypeScript (Strict Mode)
- **Build Tool:** Vite 5
- **Styling:** Tailwind CSS 3 (`fudma-green` & `fudma-gold` brand palette)
- **Routing:** React Router v6 (with SPA fallback via `public/_redirects`)
- **HTTP Client:** Axios (`withCredentials: true` + `Authorization: Bearer` interceptor)
- **Testing:** Vitest + React Testing Library + JSDOM

---

## 3. Environment Variables

Copy `.env.example` to `.env` for local development:

```bash
cp .env.example .env
```

| Variable | Description | Example (Local) | Example (Render Production) |
| :--- | :--- | :--- | :--- |
| `VITE_API_BASE_URL` | Backend REST API `/api/v1` base URL | `http://localhost:5000/api/v1` | `https://edc-fudma-backend.onrender.com/api/v1` |
| `VITE_PAYSTACK_PUBLIC_KEY` | Public Paystack key (never put secret keys in frontend) | `pk_test_...` | `pk_live_...` or `pk_test_...` |

---

## 4. Available Scripts

```bash
# Install dependencies
npm install

# Start local development server on http://localhost:3000
npm run dev

# Type-check and build production static bundle to ./dist
npm run build

# Run Vitest unit and component tests
npm test

# Preview production build locally
npm run preview
```

---

## 5. Render Static Site Deployment
- **Root Directory:** `frontend`
- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `dist`
- **Rewrite Rule:** `/*` → `/index.html` (also configured automatically via `public/_redirects` and `render.yaml`)

