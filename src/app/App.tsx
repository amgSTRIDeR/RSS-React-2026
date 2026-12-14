import { useState } from 'react';
import { SectorSearch } from '../features/locations/components/SectorSearch';
import { ReportPanel } from '../features/report/components/ReportPanel';
import { HeaderHud, FooterHud } from './components/Hud';
import '../shared/styles/base.css';
import '../shared/styles/ui.css';
import './layout.css';
import './responsive.css';
import type { SearchRequest } from '../features/locations/model/types';

export function App() {
  const [submitted, setSubmitted] = useState<SearchRequest | null>(null);
  return (
    <>
      <div className="scene" aria-hidden="true" />
      <main className="game">
        <HeaderHud />
        <div className="workspace">
          <aside className="panel archive">
            <h2 className="panel-title">Locations</h2>
            <SectorSearch onSearch={setSubmitted} />
          </aside>
          <div className="view" aria-hidden="true" />
          <ReportPanel submitted={submitted} />
        </div>
        <FooterHud />
      </main>
    </>
  );
}
