import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { ThemeToggle } from './theme-toggle';

const labels = { toDark: 'Switch to dark theme', toLight: 'Switch to light theme' };

describe('ThemeToggle', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.dataset.theme = 'light';
  });

  it('switches the page, saves the choice and says what the next press does', () => {
    render(<ThemeToggle labels={labels} />);

    fireEvent.click(screen.getByRole('button', { name: 'Switch to dark theme' }));

    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument();
  });
});

it('keeps the circle of a second press when the change of the first one ends', async () => {
  const ends: (() => void)[] = [];
  Object.assign(document, {
    startViewTransition: (change: () => void) => {
      change();
      return { finished: new Promise<void>((resolve) => ends.push(resolve)) };
    },
  });
  render(<ThemeToggle labels={{ toDark: 'To dark', toLight: 'To light' }} />);

  fireEvent.click(screen.getByRole('button'));
  fireEvent.click(screen.getByRole('button'));
  await act(async () => ends[0]?.());
  expect(document.documentElement.dataset).toHaveProperty('changingTheme');

  await act(async () => ends[1]?.());
  expect(document.documentElement.dataset).not.toHaveProperty('changingTheme');
  Reflect.deleteProperty(document, 'startViewTransition');
});
