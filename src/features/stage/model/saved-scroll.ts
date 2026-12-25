/** Where React Router writes the scroll of each entry of the history, before the document is left. */
const KEY = 'react-router-scroll-positions';

/** The scroll that the router saved for an entry of the history, if it saved one. */
export function savedScroll(entry: string): number | undefined {
  try {
    const top: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? '{}')[entry];
    return typeof top === 'number' ? top : undefined;
  } catch {
    return undefined;
  }
}
