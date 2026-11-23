# Label4Street Phase 1

## 📖 Overview
A modular monolith built with **Next.js (App Router) + TypeScript + Tailwind CSS** and **PostgreSQL** (via Prisma). Implements the Phase‑1 digital catalogue, offline‑store engagement, and a secure admin area.

## 🛠️ Tech Stack
- **Frontend:** Next.js 13 (App Router), TypeScript, TailwindCSS
- **Backend / ORM:** Prisma (PostgreSQL)
- **Auth:** NextAuth.js (password‑based admin login)
- **Image storage:** Cloudinary (configurable)
- **Env secrets:** Stored in `.env` (see `.env.example`)

## ⚙️ Setup & Development
1. **Clone & install**
   ```bash
   git clone <repo-url>
   cd Label4Street
   npm install
   ```
2. **Create a `.env`** from the example:
   ```bash
   cp .env.example .env
   # Fill in real values (DATABASE_URL, secrets, WhatsApp number, etc.)
   ```
3. **Run database migrations**
   ```bash
   npx prisma migrate dev --name init
   ```
4. **Seed demo data** (creates placeholder categories, a demo product, and a super‑admin with password `admin123` – change before launch)
   ```bash
   node prisma/seed.ts
   ```
5. **Start the dev server**
   ```bash
   npm run dev   # default script points to `next dev`
   ```
   Open http://localhost:3000.

## 👤 First Super‑Admin
The seed script creates an admin user:
- **Email:** `admin@example.com`
- **Password:** `admin123`
After first login, immediately change the password via the admin UI and update the admin record in the DB.

## 📦 Scripts (package.json)
```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "prisma:migrate": "prisma migrate dev --name init",
  "prisma:seed": "node prisma/seed.ts",
  "lint": "next lint",
  "typecheck": "tsc --noEmit"
}
```

## 🚀 Launch Blockers (must be supplied before production)
- **PostgreSQL connection string** (`DATABASE_URL`).
- **NextAuth secret** (`NEXTAUTH_SECRET`).
- **JWT secret** (`JWT_SECRET`).
- **WhatsApp number**, store address, map link, contact email/phone.
- Real product images (replace placeholder URLs).
- Update super‑admin credentials.

## 📚 Next Steps (implementation roadmap)
1. **Public UI** – Header, Footer, Home, Shop, Category, Product detail, Request‑to‑Try form, WhatsApp links, Store page.
2. **Admin area** – Secure login, dashboard, product CRUD, inventory movements, enquiry management, site settings, role‑based access.
3. **API routes** – Public product endpoints (exclude private fields), admin‑protected CRUD, enquiry submission (rate‑limited).
4. **SEO & Accessibility** – Meta tags, sitemap, robots.txt, ARIA attributes, focus states.
5. **Testing** – Unit tests for discount logic, stock status, API validation; e2e smoke tests.
6. **Performance** – Image optimisation, lazy loading, pagination.

---
*All placeholder data is clearly marked; replace with real content before launch.*