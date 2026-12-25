import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HOLD, listenToStage } from './input';

describe('listenToStage', () => {
  const [drag, onClick] = [vi.fn(), vi.fn()];
  /** The head is the left half of the stage. */
  const canHold = ({ x }: { x: number }) => x < 100;
  let stage: HTMLElement;
  let controller: AbortController;
  let input: ReturnType<typeof listenToStage>;

  const fire = (type: string, props: Record<string, unknown> = {}) => {
    const event = new MouseEvent(type, { cancelable: true });
    for (const [name, value] of Object.entries(props)) Object.defineProperty(event, name, { value });
    stage.dispatchEvent(event);
    return event;
  };

  beforeEach(() => {
    vi.clearAllMocks();
    controller?.abort();
    controller = new AbortController();
    stage = document.createElement('div');
    stage.setPointerCapture = vi.fn();
    const spin = { drag } as unknown as Parameters<typeof listenToStage>[1]['spin'];
    input = listenToStage(stage, { spin, onClick, canHold, signal: controller.signal });
  });

  it('brings the lens with a mouse, not with a finger, and takes it away on leave', () => {
    fire('pointermove', { pointerType: 'touch', clientX: 10, clientY: 20 });
    expect(input.pointer).toBeNull();
    fire('pointermove', { pointerType: 'mouse', clientX: 10, clientY: 20 });
    expect(input.pointer).toEqual({ x: 10, y: 20 });
    fire('pointerleave', { pointerType: 'mouse' });
    expect(input.pointer).toBeNull();
  });

  it('spins on a drag, and the click that ends it does nothing', () => {
    fire('pointerdown', { button: 0, clientX: 0 });
    fire('pointermove', { pointerType: 'mouse', clientX: 30, clientY: 0, pointerId: 1, buttons: 1 });
    expect(drag).toHaveBeenCalledWith(30);
    expect(stage.dataset.dragging).toBe('');
    fire('pointerup');
    const click = fire('click', { detail: 1, clientX: 30, clientY: 0 });
    expect(click.defaultPrevented).toBe(true);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('passes on a press that barely moved, and a click from the keyboard', () => {
    fire('pointerdown', { button: 0, clientX: 0 });
    fire('pointermove', { pointerType: 'mouse', clientX: 2, clientY: 0, buttons: 1 });
    fire('pointerup');
    fire('click', { detail: 1, clientX: 2, clientY: 0 });
    fire('click', { detail: 0 });
    expect(drag).not.toHaveBeenCalled();
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('lets go when the button is released outside the stage', () => {
    fire('pointerdown', { button: 0, clientX: 0 });
    dispatchEvent(new MouseEvent('pointerup'));
    expect(input.pressed).toBe(false);
  });

  it('lets go when the pointer comes back with no button down', () => {
    fire('pointerdown', { button: 0, clientX: 0 });
    fire('pointermove', { pointerType: 'mouse', clientX: 40, clientY: 0, buttons: 0 });
    expect(input.pressed).toBe(false);
    expect(drag).not.toHaveBeenCalled();
  });

  it('knows that a finger does not hover, so a tap holds nothing still', () => {
    fire('pointerdown', { button: 0, clientX: 0, pointerType: 'touch' });
    fire('click', { detail: 1, clientX: 0, clientY: 0 });
    expect(input.hovers).toBe(false);
    fire('pointermove', { pointerType: 'mouse', clientX: 1, clientY: 0 });
    expect(input.hovers).toBe(true);
  });

  it('ignores the other buttons', () => {
    fire('pointerdown', { button: 2, clientX: 0 });
    expect(input.pressed).toBe(false);
  });

  describe('with a finger that rests on the head', () => {
    const finger = { pointerType: 'touch', button: 0, buttons: 1, pointerId: 1 };
    const press = (clientX: number) => fire('pointerdown', { ...finger, clientX, clientY: 50 });
    const moveTo = (clientX: number, clientY: number) => fire('pointermove', { ...finger, clientX, clientY });

    beforeEach(() => {
      vi.useFakeTimers();
    });
    afterEach(() => {
      vi.useRealTimers();
    });

    it('takes the lens, which then follows it in any direction without spinning the orbit', () => {
      press(20);
      vi.advanceTimersByTime(HOLD);
      expect(input.held).toBe(true);
      expect(input.pointer).toEqual({ x: 20, y: 50 });
      moveTo(80, 190);
      expect(input.pointer).toEqual({ x: 80, y: 190 });
      expect(drag).not.toHaveBeenCalled();
    });

    it('keeps the page from scrolling only while it holds the lens', () => {
      press(20);
      expect(fire('touchmove').defaultPrevented).toBe(false);
      vi.advanceTimersByTime(HOLD);
      expect(fire('touchmove').defaultPrevented).toBe(true);
      expect(fire('contextmenu').defaultPrevented).toBe(true);
      dispatchEvent(new MouseEvent('pointerup'));
      expect(fire('touchmove').defaultPrevented).toBe(false);
      expect(input.held).toBe(false);
    });

    it('does not count its release as a tap, and the next tap counts again', () => {
      press(20);
      vi.advanceTimersByTime(HOLD);
      dispatchEvent(new MouseEvent('pointerup'));
      fire('click', { detail: 1, clientX: 20, clientY: 50 });
      expect(onClick).not.toHaveBeenCalled();
      press(20);
      fire('click', { detail: 1, clientX: 20, clientY: 50 });
      expect(onClick).toHaveBeenCalledOnce();
    });

    it.each([
      ['moves before the time is up', () => moveTo(20, 90)],
      ['is lifted before the time is up', () => dispatchEvent(new MouseEvent('pointerup'))],
      ['is taken by the browser to scroll', () => dispatchEvent(new MouseEvent('pointercancel'))],
    ])('takes nothing when it %s', (_, happens) => {
      press(20);
      happens();
      vi.advanceTimersByTime(HOLD);
      expect(input.held).toBe(false);
    });

    it('takes nothing away from the head, and nothing with a mouse', () => {
      press(150);
      vi.advanceTimersByTime(HOLD);
      expect(input.held).toBe(false);
      dispatchEvent(new MouseEvent('pointerup'));
      fire('pointerdown', { pointerType: 'mouse', button: 0, clientX: 20, clientY: 50 });
      vi.advanceTimersByTime(HOLD);
      expect(input.held).toBe(false);
    });
  });
});
