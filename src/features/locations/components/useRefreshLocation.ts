import { useEffect } from 'react';
import { getReport } from '../api/locationsApi';
import { errorMessage } from '../../../shared/lib/errorMessage';
import type { Report, SavedLocation } from '../model/types';

export function useRefreshLocation(
  location: SavedLocation,
  onSuccess: (id: string, report: Report) => void,
  onError: (id: string, message: string) => void,
) {
  const { id, units, status } = location;

  useEffect(() => {
    if (status !== 'loading') return;

    const controller = new AbortController();
    const { signal } = controller;

    void getReport(id, units, signal)
      .then((report) => {
        if (!signal.aborted) {
          onSuccess(id, report);
        }
      })
      .catch((error: unknown) => {
        if (!signal.aborted) {
          onError(id, errorMessage(error, 'Unable to refresh sector.'));
        }
      });

    return () => controller.abort();
  }, [id, units, status, onSuccess, onError]);
}
