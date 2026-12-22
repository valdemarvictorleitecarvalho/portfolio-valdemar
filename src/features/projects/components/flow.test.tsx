import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderPage } from '../../../../tests/render-page';
import { Flow } from './flow';

const flow = {
  nodes: [
    { id: 'app', name: 'App', at: [0, 0] as [number, number] },
    { id: 'server', name: 'Server', at: [2, 0] as [number, number] },
  ],
  scenarios: [
    {
      id: 'visit',
      name: 'A visit',
      steps: [
        { from: 'app', to: 'server', text: 'The app asks.' },
        { from: 'server', to: 'app', text: 'The server answers.' },
      ],
    },
    {
      id: 'silence',
      name: 'Silence',
      steps: [{ from: 'app', to: 'server', lost: true, text: 'Nobody answers.' }],
    },
  ],
};
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const current = () =>
  screen.getAllByRole('listitem').find((item) => item.getAttribute('aria-current') === 'step');

describe('Flow', () => {
  it('goes one step at a time, and can start over', () => {
    renderPage(<Flow flow={flow} />);
    expect(current()).toBeUndefined();

    press('Start');
    expect(current()).toHaveTextContent('The app asks.');
    press('Next step');
    expect(current()).toHaveTextContent('The server answers.');
    press('Start over');
    expect(current()).toBeUndefined();
  });

  it('starts from the beginning when the visitor chooses what goes wrong', () => {
    renderPage(<Flow flow={flow} />);
    press('Start');
    fireEvent.click(screen.getByRole('radio', { name: 'Silence' }));

    expect(current()).toBeUndefined();
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
  });
});
