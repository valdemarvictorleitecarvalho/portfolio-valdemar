import { type FormEvent, useEffect, useRef, useState } from 'react';
import { fill } from '@/features/i18n';
import { prefersReducedMotion } from '@/shared/lib/motion';
import { Mark } from '@/shared/ui/mark';
import { answer, FORBIDDEN_FILE, PLAN_ID, type Reply, suggestion, TRICK } from '../model/autofix';
import type { PracticeText } from '../model/practice-text';
import { VERSIONS } from '../model/test-run';
import { Code } from './code';

/** Time between the comment and the answer, in milliseconds. Long enough to see that the bot noticed it. */
const THINKING = 900;

/** Documentation that the plan adds above the function. */
const DOCS = `/**
 * Asks a reviewer to read a PR.
 * It does not wait for the review.
 */`;

/** What the pen does to a comment: accepts it, points at it, or crosses it out. */
const VERDICTS: Record<Reply, 'tick' | 'circle' | 'strike'> = {
  plan: 'tick',
  applied: 'tick',
  refused: 'strike',
  planFirst: 'circle',
  unknownPlan: 'circle',
  already: 'circle',
  help: 'circle',
};

type Message = { id: number; comment: string; seen: boolean; reply: Reply | null };

type ConversationProps = {
  text: PracticeText['autofix'];
  fixed: boolean;
  onFixed: (fixed: boolean) => void;
};

/** The comment as it was sent, with the mark of the pen over it once it was judged. */
function Judged({ comment, reply }: Pick<Message, 'comment' | 'reply'>) {
  const verdict = reply && VERDICTS[reply];
  return (
    <p className="said" data-verdict={verdict || undefined} translate="no">
      <span>
        {comment}
        {verdict === 'strike' && (
          <span className="said-strike" aria-hidden="true">
            {comment}
          </span>
        )}
        {verdict && verdict !== 'strike' && <Mark kind={verdict} />}
      </span>
    </p>
  );
}

/**
 * A pull request where the visitor talks to the bot, and can try to fool it. The review comment is exactly where the
 * documentation is missing, and the fix takes its place.
 */
export function Conversation({ text, fixed, onFixed }: ConversationProps) {
  const [message, setMessage] = useState<Message | null>(null);
  const [planned, setPlanned] = useState(false);
  const [draft, setDraft] = useState(suggestion({ planned: false, fixed: false }));
  const waiting = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(waiting.current), []);

  const busy = message?.seen === true && message.reply === null;

  function send(comment: string) {
    if (!comment.trim() || busy) return;
    const result = answer(comment, { planned, fixed });
    const sent = { id: (message?.id ?? 0) + 1, comment, seen: result !== null, reply: null };
    setMessage(sent);
    setDraft('');
    if (!result) return;

    const reply = () => {
      setMessage({ ...sent, reply: result.reply });
      setPlanned(result.state.planned);
      onFixed(result.state.fixed);
      if (!result.state.fixed) setDraft(suggestion(result.state));
    };
    waiting.current = setTimeout(reply, prefersReducedMotion() ? 0 : THINKING);
  }

  function restart() {
    clearTimeout(waiting.current);
    setMessage(null);
    setPlanned(false);
    onFixed(false);
    setDraft(suggestion({ planned: false, fixed: false }));
  }

  const submit = (event: FormEvent) => {
    event.preventDefault();
    send(draft);
  };

  return (
    <div className="talk">
      <div className="talk-file">
        {fixed ? (
          <Code source={DOCS} added={DOCS.split('\n').map((_, i) => i)} />
        ) : (
          <p className="talk-review">
            <strong>CodeRabbit</strong>
            {text.review}
          </p>
        )}
      </div>
      <Code source={VERSIONS[1]?.source ?? ''} />
      <form onSubmit={submit}>
        <input
          className="comment-box"
          aria-label={text.comment}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="/autofix"
          autoCapitalize="off"
          autoComplete="off"
          spellCheck={false}
        />
        <button type="submit" className="word press">
          {text.send}
        </button>
        {fixed ? (
          <button type="button" className="word word-quiet press" onClick={restart}>
            {text.restart}
          </button>
        ) : (
          <button type="button" className="word word-quiet press" onClick={() => send(TRICK)}>
            {text.trick}
          </button>
        )}
      </form>
      <div className="talk-answer" role="log" aria-label={text.comment}>
        {message && (
          <div key={message.id}>
            <strong>{text.you}</strong>
            <Judged comment={message.comment} reply={message.reply} />
            {busy && <p className="text-muted">{text.seen}</p>}
            {message.reply && (
              <div className="talk-reply">
                <strong>auto-fix</strong>
                <p>{fill(text.replies[message.reply], { plan: PLAN_ID, file: FORBIDDEN_FILE })}</p>
                {message.reply === 'plan' && (
                  <>
                    <p>
                      <span className="font-code" translate="no">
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
          </div>
        )}
      </div>
    </div>
  );
}
