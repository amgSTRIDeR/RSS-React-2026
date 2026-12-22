import {
  matchPath,
  Outlet,
  useLoaderData,
  useLocation,
  useNavigate,
  useNavigation,
  useOutletContext,
  useRevalidator,
} from 'react-router-dom';
import type { LayoutContext } from '../components/AppLayout';
import { CatalogResults } from '../components/CatalogResults';
import { SearchHero } from '../components/SearchHero';
import { FilePanel } from '../components/PassengerFile';
import { Loading } from '../components/Feedback';
import { catalogUrl, positiveInteger } from '../routing/urls';
import { catalogLoader } from '../routing/loaders';

const detailPath = '/page/:page/character/:id';

function TerminalBar() {
  return (
    <section className="terminal-bar">
      <div className="shell terminal-bar-content">
        <span>GALACTIC FEDERATION / PASSENGER RECORDS</span>
        <span>
          <span className="live-dot" /> CUSTOMS NOTES ACTIVE
        </span>
      </div>
    </section>
  );
}

function useCatalogNavigation() {
  const { query, result } = useLoaderData<typeof catalogLoader>();
  const location = useLocation();
  const navigation = useNavigation();
  const navigate = useNavigate();
  const revalidator = useRevalidator();
  const { playScan } = useOutletContext<LayoutContext>();
  const active = matchPath(detailPath, location.pathname);
  const target = navigation.location;
  const pending =
    target?.search === location.search ? matchPath(detailPath, target.pathname) : null;
  const pendingDetail = pending?.params.page === String(query.page) ? pending : null;
  const selectedId = positiveInteger((pendingDetail ?? active)?.params.id);
  const targetPage = target ? matchPath('/page/:page/*', target.pathname)?.params.page : null;
  const changingList =
    navigation.state === 'loading' &&
    Boolean(target) &&
    (targetPage !== String(query.page) || target?.search !== location.search);
  function search(nextSearch: string) {
    void navigate(catalogUrl({ page: 1, search: nextSearch }));
  }
  function page(nextPage: number) {
    if (nextPage !== query.page) void navigate(catalogUrl({ ...query, page: nextPage }));
  }
  function select(id: number) {
    playScan();
    void navigate(catalogUrl(query, id));
  }
  function close() {
    void navigate(catalogUrl(query));
  }
  function retry() {
    void revalidator.revalidate();
  }

  return {
    query,
    result,
    selectedId,
    detailOpen: !changingList && Boolean(pendingDetail ?? active),
    pendingDetail,
    changingList,
    loadingList: revalidator.state === 'loading' || changingList,
    search,
    page,
    select,
    close,
    retry,
  };
}

export function CatalogPage() {
  const state = useCatalogNavigation();
  return (
    <main id="main-content">
      {}
      <SearchHero
        key={state.query.search}
        initialSearch={state.query.search}
        onSearch={state.search}
      />
      <TerminalBar />
      <section className="shell catalog" aria-labelledby="characters-heading">
        <div className={`catalog-layout${state.detailOpen ? ' has-detail' : ''}`}>
          <CatalogResults
            result={state.loadingList ? { status: 'loading' } : state.result}
            page={state.query.page}
            selectedId={state.selectedId}
            onSelect={state.select}
            onPageChange={state.page}
            onRetry={state.retry}
          />
          {}
          {state.changingList && !state.pendingDetail ? null : state.pendingDetail ? (
            <FilePanel id={state.selectedId ?? 'INVALID'} onClose={state.close}>
              <Loading detail />
            </FilePanel>
          ) : (
            <Outlet />
          )}
        </div>
      </section>
    </main>
  );
}
