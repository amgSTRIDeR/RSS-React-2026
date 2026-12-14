import { SectorSearch } from '../features/locations/components/SectorSearch';
import { ReportPanel } from '../features/report/components/ReportPanel';
import { HeaderHud, FooterHud } from './components/Hud';
import '../shared/styles/base.css';
import '../shared/styles/ui.css';
import './layout.css';
import './responsive.css';
import { useSearchReport } from '../features/report/hooks/useSearchReport';

export function App() {
  const { result, search, retry } = useSearchReport();
  return (
    <>
      <div className="scene" aria-hidden="true" />
      <main className="game">
        <HeaderHud />
        <div className="workspace">
          <ReportPanel result={result} onRetry={retry} />
          <div className="view" aria-hidden="true" />
          <aside className="panel archive">
            <h2 className="panel-title">Locations</h2>
            <SectorSearch onSearch={search} />
          </aside>
        </div>
        <FooterHud />
      </main>
    </>
  );
}
