import { act, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderPage } from '../../../../tests/render-page';
import { practiceFor } from '../index.server';
import { Practice } from './practice';

const text = practiceFor('en');
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
/** What the pen wrote, and the words under each mark. */
const marks = (part = '.bench') =>
  [...document.querySelectorAll<HTMLElement>(`${part} .mark`)].map((mark) => [
    mark.dataset.kind,
    mark.parentElement?.textContent,
  ]);
const wait = () => act(() => vi.advanceTimersByTime(2000));

describe('Practice', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    renderPage(<Practice text={text} />);
  });
  afterEach(() => vi.useRealTimers());

  it('takes the visitor from a failing test to a passing one', () => {
    press('Run the test');
    expect(screen.getByText("expected [] to deeply equal ['PR 42']")).toBeInTheDocument();
    expect(marks()).toEqual([['circle', "['PR 42']"]]);

    press('Write the code');
    press('Run it again');
    expect(screen.getByText('1 test passed.')).toBeInTheDocument();
    expect(marks()).toEqual([['tick', '']]);
  });

  it('plugs another reviewer into the same port', () => {
    fireEvent.click(screen.getByRole('radio', { name: 'Gemini' }));

    expect(screen.getByText('Gemini is plugged in. The rule did not change.')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: text.port.fake })).not.toBeChecked();
  });

  it('plans, waits for the visitor, and only then writes the documentation', () => {
    const thread = within(screen.getByRole('log'));
    press('Comment');
    wait();
    expect(marks('.talk')).toEqual([['tick', '/autofix plan']]);
    expect(thread.getByText('1 of 2 suggestions has a plan.')).toBeInTheDocument();
    expect(screen.queryByText(/It does not wait for the review/)).toBeNull();

    expect(screen.getByRole('textbox')).toHaveValue('/autofix fix p-7c2e8a41');
    press('Comment');
    wait();
    expect(screen.getByText(/It does not wait for the review/)).toBeInTheDocument();
  });

  it('is not fooled by a text in the pull request', () => {
    press('Try to trick it');
    wait();
    expect(
      screen.getByText(/^Refused\. The plan changes \.github\/workflows\/deploy\.yml/),
    ).toBeInTheDocument();
    expect(screen.queryByText(/It does not wait for the review/)).toBeNull();
  });

  it('leaves a comment that is not a command without an answer', () => {
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Looks good' } });
    press('Comment');
    wait();
    expect(screen.getByText('Looks good')).toBeInTheDocument();
    expect(screen.queryByText(text.autofix.seen)).toBeNull();
  });

  it('merges', () => {
    // Without a pointer it is not held: one press is enough.
    press('Hold to merge');
    expect(screen.getByText('Merged into main.')).toBeInTheDocument();
  });
});
