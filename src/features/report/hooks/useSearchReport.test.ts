import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useSearchReport } from './useSearchReport';
import { searchReport } from '../../locations/api/locationsApi';
import type { SearchRequest } from '../../locations/model/types';
import { makeReport } from '../../../test/fixtures';
import {
  deferredReport,
  FALLBACK_ERROR,
  request,
  resetSearchReportMock,
} from '../../../test/searchReportTestUtils';

vi.mock('../../locations/api/locationsApi');

beforeEach(() => {
  resetSearchReportMock();
});

afterEach(() => {
  cleanup();
});

it('starts in the idle state without making a request', () => {
  const { result } = renderHook(() => useSearchReport());

  expect(result.current.result).toEqual({ status: 'idle' });
  expect(searchReport).not.toHaveBeenCalled();
});

it('does nothing when retry is called before the first search', () => {
  const { result } = renderHook(() => useSearchReport());

  act(() => {
    result.current.retry();
  });

  expect(result.current.result).toEqual({ status: 'idle' });
  expect(searchReport).not.toHaveBeenCalled();
});

it('transitions from loading to success', async () => {
  const pending = deferredReport();
  const report = makeReport();

  vi.mocked(searchReport).mockReturnValueOnce(pending.promise);

  const { result } = renderHook(() => useSearchReport());

  act(() => {
    result.current.search(request);
  });

  expect(result.current.result).toEqual({ status: 'loading' });

  expect(searchReport).toHaveBeenCalledExactlyOnceWith(
    'Megaton',
    'metric',
    expect.any(AbortSignal),
  );

  await act(async () => {
    pending.resolve(report);
    await pending.promise;
  });

  expect(result.current.result).toEqual({
    status: 'success',
    data: report,
  });
});

it('returns the error message when a search fails', async () => {
  vi.mocked(searchReport).mockRejectedValueOnce(new Error('Radio contact lost.'));

  const { result } = renderHook(() => useSearchReport());

  act(() => {
    result.current.search(request);
  });

  await waitFor(() => {
    expect(result.current.result).toEqual({
      status: 'error',
      message: 'Radio contact lost.',
    });
  });
});

it('uses the fallback message for an unknown error', async () => {
  vi.mocked(searchReport).mockRejectedValueOnce(null);

  const { result } = renderHook(() => useSearchReport());

  act(() => {
    result.current.search(request);
  });

  await waitFor(() => {
    expect(result.current.result).toEqual({
      status: 'error',
      message: FALLBACK_ERROR,
    });
  });
});

it('ignores an identical search while loading', async () => {
  const pending = deferredReport();

  vi.mocked(searchReport).mockReturnValueOnce(pending.promise);

  const { result } = renderHook(() => useSearchReport());

  act(() => {
    result.current.search(request);
  });

  const signal = vi.mocked(searchReport).mock.calls[0]?.[2];

  act(() => {
    result.current.search({ ...request });
  });

  expect(searchReport).toHaveBeenCalledTimes(1);
  expect(signal?.aborted).toBe(false);
  expect(result.current.result).toEqual({ status: 'loading' });

  await act(async () => {
    pending.resolve(makeReport());
    await pending.promise;
  });

  expect(result.current.result.status).toBe('success');
});

it('ignores an identical search after completion', async () => {
  const { result } = renderHook(() => useSearchReport());

  act(() => {
    result.current.search(request);
  });

  await waitFor(() => {
    expect(result.current.result.status).toBe('success');
  });

  const previousResult = result.current.result;

  act(() => {
    result.current.search({ ...request });
  });

  expect(searchReport).toHaveBeenCalledTimes(1);
  expect(result.current.result).toBe(previousResult);
});

it.each<SearchRequest>([
  { query: 'Diamond City', units: 'metric' },
  { query: 'Megaton', units: 'imperial' },
])('starts a new request when query or units change: $query, $units', async (nextRequest) => {
  const { result } = renderHook(() => useSearchReport());

  act(() => {
    result.current.search(request);
  });

  await waitFor(() => {
    expect(result.current.result.status).toBe('success');
  });

  const pending = deferredReport();
  const report = makeReport({
    name: nextRequest.query,
    units: nextRequest.units,
  });

  vi.mocked(searchReport).mockReturnValueOnce(pending.promise);

  act(() => {
    result.current.search(nextRequest);
  });

  expect(result.current.result).toEqual({ status: 'loading' });
  expect(searchReport).toHaveBeenCalledTimes(2);

  expect(searchReport).toHaveBeenLastCalledWith(
    nextRequest.query,
    nextRequest.units,
    expect.any(AbortSignal),
  );

  await act(async () => {
    pending.resolve(report);
    await pending.promise;
  });

  expect(result.current.result).toEqual({
    status: 'success',
    data: report,
  });
});

it('retries a failed request using the same query and units', async () => {
  vi.mocked(searchReport).mockRejectedValueOnce(new Error('Offline'));

  const { result } = renderHook(() => useSearchReport());

  act(() => {
    result.current.search(request);
  });

  await waitFor(() => {
    expect(result.current.result.status).toBe('error');
  });

  const pending = deferredReport();
  const report = makeReport();

  vi.mocked(searchReport).mockReturnValueOnce(pending.promise);

  act(() => {
    result.current.retry();
  });

  expect(result.current.result).toEqual({ status: 'loading' });
  expect(searchReport).toHaveBeenCalledTimes(2);

  expect(searchReport).toHaveBeenLastCalledWith(
    request.query,
    request.units,
    expect.any(AbortSignal),
  );

  await act(async () => {
    pending.resolve(report);
    await pending.promise;
  });

  expect(result.current.result).toEqual({
    status: 'success',
    data: report,
  });
});
