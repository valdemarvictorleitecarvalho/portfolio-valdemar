import type * as dataPortal from '../scenes/data-portal/score';
import type * as ockhamlink from '../scenes/ockhamlink/score';
import type * as tiabete from '../scenes/tiabete/score';
import type * as vsentinel from '../scenes/vsentinel/score';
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
};

/** Everything the demonstrations say in one language. */
export type DemoTexts = {
  controls: ControlsText;
  projects: {
    vsentinel: vsentinel.Words;
    ockhamlink: ockhamlink.Words;
    'data-portal': dataPortal.Words;
    tiabete: tiabete.Words;
  };
};

/** What one demonstration says, ready for its page. */
export type DemoText = {
  controls: ControlsText;
  words: DemoWords;
};
