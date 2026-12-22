import { matchPath, replace, useLocation } from 'react-router-dom';
import type { RouteObject } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { Loading } from '../components/Feedback';
import { AboutPage } from '../pages/AboutPage';
import { CatalogPage } from '../pages/CatalogPage';
import { DetailRoute } from '../pages/DetailRoute';
import { NotFoundPage } from '../pages/NotFoundPage';
import { catalogLoader, detailLoader, shouldReloadCatalog } from './loaders';
import { DEFAULT_CATALOG } from './urls';

function InitialCatalogLoading() {
  const { pathname } = useLocation();
  return (
    <main className="shell standalone-page">
      <Loading detail={Boolean(matchPath('/page/:page/character/:id', pathname))} />
    </main>
  );
}

export const routes: RouteObject[] = [
  {
    Component: AppLayout,
    HydrateFallback: InitialCatalogLoading,
    children: [
      { index: true, loader: () => replace(DEFAULT_CATALOG) },
      {
        path: 'page/:page',
        loader: catalogLoader,
        shouldRevalidate: shouldReloadCatalog,
        Component: CatalogPage,
        children: [{ path: 'character/:id', loader: detailLoader, Component: DetailRoute }],
      },
      { path: 'about', Component: AboutPage },
      { path: '*', Component: NotFoundPage },
    ],
  },
];
