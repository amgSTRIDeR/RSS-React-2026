import { matchPath, useLocation } from 'react-router-dom';

export function Loading({ detail = false }: { detail?: boolean }) {
  return <output>{detail ? 'Loading details…' : 'Loading characters…'}</output>;
}

export function InitialCatalogLoading() {
  const { pathname } = useLocation();
  const detail = Boolean(matchPath('/page/:page/character/:id', pathname));
  return <Loading detail={detail} />;
}
