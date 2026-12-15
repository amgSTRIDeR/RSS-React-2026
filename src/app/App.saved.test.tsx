// @vitest-environment jsdom

import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { getReport, searchReport } from '../features/locations/api/locationsApi';
import type { Report } from '../features/locations/model/types';
import { makeLocation, makeReport } from '../test/fixtures';
import {
  deferred,
  makeDiamondReport,
  readSaved,
  refreshButton,
  removeButton,
  reportPanel,
  resetAppMocks,
  SAVED_KEY,
  savedList,
  savedRow,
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

async function renderAndSave(user: UserEvent) {
  render(<App />);
  await submitSearch(user);
  await saveCurrent(user);
}

async function renderTwoSaved(user: UserEvent) {
  await renderAndSave(user);
  vi.mocked(searchReport).mockResolvedValueOnce(makeDiamondReport());
  await submitSearch(user, 'Diamond City');
  await saveCurrent(user, 'Diamond City');
}

describe('App: saved sectors', () => {
  it('saves a sector, prevents a duplicate id and removes it', async () => {
    const user = userEvent.setup();
    await renderAndSave(user);
    expect(refreshButton()).toBeVisible();
    expect(screen.getByRole('button', { name: /sector saved/iu })).toBeDisabled();
    expect(readSaved()).toMatchObject([{ id: 'megaton', status: 'idle' }]);

    vi.mocked(searchReport).mockResolvedValueOnce(makeReport({ units: 'imperial' }));
    await submitSearch(user, 'Megaton', 'imperial');
    await reportPanel().findByRole('heading', { name: 'Megaton' });

    expect(screen.getByRole('button', { name: /sector saved/iu })).toBeDisabled();
    expect(readSaved()).toMatchObject([{ id: 'megaton', units: 'metric' }]);
    expect(savedList().getAllByRole('listitem')).toHaveLength(1);

    await user.click(removeButton());

    expect(screen.getByText(/no saved sectors/iu)).toBeVisible();
    expect(readSaved()).toEqual([]);
    expect(screen.getByRole('button', { name: /save sector/iu })).toBeEnabled();
  });
});

describe('App: persistence', () => {
  it('restores a stored sector without resuming its old request', async () => {
    const location = makeLocation({ status: 'loading', error: 'Old error' });
    localStorage.setItem(SAVED_KEY, JSON.stringify([location]));

    await act(async () => {
      render(<App />);
      await Promise.resolve();
    });

    expect(refreshButton()).toBeEnabled();
    expect(savedRow()).toHaveTextContent(/32\s*°C/u);
    expect(screen.queryByText('Old error')).toBeNull();
    expect(getReport).not.toHaveBeenCalled();
    const { error: _error, ...storedLocation } = location;
    expect(readSaved()).toEqual([{ ...storedLocation, status: 'idle' }]);
  });
});

describe('App: refresh success', () => {
  it('keeps previous data during loading and then saves the new report', async () => {
    const user = userEvent.setup();
    await renderAndSave(user);
    const pending = deferred<Report>();
    vi.mocked(getReport).mockReturnValueOnce(pending.promise);
    const row = savedRow();

    await user.click(refreshButton());

    expect(refreshButton()).toBeDisabled();
    expect(within(row).getByRole('status')).toBeVisible();
    expect(row).toHaveTextContent(/32\s*°C/u);
    expect(getReport).toHaveBeenCalledTimes(1);
    expect(getReport).toHaveBeenCalledWith('megaton', 'metric', expect.any(AbortSignal));

    await act(async () => {
      pending.resolve(makeReport({ temperature: 35, weather: 'Clear' }));
      await pending.promise;
    });

    expect(savedRow()).toHaveTextContent(/35\s*°C/u);
    expect(refreshButton()).toBeEnabled();
    expect(readSaved()).toMatchObject([
      { id: 'megaton', weather: { temperature: 35, weather: 'Clear' } },
    ]);
  });
});

describe('App: refresh error', () => {
  it('preserves old weather after an error and allows retry', async () => {
    const user = userEvent.setup();
    await renderAndSave(user);
    vi.mocked(getReport)
      .mockRejectedValueOnce(new Error('Radio contact lost.'))
      .mockResolvedValueOnce(makeReport({ temperature: 35 }));

    await user.click(refreshButton());

    expect(await within(savedRow()).findByRole('alert')).toHaveTextContent('Radio contact lost.');
    expect(savedRow()).toHaveTextContent(/32\s*°C/u);
    expect(refreshButton()).toBeEnabled();
    expect(readSaved()).toMatchObject([{ weather: { temperature: 32 }, status: 'idle' }]);

    await user.click(refreshButton());
    await waitFor(() => {
      expect(savedRow()).toHaveTextContent(/35\s*°C/u);
    });

    expect(within(savedRow()).queryByRole('alert')).toBeNull();
    expect(getReport).toHaveBeenCalledTimes(2);
  });
});

describe('App: independent refreshes', () => {
  it('refreshes two locations independently without restarting requests', async () => {
    const user = userEvent.setup();
    await renderTwoSaved(user);
    const megaton = deferred<Report>();
    const diamond = deferred<Report>();
    vi.mocked(getReport).mockReturnValueOnce(megaton.promise).mockReturnValueOnce(diamond.promise);

    await user.click(refreshButton());
    await user.click(refreshButton('Diamond City'));
    const signal = vi.mocked(getReport).mock.calls[0]?.[2];
    expect(refreshButton()).toBeDisabled();
    expect(refreshButton('Diamond City')).toBeDisabled();
    expect(getReport).toHaveBeenCalledTimes(2);
    expect(signal?.aborted).toBe(false);

    await act(async () => {
      diamond.resolve(makeDiamondReport());
      await diamond.promise;
    });

    expect(refreshButton('Diamond City')).toBeEnabled();
    expect(refreshButton()).toBeDisabled();
    expect(signal?.aborted).toBe(false);
    expect(getReport).toHaveBeenCalledTimes(2);

    await act(async () => {
      megaton.resolve(makeReport({ temperature: 35 }));
      await megaton.promise;
    });

    expect(refreshButton()).toBeEnabled();
    expect(savedRow()).toHaveTextContent(/35\s*°C/u);
    expect(getReport).toHaveBeenCalledTimes(2);
  });
});

describe('App: refresh cancellation', () => {
  it('aborts a removed row and ignores the late response', async () => {
    const user = userEvent.setup();
    await renderAndSave(user);
    const pending = deferred<Report>();
    vi.mocked(getReport).mockReturnValueOnce(pending.promise);

    await user.click(refreshButton());
    const signal = vi.mocked(getReport).mock.calls[0]?.[2];
    expect(signal?.aborted).toBe(false);
    await user.click(removeButton());
    expect(signal?.aborted).toBe(true);

    await act(async () => {
      pending.resolve(makeReport({ temperature: 35 }));
      await pending.promise;
    });

    expect(screen.getByText(/no saved sectors/iu)).toBeVisible();
    expect(readSaved()).toEqual([]);
  });
});
