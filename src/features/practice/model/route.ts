/** The steps that a change goes through, in order. */
export const STEPS = [
  'test',
  'write',
  'architect',
  'refactor',
  'agree',
  'split',
  'build',
  'review',
  'ship',
] as const;

/** Taken from the list, so every language has to describe every step. */
export type StepId = (typeof STEPS)[number];

/** First and last of the steps that are done with a team, where the branch forks. */
export const TEAM: readonly [StepId, StepId] = ['refactor', 'review'];

/** Whether a step is one of the team. */
export const withTeam = (step: StepId) =>
  STEPS.indexOf(step) >= STEPS.indexOf(TEAM[0]) && STEPS.indexOf(step) <= STEPS.indexOf(TEAM[1]);

/** The anchor of a step on the page. */
export const stepAnchor = (step: StepId) => `how-${step}`;
