import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { routes } from './routing/routes';

const browserRouter = createBrowserRouter(routes);

export function App() {
  return <RouterProvider router={browserRouter} />;
}
