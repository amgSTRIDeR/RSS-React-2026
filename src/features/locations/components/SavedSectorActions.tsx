import type { SavedLocation } from '../model/types';

interface Props {
  location: SavedLocation;
  onRefresh: (id: string) => void;
  onRemove: (id: string) => void;
}

export function SavedSectorActions({ location, onRefresh, onRemove }: Props) {
  const { id, name, status } = location;

  return (
    <div className="sector-actions">
      <button
        className="refresh"
        type="button"
        disabled={status === 'loading'}
        aria-label={`Refresh ${name}`}
        onClick={() => onRefresh(id)}
      >
        ↻
      </button>

      <button
        className="remove"
        type="button"
        aria-label={`Remove ${name}`}
        onClick={() => onRemove(id)}
      >
        ×
      </button>
    </div>
  );
}
