# Impulse — Full-Stack E-Commerce Platform

> A production-grade e-commerce application built with the MERN stack and TypeScript.

🔗 **Live Demo → [impulseecom.vercel.app](https://impulseecom.vercel.app)**

---

## 🚀 Demo Login

| Role  | Email | Password |
|-------|-------|----------|
| Admin | admin@impulse.com | Admin@123 |
| User  | reviewer1@impulse.com | Admin@123 |

> Credentials are pre-filled on the login page — just click **Continue to Shopping**.

---

## 📸 Screenshots

> Admin Dashboard
![Admin Dashboard](https://impulseecom.vercel.app/og-dashboard.png)

> Product Catalogue
![Product Catalogue](https://impulseecom.vercel.app/og-catalogue.png)

> Cart & Checkout
![Cart](https://impulseecom.vercel.app/og-cart.png)

---

## ⚙️ Tech Stack

| Layer | Stack |
|-------|-------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB + Mongoose (Decimal128 for prices) |
| Cache | Redis (ioredis) — 60s TTL on product queries |
| Auth | JWT access + refresh token rotation, HTTP-only cookies |
| Payments | Razorpay with signature verification |
| AI | Gemini — AI shopping assistant |
| Validation | Zod (backend), real-time (frontend) |
| Logging | Winston structured logs |
| Security | Helmet, express-rate-limit, express-mongo-sanitize |
| Testing | Jest + Supertest (unit + integration) |
| Deployment | Vercel (frontend) · Render (backend) · UptimeRobot (keep-alive) |

---

## ✨ Key Features

- **JWT auth** — refresh token rotation, HTTP-only cookies, auto token refresh via Axios interceptors
- **Product catalogue** — category filtering, search, sort, pagination, Redis-cached (60s TTL)
- **Cart** — stock validation, guest → user sync on login
- **Orders** — MongoDB transactions for cancel + stock restore
- **Payments** — Razorpay integration with HMAC signature verification
- **Reviews** — average rating recalculated on every write
- **Admin dashboard** — revenue stats, low stock alerts, order status breakdown, product CRUD
- **AI assistant** — Gemini-powered shopping assistant
- **Soft deletes** on products
- **Per-route error boundaries** — one page crash doesn't affect others
- **Rate limiting** — 10 req / 15 min on auth routes

---

## 🏃 Getting Started

### Prerequisites
- Node.js 18+, MongoDB, Redis

### Backend
```bash
cd backend
cp .env.example .env        # fill in your values
npm install
npm run dev                 # :5000
npm run seed                # seed categories, products, users, reviews
```

### Frontend
```bash
cd frontend
cp .env.local.example .env.local   # set VITE_API_URL
npm install
npm run dev                         # :5173
```

### Tests
```bash
cd backend
npm test                  # unit + integration
npm run test:coverage     # with coverage report
```

---

## 🔑 Environment Variables

See `backend/.env.example` for all keys.

| Key | Description |
|-----|-------------|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Access token secret |
| `JWT_REFRESH_SECRET` | Refresh token secret |
| `REDIS_URL` | Redis connection URL |
| `RAZORPAY_KEY_ID` | Razorpay public key |
| `RAZORPAY_KEY_SECRET` | Razorpay secret key |
| `FRONTEND_URL` | Allowed CORS origin |

---

## 📁 Project Structure

```
Impulse/
├── backend/
│   └── src/
│       ├── controllers/     # Route handlers (typed Request/Response)
│       ├── middleware/      # auth, validate, error, asyncHandler
│       ├── models/          # Mongoose schemas
│       ├── routes/          # Express routers with Zod validation
│       ├── services/        # Business logic (order, payment, AI)
│       ├── validators/      # Zod schemas
│       ├── tests/
│       │   ├── unit/        # generateToken, schemas
│       │   └── integration/ # auth routes (supertest)
│       └── utils/           # logger (Winston), generateToken
└── frontend/
    └── src/
        ├── components/      # UI components with per-page ErrorBoundary
        ├── context/         # Auth, Cart, Compare, Toast, Theme
        ├── pages/           # Lazy-loaded route pages
        ├── services/        # API service layer
        └── utils/           # axios instance, logger, cn
```
