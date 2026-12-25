import { describe, expect, it } from 'vitest';
import { buildProjects } from './project';

const facts = {
  title: 'Demo',
  order: 1,
  sampleData: false,
  screens: [{ name: 'home', width: 2560, height: 1600 }],
};
const text = { summary: 'A small demo.', screens: { home: 'The demo.' } };
const images = {
  'home.1280.avif': '/home.1280.avif',
  'home.480.avif': '/home.480.avif',
  'home.2560.avif': '/home.2560.avif',
  'home.drawing.webp': '/home.drawing.webp',
  'home.sketch.webp': '/home.sketch.webp',
};

describe('buildProjects', () => {
  it('joins facts, text and images, in the chosen order', () => {
    const projects = buildProjects('en', {
      second: { facts: { ...facts, order: 2 }, text: { en: text }, images },
      first: { facts, text: { en: text }, images },
    });

    expect(projects.map(({ slug }) => slug)).toEqual(['first', 'second']);
    expect(projects[0]?.screens).toEqual([
      {
        name: 'home',
        alt: 'The demo.',
        width: 2560,
        height: 1600,
        src: '/home.1280.avif',
        srcSet: '/home.480.avif 480w, /home.1280.avif 1280w, /home.2560.avif 2560w',
        coverSrcSet: '/home.480.avif 480w, /home.1280.avif 1280w, /home.2560.avif 2560w',
        drawing: '/home.drawing.webp',
        sketch: '/home.sketch.webp',
      },
    ]);
  });

  it('names the project and the field when something is wrong (CA3)', () => {
    const build = (changes: object) => () =>
      buildProjects('en', { demo: { facts: { ...facts, ...changes }, text: { en: text }, images } });

    expect(build({ code: 'not a url' })).toThrow(/demo.*code/s);
    expect(build({ title: '' })).toThrow(/demo.*title/s);
    expect(build({ screens: [] })).toThrow(/demo.*screens/s);
    expect(build({ colour: 'red' })).toThrow(/demo.*colour/s);
  });

  it('refuses a project without text in the language', () => {
    const build = () => buildProjects('pt-br', { demo: { facts, text: { en: text }, images } });

    expect(build).toThrow(/demo.*pt-br/s);
  });

  it('refuses a screen without an image, a drawing or a description', () => {
    const noDrawing = Object.fromEntries(
      Object.entries(images).filter(([file]) => file !== 'home.drawing.webp'),
    );
    const build = (source: object) => () =>
      buildProjects('en', { demo: { facts, text: { en: text }, images, ...source } });

    expect(build({ images: {} })).toThrow(/demo.*home/s);
    expect(build({ images: noDrawing })).toThrow(/demo.*home\.drawing\.webp/s);
    expect(build({ text: { en: { ...text, screens: {} } } })).toThrow(/demo.*describe.*home/s);
  });
});
