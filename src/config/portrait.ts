/**
 * The portrait. To change the photo, replace the file (or the path) and run `pnpm portrait:build`.
 *
 * It expects one person in front of a plain, light wall. The wall and its shadows are removed by colour,
 * and the crop follows the head by itself.
 */
export const portrait = {
  source: 'assets/source/portrait.png',
  /** Characters per line. More columns mean smaller characters and more detail. */
  columns: { phone: 88, desktop: 128 },
  /** Characters per line inside the lens, where the face becomes sharp. */
  lensColumns: { phone: 220, desktop: 336 },
  /** Characters from empty to full. Their ink grows in even steps in Martian Mono. */
  charset: ' .:!+/zj4G&W$@',
  /** Strength of the local contrast. Raise it for photos with flat, frontal light. */
  contrast: 1,
  /** Where the lens rests, as a fraction of the portrait. This is the eye on the right. */
  focus: { x: 0.574, y: 0.368 },
  /** Public repositories whose commits can write the face. Update them with `pnpm commits:collect`. */
  commits: { account: 'valdemarvictorleitecarvalho', repositories: ['OckhamLink'] },
} as const;
