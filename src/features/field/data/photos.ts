/** A part of a photo, as fractions of what is published: left, top, width and height. */
export type Area = readonly [left: number, top: number, width: number, height: number];

/** How one original becomes a published photo, and what has to be hidden in it. */
export type PhotoSource = {
  /** Name in the folder given to `pnpm photos:build`. The originals are not in the repository. */
  file: string;
  /** Top left corner and width of what is published, in pixels of the file. Every photo is 4 wide by 3 high. */
  crop: readonly [left: number, top: number, width: number];
  /** Just above the head of Valdemar, as fractions, when he is not alone. */
  me?: readonly [x: number, y: number];
  /** Addresses, names and codes on a screen that was photographed. */
  blur?: readonly Area[];
};

/** Every photo of the section. Whoever appears in them agreed to it. */
export const photos = {
  campus: { file: 'cm.png', crop: [100, 0, 1010], me: [0.44, 0.225] },
  usp: { file: 'valdemarusp.jpeg', crop: [0, 740, 902], me: [0.755, 0.475] },
  claro: { file: 'clarohq.png', crop: [0, 0, 1200] },
  coding: { file: 'coding.png', crop: [150, 0, 700] },
  talk: {
    file: 'valdemarmicrofone.png',
    crop: [0, 720, 3024],
    blur: [
      [0.28, 0.23, 0.13, 0.085],
      [0.36, 0.285, 0.12, 0.065],
      [0.55, 0.205, 0.075, 0.07],
      [0.28, 0.785, 0.05, 0.035],
    ],
  },
  team: { file: 'vtexteamjoaopessoa.jpeg', crop: [0, 1500, 3024], me: [0.773, 0.225] },
  kitchen: { file: 'vtexkitchen.jpeg', crop: [0, 1100, 3024], me: [0.425, 0.165] },
  shoreline: {
    file: 'vtexjoaopessoacomune2.jpeg',
    crop: [0, 0, 1600],
    blur: [
      [0.503, 0.293, 0.16, 0.036],
      [0.493, 0.53, 0.06, 0.028],
    ],
  },
  sea: { file: 'vtexjoaopessoaofficesea.png', crop: [0, 900, 3024] },
  sign: { file: 'vtexhqjoaopessoalogo.jpeg', crop: [0, 1000, 3024] },
} satisfies Record<string, PhotoSource>;

/** Taken from the list, so a stop cannot ask for a photo that does not exist. */
export type PhotoName = keyof typeof photos;

/** Widths of each published photo, in pixels: small, on a phone, and large on a sharp screen. */
export const PHOTO_WIDTHS = [360, 720, 1200] as const;
