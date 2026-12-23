import type { DemoPath } from '../../model/states';

/** From a question about sales to the group that answers it. The end is the cover of the page. */
export default {
  width: 1280,
  states: [
    { name: 'home' },
    { name: 'tables', over: 'home' },
    { name: 'typed', over: 'tables' },
    { name: 'found', over: 'typed' },
    { name: 'table', over: 'found' },
    { name: 'asked', over: 'table' },
    { name: 'answer2', over: 'asked' },
    { name: 'answer3', over: 'answer2' },
    { name: 'answer4', over: 'answer3' },
    { name: 'answered', over: 'answer4' },
  ],
  // The rest of the page only gets darker under it, and the stage does that.
  pieces: [{ name: 'warning', from: 'warning', rect: [450, 270, 380, 261] }],
} satisfies DemoPath;
