import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderPage, wrap } from '../../../../tests/render-page';
import { evidence } from '../data/places';
import { fieldFor } from '../index.server';
import { Field } from './field';

const placeOf = (name: RegExp) => within(screen.getByRole('article', { name }));

describe('Field', () => {
  it('says how far each place is, in the numbers of the language', () => {
    renderPage(<Field content={fieldFor('pt-br')} />, 'pt-br');

    expect(screen.getByRole('heading', { name: /São Paulo.*2\.147 km/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /João Pessoa.*115 km/ })).toBeInTheDocument();
  });

  it('opens with the photo of the article, its credit and where to check it', () => {
    renderPage(<Field content={fieldFor('en')} />);
    const place = placeOf(/São Paulo/);

    expect(place.getByRole('img', { name: /Campus Mobile shirt/ })).toBeInTheDocument();
    expect(place.getByText(/Photo by Isabel Praxedes/)).toBeInTheDocument();
    expect(place.getByRole('link', { name: evidence.article.title })).toHaveAttribute(
      'href',
      evidence.article.address,
    );
    expect(place.getByRole('link', { name: /official list/ })).toHaveAttribute('href', evidence.list);
  });

  it('changes the places of two photos, and the caption with them', async () => {
    renderPage(<Field content={fieldFor('en')} />);
    const place = placeOf(/João Pessoa/);
    fireEvent.click(place.getByRole('button', { name: /office kitchen/ }));

    await waitFor(() => expect(place.getByRole('img', { name: /office kitchen/ })).toBeInTheDocument());
    expect(place.getByText('The conversation went on in the kitchen.')).toBeInTheDocument();
    expect(place.getByRole('button', { name: /into a microphone/ })).toBeInTheDocument();
    expect(place.queryByRole('button', { name: /office kitchen/ })).not.toBeInTheDocument();
  });

  it('shows the last photo that was asked for', async () => {
    renderPage(<Field content={fieldFor('en')} />);
    const place = placeOf(/João Pessoa/);
    fireEvent.click(place.getByRole('button', { name: /office kitchen/ }));
    fireEvent.click(place.getByRole('button', { name: /VTEX sign, lit/ }));

    await waitFor(() => expect(place.getByRole('img', { name: /VTEX sign, lit/ })).toBeInTheDocument());
    expect(place.getByRole('button', { name: /office kitchen/ })).toBeInTheDocument();
  });

  it('translates the captions and keeps the chosen photo when the language changes', async () => {
    const { rerender } = renderPage(<Field content={fieldFor('en')} />);
    fireEvent.click(placeOf(/João Pessoa/).getByRole('button', { name: /office kitchen/ }));
    await waitFor(() =>
      expect(placeOf(/João Pessoa/).getByRole('img', { name: /office kitchen/ })).toBeInTheDocument(),
    );
    const chosen = placeOf(/João Pessoa/)
      .getByRole('img', { name: /office kitchen/ })
      .getAttribute('src');
    const other = fieldFor('pt-br');

    rerender(wrap(<Field content={other} />, 'pt-br'));

    const large = document.querySelector('[data-stop="joao-pessoa"] .stop-large img');
    const translated = other.stops.flatMap(({ photos }) => photos).find(({ src }) => src === chosen);
    expect(large).toHaveAttribute('src', chosen);
    expect(large).toHaveAttribute('alt', translated?.alt);
  });
});
