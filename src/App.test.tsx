import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router-dom';
import { RouterProvider } from 'react-router-dom';
import { routes } from './routing/routes';
import { mockApi } from './test-fixtures/characters';
import { AUTHOR_NAME } from './config/author';

let router: ReturnType<typeof createMemoryRouter>;

function renderAt(path = '/') {
  const user = userEvent.setup();
  router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  return user;
}

function url() {
  const { pathname, search } = router.state.location;
  return pathname + search;
}

const fakeFetch = vi.fn<typeof fetch>();

beforeEach(() => {
  fakeFetch.mockReset();
  fakeFetch.mockImplementation((input) => {
    const { status, data } = mockApi(new URL(String(input)));
    return Promise.resolve(Response.json(data, { status }));
  });
  vi.stubGlobal('fetch', fakeFetch);
});

afterEach(() => {
  router?.dispose();
  vi.unstubAllGlobals();
});

it('redirects home, loads records and initially has no open file', async () => {
  renderAt();
  expect(await screen.findByRole('button', { name: 'Inspect Rick Sanchez' })).toBeVisible();
  expect(url()).toBe('/page/1');
  expect(screen.queryByRole('complementary', { name: 'Passenger file' })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
});

it('paginates, selects a record, closes the file and restores history', async () => {
  const user = renderAt('/page/1');
  await screen.findByRole('button', { name: 'Inspect Rick Sanchez' });
  await user.click(screen.getByRole('button', { name: 'Next page' }));
  const item = await screen.findByRole('button', { name: 'Inspect Abradolf Lincler' });
  expect(url()).toBe('/page/2');
  expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
  await user.click(item);
  expect(await screen.findByRole('heading', { name: 'Abradolf Lincler' })).toBeVisible();
  expect(url()).toBe('/page/2/character/21');
  expect(item).toHaveAttribute('aria-pressed', 'true');
  await user.click(screen.getByRole('button', { name: 'Close passenger file' }));
  await waitFor(() => expect(screen.queryByRole('complementary')).not.toBeInTheDocument());
  expect(url()).toBe('/page/2');
  await act(async () => {
    await router.navigate(-1);
  });
  expect(await screen.findByRole('complementary', { name: 'Passenger file' })).toBeVisible();
  await act(async () => {
    await router.navigate(1);
  });
  expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Previous page' }));
  expect(await screen.findByRole('button', { name: 'Inspect Rick Sanchez' })).toBeVisible();
});

it('loads a deep link and closes to the same search', async () => {
  const user = renderAt('/page/1/character/265?search=rick');
  const file = await screen.findByRole('complementary', { name: 'Passenger file' });
  expect(await within(file).findByRole('heading', { name: 'Pickle Rick' })).toBeVisible();
  expect(screen.getByRole('searchbox')).toHaveValue('rick');
  await user.click(screen.getByRole('button', { name: 'Close passenger file' }));
  expect(url()).toBe('/page/1?search=rick');
});

it('resets pagination on search and restores all results when cleared', async () => {
  const user = renderAt('/page/2');
  await screen.findByRole('button', { name: 'Inspect Abradolf Lincler' });
  await user.type(screen.getByRole('searchbox'), '  Rick  ');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  expect(await screen.findByRole('button', { name: 'Inspect Rick Sanchez' })).toBeVisible();
  expect(url()).toBe('/page/1?search=Rick');
  expect(screen.queryByRole('button', { name: 'Inspect Morty Smith' })).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Clear search' }));
  expect(await screen.findByRole('button', { name: 'Inspect Morty Smith' })).toBeVisible();
  expect(url()).toBe('/page/1');
});

it('corrects an invalid page number and an out-of-range page', async () => {
  renderAt('/page/-9');
  await screen.findByRole('button', { name: 'Inspect Rick Sanchez' });
  expect(url()).toBe('/page/1');
});

it('corrects a valid integer outside the available range', async () => {
  renderAt('/page/999');
  await screen.findByRole('button', { name: 'Inspect Rick Sanchez' });
  expect(url()).toBe('/page/1');
});

it('shows an empty result and allows clearing the search', async () => {
  const user = renderAt('/page/1?search=unicorn');
  expect(
    await screen.findByRole('heading', { name: 'Infinite universes. Zero results.' }),
  ).toBeVisible();
  expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument();
  expect(screen.queryByText(/Page 1 of 0/u)).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Clear search' }));
  expect(await screen.findByRole('button', { name: 'Inspect Morty Smith' })).toBeVisible();
});

it('handles a failed list request and retries', async () => {
  fakeFetch.mockResolvedValueOnce(Response.json({}, { status: 503 }));
  const user = renderAt('/page/1');
  expect(
    await screen.findByRole('heading', { name: 'Someone unplugged the universe. Jerry?' }),
  ).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Try another timeline' }));
  expect(await screen.findByRole('button', { name: 'Inspect Rick Sanchez' })).toBeVisible();
});

it('shows an invalid detail ID and a missing numeric passenger', async () => {
  const user = renderAt('/page/1/character/bad');
  expect(await screen.findByRole('heading', { name: /Invalid passenger ID/u })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Close file' }));
  await waitFor(() => expect(url()).toBe('/page/1'));
});

it('handles a missing numeric passenger', async () => {
  renderAt('/page/1/character/9999');
  expect(await screen.findByRole('heading', { name: 'Passenger not found' })).toBeVisible();
});

it('loads About and provides a working return link from 404', async () => {
  const user = renderAt('/nowhere');
  expect(
    await screen.findByRole('heading', { name: 'This dimension no longer exists.' }),
  ).toBeVisible();
  await user.click(screen.getByRole('link', { name: 'Return to Galactic Customs' }));
  await screen.findByRole('button', { name: 'Inspect Rick Sanchez' });
  await user.click(screen.getByRole('link', { name: 'About' }));
  expect(screen.getByRole('heading', { name: 'Behind the checkpoint' })).toBeVisible();
  expect(screen.getByText(AUTHOR_NAME)).toBeVisible();
  expect(screen.getByRole('link', { name: /RS School React course/u })).toHaveAttribute(
    'href',
    expect.stringContaining('rs.school'),
  );
});

it('shows a pending detail beside the unchanged list and aborts when closed', async () => {
  const user = renderAt('/page/1');
  const card = await screen.findByRole('button', { name: 'Inspect Rick Sanchez' });
  let signal: AbortSignal | null | undefined;
  fakeFetch.mockImplementationOnce((_input, init) => {
    signal = init?.signal;
    return new Promise<Response>((_, reject) => {
      signal?.addEventListener('abort', () => reject(new Error('Aborted')), { once: true });
    });
  });
  await user.click(card);
  expect(await screen.findByText('Inspecting passenger…')).toBeVisible();
  expect(card).toBeVisible();
  expect(fakeFetch).toHaveBeenCalledTimes(2);
  await user.click(screen.getByRole('button', { name: 'Close passenger file' }));
  await waitFor(() => expect(signal?.aborted).toBe(true));
  await waitFor(() => expect(screen.queryByRole('complementary')).not.toBeInTheDocument());
  expect(url()).toBe('/page/1');
});

it('keeps the search in the address when paging, opening, closing and using browser history', async () => {
  const user = renderAt('/page/1?search=Rick');
  await screen.findByRole('button', { name: 'Inspect Rick Sanchez' });
  await user.click(screen.getByRole('button', { name: 'Next page' }));
  const card = await screen.findByRole('button', { name: 'Inspect Space Rick' });
  expect(url()).toBe('/page/2?search=Rick');
  expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
  await user.click(card);
  expect(await screen.findByRole('heading', { name: 'Space Rick' })).toBeVisible();
  expect(url()).toBe('/page/2/character/300?search=Rick');
  await user.click(screen.getByRole('button', { name: 'Close passenger file' }));
  await waitFor(() => expect(url()).toBe('/page/2?search=Rick'));
  expect(card).toBeVisible();
  await act(async () => {
    await router.navigate(-2);
  });
  expect(await screen.findByRole('button', { name: 'Inspect Space Rick' })).toBeVisible();
  expect(url()).toBe('/page/2?search=Rick');
  await act(async () => {
    await router.navigate(-1);
  });
  expect(await screen.findByRole('button', { name: 'Inspect Pickle Rick' })).toBeVisible();
  expect(url()).toBe('/page/1?search=Rick');
});

function deferredResponse() {
  let finish!: (response: Response) => void;
  const promise = new Promise<Response>((resolve) => {
    finish = resolve;
  });
  return { promise, finish };
}

it('does not show pagination until the first list response arrives', async () => {
  const deferred = deferredResponse();
  fakeFetch.mockImplementationOnce(() => deferred.promise);
  renderAt('/page/2');
  expect(await screen.findByText('Opening a portal…')).toBeVisible();
  expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument();
  const { data } = mockApi(new URL('https://rickandmortyapi.com/api/character?page=2'));
  await act(async () => {
    deferred.finish(Response.json(data));
    await deferred.promise;
  });
  expect(await screen.findByRole('button', { name: 'Inspect Abradolf Lincler' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
  expect(url()).toBe('/page/2');
});

it('shows a detail-specific loading indicator on a direct dossier URL', async () => {
  const deferred = deferredResponse();
  fakeFetch.mockImplementation((input) => {
    const address = new URL(String(input));
    const { status, data } = mockApi(address);
    return address.pathname.endsWith('/character/1')
      ? deferred.promise
      : Promise.resolve(Response.json(data, { status }));
  });
  renderAt('/page/1/character/1');
  expect(await screen.findByText('Inspecting passenger…')).toBeVisible();
  const { data } = mockApi(new URL('https://rickandmortyapi.com/api/character/1'));
  await act(async () => {
    deferred.finish(Response.json(data));
    await deferred.promise;
  });
  expect(await screen.findByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
  expect(url()).toBe('/page/1/character/1');
});

it('shows the 404 page even for an unknown nested path', async () => {
  renderAt('/page/1/unknown');
  expect(
    await screen.findByRole('heading', { name: 'This dimension no longer exists.' }),
  ).toBeVisible();
  expect(screen.getByRole('link', { name: 'Return to Galactic Customs' })).toHaveAttribute(
    'href',
    '/page/1',
  );
});

it('normalizes search without replacing the previous history entry', async () => {
  const user = renderAt('/page/2');
  await screen.findByRole('button', { name: 'Inspect Abradolf Lincler' });
  await user.type(screen.getByRole('searchbox'), '  Rick  ');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  expect(await screen.findByRole('button', { name: 'Inspect Rick Sanchez' })).toBeVisible();
  expect(url()).toBe('/page/1?search=Rick');
  await act(async () => {
    await router.navigate(-1);
  });
  expect(await screen.findByRole('button', { name: 'Inspect Abradolf Lincler' })).toBeVisible();
  expect(url()).toBe('/page/2');
});
