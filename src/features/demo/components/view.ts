import type { ComponentType } from 'react';
import type { Layout, MarkKind, Scene } from '../model/scene';

/** A screen of the cover of the page, as an address. */
export type Cover = { name: string; src: string };

/** The largest image of a `srcSet`. The demonstration goes closer than the cover, so it needs that one. */
export const largestOf = (srcSet: string) => srcSet.split(', ').at(-1)?.split(' ')[0] ?? '';

/** What the player gives to a demonstration to draw itself. */
export type ViewProps = { layout: Layout; covers: readonly Cover[] };

/**
 * A demonstration, as its folder in `scenes` exports it. It is downloaded only when its place is near the screen.
 * This is all that the player knows about a project.
 */
export type DemoModule = {
  scenes: Record<Layout, Scene>;
  /** Keys of the words of each step and of each press, in the order they happen. */
  names: { steps: readonly string[]; presses: readonly string[] };
  kind: MarkKind;
  curve?: (now: number) => number;
  /** Addresses of the states. Nothing plays until all of them are here. */
  images: readonly string[];
  /** The app and whoever uses it. The explanations and the controls belong to the player. */
  View: ComponentType<ViewProps>;
};
