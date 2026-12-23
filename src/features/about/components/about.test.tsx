import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { locales } from '@/config/locales';
import { renderPage } from '../../../../tests/render-page';
import { aboutFor } from '../index.server';
import { About } from './about';

const measured = {
  date: '2026-12-23',
  performance: 100,
  accessibility: 100,
  bestPractices: 100,
  seo: 100,
  scriptKilobytes: 141,
  tests: 1200,
};
const words = () => document.querySelector('.about-numbers')?.textContent;

describe('About', () => {
  it('says the numbers as one sentence, in the format of the language', () => {
    renderPage(<About content={aboutFor('pt-br')} measured={measured} />, 'pt-br');
    expect(words()).toContain(
      'Abre com 141 KB de JavaScript, passa em 1.200 testes e tem nota 100 no Lighthouse em um celular simulado.',
    );
    expect(words()).toContain('em 23 de dezembro de 2026.');
  });

  it('does not round a score up', () => {
    renderPage(<About content={aboutFor('en')} measured={{ ...measured, seo: 97 }} />);
    expect(words()).toContain('scores 97 or more on Lighthouse');
  });

  it('says nothing about numbers before the first measurement', () => {
    renderPage(<About content={aboutFor('en')} />);
    expect(words()).toBeUndefined();
  });

  it.each(Object.keys(locales) as (keyof typeof locales)[])('leaves no gap open in %s', (locale) => {
    renderPage(<About content={aboutFor(locale)} measured={measured} />, locale);
    expect(document.body.textContent).not.toMatch(/[{}]/);
    expect(document.body.textContent).toContain('336');
    expect(screen.getAllByRole('link')).toHaveLength(4);
  });
});
