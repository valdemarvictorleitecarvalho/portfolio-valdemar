import { act, render, screen } from '@testing-library/react';
import { type ComponentType, createContext, useContext, useState } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { later, whenNear } from './later';

const Hello = ({ name }: { name: string }) => <p>Hello, {name}</p>;

const Buttons = () => (
  <section id="hello">
    <button type="button">one</button>
    <button type="button">two</button>
  </section>
);

/** Stands for the address of the page, which the header and the footer read. */
const Place = createContext('top');
const Where = () => <p>{useContext(Place)}</p>;
let go: (place: string) => void = () => {};

function Page({ Part }: Readonly<{ Part: ComponentType<{ name: string }> }>) {
  const [place, setPlace] = useState('top');
  go = setPlace;
  return (
    <Place value={place}>
      <Where />
      <Part name="you" />
    </Place>
  );
}

/** An observer that reports when the test says so. */
function watch() {
  let report: (near: boolean) => void = () => {};
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: IntersectionObserverCallback) {
        report = (near) =>
          callback(
            [{ isIntersecting: near } as IntersectionObserverEntry],
            this as unknown as IntersectionObserver,
          );
      }
      observe() {}
      disconnect() {}
    },
  );
  return (near: boolean) => report(near);
}

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

describe('whenNear', () => {
  it('waits until the part is near', async () => {
    const report = watch();
    document.body.innerHTML = '<section id="part"></section>';
    const done = vi.fn();
    whenNear('part').then(done);

    report(false);
    await Promise.resolve();
    expect(done).not.toHaveBeenCalled();
    report(true);
    await Promise.resolve();
    expect(done).toHaveBeenCalled();
  });

  it('does not wait when the keyboard arrives first', async () => {
    watch();
    document.body.innerHTML = '<section id="part"><button>x</button></section>';
    const near = whenNear('part');
    document.querySelector('button')?.focus();

    await expect(near).resolves.toBeUndefined();
  });
});

describe('later', () => {
  it('shows a part that nobody drew yet as soon as its code arrives', async () => {
    const Part = later('hello', async () => Hello);
    await act(async () => render(<Part name="you" />));

    expect(await screen.findByText('Hello, you')).toBeInTheDocument();
  });

  it('is there at once when it was asked for before', async () => {
    const Part = later('hello', async () => Hello);
    await Part.preload();
    render(<Part name="you" />);

    expect(screen.getByText('Hello, you')).toBeInTheDocument();
  });
});

describe('a part that the keyboard reached before its code', () => {
  it('keeps the focus on the same place after it is drawn again', async () => {
    watch();
    const Part = later('hello', async () => Buttons);
    const host = document.body.appendChild(document.createElement('div'));
    host.innerHTML = `<div class="contents">${'<section id="hello"><button type="button">one</button><button type="button">two</button></section>'}</div>`;
    await act(async () => hydrateRoot(host, <Part />));

    await act(async () => screen.getByText('two').focus());

    expect(screen.getByText('two')).toHaveFocus();
  });
});

describe('a prerendered part whose code has not arrived', () => {
  it('stays on the page when what is around it changes, as a link to a part does', async () => {
    watch();
    const Part = later('hello', () => new Promise<typeof Hello>(() => {}));
    const host = document.body.appendChild(document.createElement('div'));
    // What the build writes: the same page, with the part already drawn.
    host.innerHTML = '<p>top</p><div class="contents"><section id="hello">Hello, you</section></div>';

    await act(async () => hydrateRoot(host, <Page Part={Part} />));
    await act(async () => go('contact'));

    expect(host).toHaveTextContent('contactHello, you');
  });
});
