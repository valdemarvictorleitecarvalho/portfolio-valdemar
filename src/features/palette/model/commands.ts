/** Something the palette can do. */
export type Command = {
  id: string;
  label: string;
  /** Kind of command, shown on the side. */
  group: string;
  /** Other words that find it. */
  keywords?: string;
  /** Does it. When it returns a text, the palette shows it for a moment before closing. */
  // biome-ignore lint/suspicious/noConfusingVoidType: most commands have nothing to say
  run: () => Said | void | Promise<Said | void>;
};

/** What a command answers: a text, and whether the palette has to stay open for it to be read or copied. */
export type Said = string | { say: string; stay: true };

/** Lowercase and without accents, so that "experiencia" finds "Experiência". */
const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/** Commands that have every word of the search. The ones that start with it come first. */
export function search(commands: readonly Command[], query: string): Command[] {
  const words = plain(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [...commands];
  const found = commands.filter(({ label, group, keywords = '' }) => {
    const text = plain(`${label} ${group} ${keywords}`);
    return words.every((word) => text.includes(word));
  });
  const starts = ({ label }: Command) => Number(plain(label).startsWith(plain(query).trim()));
  return found.sort((a, b) => starts(b) - starts(a));
}

/** Position after moving through a list that goes around. */
export const move = (from: number, step: number, length: number) =>
  length ? (from + step + length) % length : 0;

/** Whether the visitor is typing the command of the bot, as in a pull request. */
export const isAutofix = (query: string) => /^\/autofix\b/.test(query.trim());
