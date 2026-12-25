import { forgetPreference, readPreference, savePreference } from '@/shared/lib/storage';

/** The visitor follows the system or chooses one of these two. */
export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';

/** The page colour of each theme, for the bar of the browser. The same values as `--paper`. */
export const themeColors: Record<Theme, string> = { light: '#f5f7f9', dark: '#0f1620' };

/** The saved choice wins. Without a valid one, the page follows the system. */
export function resolveTheme(saved: string | null, prefersDark: boolean): Theme {
  if (saved === 'light' || saved === 'dark') return saved;
  return prefersDark ? 'dark' : 'light';
}

/**
 * Runs in the document head, before the first paint, so the page never flashes the wrong theme.
 * It repeats `resolveTheme` as text because no module has loaded at that point.
 */
export const themeScript = `(function(){var s=null;try{s=localStorage.getItem('${STORAGE_KEY}')}catch(e){}
var t=document.documentElement.dataset.theme=s==='light'||s==='dark'?s:matchMedia('${DARK_QUERY}').matches?'dark':'light';
var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=t==='dark'?'${themeColors.dark}':'${themeColors.light}'})()`;

const listeners = new Set<() => void>();

/** The choice of this visit, for a browser that does not let it be saved. */
let chosen: Theme | null = null;

const apply = (theme: Theme) => {
  document.documentElement.dataset.theme = theme;
  const bar = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (bar) bar.content = themeColors[theme];
  for (const listener of listeners) listener();
};

/** The theme on screen now. The document is the source of truth, since the head script sets it first. */
export const currentTheme = (): Theme =>
  document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';

/**
 * Changes the theme and remembers it for the next visit. Choosing what the system already asks for is going back to
 * following it, so that choice is forgotten.
 */
export function chooseTheme(theme: Theme): void {
  chosen = theme === resolveTheme(null, matchMedia(DARK_QUERY).matches) ? null : theme;
  if (chosen) savePreference(STORAGE_KEY, chosen);
  else forgetPreference(STORAGE_KEY);
  apply(theme);
}

/** One listener of the system for everyone, or each of them would be told once for each of the others. */
let unfollow: (() => void) | null = null;

function followSystem(): () => void {
  const system = matchMedia(DARK_QUERY);
  const follow = () => {
    if (!chosen && !readPreference(STORAGE_KEY)) apply(resolveTheme(null, system.matches));
  };
  system.addEventListener('change', follow);
  return () => system.removeEventListener('change', follow);
}

/** Notifies on every theme change, including system changes while the visitor has not chosen one. */
export function subscribeToTheme(listener: () => void): () => void {
  listeners.add(listener);
  unfollow ??= followSystem();
  return () => {
    listeners.delete(listener);
    if (listeners.size) return;
    unfollow?.();
    unfollow = null;
  };
}
