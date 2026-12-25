import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { prefersReducedMotion } from '@/shared/lib/motion';
import { Icon } from '@/shared/ui/icon';
import { chooseTheme, currentTheme, subscribeToTheme, type Theme } from '../model/theme';
import './theme-toggle.css';

/** Follows the theme on screen. The server snapshot is only a placeholder until the page hydrates. */
const useTheme = () => useSyncExternalStore<Theme>(subscribeToTheme, currentTheme, () => 'light');

/** Counts the changes, since a second press starts before the first one ends. */
let changes = 0;

/** Opens the new theme as a circle from the button, echoing the lens of the portrait. */
async function changeTheme(next: Theme, button: HTMLElement) {
  const change = () => flushSync(() => chooseTheme(next));
  if (!document.startViewTransition || prefersReducedMotion()) return change();

  const root = document.documentElement;
  const { left, top, width, height } = button.getBoundingClientRect();
  root.style.setProperty('--theme-x', `${left + width / 2}px`);
  root.style.setProperty('--theme-y', `${top + height / 2}px`);
  root.dataset.changingTheme = '';
  const own = ++changes;
  try {
    await document.startViewTransition(change).finished;
  } finally {
    // Cleaning up after an older one would turn the circle of the newer into a plain fade.
    if (own === changes) delete root.dataset.changingTheme;
  }
}

/** Button that switches between the light and dark themes. Its label says what the next press does. */
export function ThemeToggle({ labels }: Readonly<{ labels: { toDark: string; toLight: string } }>) {
  const next = useTheme() === 'dark' ? 'light' : 'dark';
  return (
    <button
      type="button"
      className="press flex cursor-pointer items-center rounded-control p-2"
      aria-label={next === 'dark' ? labels.toDark : labels.toLight}
      onClick={(event) => changeTheme(next, event.currentTarget)}
    >
      {/* CSS picks the icon from the document theme, so it is right before hydration too. */}
      <Icon name="moon" className="dark:hidden" />
      <Icon name="sun" className="hidden dark:block" />
    </button>
  );
}
