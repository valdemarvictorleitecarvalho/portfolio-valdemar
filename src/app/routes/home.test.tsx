import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { experienceFor } from '@/features/experience/index.server';
import { fieldFor } from '@/features/field/index.server';
import { practiceFor } from '@/features/practice/index.server';
import { skillsFor } from '@/features/skills/index.server';
import { renderPage } from '../../../tests/render-page';
import Home from './home';

vi.mock('react-router', async (original) => ({
  ...(await original<typeof import('react-router')>()),
  useOutletContext: () => ({
    build: { commit: '0123456', address: '', date: '' },
    site: 'https://example.com',
  }),
}));

const loaderData = {
  projects: [],
  practice: practiceFor('en'),
  experience: experienceFor('en'),
  field: fieldFor('en'),
  skills: skillsFor('en'),
  resume: undefined,
};

describe('home', () => {
  it('leads with the name and "Software engineer"', () => {
    renderPage(<Home loaderData={loaderData} />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Valdemar Carvalho');
    expect(screen.getByText(/^Software engineer\./)).toBeInTheDocument();
  });

  it('links to the public profiles', () => {
    renderPage(<Home loaderData={loaderData} />);

    expect(screen.getAllByRole('link', { name: 'GitHub' })[0]).toHaveAttribute(
      'href',
      'https://github.com/valdemarvictorleitecarvalho',
    );
    expect(screen.getAllByRole('link', { name: 'LinkedIn' })[0]).toHaveAttribute(
      'href',
      'https://linkedin.com/in/valdemar-victor-carvalho',
    );
  });
});
