import type { DemoPath } from '../../model/states';

/** Lunch and a question about a banana. The home and the finished answer are on the cover of the page. */
export default {
  width: 390,
  states: [
    { name: 'foods' },
    { name: 'rice', over: 'foods' },
    { name: 'chicken', over: 'rice' },
    { name: 'portion', over: 'chicken' },
    { name: 'records' },
    { name: 'assistant' },
    { name: 'question', over: 'assistant' },
    { name: 'asked', over: 'question' },
    { name: 'answer1', over: 'asked' },
    { name: 'answer2', over: 'answer1' },
    { name: 'answer3', over: 'answer2' },
    { name: 'answer4', over: 'answer3' },
    { name: 'answer5', over: 'answer4' },
  ],
  pieces: [
    { name: 'rice-photo', from: 'portion', rect: [24, 383, 70, 70] },
    { name: 'chicken-photo', from: 'portion', rect: [24, 492, 70, 70] },
  ],
} satisfies DemoPath;
