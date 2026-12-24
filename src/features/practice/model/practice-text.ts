import type { ArchitectureId } from './architecture';
import type { StepId } from './route';
import type { TrackId } from './tracks';

/** A choice of the bet: what I expect, how I test it and what decides. */
type Bet = { name: string; hypothesis: string; test: string; decides: string };

/** Six words, one for each piece of a drawing. */
type Pieces = [string, string, string, string, string, string];

/** Everything that "How I work" says in one language. Code and commit messages stay in English. */
export type PracticeText = {
  heading: string;
  /** Width of the heading in the font of the name, divided by its size. */
  ems: number;
  lead: string;
  /** Name of the map of steps. */
  route: string;
  /** What the second line of the branch means. */
  team: string;
  /** `name` is the word on the map. */
  steps: Record<StepId, { name: string; title: string; paragraphs: readonly string[] }>;
  bet: {
    choose: string;
    /** The three parts of the sentence, each one followed by what was chosen. */
    hypothesis: string;
    test: string;
    decides: string;
    items: readonly Bet[];
    note: string;
  };
  decisions: {
    /** Read by a screen reader before what was refused. */
    refused: string;
    items: readonly { chosen: string; rejected: string; why: string }[];
  };
  architecture: {
    choose: string;
    styles: Record<ArchitectureId, { name: string; pieces: Pieces; where: string }>;
  };
  refactor: {
    pieces: Pieces;
    slider: string;
    before: string;
    after: string;
    note: string;
  };
  contract: {
    front: string;
    back: string;
    /** `code` words are written between backticks. */
    points: readonly { said: string; answer: string; accepted: boolean }[];
    note: string;
  };
  tasks: {
    picture: string;
    hint: string;
    /** With `{task}` and `{others}`. */
    waits: string;
    /** With `{task}`. */
    free: string;
    github: string;
    platform: string;
    milestones: string;
    rhythm: string;
  };
  tracks: {
    choose: string;
    /** With `{count}`. */
    names: Record<TrackId, string>;
    chain: string;
    proof: string;
  };
  review: {
    /** What is wrong in each marked part of the diff, in order. */
    findings: [string, string, string];
    start: string;
    next: string;
    again: string;
    gates: [string, string, string, string, string];
    broken: string;
    fixed: string;
    idle: string;
    stopped: string;
    passed: string;
  };
  ship: {
    stages: readonly { name: string; does: string }[];
    show: string;
    numbers: string;
  };
  merge: {
    title: string;
    /** Label of the button when it has to be held. */
    hold: string;
    /** Label when one press is enough. */
    action: string;
    done: string;
    /** Leads to the page about the site, which is the proof of what this section says. */
    proof: string;
  };
};
