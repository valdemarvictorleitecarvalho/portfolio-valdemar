import type { AboutText } from '../model/about-text';

/** Words of the page about this site in English. */
export const en: AboutText = {
  title: 'How this site was made',
  ems: 13.2,
  lead: 'One rule organizes everything here: it starts as a drawing and becomes real when you look at it. The rest is a static site that tries to be light.',
  hint: 'Scroll or drag to take the first screen apart.',
  layers: {
    lens: {
      name: 'The lens',
      text: 'On the face it shows {lens} characters per line instead of {face}. On the screens of the projects it shows the real app.',
    },
    face: {
      name: 'The face',
      text: 'It is a photo, but the photo is not on the site. A program reads it before the site is built, removes the wall by its color and keeps only how light each point is. The browser receives a few kilobytes of numbers and writes a character for each one.',
    },
    drawings: {
      name: 'The drawings',
      text: 'The drawing of each screen also comes from a program. It takes two pictures of the app, one with the text and one without it. What disappears between them is a letter, and stays solid. Everything else becomes an outline. The apps in the screens are real, and their data is invented.',
    },
    name: {
      name: 'The name',
      text: 'Only the outline. The lens fills the letters that it passes over.',
    },
    code: {
      name: 'The code',
      text: 'React and TypeScript, with pages written to HTML before anyone visits them. There is no animation library and no 3D: the orbit is CSS perspective, and one loop moves everything while it is on the screen. Each part is a folder that only talks to the others through one file.',
    },
  },
  resolution: { control: 'Characters per line', value: '{columns} characters per line' },
  numbers: {
    sentence:
      'It opens with {script} KB of JavaScript, passes {tests} tests and scores {score} on Lighthouse, on an emulated phone.',
    atLeast: '{score} or more',
    measured: 'Performance, accessibility, best practices and SEO, with a slow connection, on {date}.',
  },
  agents: {
    heading: 'Agentic engineering',
    text: 'This site also shows how I work with AI. I defined the problem, the architecture and the rules, and agents wrote most of the code within those limits. Each slice started from a specification, went through tests in two browsers and performance budgets, and I reviewed the result. The agent writes fast, and I only accept what passes the tests and my review. The specification, the plan and the decisions are in the repository.',
  },
  read: {
    sentence: 'Everything is public: {code}, {spec}, {decisions} and {research}.',
    links: {
      code: 'the code',
      spec: 'the specification',
      decisions: 'the decisions',
      research: 'the design research',
    },
  },
};
