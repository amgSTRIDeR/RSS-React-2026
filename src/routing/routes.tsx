import { replace } from 'react-router-dom';
import type { RouteObject } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { CatalogPage } from '../pages/CatalogPage';
import { Loading } from '../components/Feedback';
import { catalogLoader } from './loaders';
import { DEFAULT_CATALOG } from './urls';

export const routes: RouteObject[] = [
  {
    Component: AppLayout,
    HydrateFallback: Loading,
    children: [
      { index: true, loader: () => replace(DEFAULT_CATALOG) },
      { path: 'page/:page', Component: CatalogPage, loader: catalogLoader },
    ],
  },
];
