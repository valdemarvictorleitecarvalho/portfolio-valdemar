import { Mark } from '@/shared/ui/mark';

/** Words crossed out by the red pen. Whoever owns them says how far the pen went, in `--drawn`. */
export function Struck({ text }: Readonly<{ text: string }>) {
  return (
    <s className="struck">
      {text}
      <Mark kind="strike" />
    </s>
  );
}
