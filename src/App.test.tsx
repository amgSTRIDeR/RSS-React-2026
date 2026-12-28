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
      .getByRole('button', { name: 'Характеристики: Boots of Speed' })
      .closest('article');
    expect(boots).toBeTruthy();
    if (!boots) throw new Error('Missing product plaque');
    await user.click(within(boots).getByRole('button', { name: /В корзину/u }));
    expect(screen.getByRole('button', { name: 'Увеличить Boots of Speed' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Увеличить Boots of Speed' }));
    expect(
      screen.getByRole('button', { name: 'Уменьшить Boots of Speed' }).parentElement,
    ).toHaveTextContent('2');
    await user.click(screen.getByRole('link', { name: 'Сборки' }));
    expect(screen.getByRole('heading', { name: 'Доступные сборки' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Лавка' }));
    await user.click(screen.getByRole('button', { name: 'Удалить Boots of Speed' }));
    expect(screen.getByText(/Пока пусто/u)).toBeInTheDocument();
  });

  it('searches, filters, paginates and opens item details', async () => {
    const user = userEvent.setup();
    renderShop();
    await user.click(screen.getByRole('button', { name: 'Далее →' }));
    await user.click(screen.getByRole('button', { name: '← Назад' }));
    await user.click(screen.getByRole('button', { name: 'Сборные' }));
    await user.click(screen.getByRole('button', { name: 'Все' }));
    await user.type(screen.getByRole('textbox', { name: 'Поиск предметов' }), 'Power Treads');
    await user.click(screen.getByRole('button', { name: 'Характеристики: Power Treads' }));
    expect(screen.getByText('Power Treads', { selector: 'h2' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Закрыть характеристики' }));
    await user.clear(screen.getByRole('textbox', { name: 'Поиск предметов' }));
    await user.type(screen.getByRole('textbox', { name: 'Поиск предметов' }), 'zzzzzz');
    expect(screen.getByText(/Ничего не найдено/u)).toBeInTheDocument();
  });

  it('toggles and saves the theme', async () => {
    const user = userEvent.setup();
    renderShop();
    await user.click(screen.getByRole('button', { name: 'Переключить тему' }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
    expect(localStorage.getItem('secret-shop-theme')).toBe('light');
    await user.click(screen.getByRole('button', { name: 'Переключить тему' }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });
});
