import { selectProductCount, useAppSelector } from './store/store';

/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to build the
 * whole Mini-shop here — read docs/TASK.md, plan the approach with your assistant, and
 * build it in small, understood steps. Replace this component as you go, and
 * record each decision in CHANGELOG.md.
 */
export function App() {
  const count = useAppSelector(selectProductCount);
  return (
    <main className="stage-page">
      <h1>Secret Shop</h1>
      <p>Redux подключён. Товаров: {count}</p>
    </main>
  );
}
