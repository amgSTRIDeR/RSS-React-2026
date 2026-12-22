import { Link } from 'react-router-dom';
import { DEFAULT_CATALOG } from '../routing/urls';

export function NotFoundPage() {
  return (
    <main className="shell standalone-page not-found-page" id="main-content">
      <div className="broken-portal" aria-hidden="true">
        404
      </div>
      <p className="eyebrow">ERROR 404 / UNREGISTERED DIMENSION</p>
      <h1>This dimension no longer exists.</h1>
      <p className="standalone-lead">Thanks, Rick. The portal coordinates are invalid.</p>
      <Link className="primary-button" to={DEFAULT_CATALOG}>
        Return to Galactic Customs
      </Link>
    </main>
  );
}
