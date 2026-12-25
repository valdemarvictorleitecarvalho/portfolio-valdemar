import { beforeEach, describe, expect, it, vi } from 'vitest';
import { listenToStage } from './input';

describe('listenToStage', () => {
  const [drag, onClick] = [vi.fn(), vi.fn()];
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
    input = listenToStage(stage, { spin, onClick, signal: controller.signal });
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
    fire('pointermove', { pointerType: 'mouse', clientX: 30, clientY: 0, pointerId: 1 });
    expect(drag).toHaveBeenCalledWith(30);
    expect(stage.dataset.dragging).toBe('');
    fire('pointerup');
    const click = fire('click', { detail: 1, clientX: 30, clientY: 0 });
    expect(click.defaultPrevented).toBe(true);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('passes on a press that barely moved, and a click from the keyboard', () => {
    fire('pointerdown', { button: 0, clientX: 0 });
    fire('pointermove', { pointerType: 'mouse', clientX: 2, clientY: 0 });
    fire('pointerup');
    fire('click', { detail: 1, clientX: 2, clientY: 0 });
    fire('click', { detail: 0 });
    expect(drag).not.toHaveBeenCalled();
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('ignores the other buttons', () => {
    fire('pointerdown', { button: 2, clientX: 0 });
    expect(input.pressed).toBe(false);
  });
});
