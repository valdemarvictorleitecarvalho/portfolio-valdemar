import type { Reply } from './autofix';
import type { Step } from './test-run';

/** Title and explanation of one commit of the branch. */
type Station = { title: string; text: string };

/** Everything that "How I work" says in one language. Code and commit messages stay in English. */
export type PracticeText = {
  heading: string;
  /** Width of the heading in the font of the name, divided by its size. */
  ems: number;
  lead: string;
  test: Station & {
    /** Label of the button at each step of the cycle. */
    actions: Record<Step, string>;
    /** What just happened, next to the result of the test. */
    notes: Record<Step, string>;
  };
  port: Station & {
    /** Name of the group of tools. */
    choose: string;
    /** Reviewer that only exists in the test. */
    fake: string;
    rule: string;
    /** With `{tool}`. */
    plugged: string;
  };
  autofix: Station & {
    status: string;
    you: string;
    comment: string;
    send: string;
    trick: string;
    seen: string;
    /** The review comment that starts the conversation. */
    review: string;
    replies: Record<Reply, string>;
    plan: { does: string; left: string; reason: string };
    restart: string;
  };
  merge: Station & {
    /** Label of the button when it has to be held. */
    hold: string;
    /** Label when one press is enough. */
    action: string;
    done: string;
    /** Leads to the page about the site, which is the proof of what this section says. */
    proof: string;
  };
};
