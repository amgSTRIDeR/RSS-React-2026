// @vitest-environment jsdom

import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StrictMode } from 'react';
import { App } from './App';
import { getLocations, searchReport } from '../features/locations/api/locationsApi';
import type { Report } from '../features/locations/model/types';
import { makeReport } from '../test/fixtures';
import {
  deferred,
  makeDiamondReport,
  reportPanel,
  resetAppMocks,
  savedList,
  saveCurrent,
  submitSearch,
} from '../test/appTestUtils';

vi.mock('../features/locations/api/locationsApi');

beforeEach(() => {
  resetAppMocks();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('App: search', () => {
  it('loads a report after submitting the search', async () => {
    const user = userEvent.setup();
    const pending = deferred<Report>();
    vi.mocked(searchReport).mockReturnValueOnce(pending.promise);

    render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
    expect(searchReport).not.toHaveBeenCalled();
    expect(getLocations).toHaveBeenCalled();

    await submitSearch(user);
    expect(reportPanel().getByText(/receiving field report/iu)).toBeVisible();
    expect(searchReport).toHaveBeenCalledTimes(1);
    expect(searchReport).toHaveBeenCalledWith('Megaton', 'metric', expect.any(AbortSignal));

    await act(async () => {
      pending.resolve(makeReport());
      await pending.promise;
    });

    expect(reportPanel().getByRole('heading', { name: 'Megaton' })).toBeVisible();
    expect(reportPanel().getByText(/dust storm/iu)).toBeVisible();
    expect(reportPanel().getByText('Raiders')).toBeVisible();
    expect(reportPanel().queryByText(/receiving field report/iu)).toBeNull();
  });

  it('does not submit an empty search', async () => {
    const user = userEvent.setup();
    render(<App />);
    const input = screen.getByLabelText(/find a sector/iu);
    await user.clear(input);
    expect(screen.getByRole('button', { name: /^search$/iu })).toBeDisabled();
    await user.type(input, '   ');

    expect(screen.getByRole('button', { name: /^search$/iu })).toBeDisabled();
    expect(searchReport).not.toHaveBeenCalled();
  });
});

describe('App: units', () => {
  it('requests and displays imperial units', async () => {
    const user = userEvent.setup();
    vi.mocked(searchReport).mockResolvedValueOnce(
      makeReport({
        units: 'imperial',
        temperature: 89.6,
        wind: 17.4,
        visibility: 3.1,
      }),
    );

    render(<App />);
    await submitSearch(user, 'Megaton', 'imperial');

    expect(await reportPanel().findByRole('heading', { name: 'Megaton' })).toBeVisible();
    expect(screen.getByRole('region', { name: /surface report/iu })).toHaveTextContent(
      /89\.6\s*°F/u,
    );
    expect(searchReport).toHaveBeenCalledWith('Megaton', 'imperial', expect.any(AbortSignal));
  });
});

describe('App: search errors', () => {
  it('shows an error and retries the same request', async () => {
    const user = userEvent.setup();
    vi.mocked(searchReport).mockRejectedValueOnce(new Error('Radio contact lost.'));
    render(<App />);
    await submitSearch(user);

    expect(await reportPanel().findByRole('alert')).toHaveTextContent('Radio contact lost.');
    await user.click(reportPanel().getByRole('button', { name: /retry/iu }));

    expect(await reportPanel().findByRole('heading', { name: 'Megaton' })).toBeVisible();
    expect(reportPanel().queryByRole('alert')).toBeNull();
    expect(searchReport).toHaveBeenCalledTimes(2);
    expect(searchReport).toHaveBeenLastCalledWith('Megaton', 'metric', expect.any(AbortSignal));
  });
});

describe('App: search cancellation', () => {
  it('aborts the previous search and ignores its late response', async () => {
    const user = userEvent.setup();
    const pending = deferred<Report>();
    vi.mocked(searchReport)
      .mockReturnValueOnce(pending.promise)
      .mockResolvedValueOnce(makeDiamondReport());

    render(<App />);
    await submitSearch(user);
    const signal = vi.mocked(searchReport).mock.calls[0]?.[2];
    expect(signal?.aborted).toBe(false);
    await submitSearch(user, 'Diamond City');

    expect(await reportPanel().findByRole('heading', { name: 'Diamond City' })).toBeVisible();
    expect(signal?.aborted).toBe(true);

    await act(async () => {
      pending.resolve(makeReport());
      await pending.promise;
    });

    expect(reportPanel().getByRole('heading', { name: 'Diamond City' })).toBeVisible();
    expect(reportPanel().queryByRole('heading', { name: 'Megaton' })).toBeNull();
  });

  it('aborts an unfinished search when unmounted', async () => {
    const user = userEvent.setup();
    const pending = deferred<Report>();
    vi.mocked(searchReport).mockReturnValueOnce(pending.promise);
    const view = render(<App />);
    await submitSearch(user);
    const signal = vi.mocked(searchReport).mock.calls[0]?.[2];

    view.unmount();
    expect(signal?.aborted).toBe(true);

    await act(async () => {
      pending.reject(new Error('Late error'));
      await expect(pending.promise).rejects.toThrow('Late error');
    });
  });
});

describe('App: Error Boundary', () => {
  it('logs a render error and restores the report without losing saved sectors', async () => {
    const user = userEvent.setup();
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<App />);
    await submitSearch(user);
    await saveCurrent(user);

    await user.click(screen.getByRole('button', { name: /test error boundary/iu }));

    expect(await screen.findByText(/terminal offline/iu)).toBeVisible();
    expect(savedList().getByRole('button', { name: /remove megaton/iu })).toBeVisible();
    expect(log).toHaveBeenCalledWith(
      'Terminal rendering error:',
      expect.any(Error),
      expect.any(String),
    );

    await user.click(screen.getByRole('button', { name: /try again/iu }));

    expect(await reportPanel().findByRole('heading', { name: 'Megaton' })).toBeVisible();
    expect(screen.queryByText(/terminal offline/iu)).toBeNull();
    expect(savedList().getByRole('button', { name: /remove megaton/iu })).toBeVisible();
    expect(searchReport).toHaveBeenCalledTimes(1);
  });
});
