import { act, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderPage } from '../../../../tests/render-page';
import { BuildNote } from './build-note';

const build = { commit: '0123456', address: 'https://example.com/commit/0123456', date: 'December 22, 2026' };

/** The time only comes when the browser has nothing else to do. */
const wait = (milliseconds: number) =>
  act(() => {
    vi.advanceTimersByTime(milliseconds);
  });

describe('BuildNote', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime('2026-12-22T18:41:30Z');
  });
  afterEach(() => vi.useRealTimers());

  it('tells the commit, the date and the time in Campina Grande', () => {
    renderPage(<BuildNote build={build} />);
    wait(500);

    expect(screen.getByText(/built from commit/)).toHaveTextContent(
      'This page was built from commit 0123456 on December 22, 2026. It is 3:41 PM in Campina Grande.',
    );
    expect(screen.getByRole('link', { name: '0123456' })).toHaveAttribute('href', build.address);
  });

  it('keeps the time right while the page is open', () => {
    renderPage(<BuildNote build={build} />);
    wait(60_000);

    expect(screen.getByText(/built from commit/)).toHaveTextContent('It is 3:42 PM');
  });

  it('leaves nothing running when it goes away', () => {
    const { unmount } = renderPage(<BuildNote build={build} />);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('speaks Portuguese', () => {
    renderPage(<BuildNote build={{ ...build, date: '22 de dezembro de 2026' }} />, 'pt-br');
    wait(500);

    expect(screen.getByText(/saiu do commit/)).toHaveTextContent(
      'Esta página saiu do commit 0123456 em 22 de dezembro de 2026. Agora são 15:41 em Campina Grande.',
    );
  });
});
