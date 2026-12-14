import type { SavedLocation } from '../model/types';

type Props = Pick<SavedLocation, 'status' | 'error'>;

export function SavedSectorStatus({ status, error }: Props) {
  if (status === 'loading') {
    return <output className="saved-sector-status loading-status">Receiving field report…</output>;
  }

  if (status === 'error') {
    return (
      <p className="saved-sector-status error-status" role="alert">
        {error ?? 'Unable to refresh sector.'}
      </p>
    );
  }

  return null;
}
