# Decision log — Mini-shop (Task 3)

## 2026-12-26 — Feature 1: Project setup

- **Did:** Checked the starter setup and confirmed Vite, React, TypeScript, Oxlint, Oxfmt, Husky, pnpm, Node 24 configuration, LF line endings, and the CI workflow.
- **Decision & justification:** Feature 1 is complete: the required toolchain is configured and the harness, lint, format, unit test, and build checks pass.

## 2026-12-26 — Feature 2: State library setup

- **Did:** Integrated Redux Toolkit and React Redux, configured the store with `products` and `cart` slices, wrapped the app in `Provider`, and added typed dispatch and selector hooks.
- **Options considered:** Redux Toolkit or Zustand.
- **Decision & justification:** Chose Redux Toolkit because it is the recommended modern Redux library, Redux is relevant for job opportunities, and my prior NgRx experience uses similar principles.
