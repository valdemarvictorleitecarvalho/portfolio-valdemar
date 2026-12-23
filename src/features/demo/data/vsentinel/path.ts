import type { DemoPath } from '../../model/states';

/** From an empty test to what a person found in an answer. The comparison is the cover of the page. */
export default {
  width: 1280,
  states: [
    { name: 'choose' },
    { name: 'repository', over: 'choose' },
    { name: 'first', over: 'repository' },
    { name: 'second', over: 'first' },
    { name: 'third', over: 'second' },
    { name: 'ready', over: 'third' },
    { name: 'answer' },
    { name: 'logic', over: 'answer' },
    { name: 'resource', over: 'logic' },
  ],
} satisfies DemoPath;
