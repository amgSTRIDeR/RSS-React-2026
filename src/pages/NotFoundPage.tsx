import { Link } from 'react-router-dom';
import { DEFAULT_CATALOG } from '../routing/urls';

export function NotFoundPage() {
  return (
    <main>
      <h1>404 — Page not found</h1>
      <p>The requested page does not exist.</p>
      <Link to={DEFAULT_CATALOG}>Back to characters</Link>
    </main>
  );
}
