import type { Remote } from '../../../shared/model/remote';
import type { Report } from '../../locations/model/types';
import { HazardMeter } from './HazardMeter';
import './report.css';
import { ThreatList } from './ThreatList';
import { WeatherConditions } from './WeatherConditions';

interface Props {
  result: Remote<Report>;
  onRetry: () => void;
}
export function ReportPanel({ result, onRetry }: Props) {
  return (
    <section
      className="panel report"
      aria-label="Surface report"
      aria-busy={result.status === 'loading'}
    >
      <h2 className="panel-title">Surface report</h2>
      {result.status === 'idle' && (
        <p className="loading">Search for a sector to receive a field report.</p>
      )}
      {result.status === 'loading' && <output className="loading">Receiving field report…</output>}
      {result.status === 'error' && (
        <div role="alert" className="loading error">
          {result.message}
          <button className="primary" onClick={onRetry}>
            RETRY
          </button>
        </div>
      )}
      {result.status === 'success' && (
        <>
          <div className="sector-heading">
            <div>
              <small>
                {result.data.code} · {result.data.region}
              </small>
              <h3>{result.data.name}</h3>
            </div>
          </div>
          <WeatherConditions report={result.data} />
          <div className="section-title">Environmental hazards</div>
          <HazardMeter name="Radiation" icon="rad" value={result.data.radiation} unit="rad/h" />
          <HazardMeter name="Contamination" icon="bio" value={result.data.contamination} unit="%" />
          <ThreatList threats={result.data.threats} />
        </>
      )}
    </section>
  );
}
