import { useEffect, useRef, useState } from 'react';
import type { Remote } from '../../../shared/model/remote';
import { searchReport } from '../../locations/api/locationsApi';
import { errorMessage } from '../../../shared/lib/errorMessage';
import type { Report, SearchRequest } from '../../locations/model/types';

export function useSearchReport() {
  const [result, setResult] = useState<Remote<Report>>({ status: 'idle' });
  const lastRequest = useRef<SearchRequest | null>(null);
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), []);

  function search(request: SearchRequest) {
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    lastRequest.current = request;
    setResult({ status: 'loading' });
    void searchReport(request.query, request.units, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ status: 'success', data });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setResult({
            status: 'error',
            message: errorMessage(error, 'Unable to receive field report.'),
          });
      });
  }

  function retry() {
    if (lastRequest.current) search(lastRequest.current);
  }
  return { result, search, retry };
}
