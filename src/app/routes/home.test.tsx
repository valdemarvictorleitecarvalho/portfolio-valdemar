import { screen } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { Experience } from '@/features/experience';
import { experienceFor } from '@/features/experience/index.server';
import { Field } from '@/features/field';
import { fieldFor } from '@/features/field/index.server';
import { Practice } from '@/features/practice';
import { practiceFor } from '@/features/practice/index.server';
import { SkillsMap } from '@/features/skills';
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
  // Or the code of the parts would still be arriving when the test ends.
  beforeAll(() => Promise.all([Practice, Experience, Field, SkillsMap].map((part) => part.preload())));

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
