import type { AboutText } from '../model/about-text';

export const en: AboutText = {
  title: 'How this site was made',
  lead: 'One rule organizes everything here: it starts as a drawing and becomes real when you look at it. The rest is a static site that tries to be light.',
  face: {
    heading: 'The face',
    text: 'It is a photo, but the photo is not on the site. A program reads it before the site is built, removes the wall by its color and keeps only how light each point is. The browser receives a few kilobytes of numbers and writes a character for each one.',
    control: 'Characters per line',
    value: '{columns} characters per line',
  },
  parts: [
    {
      heading: 'Agentic engineering',
      text: 'This site also shows how I work with AI. I defined the problem, the architecture and the rules, and agents wrote most of the code within those limits. Each slice started from a specification, went through tests in two browsers and performance budgets, and I reviewed the result. The agent writes fast, and I only accept what passes the tests and my review. The specification, the plan and the decisions are in the repository.',
    },
    {
      heading: 'The drawings',
      text: 'The drawing of each screen also comes from a program. It takes two pictures of the app, one with the text and one without it. What disappears between them is a letter, and stays solid. Everything else becomes an outline. The apps in the screens are real, and their data is invented.',
    },
    {
      heading: 'The code',
      text: 'React and TypeScript, with pages written to HTML before anyone visits them. There is no animation library and no 3D: the orbit is CSS perspective, and one loop moves everything while it is on the screen. Each part is a folder that only talks to the others through one file.',
    },
  ],
  numbers: {
    heading: 'Measured, not promised',
    text: 'Lighthouse on an emulated phone with a slow connection, on {date}.',
    names: {
      performance: 'Performance',
      accessibility: 'Accessibility',
      bestPractices: 'Best practices',
      seo: 'SEO',
      script: 'JavaScript of the first page',
      tests: 'Automated tests',
    },
  },
  read: {
    heading: 'Read more',
    text: 'Everything is public.',
    links: { code: 'Code', spec: 'Specification', decisions: 'Decisions', research: 'Design research' },
  },
};
