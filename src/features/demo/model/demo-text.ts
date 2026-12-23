import type * as dataPortal from '../scenes/data-portal/score';
import type { Label as DataPortalLabel } from '../scenes/data-portal/sections';
import type * as ockhamlink from '../scenes/ockhamlink/score';
import type { Label as OckhamlinkLabel } from '../scenes/ockhamlink/sections';
import type * as tiabete from '../scenes/tiabete/score';
import type { Label as TiabeteLabel } from '../scenes/tiabete/sections';
import type * as vsentinel from '../scenes/vsentinel/score';
import type { Label as VsentinelLabel } from '../scenes/vsentinel/sections';
import type { DemoWords } from './scene';

/** Words of the controls, the same for every project. */
export type ControlsText = {
  /** Name of the whole thing for who cannot see it. `{title}` is the project. */
  label: string;
  pause: string;
  play: string;
  again: string;
  /** Gives the app to the visitor. */
  take: string;
  /** Gives it back to the pointer. */
  watch: string;
  /** Follows the pointer over the app. */
  use: string;
  time: string;
  /** Plays one of the small drawings again. */
  drawing: string;
};

/** Everything the demonstrations say in one language. */
export type DemoTexts = {
  controls: ControlsText;
  projects: {
    vsentinel: vsentinel.Words & { labels: Record<VsentinelLabel, string> };
    ockhamlink: ockhamlink.Words & { labels: Record<OckhamlinkLabel, string> };
    'data-portal': dataPortal.Words & { labels: Record<DataPortalLabel, string> };
    tiabete: tiabete.Words & { labels: Record<TiabeteLabel, string> };
  };
};

/** What one demonstration says, ready for its page. */
export type DemoText = {
  controls: ControlsText;
  words: DemoWords & {
    /** What is written inside the small drawings. */
    labels: Record<string, string>;
  };
};
