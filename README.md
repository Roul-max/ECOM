# Impulse — Full-Stack E-Commerce Platform

A production-grade e-commerce application built with the MERN stack and TypeScript.

## Tech Stack

**Backend**
- Node.js + Express + TypeScript
- MongoDB + Mongoose (Decimal128 for prices)
- Redis (ioredis) — product & query caching
- JWT (access + refresh token rotation)
- Zod — request validation
- Winston — structured logging
- Razorpay — payment gateway
- Helmet, express-rate-limit, express-mongo-sanitize — security

**Frontend**
- React 18 + TypeScript + Vite
- Tailwind CSS (custom violet theme, dark mode)
- React Router v6 (lazy-loaded routes)
- Axios with interceptors (auto token refresh)
- Context API — Auth, Cart, Compare, Toast, Theme

## Features

- JWT auth with refresh token rotation and HTTP-only cookies
- Product catalogue with category filtering, search, sort, pagination
- Redis-cached product queries (60s TTL)
- Review system with average rating recalculation
- Cart with stock validation and guest→user sync
- Order management with MongoDB transactions (cancel + stock restore)
- Razorpay payment integration with signature verification
- Admin dashboard — stats, product CRUD, order status updates
- Soft deletes on products
- AI shopping assistant (Gemini)
- Per-route error boundaries — one page crash doesn't affect others
- Rate limiting on auth routes (10 req / 15 min)

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Redis (local or Upstash)

### Backend

```bash
cd backend
cp .env.example .env        # fill in your values
npm install
npm run dev                 # starts on :5000
npm run seed                # seeds categories, products, users, reviews
```

### Frontend

```bash
cd frontend
cp .env.local.example .env.local   # set VITE_API_URL
npm install
npm run dev                         # starts on :5173
```

### Tests

```bash
cd backend
npm test                  # runs all unit + integration tests
npm run test:coverage     # with coverage report
```

## Environment Variables

See `backend/.env.example` for all required keys.

| Key | Description |
|-----|-------------|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Access token signing secret |
| `JWT_REFRESH_SECRET` | Refresh token signing secret |
| `REDIS_URL` | Redis connection URL |
| `RAZORPAY_KEY_ID` | Razorpay public key |
| `RAZORPAY_KEY_SECRET` | Razorpay secret key |
| `FRONTEND_URL` | Allowed CORS origin |

## Project Structure

```
Impulse/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Route handlers (typed Request/Response)
│   │   ├── middleware/      # auth, validate, error, asyncHandler
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # Express routers with Zod validation
│   │   ├── services/        # Business logic (order, payment, AI)
│   │   ├── validators/      # Zod schemas
│   │   ├── tests/
│   │   │   ├── unit/        # generateToken, schemas
│   │   │   └── integration/ # auth routes (supertest)
│   │   └── utils/           # logger (Winston), generateToken
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/      # UI components with per-page ErrorBoundary
    │   ├── context/         # Auth, Cart, Compare, Toast, Theme
    │   └── pages/           # Lazy-loaded route pages
    ├── services/            # API service layer
    └── utils/               # axios instance, logger, cn
```
