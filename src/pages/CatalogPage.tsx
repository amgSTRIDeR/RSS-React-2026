import {
  matchPath,
  Outlet,
  useLoaderData,
  useLocation,
  useNavigate,
  useNavigation,
  useRevalidator,
} from 'react-router-dom';
import { CatalogResults } from '../components/CatalogResults';
import { FilePanel } from '../components/PassengerFile';
import { Loading } from '../components/Feedback';
import { SearchForm } from '../components/SearchForm';
import { catalogUrl, positiveInteger } from '../routing/urls';
import { catalogLoader } from '../routing/loaders';

const detailPath = '/page/:page/character/:id';

function useCatalogNavigation() {
  const { query, result } = useLoaderData<typeof catalogLoader>();
  const location = useLocation();
  const navigation = useNavigation();
  const navigate = useNavigate();
  const revalidator = useRevalidator();
  const target = navigation.location;
  const active = matchPath(detailPath, location.pathname);
  const pending =
    target && target.search === location.search ? matchPath(detailPath, target.pathname) : null;
  const pendingDetail = pending?.params.page === String(query.page) ? pending : null;
  const selectedId = positiveInteger((pendingDetail ?? active)?.params.id);
  const targetPage = target ? matchPath('/page/:page/*', target.pathname)?.params.page : null;
  const changingList =
    navigation.state === 'loading' &&
    Boolean(target) &&
    (targetPage !== String(query.page) || target?.search !== location.search);
  const loadingList = revalidator.state === 'loading' || changingList;

  return {
    page: query.page,
    search: query.search,
    result,
    selectedId,
    loadingList,
    changingList,
    pendingDetail,
    onSelect: (id: number) => {
      void navigate(catalogUrl(query, id));
    },
    onPageChange: (next: number) => {
      if (next !== query.page) void navigate(catalogUrl({ ...query, page: next }));
    },
    onClose: () => {
      void navigate(catalogUrl(query));
    },
    onRetry: () => {
      void revalidator.revalidate();
    },
    onSearch: (search: string) => {
      void navigate(catalogUrl({ page: 1, search }));
    },
  };
}

export function CatalogPage() {
  const state = useCatalogNavigation();
  return (
    <main>
      <h1>Characters</h1>
      <SearchForm key={state.search} initialSearch={state.search} onSearch={state.onSearch} />
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'start', gap: '1rem' }}>
        <div style={{ flex: '2 1 300px' }}>
          <CatalogResults
            page={state.page}
            result={state.loadingList ? { status: 'loading' } : state.result}
            selectedId={state.selectedId}
            onSelect={state.onSelect}
            onPageChange={state.onPageChange}
            onRetry={state.onRetry}
          />
        </div>
        {}
        {state.changingList && !state.pendingDetail ? null : state.pendingDetail ? (
          <FilePanel onClose={state.onClose}>
            <Loading detail />
          </FilePanel>
        ) : (
          <Outlet />
        )}
      </div>
    </main>
  );
}
