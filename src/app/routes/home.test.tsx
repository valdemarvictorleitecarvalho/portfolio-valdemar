import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Home from './home';

describe('home', () => {
  it('leads with the name and "Software engineer"', () => {
    render(<Home />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Valdemar Carvalho');
    expect(screen.getByText(/^Software engineer\./)).toBeInTheDocument();
  });

  it('links to the public profiles', () => {
    render(<Home />);

    expect(screen.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/valdemarvictorleitecarvalho',
    );
    expect(screen.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
      'href',
      'https://linkedin.com/in/valdemar-victor-carvalho',
    );
  });
});
