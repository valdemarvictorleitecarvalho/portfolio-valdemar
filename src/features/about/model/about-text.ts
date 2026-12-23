/** What one layer of the first screen is, and why. */
export type LayerText = { name: string; text: string };

/** The layers, from the one closest to the visitor to the one at the bottom. */
export const LAYERS = ['lens', 'face', 'drawings', 'name', 'code'] as const;

/** Name of a layer. */
export type LayerId = (typeof LAYERS)[number];

/** Everything the page about the site says in one language. */
export type AboutText = {
  title: string;
  /** Width of the title in the font of the name, divided by its size. */
  ems: number;
  lead: string;
  /** How to take the screen apart. */
  hint: string;
  /** The one of the lens has `{lens}` and `{face}`, in characters per line. */
  layers: Record<LayerId, LayerText>;
  resolution: { control: string /** With `{columns}`. */; value: string };
  numbers: {
    /** With `{script}`, `{tests}` and `{score}`. */
    sentence: string;
    /** Instead of the score when the four of them are not equal. With `{score}`, the lowest one. */
    atLeast: string;
    /** With `{date}`. */
    measured: string;
  };
  agents: { heading: string; text: string };
  read: {
    /** With one place for each link. */
    sentence: string;
    links: { code: string; spec: string; decisions: string; research: string };
  };
};
