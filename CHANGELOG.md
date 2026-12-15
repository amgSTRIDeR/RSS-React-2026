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

## 2026-12-14 — Feature 2: layout, controlled search input, units selector

- **Did:** Student split the UI into feature folders (`app/`, `features/locations`, `features/report`, `shared/ui`): `HeaderHud`/`FooterHud`, `SectorSearch` (controlled input + units `<select>` next to Search), `ReportPanel` (results area, shows the submitted request until fetching exists). Types consolidated in `features/locations/model/types.ts`. Removed the starter placeholder comment.
- **Options considered:** Where search state lives — locally in the search component vs lifted to `App`; criterion: which components need the entered city and units once fetching starts (Feature 3). Reading: react.dev — Your First Component, Importing and Exporting Components, Passing Props, Sharing State Between Components.
- **Decision & justification:** Draft input and units live in `SectorSearch`; only the submitted `SearchRequest` is lifted to `App` — "splitting responsibilities by component".
- **Concepts explained:** Components as functions returning JSX; props down, callbacks up; lifting state to the common parent; ES-module import/export between component files. Narrowing the `<select>` value to `Units` without a type cast.
- **Follow-up:** `ReportPanel` import fixed (typecheck green). The failing units test was removed rather than fixed.
- **TODO:** Add a behaviour test for Feature 2 (search + units) — needed for Feature 8.

## 2026-12-14 — Feature 3: fetch, loading & error

- **Did:** Student added `useSearchReport` (state as a `Remote<Report>` union `idle | loading | success | error`, `AbortController` per request, abort on unmount, `retry` re-runs the last request), `searchReport` in `locationsApi` over a shared `requestJson` (checks `response.ok`, reads `message` from the error body, validates the payload with `isReports`), and loading / error + RETRY / success states in `ReportPanel`. Formatting fixed with `pnpm format`. Typecheck, lint and existing tests green.
- **Options considered:** (1) Where the search request starts — directly in the submit handler vs a `useEffect` keyed on the submitted request. Criteria: the Feature 6 requirement, where cleanup lives, how retry with the same parameters re-runs, StrictMode double mount. Reading: `docs/hooks.md` → Basic Hooks (`useEffect`). (2) Custom hook vs inline in `App`. Reading: `docs/hooks.md` → Custom Hooks.
- **Decision & justification:**
  - Fetch from the handler — "it's a direct request, why tie it to an effect".
  - `useSearchReport` as a custom hook — "extracted a separate piece of functionality, makes the app simpler".
- **Student's explanation:** `signal.aborted` is checked before `setResult` "to be sure this request is still needed and hasn't been cancelled".
- **Concepts explained:** A discriminated union (`Remote<T>`) lets TypeScript allow `data` only when `status === 'success'`. An aborted request must not be shown as an error. The same `aborted` check also prevents state updates after unmount, because the hook aborts on unmount.
- **TODO:** Feature 6 says the search fetch must run through `useEffect`; the handler approach contradicts it — revisit before Feature 6. Tests for loading, error + RETRY and success (deterministic `mockFetch` mock). Feature 2 test still open. Consider what `errorMessage` shows for a raw `TypeError: Failed to fetch`.

## 2026-12-14 — Test strategy: when to write tests

- **Did:** Decision only; no code.
- **Options considered:** Tests alongside each feature vs all tests in Feature 8 vs mixed (write down scenarios per feature now, implement test code in Feature 8). Criteria: how well feature behaviour is remembered later, cost of rewriting tests when code is refactored (e.g. `useSearchReport` → `useEffect` in Feature 6), the ≥80% coverage bar checked at the end, the open Feature 2 test TODO. Reading: `docs/README.md` → Vitest / RTL links.
- **Decision & justification:** Mixed — "I don't want to get distracted by tests right now".
- **Concepts explained:** Fetching in a handler (imperative: cancel, retry and unmount handled by hand with refs) vs in an effect (declarative: the screen is kept in sync with the submitted request; the cleanup runs when the dependency changes and on unmount). Trade-offs: react.dev recommends keeping event-driven actions in handlers; effects run twice in StrictMode dev; retry with an unchanged request does not re-run the effect.
- **Student's explanation:** effect cleanup is automatic, so it can't be missed. Clarified: React guarantees _when_ the cleanup runs, but the cleanup function itself still has to be written and returned.
- **TODO:** Record test scenarios for Features 2 and 3.

## 2026-12-14 — Test strategy revised: all tests in Feature 8

- **Did:** Decision only; no code. Replaces the "mixed" choice above: no test scenarios are written per feature; all test work (including the open Feature 2 and Feature 3 test TODOs) moves to Feature 8.
- **Options considered:** Same as the previous entry (alongside each feature / all in Feature 8 / mixed).
- **Decision & justification:** All tests in Feature 8 — no new reason given; the earlier reason ("I don't want to get distracted by tests right now") presumably still applies, to be confirmed by the student.
- **Concepts explained:** —
- **TODO:** Feature 8 must cover Features 2–7 at once to reach ≥80% statements.

## 2026-12-14 — Feature 6: search fetch moves into useEffect

- **Did:** Decision only; code next. Replaces the earlier "fetch from the handler" choice (Feature 3 entry): `search` will only store the submitted request in state, and a `useEffect` keyed on it will run the request, with `abort()` in its cleanup.
- **Options considered:** How RETRY re-runs the effect for an unchanged request — (A) store a new copy of the same request object; (B) a separate attempt counter in the dependencies. Criteria: whether the code reads as a retry, behaviour of a repeated SEARCH with the same city, how easy it is to explain. Reading: `docs/hooks.md` → Basic Hooks (`useEffect`: dependency comparison with `Object.is`, Fetching data with Effects).
- **Decision & justification:** (A) a copy of the request — "simpler, no separate state needed for a counter".
- **Concepts explained:** An effect re-runs only when a dependency changes, and objects are compared by reference, not by content. The cleanup runs before the next run and on unmount, which replaces the manual unmount effect and the `active` ref. `SectorSearch` creates a new object on every submit. _(Corrected: an earlier version said SEARCH and RETRY therefore behave the same; the student then chose to skip a repeated SEARCH with the same city and units — see the next entry.)_
- **TODO:** Rewrite `useSearchReport`; check that the request is not sent twice when the page is opened.

## 2026-12-14 — Feature 6: useSearchReport rewritten on useEffect

- **Did:** Student rewrote `useSearchReport`: the submitted request is stored in state; a `useEffect` keyed on it runs `searchReport` and aborts in its cleanup; `retry` stores a copy of the request; `loading` is derived by `getResult` (the request differs from the one whose result is stored). The `active` ref and the separate unmount effect are gone. `mockFetch` got a `fakeError` flag: random failures are enabled only for `searchReport`.
- **Options considered:** (1) Repeated SEARCH with the same city and units — keep the check in `search` (no new request) vs remove it (every SEARCH fetches). Criteria: what the user expects from pressing the button again, whether a request is worth saving when the data is already on screen. (2) Random failures for all requests vs only for the search.
- **Decision & justification:**
  - (1) Keep the check — "the answer is already received; if there's an error, there's RETRY".
  - (2) Only for the search — "per the task, so as not to add unnecessary complexity to the app".
- **Concepts explained:** If the setState function returns the same object, React skips the re-render and the effect does not re-run.
- **Student's explanation:** `getResult` — "if request doesn't match completed.request, there's no answer yet — loading".
- **Checked:** one search → `locations.json` loaded once (DevTools → Network).
- **TODO:** —

## 2026-12-14 — SavedLocation: report data moved into optional `weather`

- **Did:** Student moved the fetched fields (temperature, weather, wind, visibility, radiation, contamination, threats) into an optional `weather` object and added `fetchedAt`; place fields (`id`, `name`, `region`, `code`) stay at the top. Refines the earlier "custom shape" decision.
- **Options considered:** Flat required fields vs an optional nested `weather` (as in `docs/TASK.md`). Criteria: what a saved item holds before its first successful fetch or after an error; which fields change on refetch.
- **Decision & justification:** Optional `weather` — asked what an item in `error` holds: "nothing, `weather` must be an optional object". `fetchedAt` included — "to show when the data was last updated".
- **TODO:** Show `fetchedAt` in the saved list (Feature 4).
- _(Corrected: a saved item always has `weather` from the successful search; `error` marks a failed refetch while the old `weather` stays. `weather` stays optional to match the task's shape.)_

## 2026-12-14 — Feature 4: useReducer for saved locations

- **Options considered:** `useState` (update logic in each handler) vs `useReducer` (all updates in one reducer). Criteria: where the update logic lives, how to unit-test it. Reading: react.dev → useReducer, "Comparing useState and useReducer".
- **Decision & justification:** `useReducer` — "everything in one place, easy to test, not tied directly to the button".
- **Concepts explained:** reducer `(state, action) => newState`, action, `dispatch`.

## 2026-12-14 — Feature 4: SavedAction type

- **Did:** Student wrote `SavedAction`: `add`, `remove`, `refresh`, `success` (with `report` and `fetchedAt`), `error`.
- **Decision & justification:** `success` carries the raw `Report` — "that's what we get from the API, it's logical to accept it". `fetchedAt` is set where the response arrives and passed in the action, so the reducer stays pure.
- **Concepts explained:** a pure function; why `Date.now()` doesn't belong inside the reducer.

## 2026-12-14 — Feature 4: savedReducer

- **Did:** Student wrote `savedReducer` (all five actions) with `toSavedLocation` (Report → SavedLocation) and `initSaved` (reset items to `idle`, drop `error` on load).
- **Decision & justification:**
  - `success`/`error` are ignored unless the item is `loading` — "protects against a response for a location that is no longer waiting, e.g. removed during loading and added again".
  - Response id/units check removed from the reducer — "rather the API layer's responsibility".
  - `initSaved` — "after a reload the item would stay in `loading`, though the request no longer exists".
- **TODO:** Abort a refetch when its item is removed (Feature 6).

## 2026-12-14 — Feature 4: useSavedLocations hook

- **Decision & justification:** `useReducer` lives in a custom `useSavedLocations` hook, not in `App` — "saved locations are a separate feature with its own state, actions and future side effects; App should compose the app, not hold the details of managing the collection". UI for the list comes first, the refetch request via `useEffect` after.

## 2026-12-14 — Feature 4: saved-locations UI

- **Did:** Student added a SAVE button to the report (disabled once saved), the `SavedSectors` list with `SavedSectorRow` (code, units, name, region, weather, last updated time, status/error) and a remove button; split `ReportPanel` into `ReportContent` and `ReportError`.
- **TODO:** Refetch request via `useEffect` (Feature 6), then add the refresh button.

## 2026-12-14 — Feature 6: per-row refetch effect

- **Options considered:** (A) one effect in `useSavedLocations` watching the whole list vs (B) an effect in each row. Criteria: what happens to in-flight requests when the list changes; what removing an item does to its request. Reading: react.dev → useEffect (cleanup, dependencies), useCallback ("Preventing an Effect from firing too often").
- **Decision & justification:** (B) — "each row manages its own request, so removing a location runs cleanup and aborts only its request, without interrupting or restarting the others". Closes the "abort refetch on remove" TODO.
- **Student's explanation:** `onSuccess`/`onError` wrapped in `useCallback` — "React compares effect dependencies with `Object.is()`; a plain function inside the hook is recreated on every render; `useCallback` returns the same function until its dependencies change".
- **Concepts explained:** `dispatch` from `useReducer` keeps the same identity across renders.

## 2026-12-14 — Feature 6: refetch wired up

- **Did:** Student added `useRefreshLocation` (per-row effect: runs `getReport` while `loading`, aborts in cleanup, ignores aborted responses), `onSuccess`/`onError` via `useCallback` in `useSavedLocations`, and a refresh button (disabled while loading).
- **TODO:** Refetch errors can't be shown manually (random mock errors are search-only) — cover in tests.

## 2026-12-14 — Feature 5: persistence via useLocalStorage

- **Did:** Student added `readStorage` (parse into `unknown`, validate, fall back on missing/broken data), a generic `useLocalStorage(key, value)` that writes in an effect, `isSavedLocations`, and wired them into `useSavedLocations` (lazy init via the third `useReducer` argument; statuses reset to `idle` before writing).
- **Options considered:** (A) `useState`-like hook returning `[value, setValue]` vs (B) a hook that only writes `value` + a separate `readStorage`. Criteria: number of copies of the list, reusability, where to check corrupted data. Then: `try/catch` only vs `try/catch` + shape validation. Reading: react.dev → Reusing logic with custom hooks.
- **Decision & justification:**
  - (B) — "useReducer is the single source of truth".
  - `try/catch` + validation — "try/catch protects against invalid JSON but doesn't guarantee that successfully parsed data matches `SavedLocation[]`".
- **Concepts explained:** arguments are evaluated on every render, hence lazy init.

## 2026-12-14 — Feature 7: Error Boundary placement

- **Options considered:** (A) one boundary around the whole app vs (B) separate boundaries per panel vs (C) both. Criteria: what keeps working when one part fails, how the user recovers, where the test button sits. Reading: react.dev → Catching rendering errors with an Error Boundary.
- **Decision & justification:** (B) separate boundaries for the report panel and the saved list — "so an error in one panel doesn't break the other".
- **Concepts explained:** a boundary catches render errors only, not errors in event handlers, so the test button must make a component throw on its next render. The class component is used because hooks can't catch render errors.
- **Decision (recovery):** a "Try again" button in the fallback — "resets `hasError` to false so React remounts the panel content without reloading the page". Search and saved-list state live in hooks in `App`, outside the boundaries, so they survive the remount.
- **Did:** Student added a class `ErrorBoundary` (`getDerivedStateFromError`, `componentDidCatch` logs error + component stack, `reset` for TRY AGAIN), `ErrorFallback` that takes the panel's place, and `ReportCrashTest` (state flag inside the crashing component, so a remount clears it). Report panel and the Locations panel are wrapped separately.

## 2026-12-14 — Feature 8: test strategy — network mocking

- **Options considered:** mock (A) `locationsApi`, (B) `mockFetch`, (C) global `fetch`, or combine. Criteria: coverage, determinism (delay + random errors), setup cost per test. Reading: Vitest → Mocking.
- **Decision & justification:** A + C — "component tests mock `locationsApi` via `vi.mock` for simplicity and predictability; API tests mock global `fetch`, control the delay with `vi.useFakeTimers()` and random errors with `vi.spyOn(Math, 'random')`, to cover the whole request chain without a real network".
- **Reducer test scenarios (student):** add (new / duplicate), remove (existing / unknown id), refresh (→ loading, clears error, keeps weather, ignores repeat), success (updates weather/status/fetchedAt, ignores stale), error (keeps weather, ignores stale), `initSaved` (idle, drops error, keeps weather); plus immutability and independence of items.

## 2026-12-14 — Feature 8: reducer tests

- **Did:** Student wrote `savedReducer.test.ts` (28 tests): all five actions, `initSaved`, `toSavedLocation`; frozen inputs for immutability, `toBe` for untouched items, fixed timestamps.
- **Student's explanation:** `toBe(megaton.weather)` after refresh — "the data is kept without creating a new object".
- **TODO:** Move fixtures to a shared file (lint: max-lines, max-lines-per-function).

## 2026-12-14 — Feature 8: storage tests

- **Did:** Student moved fixtures to `src/test/fixtures.ts`, split reducer tests, added `readStorage` tests (missing key, valid, malformed JSON, invalid shape, storage unavailable) and `useLocalStorage` tests via `renderHook` (initial write, update, key change, no rewrite when unchanged, setItem throws). 45 tests; statements coverage 48%.
- **Next:** integration tests in `App.test.tsx` with `locationsApi` mocked via `vi.mock`.

## 2026-12-15 — Feature 8: App integration tests

- **Did:** Student wrote `App.test.tsx` and `App.saved.test.tsx` with `locationsApi` mocked: search (loading via a deferred promise, units, empty input, error + RETRY, abort of a previous search and on unmount), saved sectors (save, duplicate, remove, persistence, refresh success/error, independent refreshes, abort on remove), Error Boundary (fallback, logging, TRY AGAIN keeps saved data). 56 tests; statements coverage 62%.
- **Student's explanation:** rejecting the promise after unmount "simulates a request failing after the component is unmounted"; the actual proof of cleanup is `signal.aborted === true`.
- **Decision & justification:** switch from `fireEvent` to `userEvent` — "closer to user behaviour".
- **TODO:** Exclude `src/test/**` from coverage; API chain tests.

## 2026-12-15 — Feature 8: API chain and hook tests

- **Did:** Student switched App tests to `userEvent`; added `requestJson` tests (fake transport: success + signal forwarding, error message / HTTP status fallback, malformed JSON, failed validation, abort), `mockFetch` tests (fake timers for the delay, filtering, by id, 404, imperial conversion, 405, invalid units, unknown endpoint) and `useSearchReport` tests. 87 tests; statements 85.1% (82.5% with `src/test/**` excluded); all thresholds met.
- **Decision & justification:** stop adding tests — "coverage is above 80%". `locationsApi` (`searchReport` messages) and random mock errors stay without direct tests.
- **TODO:** Exclude `src/test/**` from coverage; deploy and add the link to the PR.

## 2026-12-15 — Session reconciliation

- `useState` vs `useReducer` — decided (`useReducer`, 2026-12-14).
- Error Boundary design — decided (per-panel boundaries, TRY AGAIN, 2026-12-14).
- Testing strategy — decided (A + C mocking, `userEvent`, 2026-12-14/15).
- Custom-hook boundary — decided (`useSearchReport`, `useSavedLocations`, `useLocalStorage`, `useRefreshLocation`).
- `useEffect` correctness — decided (search and refetch via effects with abort in cleanup, 2026-12-14).
