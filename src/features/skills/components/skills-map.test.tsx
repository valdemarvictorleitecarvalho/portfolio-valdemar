import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderPage } from '../../../../tests/render-page';
import { lines } from '../data/map';
import { skillsFor } from '../index.server';
import { SkillsMap } from './skills-map';

const text = skillsFor('en');

describe('SkillsMap', () => {
  it('follows the line that the visitor chooses', () => {
    renderPage(<SkillsMap text={text} />);
    fireEvent.click(screen.getByRole('radio', { name: 'TiaBete' }));

    const stops = within(screen.getByRole('list', { name: 'TiaBete' })).getAllByRole('listitem');
    expect(stops.map((stop) => stop.firstChild?.textContent)).toEqual([
      'TypeScript',
      'React',
      'Vite',
      'Supabase',
      'Capacitor',
    ]);
    expect(stops[1]).toHaveTextContent('also in OckhamLink, Data Portal');
    expect(screen.queryByRole('list', { name: 'VSentinel' })).toBeNull();
  });

  it('links a line to its project, when the page has one', () => {
    renderPage(<SkillsMap text={text} />);
    expect(screen.getByRole('link', { name: 'See the project' })).toHaveAttribute('href', '/#vsentinel');

    fireEvent.click(screen.getByRole('radio', { name: 'Server-driven UI' }));
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('gives every line a name and a sentence in each language', () => {
    for (const locale of ['en', 'pt-br', 'es'] as const) {
      for (const { id } of lines) expect(skillsFor(locale).lines[id].about).toMatch(/\.$/);
    }
  });
});
