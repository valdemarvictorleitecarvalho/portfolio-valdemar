import type { CSSProperties } from 'react';

const KEYWORDS = /\b(export|function|const|it|expect)\b/;

/** One line with its keywords in bold. Colour is left out on purpose: here the red means something. */
const Line = ({ text }: { text: string }) =>
  // The pattern has one group, so every second part is a keyword.
  text.split(KEYWORDS).map((part, i) =>
    i % 2 ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: the parts of a line never change order
      <b key={i}>{part}</b>
    ) : (
      part
    ),
  );

type CodeProps = {
  file: string;
  source: string;
  /** Lines that were not in the version before, by position. The pen writes them. */
  added?: readonly number[];
  /** Lines the file will have when it is finished. The space is there from the start. */
  room?: number;
};

/** A file as text. It is not translated, since code is in English in every language. */
export function Code({ file, source, added = [], room }: CodeProps) {
  return (
    <figure
      className="code"
      translate="no"
      data-grows={room ? '' : undefined}
      style={{ '--room': room } as CSSProperties}
    >
      <figcaption className="text-muted text-small">{file}</figcaption>
      <pre>
        <code>
          {source.split('\n').map((line, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: a line is its position in the file
            <span key={i} className="code-line" data-added={added.includes(i) || undefined}>
              <span className="code-ink">
                <Line text={line} />
                {'\n'}
              </span>
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
