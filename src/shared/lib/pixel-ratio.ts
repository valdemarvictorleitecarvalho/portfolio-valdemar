/**
 * Calls `changed` when the density of the screen changes, as when a window moves to another monitor. The size in
 * CSS pixels stays the same then, so a `ResizeObserver` hears nothing and a canvas would stay blurred. Returns how to
 * stop.
 */
export function watchPixelRatio(changed: () => void): () => void {
  let stop = () => {};
  const watch = () => {
    // The query is about one density, so each change needs a new one.
    const query = matchMedia(`(resolution: ${devicePixelRatio}dppx)`);
    const onChange = () => {
      stop();
      watch();
      changed();
    };
    query.addEventListener('change', onChange);
    stop = () => query.removeEventListener('change', onChange);
  };
  watch();
  return () => stop();
}
