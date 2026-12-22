import { Link } from 'react-router-dom';
import { AUTHOR_NAME } from '../config/author';
import { DEFAULT_CATALOG } from '../routing/urls';

export function AboutPage() {
  return (
    <main>
      <h1>About</h1>
      <p>Author: {AUTHOR_NAME}</p>
      <p>RS School React Routing task.</p>
      <p>
        <a href="https://rs.school/courses/reactjs" target="_blank" rel="noreferrer">
          RS School React course
        </a>
      </p>
      <Link to={DEFAULT_CATALOG}>Back to characters</Link>
    </main>
  );
}
