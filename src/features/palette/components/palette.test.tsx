import { act, cleanup, fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderPage } from '../../../../tests/render-page';
import Palette from './palette';

const [go, copy, onAutofix, onClose] = [vi.fn(), vi.fn(() => 'Copied'), vi.fn(), vi.fn()];
const commands = [
  { id: 'work', label: 'Work', group: 'Go to', run: () => void go('work') },
  { id: 'contact', label: 'Contact', group: 'Go to', run: () => void go('contact') },
  { id: 'copy', label: 'Copy email', group: 'Do', run: copy },
];
const box = () => screen.getByRole('combobox');
const key = (name: string) => act(async () => void fireEvent.keyDown(box(), { key: name }));
const type = (value: string) => fireEvent.change(box(), { target: { value } });

describe('Palette', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    renderPage(<Palette commands={commands} commit="0123456" onAutofix={onAutofix} onClose={onClose} />);
  });

  it('keeps the focus in the box while the arrows move the mark', async () => {
    await key('ArrowDown');
    const option = screen.getByRole('option', { name: /Contact/ });
    expect(option).toHaveAttribute('aria-selected', 'true');
    expect(box()).toHaveAttribute('aria-activedescendant', option.id);

    await key('Enter');
    expect(go).toHaveBeenCalledWith('contact');
    expect(onClose).toHaveBeenCalled();
  });

  it('filters, and says when there is nothing', () => {
    type('cont');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    type('nothing like this');
    expect(screen.getByRole('status')).toHaveTextContent('Nothing with this name.');
  });

  it('shows the answer of a command before it closes', async () => {
    type('copy');
    await key('Enter');
    expect(screen.getByRole('status')).toHaveTextContent('Copied');
    expect(onClose).not.toHaveBeenCalled();
  });

  it('answers /autofix with a plan, and Enter applies it', async () => {
    type('/autofix');
    expect(screen.getByRole('status')).toHaveTextContent('Auto-fix plan for 0123456');
    await key('Enter');
    expect(onAutofix).toHaveBeenCalled();
  });

  it('does not close a palette that was opened again while the answer was on screen', async () => {
    vi.useFakeTimers();
    type('copy');
    await key('Enter');

    cleanup();
    vi.runAllTimers();

    expect(onClose).not.toHaveBeenCalled();
    vi.useRealTimers();
  });
});
