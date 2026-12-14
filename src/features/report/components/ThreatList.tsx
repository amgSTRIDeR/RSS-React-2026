import { Glyph } from '../../../shared/ui/Glyph';
import type { Threat } from '../../locations/model/types';

export function ThreatList({ threats }: { threats: Threat[] }) {
  return (
    <>
      <div className="section-title">
        Hostile activity <span>{threats.length}</span>
      </div>
      <div className="threat-list">
        {threats.length > 0 ? (
          threats.map((threat) => (
            <article key={threat.name} className={`threat ${threat.severity}`}>
              <Glyph name={threat.kind === 'raider' ? 'skull' : 'bio'} />
              <div>
                <strong>{threat.name}</strong>
                <p>{threat.detail}</p>
              </div>
              <small>{threat.severity}</small>
            </article>
          ))
        ) : (
          <p className="empty">No hostiles detected.</p>
        )}
      </div>
    </>
  );
}
