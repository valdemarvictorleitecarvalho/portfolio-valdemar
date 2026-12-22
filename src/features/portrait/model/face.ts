import { portrait } from '@/config/portrait';
import { commits } from '../data/commits.generated';
import * as coarse from '../data/portrait.generated';
import { assembleCell, scramble } from './assembly';
import { ADVANCE, type Atlas, BASELINE, buildAtlas, contextOf, FONT, newCanvas, stamp } from './atlas';
import { density, glyphLevel } from './glyph';
import { type Cell, decodeGrid, type PortraitGrid } from './grid';

const MAX_PIXEL_RATIO = 2;
const PHONE = '(max-width: 639px)';
const LEVELS = portrait.charset.length;

/** Milliseconds a random character stays before changing. Slower than a frame, so it reads as typing and not noise. */
const FLICKER = 55;
/** How far above its place a character starts while the face assembles, in CSS pixels. */
const FALL = 18;
const RETYPE_TIME = 900;
/** Width of the scrambled ring where the face is being rewritten, in CSS pixels. */
const RETYPE_BAND = 46;
/** A few characters change at a time, which keeps the face alive when nothing else moves. */
const TWINKLE = { every: 110, characters: 9 };
/** Characters of the fine face drawn before giving the browser a break. */
const DETAIL_BATCH = 2500;

type Theme = 'light' | 'dark';
type Point = { x: number; y: number };

/** What the face is written with. */
export type Writing = 'characters' | 'commits';

/** One frame of the face. Positions are in CSS pixels from its top left corner. */
export type FaceMoment = {
  now: number;
  /** From 0, an empty canvas, to 1, the whole face. */
  assembly: number;
  /** From 0, the whole face, to 1, when its characters have flown away. */
  scatter: number;
  /** The visitor asked for no movement that is not an answer to them. */
  still?: boolean;
  /** Where the fine face shows through. */
  lens: (Point & { radius: number }) | null;
};

/** Draws the face on a canvas. It holds everything that depends on size and theme, so a frame stays cheap. */
export type Face = {
  /** Call it when the canvas changes size or the page changes theme. */
  prepare: (theme: Theme) => void;
  /** Whether a point is on the person and not on the empty space around. */
  covers: (point: Point) => boolean;
  /** Draws the finished face, with nothing moving. */
  drawStill: () => void;
  draw: (moment: FaceMoment) => void;
  /** Rewrites the face from a point outwards, or from its middle, and says what it is written with from now on. */
  retype: (from?: Point) => Writing;
  dispose: () => void;
};

const letBrowserBreathe = () => new Promise((resolve) => setTimeout(resolve));

/** Waits for the font, since a canvas would silently draw with another one. */
export async function createFace(canvas: HTMLCanvasElement): Promise<Face> {
  await document.fonts.load(`400 16px "${FONT}"`);
  const context = contextOf(canvas);
  const decoded = new Map<PortraitGrid, Cell[]>();
  const cellsOf = (grid: PortraitGrid) => {
    const cells = decoded.get(grid) ?? decodeGrid(grid);
    decoded.set(grid, cells);
    return cells;
  };

  let theme: Theme = 'light';
  let ratio = 1;
  let [ink, paper] = ['', ''];
  let grid = coarse.desktop;
  let cells: Cell[] = [];
  let occupied = new Set<number>();
  let atlas: Atlas;
  let silhouette = newCanvas(1, 1);
  let pages: Partial<Record<Writing, HTMLCanvasElement>> = {};
  let detail: HTMLCanvasElement | null = null;
  let detailRequested = false;
  let version = 0;

  let writing: Writing = 'characters';
  let ripple: (Point & { start: number; to: Writing }) | null = null;
  let twinkling: { cells: Cell[]; since: number } = { cells: [], since: 0 };

  const levelOf = (cell: Cell) => glyphLevel(cell.tone, theme, LEVELS);
  /** Paper under a cell. It hides whatever is behind the head. */
  const blank = (target: CanvasRenderingContext2D, { width, height }: Atlas, { x, y }: Cell) =>
    target.fillRect(x * width - 0.5, y * height - 0.5, width + 1, height + 1);
  const flicker = (cell: Cell, now: number) =>
    Math.floor(scramble(cell.x + Math.floor(now / FLICKER), cell.y) * LEVELS);

  function characters() {
    const page = newCanvas(canvas.width, canvas.height);
    const target = contextOf(page);
    target.drawImage(silhouette, 0, 0);
    for (const cell of cells)
      stamp(target, atlas, levelOf(cell), cell.x * atlas.width, cell.y * atlas.height);
    return page;
  }

  /** The same face typeset with commit messages: weight and opacity carry the tone instead of the character. */
  function commitMessages() {
    const page = newCanvas(canvas.width, canvas.height);
    const target = contextOf(page);
    const text = `${commits.join('  ')}  `;
    target.drawImage(silhouette, 0, 0);
    target.fillStyle = ink;
    target.textAlign = 'center';
    cells.forEach((cell, i) => {
      const amount = density(cell.tone, theme);
      const weight = amount > 0.66 ? 800 : amount > 0.33 ? 500 : 300;
      target.globalAlpha = Math.min(1, 0.16 + amount * 1.05);
      target.font = `${weight} ${atlas.width / ADVANCE}px "${FONT}"`;
      target.fillText(
        text[i % text.length] ?? ' ',
        (cell.x + 0.5) * atlas.width,
        (cell.y + BASELINE) * atlas.height,
      );
    });
    return page;
  }

  const builders = { characters, commits: commitMessages };
  const pageOf = (name: Writing) => {
    pages[name] ??= builders[name]();
    return pages[name];
  };

  /** Downloads and draws the fine face in small batches, after the page is already usable. */
  async function buildDetail() {
    const mine = version;
    const { fine } = await import('../data/portrait-lens.generated');
    if (mine !== version) return;
    const fineAtlas = buildAtlas(canvas.width, fine, ink);
    const page = newCanvas(canvas.width, canvas.height);
    const target = contextOf(page);
    const fineCells = cellsOf(fine);
    for (let i = 0; i < fineCells.length; i += DETAIL_BATCH) {
      await letBrowserBreathe();
      if (mine !== version) return;
      const batch = fineCells.slice(i, i + DETAIL_BATCH);
      target.fillStyle = paper;
      for (const cell of batch) blank(target, fineAtlas, cell);
      for (const cell of batch) {
        stamp(target, fineAtlas, levelOf(cell), cell.x * fineAtlas.width, cell.y * fineAtlas.height);
      }
    }
    detail = page;
  }

  function drawAssembly(now: number, progress: number) {
    context.globalAlpha = progress;
    context.drawImage(silhouette, 0, 0);
    context.globalAlpha = 1;
    for (const cell of cells) {
      const own = assembleCell(scramble(cell.x, cell.y), progress);
      if (own === 0) continue;
      const level = own < 1 ? Math.floor(flicker(cell, now) * own) : levelOf(cell);
      stamp(context, atlas, level, cell.x * atlas.width, cell.y * atlas.height - (1 - own) * FALL * ratio);
    }
  }

  /** The characters leave from the top down, each at its own moment, away from the middle and thinner. */
  function drawScatter(amount: number) {
    context.globalAlpha = Math.max(0, 1 - amount * 4);
    context.drawImage(silhouette, 0, 0);
    context.globalAlpha = 1;
    for (const cell of cells) {
      const { x, y } = cell;
      const own = amount * 1.5 - scramble(x, y) * 0.5 - (1 - y / grid.rows) * 0.12;
      if (own >= 1) continue;
      const gone = Math.max(0, own);
      const [right, down] = [x / grid.columns - 0.5, y / grid.rows - 0.5];
      const drift = gone * gone * canvas.width * 0.45;
      const level = Math.round(levelOf(cell) * (1 - gone));
      stamp(context, atlas, level, x * atlas.width + right * drift, y * atlas.height + down * drift * 0.7);
    }
  }

  function drawRipple(now: number, { x, y, start, to }: NonNullable<typeof ripple>) {
    const size = canvas.width;
    const radius = ((now - start) / RETYPE_TIME) * size * 1.25;
    context.save();
    context.beginPath();
    context.arc(x * ratio, y * ratio, radius, 0, Math.PI * 2);
    context.clip();
    context.drawImage(pageOf(to), 0, 0);
    context.restore();

    context.fillStyle = paper;
    const band = RETYPE_BAND * ratio;
    for (const cell of cells) {
      const [left, top] = [cell.x * atlas.width, cell.y * atlas.height];
      const distance = Math.hypot(left - x * ratio, top - y * ratio) - radius;
      if (distance < -band || distance > band * 0.4) continue;
      blank(context, atlas, cell);
      stamp(context, atlas, flicker(cell, now), left, top);
    }
    // The farthest corner is one diagonal away.
    if (radius > size * Math.SQRT2 + band) {
      writing = to;
      ripple = null;
    }
  }

  function drawTwinkle(now: number) {
    if (now - twinkling.since > TWINKLE.every) {
      const survivors = twinkling.cells.filter(() => Math.random() > 0.35);
      const fresh = Array.from(
        { length: TWINKLE.characters },
        () => cells[Math.floor(Math.random() * cells.length)],
      );
      twinkling = { cells: [...survivors, ...fresh.filter((cell) => cell !== undefined)], since: now };
    }
    context.fillStyle = paper;
    for (const cell of twinkling.cells) {
      const shift = scramble(cell.x, cell.y) > 0.5 ? 2 : -2;
      const level = Math.min(LEVELS - 1, Math.max(0, levelOf(cell) + shift));
      blank(context, atlas, cell);
      stamp(context, atlas, level, cell.x * atlas.width, cell.y * atlas.height);
    }
  }

  function drawLens({ x, y, radius }: NonNullable<FaceMoment['lens']>) {
    if (!detail) {
      // Asked for here, so it never competes with the assembly, and reduced motion never downloads it.
      if (!detailRequested) void buildDetail();
      detailRequested = true;
      return;
    }
    context.save();
    context.beginPath();
    context.arc(x * ratio, y * ratio, radius * ratio, 0, Math.PI * 2);
    context.clip();
    context.drawImage(detail, 0, 0);
    context.restore();
  }

  return {
    prepare(nextTheme) {
      theme = nextTheme;
      ratio = Math.min(devicePixelRatio, MAX_PIXEL_RATIO);
      const size = Math.round(canvas.clientWidth * ratio);
      if (!size) return;
      canvas.width = size;
      canvas.height = size;
      const styles = getComputedStyle(canvas);
      ink = styles.getPropertyValue('--ink').trim();
      paper = styles.getPropertyValue('--paper').trim();
      grid = matchMedia(PHONE).matches ? coarse.phone : coarse.desktop;
      cells = cellsOf(grid);
      occupied = new Set(cells.map(({ x, y }) => y * grid.columns + x));
      atlas = buildAtlas(size, grid, ink);
      silhouette = newCanvas(size, size);
      const target = contextOf(silhouette);
      target.fillStyle = paper;
      for (const cell of cells) blank(target, atlas, cell);
      pages = {};
      twinkling = { cells: [], since: 0 };
      // An unfinished fine face of the old size or theme is thrown away, and the next frame asks for a new one.
      version++;
      detail = null;
      detailRequested = false;
    },
    covers({ x, y }) {
      const [column, row] = [x / canvas.clientWidth, y / canvas.clientHeight].map((at, i) =>
        Math.floor(at * (i ? grid.rows : grid.columns)),
      );
      if (column === undefined || row === undefined || column < 0 || column >= grid.columns) return false;
      return occupied.has(row * grid.columns + column);
    },
    drawStill() {
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(pageOf(writing), 0, 0);
    },
    draw({ now, assembly, scatter, lens, still = false }) {
      context.clearRect(0, 0, canvas.width, canvas.height);
      if (assembly < 1) return drawAssembly(now, assembly);
      if (scatter > 0) return drawScatter(scatter);
      context.drawImage(pageOf(writing), 0, 0);
      if (ripple) drawRipple(now, ripple);
      else if (writing === 'characters' && !still) drawTwinkle(now);
      if (lens) drawLens(lens);
    },
    retype(from) {
      const { x, y } = from ?? { x: canvas.clientWidth / 2, y: canvas.clientHeight / 2 };
      const to = (ripple?.to ?? writing) === 'characters' ? 'commits' : 'characters';
      if (ripple) writing = ripple.to;
      ripple = { x, y, to, start: performance.now() };
      return to;
    },
    dispose() {
      version++;
    },
  };
}
