import { useCallback, useReducer } from 'react';
import type { Report, SavedLocation } from './model/types';
import { initSaved, savedReducer, toSavedLocation } from './savedReducer';

export function useSavedLocations(initialLocations: SavedLocation[] = []) {
  const [locations, dispatch] = useReducer(savedReducer, initialLocations, initSaved);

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
      dispatch({
        type: 'success',
        id,
        report,
        fetchedAt: Date.now(),
      });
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
