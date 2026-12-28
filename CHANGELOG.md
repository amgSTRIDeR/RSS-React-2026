# Decision log — Mini-shop (Task 3)

## 2026-12-26 — Feature 1: Project setup

- **Did:** Checked the starter setup and confirmed Vite, React, TypeScript, Oxlint, Oxfmt, Husky, pnpm, Node 24 configuration, LF line endings, and the CI workflow.
- **Decision & justification:** Feature 1 is complete: the required toolchain is configured and the harness, lint, format, unit test, and build checks pass.

## 2026-12-26 — Feature 2: State library setup

- **Did:** Integrated Redux Toolkit and React Redux, configured the store with `products` and `cart` slices, wrapped the app in `Provider`, and added typed dispatch and selector hooks.
- **Options considered:** Redux Toolkit or Zustand.
- **Decision & justification:** Chose Redux Toolkit because it is the recommended modern Redux library, Redux is relevant for job opportunities, and my prior NgRx experience uses similar principles.

## 2026-12-27 — Feature 3: Products and cart in the store

- **Did:** Checked the product catalog rendering, cart add/change/remove actions, store-backed cart quantities, typed selectors, and partial `products`/`cart` slice updates.
- **Options considered:** Keeping product data and cart data in separate slices or combining them in one slice.
- **Decision & justification:** Feature 3 is complete: product and cart state are separated into `products` and `cart` slices, and cart operations use dedicated actions and selectors.

## 2026-12-27 — Feature 4: Cart summary/flyout

- **Did:** Checked the store-backed cart summary in `src/components/ShopView.tsx`: item count, per-item quantity controls, item totals, overall total, and placement as a persistent aside across catalog/hash navigation.
- **Decision & justification:** Feature 4 is complete: the shared `CartPanel` remains mounted in the application layout and derives its count and total from the Redux cart state.

## 2026-12-28 — Feature 5: Theme via Context API

- **Did:** Added `ThemeProvider` with `light | dark` state, a toggle, and `secret-shop-theme` reads/writes to `localStorage` in `src/theme/ThemeContext.tsx`; connected the provider around `App` in `src/main.tsx`; added a theme toggle button with dynamic text to the top bar in `src/components/ShopView.tsx`; wrapped the `App` render test with `ThemeProvider` in `src/App.test.tsx`.
- **Decision & justification:** Feature 5 is complete: the theme is implemented through React Context and applied through the `data-theme` attribute on the document root.

## 2026-12-28 — Feature 6: Context-vs-store rationale

- **Did:** Documented the Context-versus-store rationale in this entry.
- **Decision & justification:** The theme changes rarely and is needed by many components. Context passes the value through the component tree, and its consumers update when the value changes. The cart changes more frequently. Redux Toolkit allows updates through actions and selective reads of the required state portions through selectors. Cards use memo and stable handlers to skip unnecessary renders.
- **Concepts explained:** React Context for cross-cutting UI state and Redux Toolkit selective subscriptions for frequently changing client state.

## 2026-12-28 — Feature 7: Cart persistence

- **Did:** Added `CART_KEY`, `readCart`, and `createAppStore` in `src/store/store.ts`; initialized the cart from `secret-shop-cart-v1` as preloaded state and subscribed the store to persist cart quantity changes to `localStorage`.
- **Options considered:** Redux store subscription versus a custom React hook syncing cart state to `localStorage`.
- **Decision & justification:** Used a Redux store subscription so persistence follows the cart state source and does not depend on component lifecycle. Invalid, unknown, non-integer, and out-of-range stored values are excluded during rehydration.
- **Concepts explained:** Store preloading and subscriptions for rehydration and persistence.

## 2026-12-28 — Feature 8: Unit tests

- **Did:** Added Vitest/RTL coverage for the app components and theme toggle in `src/App.test.tsx`, store actions, selectors, persistence and invalid updates in `src/store/store.test.ts`, API parsing and fetch failures in `src/api.test.ts`, and recipe matching in `src/recipes.test.ts`.
- **Options considered:** Store-only tests versus combining store tests with component behavior tests and theme interaction tests.
- **Decision & justification:** Used both unit-level tests for actions, selectors and parsing and RTL tests for rendered behavior, cart interactions and theme changes. `pnpm coverage` passes with 98.66% statements, 92.19% branches, 96.84% functions and 99.02% lines.
- **Concepts explained:** Vitest test isolation, Redux store setup in tests, RTL user interactions, localStorage-backed persistence and theme Context behavior.

## 2026-12-28 — Feature 9: End-to-end tests

- **Did:** Fixed the catalog JSON import in `e2e/shop.spec.ts` for Playwright Node.js, installed Chromium and its Linux system dependencies, and verified the three user journeys against the production preview.
- **Options considered:** Testing against the development server versus testing against the production build with `pnpm preview`.
- **Decision & justification:** Kept the existing Playwright configuration that builds and runs the production app on port 4173, with stubbed OpenDota API data. The e2e suite passes all three scenarios: cart changes and reload persistence, theme changes across navigation and reload, and recipe component highlighting.

## 2026-12-28 — Design pass: English UI, dark stone + bronze

- **Did:** Translated the UI to English; replaced the absolute positioning over the background image with a normal grid layout; restyled as dark stone + bronze; added rotating merchant lines.
- **Decision & justification:** Student chose the "dark stone + bronze" style; the reason for the rework was the large gaps between blocks. The copy and jokes were written by the AI at the student's request.
