import { useState } from 'react';
import { fill } from '@/features/i18n';
import type { Vault } from '../model/page';
import { fromMemory, shown } from '../model/vault';
import { AgentAnswer } from './agent-answer';
import './toys.css';
import './vault.css';

/** Which tables each person asked for one by one, to show how loose requests spread. */
const LOOSE = [[0], [0, 3, 7], [10]];
/** How far the answer had arrived when the page opens: in the middle of a link. */
const ARRIVED = 7;
const LATEST = 30;

/** Three people and the tables of the group, by loose requests or through the group. */
function GroupToy({ vault }: Readonly<{ vault: Vault }>) {
  const { team, opens, words } = vault;
  const { toys } = words;
  const [together, setTogether] = useState(false);
  return (
    <div className="decision-toy">
      <div>
        <p className="toy-tabs">
          <button
            type="button"
            className="toy-tab"
            aria-pressed={!together}
            onClick={() => setTogether(false)}
          >
            {toys.loose}
          </button>
          <button type="button" className="toy-tab" aria-pressed={together} onClick={() => setTogether(true)}>
            {toys.group}
          </button>
        </p>
        <p className="toy-caption" aria-live="polite">
          {together ? toys.groupSay : toys.looseSay}
        </p>
      </div>
      <div className="toy-matrix" aria-hidden="true">
        {team.map((person, row) => (
          <div key={person} className="toy-person">
            <span>{person}</span>
            {['', ...opens].map((table, column) => (
              <i key={table} data-off={together || LOOSE[row]?.includes(column) ? undefined : true} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** The pieces of an answer as they arrive, beside what the portal lets be seen. */
function WholeToy({ vault }: Readonly<{ vault: Vault }>) {
  const { answer, toys } = vault.words;
  const [count, setCount] = useState(Math.min(ARRIVED, answer.length));
  const all = answer.slice(0, count).join('');
  const visible = shown(answer, count);
  const held = all.slice(visible.length);
  return (
    <div className="decision-toy">
      <div>
        <label className="toy-slide">
          {toys.receive}
          <input
            className="toy-range"
            type="range"
            min={0}
            max={answer.length}
            value={count}
            onChange={(event) => setCount(Number(event.target.value))}
          />
        </label>
        <p className="toy-caption" aria-live="polite">
          {held ? toys.held : toys.complete}
        </p>
      </div>
      <div className="toy-pair">
        <div>
          <p className="toy-caption">{toys.arrived}</p>
          <pre>
            {visible}
            <mark>{held}</mark>
          </pre>
        </div>
        <div>
          <p className="toy-caption">{toys.seen}</p>
          <AgentAnswer text={visible} />
        </div>
      </div>
    </div>
  );
}

/** How long a list is still good, and what a request for access does to it. */
function MemoryToy({ vault }: Readonly<{ vault: Vault }>) {
  const { toys } = vault.words;
  const [minutes, setMinutes] = useState(8);
  const [asked, setAsked] = useState(false);
  const kept = fromMemory(minutes, vault.minutes, asked);
  const gone = asked ? toys.cleared : toys.expired;
  return (
    <div className="decision-toy">
      <div>
        <label className="toy-slide">
          {fill(toys.after, { minutes: `${minutes}` })}
          <input
            className="toy-range"
            type="range"
            min={0}
            max={LATEST}
            value={minutes}
            onChange={(event) => setMinutes(Number(event.target.value))}
          />
        </label>
        <p className="toy-actions">
          <button type="button" className="word press" onClick={() => setAsked(!asked)}>
            {asked ? toys.without : toys.before}
          </button>
        </p>
      </div>
      <div className="toy-clock" aria-live="polite">
        <p>{kept ? toys.remembered : toys.asked}</p>
        <p className="toy-caption">{kept ? toys.instant : gone}</p>
      </div>
    </div>
  );
}

const TOYS = [GroupToy, WholeToy, MemoryToy];

/** The one thing to move below a decision, by the position of the decision. */
export function DecisionToy({ vault, at }: { vault: Vault; at: number }) {
  const Toy = TOYS[at];
  return Toy ? <Toy vault={vault} /> : null;
}
