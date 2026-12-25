import { useLocale } from '@/features/i18n';
import { Icon } from '@/shared/ui/icon';
import { useStillness } from '../hooks/use-stillness';
import { toggleStillness } from '../model/stillness';

/** Stops what moves by itself. What answers the visitor, such as the lens and the scroll, keeps working. */
export function PauseButton() {
  const { stage: text } = useLocale().messages;
  const still = useStillness();
  return (
    <button
      type="button"
      className="press flex cursor-pointer items-center rounded-control p-2"
      aria-label={still ? text.play : text.pause}
      onClick={toggleStillness}
    >
      <Icon name={still ? 'play' : 'pause'} />
    </button>
  );
}
