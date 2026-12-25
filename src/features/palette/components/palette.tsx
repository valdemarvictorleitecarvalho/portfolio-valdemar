import { type KeyboardEvent, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { fill, useLocale } from '@/features/i18n';
import { type Command, isAutofix, move, search } from '../model/commands';
import './palette.css';

/** How long an answer such as "Copied" stays before the palette closes, in milliseconds. */
const ANSWER = 900;

type PaletteProps = {
  commands: readonly Command[];
  /** Commit of the build, for the answer of the bot. */
  commit: string;
  /** What the plan of the bot does when it is applied. */
  onAutofix: () => void;
  onClose: () => void;
};

/**
 * Search box that goes anywhere and does anything on the site. The focus stays in the box and the arrows move the
 * mark on the list, as in the combobox pattern of the ARIA guide. It has no animation, because it answers a key.
 */
export default function Palette({ commands, commit, onAutofix, onClose }: Readonly<PaletteProps>) {
  const { palette: text } = useLocale().messages;
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const id = useId();
  const autofix = isAutofix(query);
  const found = autofix ? [] : search(commands, query);
  const chosen = found[active];

  const closing = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** Whether the press began outside the box. A selection can begin in it and end outside. */
  const onBackdrop = useRef(false);

  // A layout effect closes the dialog while it is still on the page, and only then the browser gives the focus back.
  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => {
      clearTimeout(closing.current);
      element?.close();
    };
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the mark moves, to keep it in view
  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView?.({ block: 'nearest' });
  }, [active, query]);

  async function run(command: Command | undefined) {
    if (!command || answer !== null) return;
    const said = await command.run();
    if (!said) return onClose();
    if (typeof said === 'object') return setAnswer(said.say);
    setAnswer(said);
    clearTimeout(closing.current);
    closing.current = setTimeout(onClose, ANSWER);
  }

  function applyPlan() {
    onAutofix();
    onClose();
  }

  function onKeyDown(event: KeyboardEvent) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step) {
      event.preventDefault();
      setActive(move(active, step, found.length));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (autofix) applyPlan();
      else run(chosen);
    }
  }

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape already closes a dialog, this is only for the mouse
    <dialog
      ref={dialog}
      className="palette"
      aria-label={text.label}
      onClose={onClose}
      onPointerDown={(event) => {
        onBackdrop.current = event.target === event.currentTarget;
      }}
      onClick={(event) => onBackdrop.current && event.target === event.currentTarget && onClose()}
    >
      <div className="palette-body">
        <input
          type="text"
          role="combobox"
          aria-expanded={!(autofix || answer)}
          aria-controls={`${id}-list`}
          aria-activedescendant={chosen && `${id}-${chosen.id}`}
          aria-label={text.label}
          placeholder={text.placeholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
            clearTimeout(closing.current);
            setAnswer(null);
          }}
          onKeyDown={onKeyDown}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          autoFocus
        />
        <div
          ref={list}
          id={`${id}-list`}
          role="listbox"
          aria-label={text.label}
          hidden={autofix || Boolean(answer)}
        >
          {found.map((command, i) => (
            // biome-ignore lint/a11y/useKeyWithClickEvents: the keys are handled by the box, which keeps the focus
            // biome-ignore lint/a11y/useFocusableInteractive: the box points to the current one instead
            <div
              key={command.id}
              id={`${id}-${command.id}`}
              role="option"
              aria-selected={i === active}
              onPointerMove={() => setActive(i)}
              onClick={() => run(command)}
            >
              {command.label}
              <span className="text-muted text-small">{command.group}</span>
            </div>
          ))}
        </div>
        <div role="status" className="palette-status">
          {answer}
          {!answer && !autofix && found.length === 0 && text.nothing}
          {autofix && (
            <>
              <p className="font-strong">{fill(text.autofix.plan, { commit })}</p>
              <p className="mt-2">{text.autofix.does}</p>
              <button type="button" className="word press mt-4" onClick={applyPlan}>
                {text.autofix.apply}
              </button>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
