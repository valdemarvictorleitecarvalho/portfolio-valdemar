import { portrait } from '@/config/portrait';
import { loadFonts } from '@/shared/lib/fonts';
import { commits } from '../data/commits.generated';
import * as coarse from '../data/portrait.generated';
import { assembleCell, scramble } from './assembly';
import { ADVANCE, type Atlas, BASELINE, buildAtlas, contextOf, FONT, newCanvas, stamp } from './atlas';
import { createDust, type Dust } from './dust';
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
const DETAIL_BATCH = 900;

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

/** How long after the finer face did not arrive it can be asked for again, in milliseconds. */
const DETAIL_RETRY = 5000;

/** The heavier weights of the letters of a commit, with the amount of ink above which each one is used. */
const WEIGHTS = [
  [0.66, 800],
  [0.33, 500],
] as const;

const letBrowserBreathe = () => new Promise((resolve) => setTimeout(resolve));

/** Waits for the font, since a canvas would silently draw with another one. */
export async function createFace(canvas: HTMLCanvasElement): Promise<Face> {
  await loadFonts(`400 16px "${FONT}"`);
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
  /** Made the first time that the characters move, and `null` where the browser does not allow it. */
  let dust: Dust | null | undefined;
  let pages: Partial<Record<Writing, HTMLCanvasElement>> = {};
  /** The finished face while it is being prepared, and how many of its characters are there. */
  let draft: { page: HTMLCanvasElement; done: number } | null = null;
  let detail: HTMLCanvasElement | null = null;
  let detailRequested = false;
  let version = 0;

  let writing: Writing = 'characters';
  let ripple: (Point & { start: number; to: Writing }) | null = null;
  let twinkling: { cells: Cell[]; since: number } = { cells: [], since: 0 };
  /** What is on the canvas, in words. A frame that would give the same picture is not drawn. */
  let shown = '';

  const levelOf = (cell: Cell) => glyphLevel(cell.tone, theme, LEVELS);
  /** Paper under a cell. It hides whatever is behind the head. */
  const blank = (target: CanvasRenderingContext2D, { width, height }: Atlas, { x, y }: Cell) =>
    target.fillRect(x * width - 0.5, y * height - 0.5, width + 1, height + 1);
  const flicker = (cell: Cell, now: number) =>
    Math.floor(scramble(cell.x + Math.floor(now / FLICKER), cell.y) * LEVELS);

  /**
   * The finished face. While it assembles only a share of it is asked for in each frame, so the last frame does not
   * have to draw everything at once.
   */
  function characters(share = 1) {
    if (!draft) {
      draft = { page: newCanvas(canvas.width, canvas.height), done: 0 };
      contextOf(draft.page).drawImage(silhouette, 0, 0);
    }
    const target = contextOf(draft.page);
    const until = Math.ceil(cells.length * share);
    for (const cell of cells.slice(draft.done, until))
      stamp(target, atlas, levelOf(cell), cell.x * atlas.width, cell.y * atlas.height);
    draft.done = Math.max(draft.done, until);
    return draft.page;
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
      const weight = WEIGHTS.find(([above]) => amount > above)?.[1] ?? 300;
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

  const builders = { characters: () => characters(), commits: commitMessages };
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
    // All the paper before any character. Paper that came later would cut the edge of the characters next to it.
    const paint = [
      (cell: Cell) => blank(target, fineAtlas, cell),
      (cell: Cell) =>
        stamp(target, fineAtlas, levelOf(cell), cell.x * fineAtlas.width, cell.y * fineAtlas.height),
    ];
    target.fillStyle = paper;
    for (const part of paint) {
      for (let i = 0; i < fineCells.length; i += DETAIL_BATCH) {
        await letBrowserBreathe();
        if (mine !== version) return;
        fineCells.slice(i, i + DETAIL_BATCH).forEach(part);
      }
    }
    detail = page;
  }

  /** Draws many characters that move, whatever the browser allows. */
  function drawLoose(each: (put: Dust['put']) => void) {
    if (dust === undefined) dust = createDust(canvas.width, atlas);
    if (!dust) return each((level, x, y) => stamp(context, atlas, level, x, y));
    dust.clear();
    each(dust.put);
    dust.drawOn(context);
  }

  function drawAssembly(now: number, progress: number) {
    characters(progress);
    context.globalAlpha = progress;
    context.drawImage(silhouette, 0, 0);
    context.globalAlpha = 1;
    drawLoose((put) => {
      for (const cell of cells) {
        const own = assembleCell(scramble(cell.x, cell.y), progress);
        if (own === 0) continue;
        const level = own < 1 ? Math.floor(flicker(cell, now) * own) : levelOf(cell);
        put(level, cell.x * atlas.width, cell.y * atlas.height - (1 - own) * FALL * ratio);
      }
    });
  }

  /** The characters leave from the top down, each at its own moment, away from the middle and thinner. */
  function drawScatter(amount: number) {
    context.globalAlpha = Math.max(0, 1 - amount * 4);
    context.drawImage(silhouette, 0, 0);
    context.globalAlpha = 1;
    drawLoose((put) => {
      for (const cell of cells) {
        const { x, y } = cell;
        const own = amount * 1.5 - scramble(x, y) * 0.5 - (1 - y / grid.rows) * 0.12;
        if (own >= 1) continue;
        const gone = Math.max(0, own);
        const [right, down] = [x / grid.columns - 0.5, y / grid.rows - 0.5];
        const drift = gone * gone * canvas.width * 0.45;
        const level = Math.round(levelOf(cell) * (1 - gone));
        put(level, x * atlas.width + right * drift, y * atlas.height + down * drift * 0.7);
      }
    });
  }

  function drawRipple(now: number, { x, y, start, to }: NonNullable<typeof ripple>) {
    const size = canvas.width;
    // The frame can carry a time from just before the click.
    const radius = Math.max(0, (now - start) / RETYPE_TIME) * size * 1.25;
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

  function changeTwinkle(now: number) {
    if (now - twinkling.since > TWINKLE.every) {
      const survivors = twinkling.cells.filter(() => Math.random() > 0.35);
      const fresh = Array.from(
        { length: TWINKLE.characters },
        () => cells[Math.floor(Math.random() * cells.length)],
      );
      twinkling = { cells: [...survivors, ...fresh.filter((cell) => cell !== undefined)], since: now };
    }
  }

  function drawTwinkle() {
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
      if (!detailRequested) {
        // Without it the lens shows nothing finer. It is asked for again a while later, not on every frame.
        buildDetail().catch(() => setTimeout(() => (detailRequested = false), DETAIL_RETRY));
      }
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
      dust = undefined;
      silhouette = newCanvas(size, size);
      const target = contextOf(silhouette);
      target.fillStyle = paper;
      for (const cell of cells) blank(target, atlas, cell);
      pages = {};
      draft = null;
      shown = '';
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
      shown = '';
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(pageOf(writing), 0, 0);
    },
    draw({ now, assembly, scatter, lens, still = false }) {
      const twinkles = writing === 'characters' && !still && !ripple;
      if (assembly < 1 || scatter > 0 || ripple) shown = '';
      else {
        if (twinkles) changeTwinkle(now);
        // A move of a twentieth of a pixel cannot be seen, and the lens takes forever to stop completely.
        const place = lens && [lens.x, lens.y, lens.radius].map((side) => Math.round(side * 20));
        const next = `${writing} ${twinkles && twinkling.since} ${place} ${Boolean(detail)}`;
        if (next === shown) return;
        shown = next;
      }
      context.clearRect(0, 0, canvas.width, canvas.height);
      if (assembly < 1) return drawAssembly(now, assembly);
      if (scatter > 0) return drawScatter(scatter);
      context.drawImage(pageOf(writing), 0, 0);
      if (ripple) drawRipple(now, ripple);
      else if (twinkles) drawTwinkle();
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
