import type { Report } from '../../locations/model/types';
import { WeatherConditions } from './WeatherConditions';
import { HazardMeter } from './HazardMeter';
import { ThreatList } from './ThreatList';

interface Props {
  report: Report;
  onSave: (report: Report) => void;
  isSaved: boolean;
}

export function ReportContent({ report, onSave, isSaved }: Props) {
  return (
    <>
      <div className="sector-heading">
        <div>
          <small>
            {report.code} · {report.region}
          </small>
          <h3>{report.name}</h3>
        </div>
      </div>

      <WeatherConditions report={report} />

      <div className="section-title">Environmental hazards</div>

      <HazardMeter name="Radiation" icon="rad" value={report.radiation} unit="rad/h" />

      <HazardMeter name="Contamination" icon="bio" value={report.contamination} unit="%" />

      <ThreatList threats={report.threats} />

      <button
        className="primary save-sector"
        type="button"
        disabled={isSaved}
        onClick={() => onSave(report)}
      >
        {isSaved ? 'SECTOR SAVED' : '+ SAVE SECTOR'}
      </button>
    </>
  );
}
