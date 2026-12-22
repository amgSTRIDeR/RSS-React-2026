import { replace } from 'react-router-dom';
import type { RouteObject } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { CatalogPage } from '../pages/CatalogPage';
import { InitialCatalogLoading } from '../components/Feedback';
import { catalogLoader, detailLoader, shouldReloadCatalog } from './loaders';
import { DEFAULT_CATALOG } from './urls';
import { DetailRoute } from '../pages/DetailRoute';
import { AboutPage } from '../pages/AboutPage';
import { NotFoundPage } from '../pages/NotFoundPage';

export const routes: RouteObject[] = [
  {
    Component: AppLayout,
    HydrateFallback: InitialCatalogLoading,
    children: [
      { index: true, loader: () => replace(DEFAULT_CATALOG) },
      {
        path: 'page/:page',
        Component: CatalogPage,
        loader: catalogLoader,
        shouldRevalidate: shouldReloadCatalog,
        children: [{ path: 'character/:id', loader: detailLoader, Component: DetailRoute }],
      },
      { path: 'about', Component: AboutPage },
      { path: '*', Component: NotFoundPage },
    ],
  },
];
