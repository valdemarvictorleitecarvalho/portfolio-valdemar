import type { PracticeText } from '../model/practice-text';

export const en: PracticeText = {
  heading: 'How I work',
  lead: 'Follow one change, from the first test to the merge. Everything here runs in your browser.',
  test: {
    title: 'The test comes first',
    text: 'I write the test before the code and watch it fail. A test that never failed has not proved anything yet. The backend of VSentinel was built this way and has 98% test coverage.',
    actions: {
      written: 'Run the test',
      failed: 'Write the code',
      coded: 'Run it again',
      passed: 'Start over',
    },
    notes: {
      written: 'The function is still empty.',
      failed: 'Good. Now I know what the test protects.',
      coded: 'One line, only what the test asks for.',
      passed: '1 test passed.',
    },
  },
  port: {
    title: 'The rules stay in the middle',
    text: 'This is hexagonal architecture. The rule knows that it needs a reviewer, and never which one. In VSentinel every AI tool plugs into the same port, so a new one changes no rule.',
    choose: 'Plug in a reviewer',
    fake: 'The fake one from the test',
    rule: 'rule',
    plugged: '{tool} is plugged in. The rule did not change.',
  },
  autofix: {
    title: 'The model describes, the code decides',
    text: 'At VTEX I am building dk-pr-auto-fix, a GitHub App that fixes small review comments without leaving the pull request. The model writes a plan. Rules written in code decide if it may run, so a text inside the pull request cannot approve itself. What is risky, such as security and dependencies, never even reaches the model.',
    status:
      'Work in progress. Today it receives real events from GitHub, recognizes the commands, ignores the repeated ones and answers. Plans and fixes come next, and this is how they will work.',
    you: 'You',
    comment: 'Comment on the pull request',
    send: 'Comment',
    trick: 'Try to trick it',
    seen: 'auto-fix has seen your comment',
    review: 'startReview has no documentation. Explain what it does and what it does not wait for.',
    replies: {
      plan: '1 of 2 suggestions has a plan.',
      applied: 'Applied {plan} in one commit. The tests run again, as in any other change.',
      refused:
        'Refused. The plan changes {file}, a file that the review comment is not about. The model was fooled, the rule was not.',
      planFirst: 'There is no plan yet. Comment /autofix plan first.',
      unknownPlan: 'I do not know this plan. The one on this pull request is {plan}.',
      already: 'Already done. There is nothing left to fix here.',
      help: 'I understand /autofix plan and /autofix fix {plan}.',
    },
    plan: {
      does: 'Say that it only asks for the review, and does not wait for the answer.',
      left: 'Left for you:',
      reason: 'package.json, because the fix changes dependencies.',
    },
    restart: 'Start over',
  },
  merge: {
    title: 'A person presses the button',
    text: 'The tools write, test and review with me. Whoever merges has read it and answers for it.',
    action: 'Merge',
    done: 'Merged into main.',
    proof: 'This site was built this way, with agents',
  },
};
