import { lazy, Suspense, useEffect, useState } from 'react';
import { useLocale } from '@/features/i18n';
import { Icon } from '@/shared/ui/icon';
import type { Command } from '../model/commands';

// It stays out of the first load. The browser gets it when it is idle, so what is typed right after the keys is not lost.
const load = () => import('./palette');
const Palette = lazy(load);

type PaletteButtonProps = {
  commands: readonly Command[];
  commit: string;
  onAutofix: () => void;
};

/** Opens the palette, by the button or by Ctrl K and Command K. */
export function PaletteButton(props: PaletteButtonProps) {
  const { palette: text } = useLocale().messages;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const whenIdle = window.requestIdleCallback ?? ((run: () => void) => setTimeout(run, 2000));
    whenIdle(() => void load());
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
      setOpen((wasOpen) => !wasOpen);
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
      {open && (
        <Suspense>
          <Palette {...props} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
