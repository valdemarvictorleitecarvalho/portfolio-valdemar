import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderPage, wrap } from '../../../../tests/render-page';
import { practiceFor } from '../index.server';
import { STEPS } from '../model/route';
import { Bet } from './bet';
import { Practice } from './practice';

const text = practiceFor('en');
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const shown = (selector: string) =>
  [...document.querySelectorAll(`${selector}:not([data-off])`)].map((element) => element.textContent);

const render = () => renderPage(<Practice text={text} />);

describe('Practice', () => {
  it('lists the nine steps before them, each leading to its own', () => {
    render();
    const links = [...document.querySelectorAll('.route a')].map((link) => link.getAttribute('href'));

    expect(links).toEqual(STEPS.map((step) => `/#how-${step}`));
    for (const step of STEPS)
      expect(document.getElementById(`how-${step}`)).toHaveTextContent(text.steps[step].title);
    expect(document.querySelectorAll('.team .step')).toHaveLength(5);
  });

  it('keeps every choice in the page and shows the chosen one', () => {
    render();
    expect(document.querySelectorAll('.bet-sentence')).toHaveLength(3);

    fireEvent.click(screen.getByRole('radio', { name: 'Push in the middle' }));
    expect(shown('.bet-sentence')).toEqual([expect.stringContaining('What decides it: GitHub refusing')]);

    fireEvent.click(screen.getByRole('radio', { name: 'Hexagonal' }));
    expect(screen.getByText('AI model')).toBeInTheDocument();
  });

  it('untangles the drawing with the slider', () => {
    render();
    const slider = screen.getByRole('slider', { name: 'Refactor' });
    expect(slider).toHaveAttribute('aria-valuetext', 'In the rush');

    fireEvent.change(slider, { target: { value: '100' } });
    expect(slider).toHaveAttribute('aria-valuetext', 'After the drawing');
  });

  it('says what a task waits for, by click and by arrows', () => {
    render();
    const task = screen.getAllByRole('button', { name: 'A01' })[0] as Element;

    fireEvent.click(task);
    expect(screen.getByText('A01 waits for nothing.')).toBeInTheDocument();
    fireEvent.keyDown(task, { key: 'ArrowRight' });
    expect(screen.getByText('A02 starts after A01, B01.')).toBeInTheDocument();
  });

  it('shows one finding of the review at a time, and stops a broken commit', () => {
    render();
    press('Review');
    expect(shown('.findings li')).toEqual([text.review.findings[0]]);

    press('Send with a broken test');
    expect(document.querySelector('.review [role="status"]')).toHaveTextContent(text.review.stopped);
    press('Send it fixed');
    expect(document.querySelector('.review [role="status"]')).toHaveTextContent(text.review.passed);
  });

  it('merges', () => {
    render();
    // Without a pointer it is not held: one press is enough.
    press('Hold to merge');
    expect(screen.getByText(text.merge.done)).toBeInTheDocument();
  });
});

describe('a part of Practice when the language changes', () => {
  it('keeps the chosen bet on the page, in the new language', () => {
    const { rerender } = renderPage(<Bet text={text.bet} />);
    fireEvent.click(screen.getByRole('radio', { name: 'Push in the middle' }));
    const other = practiceFor('pt-br').bet;

    rerender(wrap(<Bet text={other} />, 'pt-br'));

    expect(shown('.bet-sentence')).toEqual([expect.stringContaining(other.items[2]?.decides ?? '?')]);
  });

  it('says that it merged in a place that was already there, and takes the focus there', () => {
    render();
    const button = screen.getByRole('button', { name: 'Hold to merge' });
    const status = button.parentElement?.querySelector('[role="status"]');
    expect(status).toBeEmptyDOMElement();

    button.focus();
    fireEvent.click(button);

    expect(status).toHaveTextContent(text.merge.done);
    expect(status).toHaveFocus();
  });
});
