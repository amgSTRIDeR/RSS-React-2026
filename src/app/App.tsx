import { SectorSearch } from '../features/locations/components/SectorSearch';
import { ReportPanel } from '../features/report/components/ReportPanel';
import { HeaderHud, FooterHud } from './components/Hud';
import '../shared/styles/base.css';
import '../shared/styles/ui.css';
import './layout.css';
import './responsive.css';
import { useSearchReport } from '../features/report/hooks/useSearchReport';
import { SavedSectors } from '../features/locations/components/SavedSectors';
import { useSavedLocations } from '../features/locations/hooks/useSavedLocations';
import { ErrorBoundary } from '../shared/ui/ErrorBoundary';

export function App() {
  const { result, search, retry } = useSearchReport();
  const { locations, save, remove, refresh, onSuccess, onError } = useSavedLocations();

  const isSaved =
    result.status === 'success' && locations.some((location) => location.id === result.data.id);

  return (
    <>
      <div className="scene" aria-hidden="true" />
      <main className="game">
        <HeaderHud />
        <div className="workspace">
          <ErrorBoundary className="report">
            <ReportPanel result={result} onRetry={retry} onSave={save} isSaved={isSaved} />
          </ErrorBoundary>
          <div className="view" aria-hidden="true" />
          <ErrorBoundary className="archive">
            <aside className="panel archive">
              <h2 className="panel-title">Locations</h2>
              <SectorSearch onSearch={search} />

              <SavedSectors
                locations={locations}
                onRemove={remove}
                onRefresh={refresh}
                onSuccess={onSuccess}
                onError={onError}
              />
            </aside>
          </ErrorBoundary>
        </div>
        <FooterHud />
      </main>
    </>
  );
}
