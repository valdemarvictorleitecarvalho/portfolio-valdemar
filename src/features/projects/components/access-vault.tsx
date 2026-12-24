import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from 'react';
import { fill } from '@/features/i18n';
import { prefersReducedMotion } from '@/shared/lib/motion';
import type { Vault } from '../model/page';
import { opened, type Request, rows, shown } from '../model/vault';
import { AgentAnswer } from './agent-answer';
import './toys.css';
import './vault.css';

/** Time between two pieces of the answer. */
const PACE = 260;
const ROWS = rows(8);

type Step = 'found' | 'warning' | 'agent' | 'reason' | 'pending' | 'granted';

/**
 * The table of the story, with its data covered, and the way to the access. Without scripts every step is written one
 * after the other, and nothing can be pressed.
 */
export function AccessVault({ vault }: { vault: Vault }) {
  const { table, columns, group, opens, words } = vault;
  const { desk, sheet, answer } = words;
  const [step, setStep] = useState<Step>('found');
  const [request, setRequest] = useState<Request>('group');
  const [reason, setReason] = useState(desk.reason);
  // The answer is whole until someone asks for it, so it can be read without scripts.
  const [count, setCount] = useState(answer.length);
  const [writing, setWriting] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const stop = useRef<HTMLButtonElement>(null);
  const join = useRef<HTMLButtonElement>(null);
  const moved = useRef(false);

  const access = step === 'granted' ? 'granted' : step === 'pending' ? 'pending' : 'none';
  const list = opened(request, table, opens);

  // The pressed word is gone with its step, so the focus goes to the next one.
  useEffect(() => {
    if (!moved.current) return;
    root.current?.querySelector<HTMLElement>(`[data-step="${step}"] [data-first]`)?.focus({
      preventScroll: true,
    });
  }, [step]);

  useEffect(() => {
    if (!writing) return;
    if (count >= answer.length) {
      if (document.activeElement === stop.current) join.current?.focus({ preventScroll: true });
      setWriting(false);
      return;
    }
    const next = setTimeout(() => setCount(count + 1), PACE);
    return () => clearTimeout(next);
  }, [writing, count, answer.length]);

  const go = (to: Step) => {
    moved.current = true;
    setWriting(false);
    setStep(to);
  };

  const suggest = () => {
    go('agent');
    const still = prefersReducedMotion();
    setCount(still ? answer.length : 1);
    setWriting(!still);
  };

  const askFor = (what: Request) => {
    setRequest(what);
    go('reason');
  };

  const send = (event: FormEvent) => {
    event.preventDefault();
    if (reason.trim()) go('pending');
  };

  const panel = (name: Step) => ({
    className: 'vault-step',
    'data-step': name,
    'data-off': step !== name || undefined,
  });
  const only = (
    <button type="button" className="word press vault-quiet" onClick={() => askFor('table')}>
      {desk.only}
    </button>
  );

  return (
    <div ref={root} className="vault" data-access={access}>
      <div className="vault-sheet">
        <h3 className="vault-table">{table}</h3>
        <p className="vault-state" role="status">
          {sheet.states[access]}
        </p>
        <p className="vault-about">{sheet.about}</p>
        <table>
          <caption className="sr-only">
            {table}: {sheet.states[access]}
          </caption>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row, r) => (
              <tr key={row[0]}>
                {row.map((value, c) => (
                  <td key={columns[c]}>
                    {/* Column by column, as a permission that goes over the table. */}
                    <span
                      className="vault-cell"
                      style={
                        {
                          '--width': `${52 + ((r * 13 + c * 29) % 40)}%`,
                          '--delay': `${c * 110 + r * 25}ms`,
                        } as CSSProperties
                      }
                    >
                      <b>{value}</b>
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="toy-note">{sheet.note}</p>
      </div>

      <div className="vault-desk">
        <div {...panel('found')}>
          <p>{desk.found}</p>
          <p className="toy-actions">
            <button type="button" className="word press" data-first onClick={() => go('warning')}>
              {desk.ask}
            </button>
          </p>
        </div>
        <div {...panel('warning')}>
          <p className="vault-say">{desk.warning}</p>
          <p className="toy-actions">
            <button type="button" className="word press" data-first onClick={suggest}>
              {desk.suggest}
            </button>
            {only}
          </p>
        </div>
        <div {...panel('agent')}>
          <p className="vault-who">{desk.agent}</p>
          <div aria-live="polite" aria-busy={writing}>
            {count < answer.length && !shown(answer, count) ? (
              <p>{desk.writing}</p>
            ) : (
              <AgentAnswer text={shown(answer, count)} />
            )}
          </div>
          <p className="toy-actions">
            {writing && (
              <button
                ref={stop}
                type="button"
                className="word press"
                onClick={() => {
                  setWriting(false);
                  join.current?.focus({ preventScroll: true });
                }}
              >
                {desk.stop}
              </button>
            )}
            <button
              ref={join}
              type="button"
              className="word press"
              data-first
              onClick={() => askFor('group')}
            >
              {fill(desk.join, { group })}
            </button>
            {only}
          </p>
        </div>
        <form {...panel('reason')} onSubmit={send}>
          <label className="vault-reason">
            {request === 'group' ? fill(desk.reasonGroup, { group }) : fill(desk.reasonTable, { table })}
            <input
              className="vault-reason-field"
              data-first
              type="text"
              required
              value={reason}
              autoComplete="off"
              onChange={(event) => setReason(event.target.value)}
            />
          </label>
          <p className="toy-actions">
            <button type="submit" className="word press">
              {desk.send}
            </button>
          </p>
        </form>
        <div {...panel('pending')}>
          <p>{desk.pending}</p>
          <p className="toy-actions">
            <button type="button" className="word press" data-first onClick={() => go('granted')}>
              {desk.approve}
            </button>
          </p>
        </div>
        <div {...panel('granted')}>
          <p className="vault-say">
            {request === 'group' ? fill(desk.openedGroup, { count: `${list.length}` }) : desk.openedOne}
          </p>
          <ul className="vault-opened">
            {list.map((name, i) => (
              <li key={name} style={{ '--delay': `${500 + i * 60}ms` } as CSSProperties}>
                {name}
              </li>
            ))}
          </ul>
          <p className="toy-actions">
            <button type="button" className="word press" data-first onClick={() => go('found')}>
              {desk.again}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
