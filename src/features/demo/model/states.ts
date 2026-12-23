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
