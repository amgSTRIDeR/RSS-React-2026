import { Link, Outlet } from 'react-router-dom';

export function AppLayout() {
  return (
    <>
      <header>
        <nav aria-label="Main navigation">
          <Link to="/page/1">Characters</Link>
        </nav>
      </header>
      {}
      <Outlet />
    </>
  );
}
