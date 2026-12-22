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
  screen: { src: '/demo.webp', drawing: '/demo.drawing.webp', alt: 'The demo.', width: 1280, height: 800 },
  ...changes,
});

describe('ProjectList', () => {
  it('shows each project with its text, screen and code', () => {
    renderPage(<ProjectList projects={[project({ code: 'https://github.com/someone/demo' })]} />);

    const item = within(screen.getByRole('article', { name: 'Demo' }));
    expect(item.getByText('A small demo.')).toBeInTheDocument();
    expect(item.getByRole('img', { name: 'The demo.' })).toHaveAttribute('width', '1280');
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
