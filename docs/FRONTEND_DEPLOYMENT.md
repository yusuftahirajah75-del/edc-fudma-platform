# EDC FUDMA FRONTEND DEPLOYMENT & PRODUCTION GUIDE

**Institution:** Entrepreneurship Development Centre (EDC), Federal University Dutsin-Ma (FUDMA)  
**Official Motto & Slogan:** "OUR SKILLS, YOUR SOLUTIONS."  
**Application:** React 18 + Vite + TypeScript + Tailwind CSS Production Single Page Application (SPA)  
**Target Hosts:** Render Static Site / Vercel / Netlify / University Nginx Server  

---

## 1. PRODUCTION BUILD & ARTIFACTS

The frontend builds cleanly to static assets inside `edc-fudma-platform/frontend/dist/`:
```bash
cd edc-fudma-platform/frontend
npm run build
```

Generated production files:
- `dist/index.html` (SEO, OpenGraph, Favicon, Fonts)
- `dist/assets/index-[hash].css` (Tailwind CSS optimized bundle with FUDMA theme)
- `dist/assets/index-[hash].js` (Vite minified, treeshaken bundle)

---

## 2. ENVIRONMENT VARIABLES CONFIGURATION

Set the following environment variables in your deployment dashboard (e.g., Render Static Site or Vercel):

| Variable Name | Production Value Example | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | `https://edc-fudma-backend.onrender.com/api/v1` | URL of the live EDC backend API |
| `VITE_CENTRE_NAME` | `Entrepreneurship Development Centre (EDC)` | Institutional name |
| `VITE_CENTRE_SLOGAN` | `OUR SKILLS, YOUR SOLUTIONS.` | Official motto |
| `VITE_CENTRE_LOCATION` | `Sports Complex Take Off Campus, Federal University Dutsin-Ma, Dutsin-Ma` | Physical pickup location |
| `VITE_CENTRE_HOTLINE_1` | `+234 803 695 2915` | Official telephone 1 & WhatsApp |
| `VITE_CENTRE_HOTLINE_2` | `07040433707` | Official telephone 2 |
| `VITE_CENTRE_EMAIL` | `edc@fudma.edu.ng` | Official email |

---

## 3. DEPLOYING ON RENDER (STATIC SITE)

1. Connect the repository to **Render.com**.
2. Create a new **Static Site**.
3. Configure settings:
   - **Name:** `edc-fudma-frontend`
   - **Root Directory:** `edc-fudma-platform/frontend`
   - **Build Command:** `npm run build`
   - **Publish Directory:** `dist`
4. **Add Rewrite Rule (Single Page Application Routing):**
   - In Render Dashboard -> **Redirects / Rewrites**:
   - Source: `/*`
   - Destination: `/index.html`
   - Action: `Rewrite`
   *(This ensures client-side routes like `/products/slug`, `/customer/orders`, and `/units/tailoring-unit` resolve properly on refresh).*

---

## 4. DEPLOYING ON VERCEL

Create `edc-fudma-platform/frontend/vercel.json`:
```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```
Deploy via Vercel CLI:
```bash
vercel --prod
```

---

## 5. LOCAL DEVELOPMENT PREVIEW

To run both backend and frontend locally:

1. **Start PostgreSQL Database** (port 5432)
2. **Start Backend Server:**
   ```bash
   cd edc-fudma-platform/backend
   npm run dev
   # Backend listening at http://localhost:5000/api/v1
   ```
3. **Start Frontend Dev Server:**
   ```bash
   cd edc-fudma-platform/frontend
   npm run dev
   # Frontend running at http://localhost:3000
   ```
4. **Run Automated Test Suites:**
   - Frontend tests: `npm test` (Vitest, 10 tests across components)
   - Backend tests: `cd ../backend && npm test` (Jest + Supertest, 38 tests across 8 suites)

