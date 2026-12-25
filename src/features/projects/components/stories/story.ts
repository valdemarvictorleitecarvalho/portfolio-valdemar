import type { ReactNode } from 'react';
import type { ProjectScreen } from '../../model/project';

/** The parts of the page of a project, in their order. Each one is also the address of its part. */
export type PartId = 'problem' | 'how' | 'decisions' | 'result' | 'screens';

/**
 * What a project tells in its own way, by the place of the page where it goes. The page knows the places and not the
 * stories, so a new one does not change it. Whatever a story leaves out is told plainly.
 *
 * Functions and not components: a story is built on each render, and a component made there would mount again.
 */
export type Story = {
  /** Class of the page, which the style sheet of the story hangs on. */
  className?: string;
  /** The name of a part, with the id `<part>-title`. */
  name?: (part: PartId, heading: string) => ReactNode;
  problem?: ReactNode;
  how?: ReactNode;
  decisionTitle?: (title: string) => ReactNode;
  /** What shows the decision in that place of the list. With toys, the decisions have more room between them. */
  toy?: (at: number) => ReactNode;
  afterDecisions?: ReactNode;
  beforeResult?: ReactNode;
  afterResult?: ReactNode;
  /** Puts the list of screens inside something, or shows them in another way. */
  frameScreens?: (list: ReactNode, screens: ProjectScreen[]) => ReactNode;
};
