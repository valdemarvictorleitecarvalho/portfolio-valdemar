import { expect, it } from 'vitest';
import { renderPage } from '../../../../tests/render-page';
import { pageFor } from '../index.server';
import { ProjectPageView } from './project-page';

/** One mark of each place where a story puts something of its own. */
const marks = {
  vsentinel: ['.part-name', '.work-rivals', '.review-track', '.lettered'],
  ockhamlink: ['.cut-name', '.razor', '.bench', '.blade-title', '.clouds', '.split'],
  'data-portal': ['.covered-name', '.catalog', '.vault', '.decision-toy', '.crowd'],
  tiabete: ['.wave-name', '.day', '.trace', '.meter', '.decision-toy', '.ruler', '.thread'],
};

const all = [...new Set(Object.values(marks).flat())];

it.each(Object.entries(marks))('tells %s in its own way, and in no other', (slug, own) => {
  const page = pageFor('en', slug);
  if (!page) throw new Error(`No page for ${slug}`);
  const { container } = renderPage(<ProjectPageView page={page} />);

  expect(all.filter((mark) => container.querySelector(mark))).toEqual(
    all.filter((mark) => own.includes(mark)),
  );
});

it('tells a project with no story of its own with plain names and the drawing of its system', () => {
  const page = pageFor('en', 'tiabete');
  if (!page) throw new Error('No page for tiabete');
  const { container } = renderPage(<ProjectPageView page={{ ...page, curve: undefined }} />);

  expect(all.filter((mark) => container.querySelector(mark))).toEqual(['.trace']);
  expect(container.querySelector('#problem-title')).toHaveClass('text-section');
});

it('offers the file of the cover to the cover and to nothing else', () => {
  const page = pageFor('en', 'tiabete');
  if (!page) throw new Error('No page for tiabete');
  const { container } = renderPage(<ProjectPageView page={page} />);
  const offered = (images: string) =>
    [...container.querySelectorAll(images)].map((image) => image.getAttribute('srcset')?.includes(' 390w'));

  expect(offered('.work-cover > img')).toEqual([true, true, true, true]);
  expect(offered('.work-screens img')).not.toContain(true);
});
