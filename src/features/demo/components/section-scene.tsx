import type { ComponentType } from 'react';
import type { DemoText } from '../model/demo-text';
import * as dataPortal from '../scenes/data-portal/sections';
import * as ockhamlink from '../scenes/ockhamlink/sections';
import * as tiabete from '../scenes/tiabete/sections';
import * as vsentinel from '../scenes/vsentinel/sections';

// Each scene asks only for the labels of its project, and the build checks that the words have all of them.
type Drawing = ComponentType<{ labels: never; again: string }>;

const drawings: Record<string, { problem: Drawing; decisions: readonly Drawing[]; result: Drawing }> = {
  vsentinel: {
    problem: vsentinel.Problem,
    decisions: [vsentinel.Port, vsentinel.Clock, vsentinel.Silence, vsentinel.Cheap],
    result: vsentinel.Result,
  },
  ockhamlink: {
    problem: ockhamlink.Problem,
    decisions: [ockhamlink.Counter, ockhamlink.BothWays, ockhamlink.TwoClouds],
    result: ockhamlink.Result,
  },
  'data-portal': {
    problem: dataPortal.Problem,
    decisions: [dataPortal.Group, dataPortal.Whole, dataPortal.TwentyMinutes],
    result: dataPortal.Result,
  },
  tiabete: {
    problem: tiabete.Problem,
    decisions: [tiabete.Doctor, tiabete.LastReading, tiabete.Pantry],
    result: tiabete.Result,
  },
};

type SectionSceneProps = {
  slug: string;
  /** The section, or the position of a decision. */
  part: 'problem' | 'result' | number;
  text: DemoText;
};

/** The small drawing that explains one part of the story of a project, when there is one. */
export function SectionScene({ slug, part, text }: SectionSceneProps) {
  const project = drawings[slug];
  const Scene = typeof part === 'number' ? project?.decisions[part] : project?.[part];
  return Scene ? <Scene labels={text.words.labels as never} again={text.controls.drawing} /> : null;
}
