import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { runWhileVisible } from './visible-loop';

describe('runWhileVisible', () => {
  let setOnScreen: (visible: boolean) => void;
  let frames: Map<number, FrameRequestCallback>;
  const tick = (now: number) => {
    const waiting = [...frames.values()];
    frames.clear();
    for (const frame of waiting) frame(now);
  };

  beforeEach(() => {
    let id = 0;
    frames = new Map();
    vi.stubGlobal('requestAnimationFrame', (frame: FrameRequestCallback) => {
      frames.set(++id, frame);
      return id;
    });
    vi.stubGlobal('cancelAnimationFrame', (frame: number) => frames.delete(frame));
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(notify: (entries: { isIntersecting: boolean }[]) => void) {
          setOnScreen = (isIntersecting) => notify([{ isIntersecting }]);
        }
        observe() {}
        disconnect() {}
      },
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('draws only while the element is on screen (CA14)', () => {
    const frame = vi.fn();
    runWhileVisible(document.body, frame);
    tick(0);
    expect(frame).not.toHaveBeenCalled();

    setOnScreen(true);
    tick(16);
    tick(32);
    expect(frame).toHaveBeenCalledTimes(2);

    setOnScreen(false);
    tick(48);
    expect(frame).toHaveBeenCalledTimes(2);
  });

  it('stops in a hidden tab (CA14)', () => {
    const frame = vi.fn();
    runWhileVisible(document.body, frame);
    setOnScreen(true);
    tick(0);

    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    tick(16);
    expect(frame).toHaveBeenCalledTimes(1);
  });

  it('never reports a long gap as one huge step', () => {
    const frame = vi.fn();
    runWhileVisible(document.body, frame);
    setOnScreen(true);
    tick(0);
    tick(5000);

    expect(frame).toHaveBeenLastCalledWith(5000, 0.05);
  });

  it('stops for good when asked', () => {
    const frame = vi.fn();
    const stop = runWhileVisible(document.body, frame);
    setOnScreen(true);
    stop();
    tick(16);
    expect(frame).not.toHaveBeenCalled();
  });
});
