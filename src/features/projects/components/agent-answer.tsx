/** Code words and links, the only marks that the answers use inside a line. */
const MARKS = /(`[^`]+`|\[[^\]]+\]\([^)]+\))/;

function Line({ text }: { text: string }) {
  return text.split(MARKS).map((part, i) => {
    const key = `${i} ${part}`;
    if (part.startsWith('`')) return <code key={key}>{part.slice(1, -1)}</code>;
    // Where it leads is inside the portal, so here it only looks like a link.
    if (part.startsWith('['))
      return (
        <span key={key} className="answer-link">
          {part.slice(1, part.indexOf(']'))}
        </span>
      );
    return part;
  });
}

/** An answer of the agent: paragraphs, and one list. */
export function AgentAnswer({ text }: Readonly<{ text: string }>) {
  const lines = text.split('\n').filter(Boolean);
  const first = lines.findIndex((line) => line.startsWith('- '));
  const items = lines.filter((line) => line.startsWith('- '));
  const paragraphs = (list: string[]) =>
    list.map((line) => (
      <p key={line}>
        <Line text={line} />
      </p>
    ));
  if (first < 0) return <div className="answer">{paragraphs(lines)}</div>;
  return (
    <div className="answer">
      {paragraphs(lines.slice(0, first))}
      <ul>
        {items.map((line) => (
          <li key={line}>
            <Line text={line.slice(2)} />
          </li>
        ))}
      </ul>
      {paragraphs(lines.slice(first + items.length))}
    </div>
  );
}
