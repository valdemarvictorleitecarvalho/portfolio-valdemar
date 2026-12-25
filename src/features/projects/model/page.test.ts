import { describe, expect, it } from 'vitest';
import { enabledLocales } from '@/config/locales';
import { pageFor, projectsFor } from '../index.server';
import { buildPage } from './page';
import { shown } from './vault';

const facts = {
  title: 'Demo',
  order: 1,
  sampleData: false,
  screens: [{ name: 'home', width: 2560, height: 1600 }],
};
const images = Object.fromEntries(
  ['1280.avif', 'drawing.webp', 'sketch.webp'].map((suffix) => [`home.${suffix}`, `/home.${suffix}`]),
);
const page = {
  stack: ['TypeScript'],
  flow: {
    nodes: [{ id: 'app' }, { id: 'server' }],
    scenarios: [{ id: 'visit', steps: [{ from: 'app', to: 'server' }] }],
  },
};
const words = {
  role: 'Everything',
  period: '2026',
  problem: 'There was a problem.',
  how: 'It works.',
  nodes: { app: 'App', server: 'Server' },
  scenarios: { visit: { name: 'A visit', steps: ['The app asks.'] } },
  decisions: [{ title: 'One server', text: 'It is enough.', cost: 'It can stop.' }],
  result: 'It works well.',
};
const build = (changes: { page?: object; words?: object; slug?: string } = {}) =>
  buildPage('en', changes.slug ?? 'demo', {
    demo: {
      facts,
      images,
      text: { en: { summary: 'A demo.', screens: { home: 'The demo.' } } },
      page: { ...page, ...changes.page },
      pageText: { en: { ...words, ...changes.words } },
    },
  });

describe('buildPage', () => {
  it('joins the facts and the words, with no other project to go to', () => {
    const built = build();
    expect(built?.flow?.scenarios).toEqual([
      { id: 'visit', name: 'A visit', steps: [{ from: 'app', to: 'server', text: 'The app asks.' }] },
    ]);
    expect(built?.flow?.nodes[1]).toEqual({ id: 'server', name: 'Server' });
    expect(built?.next).toBeUndefined();
  });

  it('is not a page for an unknown project', () => {
    expect(build({ slug: 'nothing' })).toBeUndefined();
  });

  it('names the file and the field when something is wrong (CA3)', () => {
    expect(() => build({ words: { result: '' } })).toThrow(/demo \(page\.en\.ts\).*result/s);
    expect(() => build({ page: { stack: [] } })).toThrow(/demo \(page\.ts\).*stack/s);
  });

  it('refuses a credit that has an address and no words, or words and no address', () => {
    const address = 'https://github.com/someone';
    expect(() => build({ page: { credit: address } })).toThrow(/no text for its credit/);
    expect(() => build({ words: { credit: 'The API is theirs.' } })).toThrow(/no address for its credit/);
    expect(build({ page: { credit: address }, words: { credit: 'Theirs.' } })?.credit).toEqual({
      address,
      text: 'Theirs.',
    });
  });

  it('refuses a step without words, and a step that goes nowhere', () => {
    expect(() => build({ words: { scenarios: { visit: { name: 'A visit', steps: [] } } } })).toThrow(
      /needs 1 steps/,
    );
    const lost = { ...page.flow, scenarios: [{ id: 'visit', steps: [{ from: 'app', to: 'moon' }] }] };
    expect(() => build({ page: { flow: lost } })).toThrow(/no node moon/);
  });
});

describe('a page with a cut', () => {
  it('needs its words, and takes the place of the drawing of the system', () => {
    const cut = {
      long: 'https://a.dev/long',
      domain: 'a.dev',
      counter: 0,
      saved: ['https://a.dev'],
      input: 'https://a.dev/new',
      unknown: 'zzzzzz',
      clouds: ['One', 'Two'],
    };
    expect(() => build({ page: { cut } })).toThrow(/no text for its cut/);
    expect(() => build({ page: { flow: undefined } })).toThrow(/needs a flow, a cut or a vault/);
  });
});

describe('a page with a vault', () => {
  const vault = {
    table: 'fact',
    columns: ['day'],
    group: 'readers',
    opens: ['dim'],
    team: ['Ana'],
    people: 9,
    groups: 2,
    minutes: 20,
  };

  it('needs its words, and takes the place of the drawing of the system', () => {
    expect(() => build({ page: { vault, flow: undefined }, words: { scenarios: {}, nodes: {} } })).toThrow(
      /no text for its vault/,
    );
  });
});

describe('a page with a curve', () => {
  const curve = {
    day: [
      [7, 90],
      [8, 100],
    ],
    meals: [{ id: 'lunch', hour: 7, carbs: 1, units: 1 }],
    goals: [70, 180],
    kept: 5,
    pantry: ['egg'],
    have: [],
    recipes: [{ id: 'toast', needs: ['egg'] }],
    projects: 9,
    chosen: 2,
  };

  it('needs its words', () => {
    expect(() => build({ page: { curve } })).toThrow(/no text for its curve/);
  });
});

describe.each(enabledLocales)('the pages in %s', (locale) => {
  const withPage = projectsFor(locale).filter(({ hasPage }) => hasPage);

  it('are one for each project, and the last one leads back to the first', () => {
    expect(withPage.map(({ slug }) => slug)).toEqual(['vsentinel', 'ockhamlink', 'data-portal', 'tiabete']);
    expect(pageFor(locale, 'vsentinel')?.next?.slug).toBe('ockhamlink');
    expect(pageFor(locale, 'tiabete')?.next?.slug).toBe('vsentinel');
    expect(pageFor(locale, 'nothing')).toBeUndefined();
  });

  it('tell Data Portal with an answer that ends whole (R4)', () => {
    const answer = pageFor(locale, 'data-portal')?.vault?.words.answer ?? [];
    expect(answer.length).toBeGreaterThan(0);
    expect(shown(answer, answer.length)).toBe(answer.join(''));
  });

  it('credit the author of the assistant of TiaBete (R6)', () => {
    expect(pageFor(locale, 'tiabete')?.credit?.address).toBe('https://github.com/joaobrnd');
  });
});
