import { fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderPage } from '../../../../tests/render-page';
import { experienceFor } from '../index.server';
import { monthNumber } from '../model/timeline';
import { Experience } from './experience';

const now = new Date('2026-12-22T12:00:00Z');

describe('Experience', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('counts today from the browser, however old the build is', () => {
    vi.setSystemTime(new Date('2028-03-15T12:00:00Z'));
    renderPage(<Experience content={experienceFor('en', now)} />);

    expect(screen.getByRole('slider', { name: 'Month' })).toHaveAttribute(
      'aria-valuetext',
      'March 2028: VTEX Lab',
    );
    expect(screen.getByText('July 2023 to December 2027')).toBeInTheDocument();
  });

  it('starts today and says what is going on', () => {
    renderPage(<Experience content={experienceFor('en', now)} />);

    expect(screen.getByRole('slider', { name: 'Month' })).toHaveAttribute(
      'aria-valuetext',
      'December 2026: VTEX Lab, Computer Science, UFCG',
    );
  });

  it('reads any other month', () => {
    renderPage(<Experience content={experienceFor('pt-br', now)} />, 'pt-br');
    const slider = screen.getByRole('slider', { name: 'Mês' });
    fireEvent.change(slider, { target: { value: monthNumber('2025-04') } });

    expect(slider).toHaveAttribute(
      'aria-valuetext',
      'abril de 2025: VTEX Lab, Monitoria, Ciência da Computação, UFCG',
    );
  });

  it('lists every place with its dates', () => {
    renderPage(<Experience content={experienceFor('en', now)} />);

    expect(screen.getByRole('heading', { name: 'VTEX Lab' })).toBeInTheDocument();
    expect(screen.getByText('July 2023 to December 2027, expected')).toBeInTheDocument();
  });
});

it('takes the month of Campina Grande, not of the machine that builds', () => {
  expect(experienceFor('en', new Date('2027-01-01T01:00:00Z')).today).toBe('2026-12');
});
