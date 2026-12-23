import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { later, whenNear } from './later';

const Hello = ({ name }: { name: string }) => <p>Hello, {name}</p>;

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
