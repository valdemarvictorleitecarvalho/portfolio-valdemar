/** Place of something on a screen, in pixels of the app: left, top, width and height. */
export type Rect = [x: number, y: number, width: number, height: number];

/** The states of an app that a demonstration goes through. Read by `pnpm demo:build`. */
export type DemoPath = {
  /** Width of the app, in its own pixels. */
  width: number;
  /** In the order they happen. One with `over` is stored as the part that changed since that other state. */
  states: { name: string; over?: string }[];
  /** Parts of a state that leave the screen by themselves. */
  pieces?: { name: string; from: string; rect: Rect }[];
};

/** What `pnpm demo:build` writes: where each image goes, and where the things that are pressed are. */
export type States<Image extends string = string, Place extends string = string> = {
  images: Record<Image, Rect>;
  places: Record<Place, Rect>;
};

/**
 * Joins what `pnpm demo:build` wrote with the addresses of the images. A state that does not exist stops the
 * demonstration while it is being written, and never in front of a visitor: the tests open all of them.
 */
export function statesOf(states: unknown, addresses: Record<string, string>) {
  const { images } = states as States;
  const files = new Map(
    Object.entries(addresses).map(([path, address]) => [path.replace(/^.*\/|\.avif$/g, ''), address]),
  );
  return {
    /** Address of every image, to wait for them. */
    addresses: [...files.values()],
    /** Image of a state, or of the part of it that a press changed, and its place. */
    stateOf(name: string): { src: string; rect: Rect } {
      const [src, rect] = [files.get(name), images[name]];
      if (!src || !rect) throw new Error(`There is no state ${name}. Run pnpm demo:build.`);
      return { src, rect };
    },
  };
}
