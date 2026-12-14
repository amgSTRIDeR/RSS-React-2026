import { useCallback, useMemo, useReducer } from 'react';
import { savedReducer, initSaved, toSavedLocation } from '../savedReducer';
import type { Report, SavedLocation } from '../model/types';
import { isSavedLocations } from '../model/validateSavedLocation';
import { readStorage } from '../../../shared/lib/readStorage';
import { useLocalStorage } from '../../../shared/hooks/useLocalStorage';

const STORAGE_KEY = 'saved-locations';

function initializeSaved(fallback: SavedLocation[]): SavedLocation[] {
  const stored = readStorage(STORAGE_KEY, fallback, isSavedLocations);

  return initSaved(stored);
}

export function useSavedLocations(initialLocations: SavedLocation[] = []) {
  const [locations, dispatch] = useReducer(savedReducer, initialLocations, initializeSaved);

  const persistedLocations = useMemo(() => initSaved(locations), [locations]);

  useLocalStorage(STORAGE_KEY, persistedLocations);

  const save = useCallback(
    (report: Report) => {
      dispatch({
        type: 'add',
        savedLocation: toSavedLocation(report, Date.now()),
      });
    },
    [dispatch],
  );

  const remove = useCallback(
    (id: string) => {
      dispatch({ type: 'remove', id });
    },
    [dispatch],
  );

  const refresh = useCallback(
    (id: string) => {
      dispatch({ type: 'refresh', id });
    },
    [dispatch],
  );

  const onSuccess = useCallback(
    (id: string, report: Report) => {
      dispatch({ type: 'success', id, report, fetchedAt: Date.now() });
    },
    [dispatch],
  );

  const onError = useCallback(
    (id: string, message: string) => {
      dispatch({ type: 'error', id, message });
    },
    [dispatch],
  );

  return { locations, save, remove, refresh, onSuccess, onError };
}
