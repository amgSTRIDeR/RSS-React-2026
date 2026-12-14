import type { SearchRequest } from '../../locations/model/types';
import './report.css';

export function ReportPanel({ submitted }: { submitted: SearchRequest | null }) {
  return (
    <section className="panel report" aria-label="Surface report">
      <h2 className="panel-title">Surface report</h2>
      {submitted ? (
        <div className="loading">
          <h3>{submitted.query}</h3>
          <p>Selected units: {submitted.units}</p>
          <p className="empty">Request preview — data fetching comes in Feature 3.</p>
        </div>
      ) : (
        <p className="loading">Search for a sector to prepare a field report.</p>
      )}
    </section>
  );
}
