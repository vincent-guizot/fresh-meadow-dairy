# 🧀 Fresh Meadow Dairy — Operations CMS (`applications/cms`)

Operations & cold-chain administration portal for Fresh Meadow Dairy (`admin` & `staff` roles), aligned with **Contract Kit (`Lighthouse 1.4.0`)**.

## Tech Stack
- **Core:** React 18, Vite 6, Tailwind CSS v4, Redux Toolkit + AppContext, React Router (`src/routes/index.jsx`)
- **API Layer:** Centralized Axios client in `src/services/api.js` with 6-key envelope unwrap helpers (`unwrapItem`, `unwrapList`, `unwrapPage`), `ApiError`, and silent refresh retry.
- **Testing:** Vitest (`tests/api-contract.test.js`).

## Scripts
- `yarn dev` — Start Vite dev server on `http://localhost:3125`
- `yarn build` — Build production bundle to `build/`
- `yarn preview` — Preview production bundle on port `3125`
- `yarn test` — Run Vitest contract tests
