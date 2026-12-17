# Impulse

A production-grade e-commerce platform built with the MERN stack and TypeScript. Covers the full commerce lifecycle — auth, catalogue, cart, checkout, payments, and admin — with an emphasis on correctness, security, and observability.

**Live → [impulseecom.vercel.app](https://impulseecom.vercel.app)**

---

## Demo Credentials

| Role  | Email | Password |
|-------|-------|----------|
| Admin | admin@impulse.com | Admin@123 |
| User  | reviewer1@impulse.com | Admin@123 |

Credentials are pre-filled on the login page.

---

## Architecture

```
client (Vercel)  ──►  REST API (Render)  ──►  MongoDB Atlas
                            │
                            ├──► Redis (Upstash)   — query cache
                            ├──► Razorpay          — payments
                            └──► Gemini            — AI assistant
```

**Frontend** — React 18, TypeScript, Vite, Tailwind CSS, React Router v6 (lazy-loaded), Axios with interceptor-based token refresh, Context API (Auth, Cart, Compare, Toast, Theme).

**Backend** — Node.js, Express, TypeScript, Mongoose (Decimal128 for monetary values), ioredis, Winston structured logging, Zod request validation, Helmet + express-rate-limit + express-mongo-sanitize.

---

## Key Design Decisions

**Auth** — JWT access + refresh token rotation stored in HTTP-only cookies. Axios interceptors transparently retry failed requests after a token refresh, so the user never sees a 401.

**Prices** — Stored as `Decimal128` in MongoDB to avoid floating-point drift. Serialised to plain numbers at the API boundary before reaching the client.

**Caching** — Product list and detail queries are cached in Redis with a 60s TTL. Cache is invalidated on product writes. This keeps read latency low without stale data risk.

**Orders** — Cancel + stock restore runs inside a MongoDB session transaction. Either both writes commit or neither does.

**Payments** — Razorpay order creation on the backend; signature verified server-side with HMAC-SHA256 before the order is marked paid. The client never touches the secret key.

**Error handling** — Per-route React error boundaries isolate crashes to a single page. The backend uses a centralised async error handler so no unhandled promise rejections reach Express.

**Rate limiting** — Auth routes are capped at 10 requests / 15 min to slow credential stuffing.

---

## Project Structure

```
Impulse/
├── backend/
│   └── src/
│       ├── controllers/     # Thin route handlers — delegate to services
│       ├── middleware/       # auth, validate, asyncHandler, errorHandler
│       ├── models/           # Mongoose schemas with index definitions
│       ├── routes/           # Express routers — Zod schema attached per route
│       ├── services/         # Business logic: order, payment, AI assistant
│       ├── validators/       # Zod schemas (single source of truth for shapes)
│       ├── tests/
│       │   ├── unit/         # Token generation, Zod schema contracts
│       │   └── integration/  # Auth flow via supertest (no mocks)
│       └── utils/            # Winston logger, token helpers
└── frontend/
    └── src/
        ├── components/       # Shared UI — Button, Skeleton, ErrorBoundary, etc.
        ├── context/          # Auth, Cart, Compare, Toast, Theme providers
        ├── pages/            # Route-level components (lazy-loaded)
        ├── services/         # Typed API service layer (all fetch logic here)
        └── utils/            # Axios instance, cn, logger
```

---

## Getting Started

### Prerequisites

- Node.js 18+, MongoDB, Redis

### Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev        # :5000
npm run seed       # seed categories, products, users, reviews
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
npm test                # unit + integration
npm run test:coverage   # with coverage report
```

---

## Environment Variables

See `backend/.env.example` for the full list.

| Variable | Description |
|----------|-------------|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Access token signing secret |
| `JWT_REFRESH_SECRET` | Refresh token signing secret |
| `REDIS_URL` | Redis connection URL |
| `RAZORPAY_KEY_ID` | Razorpay public key |
| `RAZORPAY_KEY_SECRET` | Razorpay secret key |
| `FRONTEND_URL` | Allowed CORS origin |

---

## API Overview

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/login` | Login, returns access + refresh tokens |
| POST | `/api/auth/refresh` | Rotate refresh token |
| GET | `/api/products` | Paginated catalogue with filter/sort/search |
| GET | `/api/products/:slug` | Product detail |
| POST | `/api/orders` | Place order (auth required) |
| POST | `/api/payments/verify` | Verify Razorpay signature |
| GET | `/api/admin/stats` | Dashboard stats (admin only) |

Full route definitions are in `backend/src/routes/`.

---

## Deployment

| Service | Purpose |
|---------|---------|
| Vercel | Frontend — zero-config, edge CDN |
| Render | Backend — auto-deploy on push to `main` |
| MongoDB Atlas | Managed database |
| Upstash | Serverless Redis |
| UptimeRobot | Pings `/health` every 5 min to prevent Render cold starts |
