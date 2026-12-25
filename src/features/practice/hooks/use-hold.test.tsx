import { fireEvent, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useHold } from './use-hold';

/** Animation frames that only happen when the test says so. */
let time = 0;
let queue = new Map<number, FrameRequestCallback>();
let asked = 0;

function frame(milliseconds: number) {
  time += milliseconds;
  const due = [...queue.values()];
  queue = new Map();
  for (const callback of due) callback(time);
}

const askForLessMovement = () =>
  vi.stubGlobal('matchMedia', (media: string) =>
    Object.assign(new EventTarget(), { matches: media.includes('reduce'), media }),
  );

function Held({ done }: Readonly<{ done: () => void }>) {
  const drawing = useRef<HTMLDivElement>(null);
  const hold = useHold(drawing, done);
  return (
    <div ref={drawing} data-testid="drawing">
      <button type="button" {...hold}>
        Hold
      </button>
    </div>
  );
}

function setUp() {
  const done = vi.fn();
  const view = render(<Held done={done} />);
  const button = screen.getByRole('button');
  const capture = vi.fn();
  button.setPointerCapture = capture;
  const held = () => screen.getByTestId('drawing').style.getPropertyValue('--held');
  return { done, button, capture, held, ...view };
}

const down = (button: HTMLElement, mouseButton = 0) =>
  fireEvent.pointerDown(button, { button: mouseButton, pointerId: 7 });

beforeEach(() => {
  time = 0;
  asked = 0;
  queue = new Map();
  vi.spyOn(performance, 'now').mockImplementation(() => time);
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    queue.set(++asked, callback);
    return asked;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => queue.delete(id));
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('useHold', () => {
  it('counts once the button is held for 900 ms, and clears the drawing', () => {
    const { done, button, capture, held } = setUp();

    down(button);
    expect(capture).toHaveBeenCalledWith(7);
    frame(450);
    expect(Number(held())).toBeCloseTo(0.5);
    frame(449);
    expect(done).not.toHaveBeenCalled();
    frame(1);

    expect(done).toHaveBeenCalledOnce();
    expect(held()).toBe('');
    expect(queue.size).toBe(0);
  });

  it.each([
    ['pointer up', (button: HTMLElement) => fireEvent.pointerUp(button)],
    ['pointer cancel', (button: HTMLElement) => fireEvent.pointerCancel(button)],
    ['lost capture', (button: HTMLElement) => fireEvent.lostPointerCapture(button)],
  ])('brings the line back three times faster after a %s', (_, letGo) => {
    const { done, button, held } = setUp();
    down(button);
    frame(600);

    letGo(button);
    frame(100);
    expect(Number(held())).toBeCloseTo(600 / 900 - (100 * 3) / 900);
    frame(900);
    frame(900);

    expect(Number(held())).toBe(0);
    expect(done).not.toHaveBeenCalled();
    expect(queue.size).toBe(0);
  });

  it('goes on from where the line is when it is pressed again before it is back', () => {
    const { done, button } = setUp();
    down(button);
    frame(600);
    fireEvent.pointerUp(button);
    frame(100);

    down(button);
    frame(600);

    expect(done).toHaveBeenCalledOnce();
  });

  it('ignores a button other than the main one', () => {
    const { button, capture } = setUp();

    down(button, 2);

    expect(capture).not.toHaveBeenCalled();
    expect(queue.size).toBe(0);
  });

  it('does not count a short click of a pointer', () => {
    const { done, button } = setUp();

    down(button);
    fireEvent.pointerUp(button);
    fireEvent.click(button, { detail: 1 });

    expect(done).not.toHaveBeenCalled();
  });

  it('counts a press without a pointer at once, as from a keyboard', () => {
    const { done, button } = setUp();

    fireEvent.click(button, { detail: 0 });

    expect(done).toHaveBeenCalledOnce();
  });

  it('counts a click that no pointer began, as some screen readers send it', () => {
    const { done, button } = setUp();

    fireEvent.click(button, { detail: 1 });

    expect(done).toHaveBeenCalledOnce();
  });

  it('counts a single click, and holds nothing, when less movement is asked for', () => {
    askForLessMovement();
    const { done, button, capture } = setUp();

    down(button);
    expect(capture).not.toHaveBeenCalled();
    expect(queue.size).toBe(0);
    fireEvent.click(button, { detail: 1 });

    expect(done).toHaveBeenCalledOnce();
  });

  it('keeps a long press from opening the menu of the browser', () => {
    const { button } = setUp();

    expect(fireEvent.contextMenu(button)).toBe(false);
  });

  it('stops asking for frames when it leaves the page', () => {
    const { done, button, unmount } = setUp();
    down(button);
    frame(100);

    unmount();

    expect(queue.size).toBe(0);
    expect(done).not.toHaveBeenCalled();
  });
});
