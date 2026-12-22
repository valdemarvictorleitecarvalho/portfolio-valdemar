import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(cleanup);

// jsdom has no matchMedia. Tests that care about a query stub it themselves.
window.matchMedia ??= (query) =>
  Object.assign(new EventTarget(), { matches: false, media: query }) as unknown as MediaQueryList;

// jsdom has no fonts and cannot draw. Waiting forever for the font keeps the canvas blank here,
// and the drawing itself is tested in a real browser (e2e/portrait.spec.ts).
Object.defineProperty(document, 'fonts', { value: { load: () => new Promise(() => {}) } });

// jsdom lays nothing out, so there is never a new size to report and nothing comes into view.
class QuietObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Object.assign(window, { ResizeObserver: QuietObserver, IntersectionObserver: QuietObserver });

// jsdom does not animate. The end of an animation is always the state that React already rendered.
Element.prototype.animate ??= () => ({ cancel() {} }) as Animation;
// It also has no modal dialogs, only the element.
HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement) {
  this.open = true;
};
HTMLDialogElement.prototype.close ??= function close(this: HTMLDialogElement) {
  this.open = false;
  this.dispatchEvent(new Event('close'));
};
