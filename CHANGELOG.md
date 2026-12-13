# Decision log — Weather Dashboard (Task 1)

## 2026-12-13 — Tooling: enforce TypeScript strictness (no `any`, no `ts-ignore`)

- **Did:** Confirmed Feature 1 setup (Vite react-ts, Oxlint, Oxfmt, Husky) is in place; `tsconfig.json` is `strict`, `no-explicit-any` is an error. Student added `typescript/ban-ts-comment` to `.oxlintrc.json` and verified it fails `pnpm lint` on `// @ts-ignore`. Next: `typecheck` script (`tsc --noEmit`) wired into the Husky pre-commit hook.
- **Options considered:** Run type checking in `pre-commit` vs `pre-push`. Criteria: time added to every commit, how early type errors are caught, what each hook already runs.
- **Decision & justification:** `pre-commit` — "so that type errors never make it into a commit".
- **Concepts explained:** A `//` comment inside JSX children is rendered text, not a comment (hence `jsx-no-comment-textnodes`), so the first lint test was invalid. `@ts-ignore` vs `@ts-expect-error` (the latter errors once nothing is suppressed). `strict` (compiler) vs `no-explicit-any` (linter) catch different things.
- **Student's explanation:** with `strict`, `const x: any` gives no error; for an untyped parameter `strict` complains (implicit any) while `no-explicit-any` ignores it — so both are needed.
- **Follow-up:** Student added `"typecheck": "tsc --noEmit"` to `package.json` and `pnpm typecheck` to `.husky/pre-commit`; verified it fails on an untyped parameter (TS7006 implicit any, plus TS6133 unused declaration).
- **Decision (`@ts-expect-error`):** keep the `ban-ts-comment` default (allowed only with a description) — "with a description required, that's enough".

## 2026-12-13 — Data source: local mock instead of a public API

- **Did:** Decision only; no code yet.
- **Options considered:** Open-Meteo (or another key-free API) vs a local mock (allowed by the task). Criteria: how loading/error states are demonstrated (Feature 3), whether the source is async and abortable for effect cleanup (Feature 6), what gets mocked in tests and where the boundary is (Feature 8), whether the mock can provide the `SavedLocation` fields and respect units (Feature 4), how it ships in the deployed build. Reading: `docs/hooks.md` → Basic Hooks (`useEffect`), `docs/README.md` → Vitest / RTL links.
- **Decision & justification:** Local mock — "so the app doesn't depend on an external API". Design: a separate module that reads a JSON file and returns a `Promise` with an artificial delay, failing randomly ~10% of the time; in tests the module is replaced to get a deterministic success or error.
- **Mock behaviour decisions:**
  - Cancellation: accepts an `AbortSignal` and rejects when aborted.
  - Errors: mirror `fetch` — "city not found"-type errors resolve with a status code that the caller checks; only the random ~10% "network failure" (and abort) reject. Justification: "fetch resolves on ordinary errors like 404/500, so I check the code".
  - Units: the mock returns values in the selected units; `units` on the item records which units the stored value is in, and the UI renders (or converts) based on it. _(Corrected: an earlier version of this entry misread the student as storing °C only.)_
- **Concepts explained:** Abort rejects with a `DOMException` named `AbortError`, which must be told apart from real errors (no error message for a cancelled request). React has no Angular-style pipes: formatting is a plain function called in JSX.
- **TODO:** Write the module's type signature.

## 2026-12-13 — Custom `SavedLocation` shape

- **Did:** Student wrote their own `SavedLocation` type matching `public/locations.json` (region, code, temperature, weather text, wind, visibility, radiation, contamination, threats) plus `units`, `status`, `error?`.
- **Options considered:** Use the `SavedLocation` from `docs/TASK.md` (described there as fixed) vs adapt it to the app's own data.
- **Decision & justification:** Custom shape — "it's a custom implementation, so the shape follows our data".
- **TODO:** —
