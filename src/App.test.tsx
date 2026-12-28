import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { App } from './App';
import { store } from './store/store';
import { ThemeProvider } from './theme/ThemeContext';

// Smoke test — proves the Vitest + RTL + jsdom + jest-dom setup works.
// Replace / expand with real behavior tests as you build the app (see docs/TASK.md, Feature 8).
describe('App', () => {
  it('renders the starting cart heading', () => {
    render(
      <Provider store={store}>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </Provider>,
    );
    expect(screen.getByRole('heading', { name: /твоя корзина/iu })).toBeInTheDocument();
  });
});
