import { render, screen } from '@testing-library/react';
import { App } from './App';

describe('App', () => {
  it('renders the characters catalog at page 1', async () => {
    window.history.pushState({}, '', '/page/1');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            info: { count: 0, pages: 0, next: null, prev: null },
            results: [],
          }),
      }),
    );

    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Characters' })).toBeInTheDocument();
  });
});
