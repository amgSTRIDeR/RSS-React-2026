import { Link } from 'react-router-dom';
import { AUTHOR_NAME } from '../config/author';
import { DEFAULT_CATALOG } from '../routing/urls';

export function AboutPage() {
  return (
    <main className="shell standalone-page" id="main-content">
      <p className="eyebrow">GALACTIC FEDERATION / ABOUT</p>
      <h1>Behind the checkpoint</h1>
      <p className="standalone-lead">Built with React, caffeine and questionable decisions.</p>
      <article className="about-card">
        <h2>Portal Index</h2>
        <p>
          A fan-made educational passenger catalog for the RS School React Routing assignment. The
          records come from the Rick and Morty API. Customs notes are fictional jokes.
        </p>
        <dl>
          <div>
            <dt>Author</dt>
            <dd>{AUTHOR_NAME}</dd>
          </div>
          <div>
            <dt>Technology</dt>
            <dd>React, TypeScript, Vite, React Router</dd>
          </div>
          <div>
            <dt>Testing</dt>
            <dd>Vitest, React Testing Library and Playwright</dd>
          </div>
        </dl>
        <a
          href="https://rs.school/courses/reactjs"
          target="_blank"
          rel="noreferrer"
          className="primary-button"
        >
          RS School React course ↗
        </a>
      </article>
      <Link className="back-link" to={DEFAULT_CATALOG}>
        ← Back to passenger records
      </Link>
    </main>
  );
}
