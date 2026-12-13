# Decision log — Weather Dashboard (Task 1)

## 2026-12-13 — Tooling: enforce TypeScript strictness (no `any`, no `ts-ignore`)

- **Did:** Confirmed Feature 1 setup (Vite react-ts, Oxlint, Oxfmt, Husky) is in place; `tsconfig.json` is `strict`, `no-explicit-any` is an error. Student added `typescript/ban-ts-comment` to `.oxlintrc.json` and verified it fails `pnpm lint` on `// @ts-ignore`. Next: `typecheck` script (`tsc --noEmit`) wired into the Husky pre-commit hook.
- **Options considered:** Run type checking in `pre-commit` vs `pre-push`. Criteria: time added to every commit, how early type errors are caught, what each hook already runs.
- **Decision & justification:** `pre-commit` — "so that type errors never make it into a commit".
- **Concepts explained:** A `//` comment inside JSX children is rendered text, not a comment (hence `jsx-no-comment-textnodes`), so the first lint test was invalid. `@ts-ignore` vs `@ts-expect-error` (the latter errors once nothing is suppressed). `strict` (compiler) vs `no-explicit-any` (linter) catch different things.
- **Student's explanation:** with `strict`, `const x: any` gives no error; for an untyped parameter `strict` complains (implicit any) while `no-explicit-any` ignores it — so both are needed.
- **Follow-up:** Student added `"typecheck": "tsc --noEmit"` to `package.json` and `pnpm typecheck` to `.husky/pre-commit`; verified it fails on an untyped parameter (TS7006 implicit any, plus TS6133 unused declaration).
- **TODO:** Student to decide whether to also ban `@ts-expect-error`.
