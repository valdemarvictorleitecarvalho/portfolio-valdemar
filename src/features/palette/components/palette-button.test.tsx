import { act, fireEvent, screen } from '@testing-library/react';
import { beforeAll, expect, it } from 'vitest';
import { renderPage } from '../../../../tests/render-page';
import { PaletteButton } from './palette-button';

beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function showModal() {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function close() {
    this.open = false;
  };
});

const press = (props: KeyboardEventInit = {}) =>
  act(async () => {
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true, ...props });
  });

it('stays as it is while the keys are held down', async () => {
  renderPage(<PaletteButton commands={[]} commit="0123456" onAutofix={() => {}} />);
  await press();
  expect(await screen.findByRole('combobox')).toBeInTheDocument();

  await press({ repeat: true });
  expect(screen.getByRole('combobox')).toBeInTheDocument();
});
