<p align="center">
  <img src="./screenshots/main-logo.png" alt="Fresh Meadow Dairy Logo" width="260" />
</p>

# 🥛 Fresh Meadow Dairy Platform

**Version:** 1.2.0  
**Contract Standard:** Contract Kit (`Lighthouse 1.4.0`)  

**Fresh Meadow Dairy** adalah platform manajemen peternakan susu terintegrasi dari hulu ke hilir (*farm-to-table*) sekaligus etalase toko digital langsung ke konsumen (*direct-to-consumer*). Platform ini menyatukan server backend RESTful API berantai dingin (*cold-chain*), sistem operasional internal (Operations CMS), dan aplikasi toko daring (*e-commerce storefront*) bagi pelanggan.

---

## 🌐 Layanan Lokal (Localhost Development URLs)

| Aplikasi / Direktori | Localhost URL | Port | Deskripsi & Tech Stack |
| :--- | :--- | :---: | :--- |
| **`applications/api`** | `http://localhost:3120` | `3120` | **Core RESTful API & Cold-Chain Engine**<br>Express.js 4, Sequelize 6 (`sequelize-cli`), PostgreSQL 17 / Neon, UUID + `snake_case` schema, 6-Key Contract, JWT + Refresh, Swagger (`/api/docs`, `/api/docs.json`), Cloudinary + Local Fallback |
| **`applications/cms`** | `http://localhost:3125` | `3125` | **Dairy Operations & Admin Portal**<br>React 18, Vite 6, Tailwind CSS v4, Redux Toolkit + Context, React Router (`src/routes/`), Vitest |
| **`applications/web-user`** | `http://localhost:3130` | `3130` | **Customer E-Commerce Storefront**<br>Next.js 14 (App Router), Base UI, MUI Base, Zustand v5, Framer Motion, Tailwind CSS v3, Vitest |
| **PostgreSQL 17 Lokal** | `localhost:1000` | `1000` | Database lokal (Docker mapping `1000:5432`, antar-container `db:5432`) atau **Neon PostgreSQL 17** |

---

## 🏗️ Struktur & Arsitektur Proyek

```text
fresh-meadow-dairy/
├── applications/
│   ├── api/                        # Backend REST API & Cold-Chain Engine (Port 3120)
│   │   ├── common/contract/        # 6-key response envelope & pagination helpers
│   │   ├── config/config.cjs       # Neon PG 17 & local PostgreSQL configuration
│   │   ├── constants/              # ROLES, APP_META, ERROR_CODES, 5 mandatory seed users
│   │   ├── controllers/            # User, Category, Product, Order, Inventory, Overview
│   │   ├── docs/openapi.js         # OpenAPI 3.0 specification (/api/docs)
│   │   ├── helpers/                # Bcryptjs, JWT access/refresh, Cloudinary/local upload
│   │   ├── middlewares/            # X-Request-Id, JWT auth + RBAC, Multer, 6-key error handler
│   │   ├── migrations/             # 01..07 UUID + snake_case tables
│   │   ├── models/                 # Sequelize models (underscored: true, camelCase JSON)
│   │   ├── observability/          # /health, /version, /public, /monitoring (admin), /activities (admin)
│   │   ├── routes/                 # /auth, /users, /categories, /products, /orders, /inventory, /overview
│   │   ├── scripts/                # db-create.js (auto-skips Neon) & check-source.js
│   │   ├── seeders/                # Idempotent seeder (5 default users + dairy catalog & orders)
│   │   └── tests/                  # Jest + Supertest PostgreSQL E2E suites
│   ├── cms/                        # Operations & Inventory CMS (Port 3125)
│   │   ├── src/
│   │   │   ├── app/                # App root & Redux store
│   │   │   ├── components/         # Layout, Sidebar, Topbar, ProtectedRoute, modals
│   │   │   ├── constants/          # App constants & demo quick-fill accounts
│   │   │   ├── context/            # AppContext live API bindings
│   │   │   ├── helpers/            # Formatters, validators, stock helpers
│   │   │   ├── hooks/              # Custom hooks (debounce, pagination, confirmation)
│   │   │   ├── pages/              # 16 operational CMS views
│   │   │   ├── routes/             # createBrowserRouter (index.jsx)
│   │   │   ├── services/           # Centralized Axios client (api.js) + 6-key unwrap helpers
│   │   │   └── styles/             # Design tokens & Tailwind v4 CSS
│   │   └── tests/                  # Vitest contract tests
│   └── web-user/                   # Customer Storefront Next.js 14 (Port 3130)
│       ├── src/
│       │   ├── app/                # Next.js App Router (/, /cart, /profile) — no src/server/
│       │   ├── components/         # Hero, ProductGrid, CartDrawer, CheckoutModal, AuthModal
│       │   ├── constants/          # Storefront constants & cold-chain settings
│       │   ├── hooks/              # useCart, useCustomerAuth, useProducts, useMounted
│       │   ├── services/           # Centralized Axios client (api.js) + domain services
│       │   ├── store/              # Zustand persisted stores (auth & cart)
│       │   └── styles/             # Design tokens (tokens.css)
│       └── tests/                  # Vitest contract tests
├── screenshots/                    # Dokumentasi visual antarmuka CMS & Storefront
├── docker-compose.yml              # PostgreSQL 17 + API + CMS + Storefront
├── package.json                    # Root workspace script delegator
└── README.md
```

---

## 🔐 Default Seed Users (Password: `123`)

Seluruh 5 akun wajib di-seed secara idempoten (`yarn db:seed`) menggunakan `bcryptjs` dengan password **`123`** (ditambah akun staf & pelanggan domain dengan password `123`):

| Email | Role | Akses |
| :--- | :---: | :--- |
| `vincent@owner.com` | `admin` | CMS Penuh + `/monitoring` & `/activities` |
| `admin@mail.com` | `admin` | CMS Penuh + `/monitoring` & `/activities` |
| `tests@mail.com` | `admin` | QA & E2E Admin + `/monitoring` & `/activities` |
| `dino@mail.com` | `staff` | CMS Operasional (Produk, Kategori, Inventaris, Pesanan) |
| `dina@mail.com` | `customer` | Storefront Pelanggan (`web-user`) & Checkout |

---

## 🚀 Panduan Memulai Cepat (Getting Started)

### 1. Konfigurasi Environment
```bash
cp applications/api/.env.example applications/api/.env
cp applications/cms/.env.example applications/cms/.env
cp applications/web-user/.env.example applications/web-user/.env
```
> Default lokal menggunakan PostgreSQL 17 di **`localhost:1000`** (`postgresql://postgres:admin@localhost:1000/cms_fmd`). Mendukung penuh **Neon PostgreSQL 17** (`DATABASE_URL` & `DIRECT_URL` dengan SSL otomatis dan auto-skip `CREATE DATABASE`).

### 2. Instalasi & Setup Database (dari Root)
```bash
yarn install:all
yarn db:create
yarn db:migrate
yarn db:seed
# Atau rebuild bersih:
yarn db:reset
```

### 3. Menjalankan Layanan
```bash
yarn dev:api        # http://localhost:3120 (Swagger: http://localhost:3120/api/docs & /api/docs.json)
yarn dev:cms        # http://localhost:3125
yarn dev:web-user   # http://localhost:3130
```

### 4. Pengujian & Build Produksi
```bash
yarn test           # Menjalankan Jest E2E (API) + Vitest (CMS & Storefront)
yarn build          # Build verifikasi API + Vite CMS + Next.js Storefront
```

---

## 📄 Lisensi
MIT © Vincent Guizot
