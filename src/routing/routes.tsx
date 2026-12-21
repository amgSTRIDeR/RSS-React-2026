import { replace } from 'react-router-dom';
import type { RouteObject } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { CatalogPage } from '../pages/CatalogPage';

export const routes: RouteObject[] = [
  {
    Component: AppLayout,
    children: [
      { index: true, loader: () => replace('/page/1') },
      { path: 'page/:page', Component: CatalogPage },
    ],
  },
];
