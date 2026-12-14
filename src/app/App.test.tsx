import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { App } from './App';

vi.mock('../mocks/mockFetch', () => ({
  mockFetch: vi.fn(() =>
    Promise.resolve(
      new Response(
        JSON.stringify([
          {
            id: 'megaton',
            name: 'Megaton',
            region: 'Capital Wasteland',
            code: 'CW-07',
            temperature: 32,
            weather: 'Dust haze',
            wind: 28,
            visibility: 3,
            radiation: 18,
            contamination: 37,
            threats: [],
            units: 'metric',
          },
          {
            id: 'diamond-city',
            name: 'Diamond City',
            region: 'The Commonwealth',
            code: 'CM-12',
            temperature: 23,
            weather: 'Clear skies',
            wind: 12,
            visibility: 9,
            radiation: 3,
            contamination: 12,
            threats: [],
            units: 'metric',
          },
        ]),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        },
      ),
    ),
  ),
}));

// Smoke test — proves the Vitest + RTL + jsdom + jest-dom setup works.
// Replace / expand with real behavior tests as you build the app (see TASK.md, Feature 8).
describe('App', () => {
  it('renders the starting heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /WASTELAND INTEL/iu })).toBeInTheDocument();
  });

  it('shows available sectors as autosuggestions', async () => {
    render(<App />);

    const input = screen.getByRole('combobox', { name: /find a sector/iu });
    expect(input).toHaveAttribute('list', 'sector-options');
    expect(await screen.findByText('Megaton')).toBeInTheDocument();
    expect(screen.getByText('Diamond City')).toBeInTheDocument();
  });
});
