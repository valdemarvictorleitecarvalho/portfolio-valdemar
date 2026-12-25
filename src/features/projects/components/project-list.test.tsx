import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderPage } from '../../../../tests/render-page';
import type { Project } from '../model/project';
import { ProjectList } from './project-list';

const project = (changes: Partial<Project>): Project => ({
  slug: 'demo',
  title: 'Demo',
  order: 1,
  summary: 'A small demo.',
  sampleData: false,
  hasPage: false,
  screens: [
    {
      name: 'home',
      alt: 'The demo.',
      src: '/home.1280.avif',
      srcSet: '/home.1280.avif 1280w',
      coverSrcSet: '/home.1280.avif 1280w',
      drawing: '/home.drawing.webp',
      sketch: '/home.sketch.webp',
      width: 2560,
      height: 1600,
    },
  ],
  ...changes,
});

describe('ProjectList', () => {
  it('shows each project with its text, screen and code', () => {
    renderPage(<ProjectList projects={[project({ code: 'https://github.com/someone/demo' })]} />);

    const item = within(screen.getByRole('article', { name: 'Demo' }));
    expect(item.getByText('A small demo.')).toBeInTheDocument();
    expect(item.getByRole('img', { name: 'The demo.' })).toHaveAttribute('width', '2560');
    expect(item.getByRole('link', { name: 'Read the code of Demo' })).toHaveAttribute(
      'href',
      'https://github.com/someone/demo',
    );
  });

  it('says so when a screen shows sample data', () => {
    renderPage(
      <ProjectList projects={[project({ sampleData: true }), project({ slug: 'b', title: 'B' })]} />,
    );

    expect(
      within(screen.getByRole('article', { name: 'Demo' })).getByText('Sample data'),
    ).toBeInTheDocument();
    expect(within(screen.getByRole('article', { name: 'B' })).queryByText('Sample data')).toBeNull();
  });
});
