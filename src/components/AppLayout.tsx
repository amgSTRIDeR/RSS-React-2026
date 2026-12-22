import { Link, NavLink, Outlet } from 'react-router-dom';

export function AppLayout() {
  return (
    <>
      <header>
        <nav aria-label="Main navigation">
          <Link to="/page/1">Characters</Link> <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      {}
      <Outlet />
    </>
  );
}
