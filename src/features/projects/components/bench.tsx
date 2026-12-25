import { type CSSProperties, type SubmitEvent, useEffect, useMemo, useRef, useState } from 'react';
import { fill } from '@/features/i18n';
import { prefersReducedMotion } from '@/shared/lib/motion';
import { isComplete, type Memory } from '../model/cut';
import type { Cut } from '../model/page';
import { rules } from '../model/rules';
import './cut.css';

/** Time between one step and the next, long enough to read the command that ran. */
const PACE = 420;

type Line = { command?: string; meaning: string };

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/** The counter as the one of a machine: a column of digits for each place. */
function Counter({ value, label }: Readonly<{ value: number; label: string }>) {
  return (
    <p className="bench-counter">
      <span className="bench-digits" aria-hidden="true">
        {[...`${value}`].map((digit, place) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: each column is a place of the number
          <span key={place} style={{ '--digit': digit } as CSSProperties}>
            {DIGITS.map((each) => (
              <span key={each}>{each}</span>
            ))}
          </span>
        ))}
      </span>
      <small>{fill(label, { count: `${value}` })}</small>
    </p>
  );
}

const cutSteps = (
  words: Cut['words'],
  url: string,
  counter: number,
  code: string,
  domain: string,
): Line[] => [
  { command: `GET original:${url}`, meaning: words.asked },
  { command: 'INCR global_id_counter', meaning: words.counted },
  { command: `sqids.encode([${counter}]) → ${code}`, meaning: words.named },
  { command: `${domain}/${code}`, meaning: words.stored },
];

/**
 * The shortener, working: the rules of the API with the memory of the page in the place of Redis. It opens with one link
 * already cut, so its steps can be read without pressing anything, and without JavaScript.
 */
export function Bench({ cut }: Readonly<{ cut: Cut }>) {
  const { words, domain, saved, unknown } = cut;
  const first = useMemo(() => rules.start(cut.counter, saved), [cut.counter, saved]);
  const [newest] = first.links;
  const [memory, setMemory] = useState<Memory>(first);
  const [marked, setMarked] = useState<string[]>(newest ? [newest[0]] : []);
  const [trace, setTrace] = useState<Line[]>(() =>
    newest ? cutSteps(words, newest[1], first.counter, newest[0], domain) : [],
  );
  const [url, setUrl] = useState(cut.input);
  // What the action changes is changed at once, and only its steps arrive one by one. A new action takes their place.
  const run = useRef(0);
  useEffect(
    () => () => {
      run.current++;
    },
    [],
  );

  const tell = async (lines: readonly Line[]) => {
    const current = ++run.current;
    setTrace([]);
    for (const line of lines) {
      if (run.current !== current) return;
      setTrace((told) => [...told, line]);
      await new Promise((resolve) => setTimeout(resolve, prefersReducedMotion() ? 0 : PACE));
    }
  };

  const keep = (after: Memory, codes: string[]) => {
    setMemory(after);
    setMarked(codes);
  };

  const shorten = (event: SubmitEvent) => {
    event.preventDefault();
    const address = url.trim();
    if (!isComplete(address)) return tell([{ meaning: words.refused }]);
    const { memory: after, result } = rules.save(memory, address);
    keep(after, [result.code]);
    const steps = cutSteps(words, address, after.counter, result.code, domain);
    if (!result.existed) return tell(steps);
    return tell([...steps.slice(0, 1), { command: `${domain}/${result.code}`, meaning: words.existed }]);
  };

  /** Two requests that arrive together: the counter answers one and then the other. */
  const together = () => {
    let after = memory;
    const codes = [1, 2].map((n) => {
      const next = rules.save(after, `${new URL(cut.input).origin}/${memory.counter + n}`);
      after = next.memory;
      return next.result.code;
    });
    keep(after, codes);
    return tell([
      { command: 'INCR global_id_counter  ×2', meaning: words.together },
      { command: codes.map((code) => `${domain}/${code}`).join('  '), meaning: words.separate },
    ]);
  };

  const open = (code: string) => {
    const address = memory.links.find(([known]) => known === code)?.[1];
    setMarked(address ? [code] : []);
    return tell([
      { command: `GET link:${code}`, meaning: words.requested },
      address ? { command: address, meaning: words.found } : { command: '(nil)', meaning: words.lost },
    ]);
  };

  return (
    <div className="bench">
      <div className="bench-hand">
        <form onSubmit={shorten} noValidate>
          <label className="bench-field">
            {words.address}
            <input
              type="url"
              value={url}
              spellCheck={false}
              autoComplete="off"
              onChange={(event) => setUrl(event.target.value)}
            />
          </label>
          <p className="bench-actions">
            <button type="submit" className="word press">
              {words.shorten}
            </button>
            <button type="button" className="word press" onClick={together}>
              {words.both}
            </button>
            <button type="button" className="word press" onClick={() => open(unknown)}>
              {words.missing}
            </button>
          </p>
        </form>
        <Counter value={memory.counter} label={words.counter} />
        <ol className="bench-trace" aria-live="polite">
          {trace.map(({ command, meaning }) => (
            <li key={`${command}-${meaning}`}>
              {command && <code>{command}</code>}
              <span className="bench-meaning">{meaning}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="bench-memory">
        <h3 className="font-heading font-strong text-lead">{words.memory}</h3>
        <p className="bench-hint">{words.open}</p>
        <ol>
          {memory.links.map(([code, address]) => (
            <li key={code}>
              <button type="button" data-on={marked.includes(code) || undefined} onClick={() => open(code)}>
                <span>
                  link:{code} → {address}
                </span>
                <span>
                  original:{address} → {code}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <p className="bench-note">{words.note}</p>
    </div>
  );
}
