import { useEffect, useState } from 'react';
import type { Remote } from '../../../shared/model/remote';
import { searchReport } from '../../locations/api/locationsApi';
import { errorMessage } from '../../../shared/lib/errorMessage';
import type { Report, SearchRequest } from '../../locations/model/types';

interface CompletedRequest {
  request: SearchRequest;
  result: Remote<Report>;
}

function getResult(
  request: SearchRequest | null,
  completed: CompletedRequest | null,
): Remote<Report> {
  if (request) {
    return completed?.request === request ? completed.result : { status: 'loading' };
  }

  return { status: 'idle' };
}

function useSearchReportEffect(
  request: SearchRequest | null,
  setCompleted: (completed: CompletedRequest) => void,
) {
  useEffect(() => {
    if (!request) return;

    const controller = new AbortController();
    const { signal } = controller;

    void searchReport(request.query, request.units, signal)
      .then((data) => {
        if (!signal.aborted) {
          setCompleted({
            request,
            result: { status: 'success', data },
          });
        }
      })
      .catch((error: unknown) => {
        if (!signal.aborted) {
          setCompleted({
            request,
            result: {
              status: 'error',
              message: errorMessage(error, 'Unable to receive field report.'),
            },
          });
        }
      });

    return () => controller.abort();
  }, [request, setCompleted]);
}

export function useSearchReport() {
  const [request, setRequest] = useState<SearchRequest | null>(null);
  const [completed, setCompleted] = useState<CompletedRequest | null>(null);

  const result = getResult(request, completed);

  useSearchReportEffect(request, setCompleted);

  function search(nextRequest: SearchRequest) {
    setRequest((previous) => {
      if (previous?.query === nextRequest.query && previous?.units === nextRequest.units) {
        return previous;
      }

      return nextRequest;
    });
  }

  function retry() {
    setRequest((previous) => (previous ? { ...previous } : null));
  }

  return { result, search, retry };
}
