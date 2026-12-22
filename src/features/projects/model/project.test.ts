import { describe, expect, it } from 'vitest';
import { buildProjects } from './project';

const facts = {
  title: 'Demo',
  order: 1,
  screen: { width: 1280, height: 800 },
  sampleData: false,
};
const text = { summary: 'A small demo.', screenAlt: 'The demo.' };
const assets = { screen: '/demo.webp', screenDrawing: '/demo.drawing.webp' };

describe('buildProjects', () => {
  it('joins facts, text and images, in the chosen order', () => {
    const projects = buildProjects('en', {
      second: { facts: { ...facts, order: 2 }, text: { en: text }, assets },
      first: { facts, text: { en: text }, assets },
    });

    expect(projects.map(({ slug }) => slug)).toEqual(['first', 'second']);
    expect(projects[0]).toMatchObject({
      title: 'Demo',
      summary: 'A small demo.',
      screen: { src: '/demo.webp', drawing: '/demo.drawing.webp', alt: 'The demo.', width: 1280 },
    });
  });

  it('names the project and the field when something is wrong (CA3)', () => {
    const build = (changes: object) => () =>
      buildProjects('en', { demo: { facts: { ...facts, ...changes }, text: { en: text }, assets } });

    expect(build({ code: 'not a url' })).toThrow(/demo.*code/s);
    expect(build({ title: '' })).toThrow(/demo.*title/s);
    expect(build({ colour: 'red' })).toThrow(/demo.*colour/s);
  });

  it('refuses a project without text in the language or without its image', () => {
    expect(() => buildProjects('pt-br', { demo: { facts, text: { en: text }, assets } })).toThrow(
      /demo.*pt-br/s,
    );
    expect(() => buildProjects('en', { demo: { facts, text: { en: text }, assets: {} } })).toThrow(
      /demo.*screen/s,
    );
  });
});
