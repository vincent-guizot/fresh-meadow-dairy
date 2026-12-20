# 🥛 Fresh Meadow Dairy — API (`applications/api`)

Core backend REST API for Fresh Meadow Dairy aligned with **Contract Kit (`Lighthouse 1.4.0`)**. Built with Express 4, Sequelize 6 (`sequelize-cli`), PostgreSQL 17 / Neon, UUID + `snake_case` schema, 6-key response envelope, JWT access/refresh tokens, Swagger OpenAPI (`/api/docs`), and Cloudinary with local `/uploads` fallback.

## Features
- **6-Key Response Contract:** `{ success, message, data, meta, error, requestId }` + `X-Request-Id` header and `meta.pagination` (`hasNextPage`, `hasPrevPage`).
- **Auth & RBAC:** `/auth/login`, `/auth/register`, `/auth/refresh`, `/auth/logout`, `/auth/me` with `bcryptjs` and role guards (`admin`, `staff`, `customer`).
- **Observability:** Public `/health`, `/version`, `/public`, and `admin`-only `/monitoring` & `/activities`.
- **PostgreSQL 17 / Neon Ready:** Supports `DATABASE_URL` / `DIRECT_URL` with automatic SSL and `db:create` auto-skip on `*.neon.tech`.

## Scripts
- `yarn dev` / `yarn start` — Run API on `http://localhost:3120` (Swagger: `http://localhost:3120/api/docs`)
- `yarn db:create` / `yarn db:migrate` / `yarn db:seed` / `yarn db:reset`
- `yarn test` — Run Jest + Supertest E2E test suite
- `yarn lint` / `yarn build` — Syntax check across all source files
