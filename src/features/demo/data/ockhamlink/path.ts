import type { DemoPath } from '../../model/states';

/** A long address is cut, and a short one is opened. Both results are on the screens of the page already. */
export default {
  width: 1280,
  states: [
    { name: 'home' },
    { name: 'typed', over: 'home' },
    { name: 'resolve' },
    { name: 'pasted', over: 'resolve' },
  ],
} satisfies DemoPath;
