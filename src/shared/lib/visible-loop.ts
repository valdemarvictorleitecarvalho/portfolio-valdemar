/** Longest step reported, in seconds. After a pause, things continue from where they were instead of jumping. */
const MAX_STEP = 0.05;

/**
 * Calls `frame` on every animation frame, but only while the element is on screen and the tab is visible.
 * `step` is the time since the last frame, in seconds. Returns a function that stops it for good.
 */
export function runWhileVisible(element: Element, frame: (now: number, step: number) => void): () => void {
  let onScreen = false;
  let handle = 0;
  let last: number | undefined;

  const tick = (now: number) => {
    handle = requestAnimationFrame(tick);
    const step = last === undefined ? 0 : Math.min((now - last) / 1000, MAX_STEP);
    last = now;
    frame(now, step);
  };
  const update = () => {
    const active = onScreen && !document.hidden;
    if (active && !handle) handle = requestAnimationFrame(tick);
    if (!active && handle) {
      cancelAnimationFrame(handle);
      handle = 0;
    }
  };

  const observer = new IntersectionObserver((entries) => {
    onScreen = entries.at(-1)?.isIntersecting ?? false;
    update();
  });
  observer.observe(element);
  document.addEventListener('visibilitychange', update);

  return () => {
    observer.disconnect();
    document.removeEventListener('visibilitychange', update);
    onScreen = false;
    update();
  };
}
