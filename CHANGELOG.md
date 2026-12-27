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
