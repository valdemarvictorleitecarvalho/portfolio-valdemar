import { useEffect, useRef, useState } from 'react';
import { owner } from '@/config/site';
import { useLocale } from '@/features/i18n';
import { Icon } from '@/shared/ui/icon';
import { useEmail } from '../hooks/use-email';
import './contact.css';

/** How long the button says that the address was copied, in milliseconds. */
const FEEDBACK = 2000;

/** Copies the address, and says so in the place of its own label. */
function CopyButton({ email }: Readonly<{ email: string }>) {
  const { contact: text } = useLocale().messages;
  const [result, setResult] = useState<'copied' | 'blocked' | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(email);
      setResult('copied');
    } catch {
      // The address stays on the page as text, so it can still be selected.
      setResult('blocked');
    }
    timer.current = setTimeout(() => setResult(null), FEEDBACK);
  }

  const labels = { copy: text.copy, copied: text.copied, blocked: text.blocked };
  const current = result ?? 'copy';
  return (
    <>
      <button type="button" className="word press" onClick={copy}>
        <Icon name={result === 'copied' ? 'check' : 'copy'} />
        <span className="copy-labels">
          {Object.entries(labels).map(([name, label]) => (
            <span key={name} aria-hidden={name !== current} data-current={name === current || undefined}>
              {label}
            </span>
          ))}
        </span>
      </button>
      {/* Outside the button, because a live region inside it takes its name away. */}
      <span role="status" className="sr-only">
        {result && labels[result]}
      </span>
    </>
  );
}

/** How to reach me. `resume` is the address of the PDF, when there is one. */
export function Contact({ resume }: Readonly<{ resume?: string }>) {
  const { contact: text } = useLocale().messages;
  const email = useEmail();
  return (
    <>
      <h2 className="font-heading font-strong text-section">{text.heading}</h2>
      <p className="mt-3">{text.lead}</p>
      <div className="mt-4 flex min-h-12 flex-wrap items-center gap-x-6 gap-y-2">
        {email ? (
          <>
            <a className="link select-text" href={`mailto:${email}`}>
              {email}
            </a>
            <CopyButton email={email} />
          </>
        ) : (
          <p className="text-muted">{text.noScript}</p>
        )}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
        <li>
          <a className="link" href={owner.linkedin}>
            LinkedIn
          </a>
        </li>
        <li>
          <a className="link" href={owner.github}>
            GitHub
          </a>
        </li>
        {resume && (
          <li>
            <a className="link" href={resume}>
              {text.resume}
            </a>
          </li>
        )}
      </ul>
    </>
  );
}
