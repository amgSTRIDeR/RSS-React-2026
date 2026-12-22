# Decision log — Character Catalog (Task 2)

## 2026-12-21 — Router choice

- **Did:** Selected the router for the character catalog; implementation is not started yet.
- **Options considered:** React Router vs TanStack Router; criteria included API, nested layouts, URL state, learning cost, ecosystem pairing, and job-market relevance. Reading: docs/router.md and docs/README.md.
- **Decision & justification:** React Router — "Более востребована на рынке, выше шансы что в вакансии будут требовать именно знание react router".
- **Concepts explained:** Both libraries can implement SPA routing, but they differ in API, type-safety approach, and data-loading ecosystem.
- **TODO:** Decide whether React Router declarative or data mode will be used before adding dependencies and route configuration.

## 2026-12-21 — React Router data mode

- **Did:** Selected React Router's data mode for the catalog; route configuration and dependencies are not added yet.
- **Options considered:** Declarative mode vs Data mode; criteria included parallel loading before rendering, route-level loading/error handling, testability, app size, and familiarity. Reading: docs/router.md, especially Getting Started and data-router links.
- **Decision & justification:** Data mode — "избавляет от «водопадов» запросов за счет параллельной загрузки данных до рендера и имеет максимально привычную мне после Angular архитектуру с конфигом роутов".
- **Concepts explained:** Data mode uses route configuration and loaders/actions to fetch data before matching route elements render; declarative mode keeps fetching inside components/effects.
- **TODO:** Decide the URL schema for pagination, search, and selected detail before implementing routes.

## 2026-12-21 — URL state schema

- **Did:** Decided the URL shape for pagination, search, and selected character; route implementation is not started yet.
- **Options considered:** all state in search params, route params for page and detail, or a combination of route and search params. Criteria included nested layout support, bookmark/share behavior, back/forward behavior, and the distinction between page entity state and optional filters. Reading: docs/router.md, Basic Routing URL values, and useParams/useSearchParams.
- **Decision & justification:** Combination — "Выбранный персонаж (:id) — это конкретная сущность, которая отлично ложится во вложенный маршрут (<Outlet />) с собственным loader и useParams(). А поиск (?search=rick) — это необязательный фильтр списка, который хранится в query-параметрах (useSearchParams)."
- **Concepts explained:** Route params represent selected entities or route hierarchy; search params represent optional/shareable state such as filters. The page may be represented by a route parameter; search stays in the query string.
- **TODO:** Confirm the testing split and E2E journey scope before writing tests.

## 2026-12-21 — Testing strategy

- **Did:** Set the intended split between focused unit tests and browser-level E2E tests; test files are not written yet.
- **Options considered:** Unit/RTL plus Playwright journeys vs mostly unit tests vs mostly E2E. Criteria included isolation, feedback speed, route behavior, network mocking, and validation of real browser flows. Reading: docs/README.md, Vitest, RTL, and Playwright links.
- **Decision & justification:** Unit/RTL for logic and routing, Playwright for key journeys — "Быстро и изолированно проверяют loader-функции, пагинацию, фильтрацию и рендер конкретных маршрутов, Playwright (E2E): Проверяет сквозные пользовательские сценарии в реальном браузере на собранном приложении".
- **Concepts explained:** RTL tests components and routing behavior with mocked network responses; Playwright tests user-visible behavior against the built app.
- **TODO:** Choose which Playwright journeys are mandatory for the implementation scope.

## 2026-12-21 — E2E journey scope

- **Did:** Defined the mandatory Playwright journeys for the task; no Playwright spec files were written.
- **Options considered:** pagination, opening/closing detail, search and page reset, About navigation, unknown route/404, and direct reload/detail URL behavior. Criteria included key requirements, URL-driven state, nested routing, navigation, and reload behavior. Reading: docs/README.md and the Playwright link.
- **Decision & justification:** Cover all selected journeys — "Полностью покрывает все ключевые пользовательские пути и работу URL-состояния в реальном браузере".
- **Concepts explained:** E2E tests should verify user-visible behavior against the built app rather than implementation details or isolated route internals.
- **TODO:** Install React Router, then build the smallest route shell and first unit test.

## 2026-12-21 — Route configuration style

- **Did:** Confirmed React Router is installed and selected the style for the initial route configuration; implementation is not started yet.
- **Options considered:** object config with createBrowserRouter route objects vs JSX config with createRoutesFromElements. Criteria included readability, loaders, nested children, and consistency with the selected data mode. Reading: docs/router.md, Router Provider, and Route documentation.
- **Decision & justification:** Object config — "Навигационная структура читается как единый конфиг, удобно видеть loaders и children".
- **Concepts explained:** createBrowserRouter enables Data mode, while a route object can declare element, loader, errorElement, and nested children.
- **TODO:** Create the smallest route shell, then add a first unit test for route rendering.

## 2026-12-21 — Feature 2: router and nested layout

- **Did:** Added the SPA router with a shared layout; the root route redirects to `/page/1`, and `/page/:page` renders the catalog page inside the layout.
- **Options considered:** A shared layout with an `Outlet` versus separate layouts for each route; a single route shell was chosen to keep navigation and layout consistent across child routes.
- **Decision & justification:** Implemented the nested layout using React Router object configuration and `Outlet`, following the previously recorded router, data-mode, and route configuration choices.
- **Concepts explained:** `createBrowserRouter` creates the SPA data router, `RouterProvider` supplies it to the app, and `Outlet` renders the matched child route within `AppLayout`.
- **TODO:** Implement the remaining catalog features and replace the starter unit test with routing-focused tests.

## 2026-12-21 — Catalog route loader

- **Did:** Connected `catalogLoader` to the `/page/:page` route so `CatalogPage` receives `page` and `result` from `useLoaderData`.
- **Options considered:** Passing data through a component effect versus attaching the loader to the route in React Router data mode.
- **Decision & justification:** Used the route loader because the catalog page and the selected page already follow the recorded data-mode architecture.
- **Concepts explained:** In data mode, `useLoaderData` reads only data returned by the loader configured for the matched route.
- **TODO:** Verify pagination and loading/error behavior in the running app.

## 2026-12-21 — Feature 3: URL-synced pagination

- **Did:** Added URL-synced catalog pagination and search state: `/page/:page` stores the page, `?search=` stores the name filter, and the loader fetches matching characters.
- **Options considered:** Keeping page and search in component state versus storing both in the URL. Used the URL as the source of truth so navigation, reloads, and browser history preserve the visible catalog state.
- **Decision & justification:** The page route and search query are updated through React Router navigation, and changing search resets the page to 1.
- **Concepts explained:** Route params represent the page entity, search params represent the optional filter, loaders fetch route data, and canonical URL normalization prevents invalid page/query combinations.

## 2026-12-21 — Feature 4: Master-detail via Outlet

- **Did:** Added the nested character detail route `/page/:page/character/:id`, rendered beside the catalog through `<Outlet />`.
- **Options considered:** A separate detail page versus a nested child route beside the list. The nested child route keeps the catalog visible and represents the selected character in the URL.
- **Decision & justification:** Character selection navigates to the nested route, while close and pagination actions preserve or remove the selected character as appropriate.
- **Concepts explained:** Nested routes use `<Outlet />`, route loaders fetch detail data by `:id`, and loading/error states are shown in a side panel.

## 2026-12-22 — Feature 5: Search reflected in the URL

- **Did:** Added catalog name search that reads and writes the `search` query parameter, resets pagination to page 1, and sends the search value to the character API.
- **Options considered:** Component-only search state versus URL-synced search state. The search parameter was retained in the URL to make filtering shareable and compatible with browser navigation and reloads.
- **Decision & justification:** Search uses `?search=rick` and page 1 is requested as `/page/1?search=rick`, matching the previously selected URL-state schema.
- **Concepts explained:** `useSearchParams` state is represented through the route query string, `CatalogQuery.search` is normalized by the loader, and API requests map it to the `name` parameter.

## 2026-12-22 — Feature 6: About page

- **Did:** Added the `/about` route, navigation link, author information, and a link to the RS School React course.
- **Options considered:** A standalone page versus a child route inside the shared layout. The About page was implemented inside the shared layout so the main navigation remains available.
- **Decision & justification:** The route is nested under `AppLayout` and uses a navigation link, which keeps About accessible from the SPA's shared navigation.
- **Concepts explained:** Nested routing renders child routes through `Outlet`, while `NavLink` supplies About navigation and `Link` provides router-based back navigation.

## 2026-12-22 — Feature 7: 404 page

- **Did:** Added a catch-all `*` route that renders a clear not-found page with a link back to the character catalog.
- **Options considered:** A dedicated 404 route versus a route-level wildcard catch-all. The wildcard route was used so any unmatched localhost URL reaches the not-found page.
- **Decision & justification:** The wildcard child route is nested under `AppLayout`, and `NotFoundPage` uses router navigation back to the default catalog route.
- **Concepts explained:** React Router `*` matches unmatched child paths, and nested catch-all routes render through the shared layout's `Outlet`.

## 2026-12-22 — Feature 8: Unit tests

- **Did:** Added and ran Vitest + RTL coverage for routing, pagination, detail view, search, 404, error and loading behavior with mocked network responses.
- **Options considered:** The unit test suite was kept under `src/` and the network was mocked through `fetch` fixtures rather than relying on the external API.
- **Decision & justification:** The test split follows the selected testing strategy: RTL verifies component and routing behavior locally, with 23 passing tests and coverage above all configured thresholds.
- **Concepts explained:** Vitest runs the unit suite, RTL renders and queries user-visible elements, mocked fetch responses isolate network behavior, and coverage reports measure statements, branches, functions and lines.

## 2026-12-22 — Feature 9: End-to-end tests

- **Did:** Added Playwright scenarios for pagination and browser history, master-detail, search, 404, About, responsive detail behavior and direct nested URL reloads.
- **Options considered:** The browser suite was kept under `e2e/` and network API responses were mocked at Playwright's route boundary while the built React application and real browser navigation remained active.
- **Decision & justification:** The production build was tested headlessly with Chromium through `pnpm e2e`; all 8 scenarios passed.
- **Concepts explained:** Playwright verifies user-visible behavior and URL navigation, route mocking makes external API responses deterministic, and `pnpm build && pnpm preview` runs the suite against the production app.

## 2026-12-22 — Additional Galactic Customs UI

- **Did:** Updated the catalog interface beyond the starter task with a themed Galactic Customs visual design, including the search hero, customs terminal layout, character cards, passenger dossier, feedback states, navigation, and responsive styling.
- **Options considered:** Keeping the starter-level minimal interface versus adding a complete themed visual layer. The themed interface was added as an additional presentation pass without changing the selected routing architecture or URL state model.
- **Decision & justification:** Update the UI presentation separately from the routing requirements and record it explicitly as additional work, so reviewers do not mistake visual redesign decisions for core task behavior.
- **Concepts explained:** The routing, data loaders, pagination, search, nested detail outlet, and 404 behavior remain independent from the presentational components and CSS styling.

## 2026-12-22 — Test expectations aligned with the catalog UI

- **Did:** Updated Vitest and Playwright assertions to match the current visible headings, loading feedback, retry action, About page, and 404 copy.
- **Options considered:** Updating implementation copy to old starter assertions versus updating tests to the actual user-visible experience. Tests were aligned with the current app so they verify behavior rather than stale wording.
- **Decision & justification:** Keep the implemented catalog UI and assert its accessible, user-visible labels; this preserves the previously selected testing strategy and avoids changing behavior for test-only reasons.
- **Concepts explained:** RTL and Playwright assertions should target stable roles and user-facing copy, while route and URL behavior remains the primary requirement.
