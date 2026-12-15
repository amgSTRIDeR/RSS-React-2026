import type { Report } from '../../locations/model/types';
import type { Remote } from '../../../shared/model/remote';
import { ReportContent } from './ReportContent';
import { ReportError } from './ReportError';
import { ReportCrashTest } from './ReportCrashTest';
import './report.css';

interface Props {
  result: Remote<Report>;
  onRetry: () => void;
  onSave: (report: Report) => void;
  isSaved: boolean;
}

export function ReportPanel({ result, onRetry, onSave, isSaved }: Props) {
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

      {result.status === 'error' && <ReportError message={result.message} onRetry={onRetry} />}

      {result.status === 'success' && (
        <ReportContent report={result.data} onSave={onSave} isSaved={isSaved} />
      )}

      <ReportCrashTest />
    </section>
  );
}
