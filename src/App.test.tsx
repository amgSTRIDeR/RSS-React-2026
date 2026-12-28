import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { createAppStore } from './store/store';
import { ThemeProvider } from './theme/ThemeContext';

beforeEach(() => {
  localStorage.clear();
  window.location.hash = '';
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
});
afterEach(() => {
  vi.unstubAllGlobals();
});

function renderShop() {
  return render(
    <Provider store={createAppStore(localStorage)}>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </Provider>,
  );
}

describe('Secret Shop', () => {
  it('adds items, updates quantities, navigates and removes items', async () => {
    const user = userEvent.setup();
    renderShop();
    const boots = screen
      .getByRole('button', { name: 'Details: Boots of Speed' })
      .closest('article');
    expect(boots).toBeTruthy();
    if (!boots) throw new Error('Missing product plaque');
    await user.click(within(boots).getByRole('button', { name: /Buy/u }));
    expect(screen.getByRole('button', { name: 'Increase Boots of Speed' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Increase Boots of Speed' }));
    expect(
      screen.getByRole('button', { name: 'Decrease Boots of Speed' }).parentElement,
    ).toHaveTextContent('2');
    await user.click(screen.getByRole('link', { name: 'Builds' }));
    expect(screen.getByRole('heading', { name: 'Available builds' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Shop' }));
    await user.click(screen.getByRole('button', { name: 'Remove Boots of Speed' }));
    expect(screen.getByText(/stash is empty/u)).toBeInTheDocument();
  });

  it('searches, filters, paginates and opens item details', async () => {
    const user = userEvent.setup();
    renderShop();
    await user.click(screen.getByRole('button', { name: 'Next →' }));
    await user.click(screen.getByRole('button', { name: '← Prev' }));
    await user.click(screen.getByRole('button', { name: 'Upgrades' }));
    await user.click(screen.getByRole('button', { name: 'All' }));
    await user.type(screen.getByRole('textbox', { name: 'Search items' }), 'Power Treads');
    await user.click(screen.getByRole('button', { name: 'Details: Power Treads' }));
    expect(screen.getByText('Power Treads', { selector: 'h2' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close details' }));
    await user.clear(screen.getByRole('textbox', { name: 'Search items' }));
    await user.type(screen.getByRole('textbox', { name: 'Search items' }), 'zzzzzz');
    expect(screen.getByText(/Nothing found/u)).toBeInTheDocument();
  });

  it('toggles and saves the theme', async () => {
    const user = userEvent.setup();
    renderShop();
    await user.click(screen.getByRole('button', { name: 'Toggle theme' }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
    expect(localStorage.getItem('secret-shop-theme')).toBe('light');
    await user.click(screen.getByRole('button', { name: 'Toggle theme' }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });
});
