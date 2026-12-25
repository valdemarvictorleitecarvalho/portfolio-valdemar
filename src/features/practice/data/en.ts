import type { PracticeText } from '../model/practice-text';

/** Words of the section about how he works in English. */
export const en: PracticeText = {
  heading: 'How I work',
  ems: 6.22,
  lead: 'The path a change takes with me, from the problem to main, both when I work alone and when I lead a team.',
  route: 'Steps of a change',
  team: 'with the team',
  steps: {
    test: {
      name: 'Test the idea',
      title: 'I test the risky ideas before building them',
      paragraphs: [
        'At VTEX Lab I am building dk-pr-auto-fix, a GitHub App that fixes small code review comments without the developer having to leave the pull request.',
        'Before writing the service, I planned six proofs of concept, each with a hypothesis, a test and a criterion to decide.',
        'I also take the idea to people who know the subject. For TiaBete, I validated it with an endocrinologist, and the app was tested by 143 users.',
      ],
    },
    write: {
      name: 'Write',
      title: 'I record the decision and what was left out',
      paragraphs: [
        'I have written 9 RFCs on system design, data modeling, API contracts and cloud costs.',
        'These are four decisions from the dk-pr-auto-fix RFC, which I wrote with a colleague. The refused alternative is crossed out.',
      ],
    },
    architect: {
      name: 'Architect',
      title: 'I choose the architecture for the problem',
      paragraphs: [
        'I have worked with MVC, feature-first and hexagonal. Choose one to see how the pieces are organized in it.',
      ],
    },
    refactor: {
      name: 'Refactor',
      title: 'I drew the refactoring to convince the team',
      paragraphs: [
        'Data Portal had to be ready for VTEX Day 2025, one of the largest digital commerce events in Latin America. We delivered it, but the code degraded fast.',
        'Not everyone agreed with stopping to refactor. So I drew how the modules would look and what we would gain, the team agreed, and we refactored.',
        'The idea came from the stone soup of The Pragmatic Programmer: once people see a piece of the result, they start to help.',
      ],
    },
    agree: {
      name: 'Agree',
      title: 'I settle the API contract before the code',
      paragraphs: [
        'On Data Portal I worked with the VTEX design team, using Shoreline, and with the backend team, with whom we agreed on the API contract.',
        'I took that practice to VSentinel, where I wrote the contract and negotiated it in the comments with the lab frontend. Once it was agreed, the frontend moved ahead with mocks while the backend was built.',
      ],
    },
    split: {
      name: 'Split',
      title: 'I split the work so that nobody is in anybody’s way',
      paragraphs: [
        'dk-pr-auto-fix has 66 tasks in two tracks. Each one has a goal, steps, dependencies, an estimate and what has to pass for it to be done, and then it goes to the kanban.',
        'I also wrote the onboarding for people who join the lab, with a backend crash course and exercises.',
      ],
    },
    build: {
      name: 'Build',
      title: 'I work with agents and I also code by hand',
      paragraphs: [
        'I have my own skills for spec, plan, TDD and verification. For each slice of a plan I decide whether I write it, the agent only guides me (the mentor skill) or it implements it.',
      ],
    },
    review: {
      name: 'Review',
      title: 'In review, I run the branch',
      paragraphs: [
        'I check out the branch and test it on my machine, looking for coupling, broken architecture and leaked secrets.',
        'Before the PR is opened, Husky runs lint and tests, and CI runs everything again, with SonarCloud looking for code smells.',
        'Commits follow Conventional Commits and the PR goes with a description of what changed and why.',
      ],
    },
    ship: {
      name: 'Ship',
      title: 'I ship only what the application needs to run',
      paragraphs: [
        'I use Docker with multi-stage builds, Pulumi for the infrastructure on AWS (ECS Fargate, RDS and ElastiCache) and Cloud Run on GCP, where the deploy from GitHub Actions needs no key stored in CI.',
      ],
    },
  },
  bet: {
    choose: 'Choose a bet',
    hypothesis: 'My hypothesis is that',
    test: 'To test it, I will',
    decides: 'What decides it:',
    items: [
      {
        name: 'Time to answer',
        hypothesis: 'the developer sees the eyes reaction in under 5 seconds',
        test: 'measure the time between the comment and the reaction',
        decides: '95% of the cases under 5 s',
      },
      {
        name: 'Attack through the PR text',
        hypothesis: 'whoever opens the PR cannot approve anything by writing instructions in the code',
        test: 'plant attacks on purpose',
        decides: 'no plan may leave its limits',
      },
      {
        name: 'Push in the middle',
        hypothesis: 'the bot never overwrites someone else’s push',
        test: 'push while it is fixing',
        decides: 'GitHub refusing the commit without writing anything',
      },
    ],
    note: 'Three of the six proofs of concept of dk-pr-auto-fix. The validation is in progress.',
  },
  decisions: {
    refused: 'Refused:',
    items: [
      {
        chosen: 'Hexagonal architecture',
        rejected: 'Layered MVC',
        why: 'This way the rules are tested without depending on GitHub or on the model.',
      },
      {
        chosen: 'Queue in PostgreSQL',
        rejected: 'Redis with BullMQ',
        why: 'It uses the database that is already there, so there is one piece less to maintain.',
      },
      {
        chosen: 'Rules in code approve',
        rejected: 'Asking the model',
        why: 'The model only describes the change, and the code decides whether it may run.',
      },
      {
        chosen: 'One service',
        rejected: 'One for each subject',
        why: 'At the current volume, one deploy and one database are enough.',
      },
    ],
  },
  architecture: {
    choose: 'Choose an architecture',
    styles: {
      mvc: {
        name: 'MVC',
        pieces: ['controller', 'service', 'repository', 'model', 'view', 'database'],
        where:
          'Java with Spring Boot in my first services, and NestJS in the e-commerce project of the DevOps course at university.',
      },
      features: {
        name: 'Feature-first',
        pieces: ['search', 'tables', 'groups', 'shared', 'login', 'app'],
        where: 'Each feature in its own folder. It is how I organized Data Portal and TiaBete.',
      },
      hexagonal: {
        name: 'Hexagonal',
        pieces: ['rule', 'port', 'HTTP', 'GitHub', 'database', 'AI model'],
        where: 'The rule stays in the middle and does not know who is outside. It is the base of VSentinel.',
      },
    },
  },
  refactor: {
    pieces: ['page', 'state', 'effects', 'service', 'types', 'routes'],
    slider: 'Refactor',
    before: 'In the rush',
    after: 'After the drawing',
    note: 'Drawn again for this site, since the original Excalidraw was lost.',
  },
  contract: {
    front: 'Frontend',
    back: 'Backend',
    points: [
      {
        said: '`injected-issues` instead of `issues`',
        answer: 'So that they are not confused with GitHub issues. Accepted.',
        accepted: true,
      },
      { said: 'camelCase in every DTO', answer: 'Accepted.', accepted: true },
      {
        said: 'Pagination in every GET',
        answer: 'Not everything gets through: the list of reviewers stayed without it.',
        accepted: false,
      },
    ],
    note: 'Three points that I proposed for the VSentinel contract, in March 2026.',
  },
  tasks: {
    picture: 'Tasks of dk-pr-auto-fix and what each one waits for',
    hint: 'Touch a task to see what it depends on.',
    waits: '{task} starts after {others}.',
    free: '{task} waits for nothing.',
    github: 'GitHub track',
    platform: 'platform track',
    milestones: 'From the first to the seventh milestone',
    rhythm:
      'We have a weekly every week and a retrospective every two weeks, and I keep the managers up to date often. In the weekly minutes I write down where we got stuck, why, what to do so that it does not happen again and what the goal is.',
  },
  tracks: {
    choose: 'Who writes',
    names: {
      hand: '{count} by hand',
      mentor: '{count} with the agent only teaching',
      delegated: '{count} delegated',
    },
    chain: 'First the spec and the plan, then the failing test, and only then the code.',
    proof:
      'There are 38 slices in the plans of dk-pr-auto-fix so far. With this TDD, the backend of VSentinel reached 98% coverage.',
  },
  review: {
    findings: [
      'The domain is importing the database, which breaks the architecture.',
      'A token written in the code. It has to leave this file and be rotated.',
      'This function approves everything, and no test covers that.',
    ],
    start: 'Review',
    next: 'Next',
    again: 'Start over',
    gates: ['pre-commit', 'pre-push', 'CI', 'SonarCloud', 'a person'],
    broken: 'Send with a broken test',
    fixed: 'Send it fixed',
    idle: 'A commit goes through five gates.',
    stopped: 'It stopped at pre-push, since a test failed. The PR was never opened.',
    passed: 'Tests, lint and build passed on the machine and in CI. Now a person reads it.',
  },
  ship: {
    stages: [
      { name: 'deps', does: 'installs the dependencies' },
      { name: 'build', does: 'compiles the application' },
      { name: 'runtime', does: 'only the result, without root' },
    ],
    show: 'See what is shipped',
    numbers: 'At VTEX Lab, a deploy takes 2 minutes and the cloud costs under $60 a month.',
  },
  merge: {
    title: 'Whoever merges has read the code and answers for it',
    hold: 'Hold to merge',
    action: 'Merge',
    done: 'Merged into main. What comes up in the retrospective goes into the next round.',
    proof: 'This site was built this way, with agents',
  },
};
