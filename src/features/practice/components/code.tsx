import type { ReactNode } from 'react';
import { Mark } from '@/shared/ui/mark';

const KEYWORDS = /\b(export|function|const|it|expect)\b/;

/** Text with its keywords in bold. Colour is left out on purpose: here the red means something. */
const Words = ({ text }: { text: string }) =>
  // The pattern has one group, so every second part is a keyword.
  text.split(KEYWORDS).map((part, i) =>
    i % 2 ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: the parts of a line never change order
      <b key={i}>{part}</b>
    ) : (
      part
    ),
  );

/** Something the pen writes over a line. Without a text, it goes to the end of the line. */
export type Correction = { kind: 'circle' | 'tick' | 'caret'; line: number; text?: string };

function Line({ text, correction }: { text: string; correction?: Correction | undefined }): ReactNode {
  if (!correction) return <Words text={text} />;
  const { kind, text: target = '' } = correction;
  const start = target ? text.indexOf(target) : text.length;
  return (
    <>
      <Words text={text.slice(0, start)} />
      <span className="code-marked">
        {target}
        <Mark key={kind} kind={kind} />
      </span>
      <Words text={text.slice(start + target.length)} />
    </>
  );
}

type CodeProps = {
  source: string;
  /** Lines that were not in the version before, by position. The pen writes them. */
  added?: readonly number[];
  correction?: Correction | undefined;
};

/** A file as text, large and on the page itself. It is not translated, since code is in English in every language. */
export function Code({ source, added = [], correction }: CodeProps) {
  return (
    <pre className="code" translate="no">
      <code>
        {source.split('\n').map((line, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a line is its position in the file
          <span key={i} className="code-line" data-added={added.includes(i) || undefined}>
            <span className="code-ink">
              <Line text={line} correction={correction?.line === i ? correction : undefined} />
              {'\n'}
            </span>
          </span>
        ))}
      </code>
    </pre>
  );
}
