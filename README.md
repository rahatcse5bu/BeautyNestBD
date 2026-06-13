# 💄 BeautyNestBD

A full-stack ecommerce platform for selling **beauty & cosmetic products imported from China**, built for the Bangladesh market. Includes a customer storefront, an admin panel, and a REST API.

> Currency in **BDT (৳)** · **Cash on Delivery** + **bKash / Nagad** · Mobile-first, BD-friendly UX.

## 🧱 Tech Stack

| Layer | Tech |
|-------|------|
| Backend API | **NestJS** + **Mongoose** (MongoDB Atlas) |
| Auth | JWT (customer + admin roles) |
| Frontend | **Next.js 14** (App Router) + **Tailwind CSS** |
| Database | **MongoDB** (remote Atlas) |

The frontend is a single Next.js app serving **both** the customer storefront and the `/admin` panel.

---

## 📂 Project Structure

```
BeautyNestBD/
├── backend/                 # NestJS REST API
│   └── src/
│       ├── auth/            # JWT auth, role guards
│       ├── users/           # user schema & service
│       ├── categories/      # categories + sub-categories (self-referencing tree)
│       ├── products/        # products with filters / search / pagination
│       ├── orders/          # COD / bKash / Nagad orders, stock handling
│       └── seed/            # DB seeder (admin, categories, demo products)
└── frontend/                # Next.js + Tailwind
    └── src/
        ├── app/(shop)/      # storefront: home, shop, product, cart, checkout, track, login
        ├── app/admin/       # admin: dashboard, products, categories, orders
        ├── components/      # Navbar, Footer, ProductCard, ProductDetail
        └── lib/             # api client, cart & auth contexts, BDT formatting, types
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ (tested on v22)
- The MongoDB Atlas connection string is already configured in `backend/.env`.

### 1. Backend (API → http://localhost:4000/api)

```bash
cd backend
npm install
npm run seed      # populates Atlas with admin + categories + demo products
npm run start:dev # starts the API with hot reload
```

### 2. Frontend (Store → http://localhost:3000)

```bash
cd frontend
npm install
npm run dev
```

Open:
- 🛍️ Storefront → http://localhost:3000
- 🔐 Admin panel → http://localhost:3000/admin

---

## 🖼️ Image Storage (Cloudinary)

Product & category images are uploaded to **Cloudinary** from the admin panel (the secret stays server-side). Add your keys to `backend/.env`:

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLOUDINARY_FOLDER=beautynestbd
```

Then restart the backend. In **Admin → Products / Categories** you'll get a drag-to-upload image box (the first product image is used as the "Main" thumbnail). Uploads are auto-resized (max 1000×1000) and quality-optimized.

- `POST /api/upload/image` — single image (field `file`), admin only
- `POST /api/upload/images` — up to 6 images (field `files`), admin only

> The seeded demo products use Unsplash URLs; new/edited products use your Cloudinary uploads. Until the keys are set, the uploader returns a "Cloudinary is not configured" error.

## 📧 Email Notifications (SMTP)

Order emails are sent via **SMTP (nodemailer)** — graceful by design: if SMTP isn't configured or a send fails, **the order still succeeds** (failures are only logged). Configure in `backend/.env`:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false           # true only for port 465
SMTP_USER=your@gmail.com
SMTP_PASS=your_app_password # Gmail → App Password (NOT your login password)
MAIL_FROM=BeautyNestBD <no-reply@beautynestbd.com>
MAIL_ADMIN=owner@yourstore.com   # who receives "new order" alerts (defaults to ADMIN_EMAIL)
STORE_URL=http://localhost:3000  # used for links in emails
```

> **Gmail:** enable 2-Step Verification, then create an **App Password** (Google Account → Security → App passwords) and use that 16-char value as `SMTP_PASS`. Any SMTP provider works (SendGrid, Mailgun, Brevo, Zoho, etc.).

On boot the backend verifies the SMTP connection and logs `✅ SMTP connection verified` (or a warning if not configured).

**What gets sent:**
| Event | Recipient | Email |
|-------|-----------|-------|
| Order placed | Customer (if email given) | Order confirmation + summary + track link |
| Order placed | Admin (`MAIL_ADMIN`) | New-order alert with customer & payment details |
| Status changed (admin updates order) | Customer | Status update (confirmed / shipped / delivered / cancelled …) |

The checkout form now collects an optional **customer email**; for logged-in customers it falls back to their account email.

## 🔑 Default Admin Login

```
Email:    admin@beautynestbd.com
Password: admin1234
```
(configurable in `backend/.env` → `ADMIN_EMAIL` / `ADMIN_PASSWORD`, applied on `npm run seed`)

---

## ✨ Features

### Customer Storefront
- **Homepage** — hero, category grid, Featured / Best Sellers / New Arrivals, trust badges.
- **Shop page** — filter by category & sub-category, price range, sort (newest / popular / price), pagination, search.
- **Single product page** — image gallery, quantity picker, Add to Cart / Buy Now, delivery & COD info, related products.
- **Cart** — persisted in `localStorage`, free-delivery progress bar.
- **Checkout** — Bangladesh address form (division/district/area), phone validation, **COD / bKash / Nagad**, live delivery-fee calculation.
- **Order tracking** — track by order number with a visual status timeline.
- Optional account (register/login) — **guest checkout** is supported.

### Admin Panel (`/admin`, admin role only)
- **Dashboard** — orders, pending, revenue, product counts + recent orders + low-stock alerts.
- **Products** — full CRUD with category/sub-category, pricing, stock, images, featured/active flags.
- **Categories** — manage top-level categories and sub-categories.
- **Orders** — view all orders, full details drawer, update status (pending → delivered / cancelled).

### Bundles & Quantity Discounts 🎁
Two admin-configurable ways to sell more:

1. **Combo packs** (curated bundles) — admin builds a fixed set of products sold at one special price (e.g. "Glow Up Skincare Combo"). Browse at `/bundles`, detail at `/bundle/[slug]`, managed in **Admin → Combos**. Adding a combo to the cart is one click; on order it expands into its components (each component's stock is decremented) while charging the combo price. Savings vs. buying separately are shown.
2. **Quantity / tiered discounts** (per product) — e.g. *Buy 2+ → ৳405 each, Buy 3+ → ৳382 each*. Set per product in **Admin → Products**. The product page shows a price tier table and live per-quantity pricing; the cart applies the best tier automatically.

All bundle/tier pricing is recomputed **server-side** at checkout, so the client can't tamper with it. The `seed` script ships demo combos and gives ~35% of products quantity discounts.

### Bangladesh-friendly touches 🇧🇩
- Prices in **৳ (BDT)** everywhere.
- **Cash on Delivery** as the default payment method.
- **bKash / Nagad** mobile-banking with transaction-ID capture.
- Delivery fee: **Inside Dhaka ৳60 · Outside Dhaka ৳120 · Free over ৳2000**.
- Bengali (Hind Siliguri) font + bilingual microcopy.
- Mobile-first responsive layout.

---

## 🔌 Key API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` · `/api/auth/login` | Auth |
| `GET`  | `/api/categories/tree` | Categories with nested sub-categories |
| `GET`  | `/api/products` | List with `category`, `subCategory`, `search`, `minPrice`, `maxPrice`, `sort`, `page` |
| `GET`  | `/api/products/:slug` · `/:slug/related` | Product detail & related |
| `GET`  | `/api/bundles` · `/:slug` | Combo bundles (list / detail), `?featured=true` |
| `POST` | `/api/orders` | Place order — items accept `{product,qty}` or `{bundle,qty}` (guest or logged-in) |
| `GET`  | `/api/orders/track/:orderNumber` | Public order tracking |
| `GET`  | `/api/products/admin/all` · `/api/orders/admin/*` | Admin (JWT + admin role) |

---

## 📝 Notes
- Order prices are always recalculated **server-side** from the database — client prices are never trusted.
- Placing an order **decrements stock** and increments the `sold` counter.
- bKash/Nagad here capture a transaction ID for manual verification (no payment gateway integration yet — a natural next step).
- To reset demo data at any time: `cd backend && npm run seed`.
# BeautyNestBD
