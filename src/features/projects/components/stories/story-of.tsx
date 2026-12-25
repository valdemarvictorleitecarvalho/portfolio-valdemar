// The order of the cascade, written here so that it does not follow from who imports which component first: the
// toys are the base that the style sheet of each story adjusts.
import '@/shared/ui/outline-name.css';
import '../toys.css';
import '../vault.css';
import '../cut.css';
import '../curve.css';
import '../review.css';
import type { ProjectPage } from '../../model/page';
import { SensorTrace } from '../sensor-trace';
import { curveStory } from './curve-story';
import { razorStory } from './razor-story';
import { reviewStory } from './review-story';
import type { Story } from './story';
import { vaultStory } from './vault-story';

/** The only place that knows which stories there are. A project with none has the drawing of its system. */
export function storyOf({ cut, vault, review, curve, flow }: ProjectPage): Story {
  if (cut) return razorStory(cut);
  if (vault) return vaultStory(vault);
  if (review) return reviewStory(review);
  if (curve) return curveStory(curve, flow);
  return { how: flow && <SensorTrace flow={flow} /> };
}
