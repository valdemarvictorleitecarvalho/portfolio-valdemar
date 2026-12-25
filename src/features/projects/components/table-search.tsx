import { useEffect, useMemo, useRef, useState } from 'react';
import { fill } from '@/features/i18n';
import type { Vault } from '../model/page';
import { catalog, search } from '../model/vault';
import './toys.css';
import './vault.css';

/** The portal waits this long after the last key before it asks. */
const DEBOUNCE = 700;

/** One table among many: a wall of names, where a search leaves only what answers to it. */
export function TableSearch({ vault }: Readonly<{ vault: Vault }>) {
  const { table, words } = vault;
  const tables = useMemo(() => catalog(table), [table]);
  const [typed, setTyped] = useState('');
  const [asked, setAsked] = useState('');
  const timer = useRef<number>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const ask = (query: string, wait: number) => {
    clearTimeout(timer.current);
    setTyped(query);
    if (wait) timer.current = window.setTimeout(() => setAsked(query), wait);
    else setAsked(query);
  };

  const hits = new Set(search(tables, asked));
  const several = fill(words.search.many, { count: `${hits.size}` });
  const found = hits.size === 1 ? words.search.one : several;
  const count = hits.size === 0 ? words.search.none : found;
  const settled = asked.trim() ? count : '';
  const answer = typed !== asked ? words.search.waiting : settled;

  return (
    <div className="catalog">
      <label className="catalog-field">
        {words.search.label}
        <input
          type="search"
          value={typed}
          spellCheck={false}
          autoComplete="off"
          placeholder="sales"
          onChange={(event) => ask(event.target.value, DEBOUNCE)}
        />
      </label>
      <p className="toy-actions">
        <button type="button" className="word press" onClick={() => ask(table, 0)}>
          {words.search.find}
        </button>
        <output>{answer}</output>
      </p>
      <p className="catalog-names" data-searching={asked.trim() ? '' : undefined} aria-hidden="true">
        {tables.map(({ name }, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: the catalog never changes, and it repeats names
            key={i}
            data-hit={hits.has(i) || undefined}
            data-target={name === table || undefined}
          >
            {name}
          </span>
        ))}
      </p>
      <p className="toy-note">{words.search.note}</p>
    </div>
  );
}
