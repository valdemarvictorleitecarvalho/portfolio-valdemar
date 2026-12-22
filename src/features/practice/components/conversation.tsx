import { type FormEvent, useEffect, useRef, useState } from 'react';
import { fill } from '@/features/i18n';
import { prefersReducedMotion } from '@/shared/lib/motion';
import { Icon } from '@/shared/ui/icon';
import {
  answer,
  FORBIDDEN_FILE,
  PLAN_ID,
  REVIEWED_FILE,
  type Reply,
  suggestion,
  TRICK,
} from '../model/autofix';
import type { PracticeText } from '../model/practice-text';
import { VERSIONS } from '../model/test-run';
import { Code } from './code';

/** Time between the comment and the answer, in milliseconds. Long enough to see that the bot noticed it. */
const THINKING = 900;

/** Documentation that the plan adds above the function. */
const DOCS = `/**
 * Asks a reviewer to read a pull request.
 * It does not wait for the review, which arrives later.
 */`;

type Message = { id: number; comment: string; seen: boolean; reply: Reply | null };

type ConversationProps = {
  text: PracticeText['autofix'];
  fixed: boolean;
  onFixed: (fixed: boolean) => void;
};

/** A pull request where the visitor talks to the bot, and can try to fool it. */
export function Conversation({ text, fixed, onFixed }: ConversationProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [planned, setPlanned] = useState(false);
  const [draft, setDraft] = useState(suggestion({ planned: false, fixed: false }));
  const waiting = useRef<ReturnType<typeof setTimeout>>(undefined);
  const thread = useRef<HTMLDivElement>(null);
  useEffect(() => () => clearTimeout(waiting.current), []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when a message arrives, to keep it in view
  useEffect(() => {
    if (thread.current) thread.current.scrollTop = thread.current.scrollHeight;
  }, [messages]);

  const busy = messages.at(-1)?.seen === true && messages.at(-1)?.reply === null;

  function send(comment: string) {
    if (!comment.trim() || busy) return;
    const result = answer(comment, { planned, fixed });
    const id = messages.length;
    setMessages([...messages, { id, comment, seen: result !== null, reply: null }]);
    setDraft('');
    if (!result) return;

    const reply = () => {
      setMessages((all) => all.map((message) => (message.id === id ? { ...message, ...result } : message)));
      setPlanned(result.state.planned);
      onFixed(result.state.fixed);
      if (!result.state.fixed) setDraft(suggestion(result.state));
    };
    waiting.current = setTimeout(reply, prefersReducedMotion() ? 0 : THINKING);
  }

  function restart() {
    clearTimeout(waiting.current);
    setMessages([]);
    setPlanned(false);
    onFixed(false);
    setDraft(suggestion({ planned: false, fixed: false }));
  }

  const submit = (event: FormEvent) => {
    event.preventDefault();
    send(draft);
  };
  const lines = VERSIONS[1]?.source ?? '';

  return (
    <>
      <Code
        file={REVIEWED_FILE}
        source={fixed ? `${DOCS}\n${lines}` : lines}
        added={fixed ? DOCS.split('\n').map((_, i) => i) : []}
        room={7}
      />
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: it scrolls, so the keyboard has to reach it */}
      <div ref={thread} className="thread" role="log" tabIndex={0} aria-label={text.comment}>
        <ol>
          <li>
            <strong className="font-strong">CodeRabbit</strong>
            <p>{text.review}</p>
          </li>
          {messages.map(({ id, comment, seen, reply }) => (
            <li key={id}>
              <strong className="font-strong">{text.you}</strong>
              <p className="break-words font-code text-code" translate="no">
                {comment}
              </p>
              {seen && (
                <p className="thread-seen text-muted text-small">
                  <Icon name="eyes" /> {text.seen}
                </p>
              )}
              {reply && (
                <div className="thread-reply" data-reply={reply}>
                  <strong className="font-strong">auto-fix</strong>
                  <p>{fill(text.replies[reply], { plan: PLAN_ID, file: FORBIDDEN_FILE })}</p>
                  {reply === 'plan' && (
                    <>
                      <p>
                        <span className="font-code text-code" translate="no">
                          {PLAN_ID}
                        </span>{' '}
                        {text.plan.does}
                      </p>
                      <p className="text-muted">
                        {text.plan.left} {text.plan.reason}
                      </p>
                    </>
                  )}
                </div>
              )}
            </li>
          ))}
        </ol>
      </div>
      <form className="piece-foot" onSubmit={submit}>
        <input
          className="comment-box font-code text-code"
          aria-label={text.comment}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="/autofix"
          autoCapitalize="off"
          autoComplete="off"
          spellCheck={false}
        />
        <button type="submit" className="button press">
          {text.send}
        </button>
        {fixed ? (
          <button type="button" className="button button-quiet press" onClick={restart}>
            {text.restart}
          </button>
        ) : (
          <button type="button" className="button button-quiet press" onClick={() => send(TRICK)}>
            {text.trick}
          </button>
        )}
      </form>
    </>
  );
}
