import type { Report, SavedLocation } from '../model/types';
import './locations.css';
import { SavedSectorRow } from './SavedSectorRow';

interface Props {
  locations: SavedLocation[];
  onRemove: (id: string) => void;
  onRefresh: (id: string) => void;
  onSuccess: (id: string, report: Report) => void;
  onError: (id: string, message: string) => void;
}

export function SavedSectors({ locations, onRemove, onRefresh, onSuccess, onError }: Props) {
  return (
    <section className="saved-sectors">
      <h3 className="section-title">
        Saved sectors
        <span>{locations.length}</span>
      </h3>

      {locations.length === 0 ? (
        <p className="empty">No saved sectors.</p>
      ) : (
        <ul className="saved-list" aria-label="Saved sectors">
          {locations.map((location) => (
            <SavedSectorRow
              key={location.id}
              location={location}
              onRemove={onRemove}
              onRefresh={onRefresh}
              onSuccess={onSuccess}
              onError={onError}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
