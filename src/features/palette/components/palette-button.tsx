import { type ComponentType, useEffect, useState } from 'react';
import { useLocale } from '@/features/i18n';
import { Icon } from '@/shared/ui/icon';
import type { Command } from '../model/commands';
import type Palette from './palette';

// It stays out of the first load. The browser gets it when it is idle, so what is typed right after the keys is not lost.
// Without `lazy` on purpose: a part that does not arrive, offline or after a new deploy, would replace the whole page.
const load = () => import('./palette').then((module) => module.default);

type PaletteButtonProps = {
  commands: readonly Command[];
  commit: string;
  onAutofix: () => void;
};

/** Opens the palette, by the button or by Ctrl K and Command K. */
export function PaletteButton(props: Readonly<PaletteButtonProps>) {
  const { palette: text } = useLocale().messages;
  const [open, setOpen] = useState(false);
  const [Loaded, setLoaded] = useState<ComponentType<Parameters<typeof Palette>[0]> | null>(null);

  useEffect(() => {
    if (!open || Loaded) return;
    load().then(
      (component) => setLoaded(() => component),
      // Closed again, so that the next press tries again.
      () => setOpen(false),
    );
  }, [open, Loaded]);

  useEffect(() => {
    const whenIdle = window.requestIdleCallback ?? ((run: () => void) => setTimeout(run, 2000));
    // A failure here shows on the first press, which tries again.
    whenIdle(() => load().catch(() => {}));
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() !== 'k' ||
        !(event.metaKey || event.ctrlKey) ||
        event.altKey ||
        event.shiftKey
      )
        return;
      event.preventDefault();
      if (!event.repeat) setOpen((wasOpen) => !wasOpen);
    };
    addEventListener('keydown', onKeyDown);
    return () => removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <button
        type="button"
        className="press flex cursor-pointer items-center rounded-control p-2"
        aria-label={text.label}
        aria-keyshortcuts="Control+K Meta+K"
        aria-haspopup="dialog"
        title={text.shortcut}
        onClick={() => setOpen(true)}
      >
        <Icon name="magnifyingGlass" />
      </button>
      {open && Loaded && <Loaded {...props} onClose={() => setOpen(false)} />}
    </>
  );
}
