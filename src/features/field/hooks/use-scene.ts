import { type RefObject, useEffect } from 'react';
import { type Letter, loadLetters, writeLetters } from '@/features/portrait';
import { subscribeToTheme } from '@/features/theme';
import { watchPixelRatio } from '@/shared/lib/pixel-ratio';
import type * as Pieces from '../data/map.generated';
import { places } from '../data/places';
import { crossedBy, decodeMap, type MapGrid, placeOn, type State } from '../model/map';
import { FINISHED, imagined, type Moment, momentOf } from '../model/moments';
import { scramble } from '../model/scramble';

/** The map is beside the places. Otherwise they come after it. */
const BESIDE = '(width >= 1024px)';
/** Where characters are still being chosen, around what is already written, in pixels. */
const EDGE = 56;

type Options = {
  root: RefObject<HTMLElement | null>;
  pieces: typeof Pieces | null;
  reducedMotion: boolean;
  /** Kilometres of each trip, and how the language writes them. */
  trips: { near: number; far: number };
  write: (kilometres: number) => string;
  /** Language of the page. A new one writes the numbers again. */
  lang: string;
};

const lettersOf = (grid: MapGrid, only?: (state: State) => boolean): Letter[] =>
  decodeMap(grid)
    .filter(({ state }) => !only || only(state))
    .map(({ x, y, state }) => ({ x, y, letter: state[x % 2] ?? '' }));

/**
 * Draws the map and ties it to the scroll. The three layers of characters are drawn once for each size and theme.
 * While the visitor scrolls only their edges, the lens and the lines change, straight on the elements, so React does
 * not render and nothing is drawn again. The exception is a state that the line has just reached.
 */
export function useScene({ root, pieces, reducedMotion, trips, write, lang }: Options) {
  // biome-ignore lint/correctness/useExhaustiveDependencies: the trips are the ones of the page, and `write` follows `lang`
  useEffect(() => {
    const section = root.current;
    const find = <T extends HTMLElement>(name: string) => section?.querySelector<T>(`.field-${name}`);
    const [scene, map, title, lead] = [find('scene'), find('map'), find('title'), find('lead')];
    if (!section || !scene || !map || !title) return;
    const roomElements = [...section.querySelectorAll<HTMLElement>('.field-room')];
    const beside = matchMedia(BESIDE);
    const layer = (name: string) => find<HTMLCanvasElement>(name);
    const [land, edge, dark, glass] = [layer('land'), layer('edge'), layer('dark'), layer('glass')];
    const [lens, ring, near, far, end] = [find('lens'), find('ring'), find('near'), find('far'), find('end')];
    const counters = { near: find('near-km'), far: find('far-km') };

    let grid: MapGrid | null = null;
    let crossed: ReturnType<typeof crossedBy> = [];
    let [from, to] = [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ];
    /** A narrow map has fewer characters, or they would be too small to be letters. */
    const choose = () => {
      const next = pieces && (beside.matches ? pieces.desktop : pieces.phone);
      if (!next || next === grid) return;
      grid = next;
      crossed = crossedBy(grid, places.home, places['sao-paulo']);
      [from, to] = [placeOn(grid, places.home), placeOn(grid, places['sao-paulo'])];
    };
    let box = { width: 0, height: 0, reach: 0 };
    let reached = -1;
    let small = 1;
    let start = 0;
    let waiting = 0;

    const colours = () => {
      const styles = getComputedStyle(map);
      const colour = (name: string) => styles.getPropertyValue(`--${name}`).trim();
      return {
        ink: colour('ink'),
        control: colour('control'),
        paper: colour('paper'),
        red: colour('redline'),
      };
    };

    /** The states behind the end of the line. Home is dark from the start. */
    const darken = (count: number) => {
      if (!grid || !dark || count === reached) return;
      reached = count;
      const states = new Set(crossed.slice(0, count).map(({ state }) => state));
      const { ink, paper } = colours();
      writeLetters(
        dark,
        grid,
        lettersOf(grid, (state) => states.has(state)),
        { ink, paper, weight: 800 },
      );
    };

    const paint = ({ settled, written, lens: open, near: first, far: second }: Moment) => {
      title.style.transform = `translateY(${-start * settled}px) scale(${1 + (small - 1) * settled})`;
      if (lead) lead.style.opacity = `${1 - Math.min(1, settled * 3)}`;
      const centre = `${from.x * 100}% ${from.y * 100}%`;
      const radius = written * (box.reach + EDGE);
      if (edge) edge.style.clipPath = written < 1 ? `circle(${radius}px at ${centre})` : 'circle(0)';
      if (land)
        land.style.clipPath = written < 1 ? `circle(${Math.max(0, radius - EDGE)}px at ${centre})` : 'none';
      map.style.setProperty('--shown', written > 0.04 ? '1' : '0');
      if (written > 0.04) darken(crossed.filter(({ at }) => at === 0 || (second > 0 && at <= second)).length);
      else if (dark) dark.style.opacity = '0';
      if (dark && written > 0.04) dark.style.opacity = '1';

      if (lens) lens.style.clipPath = `circle(${open * 50}%)`;
      if (ring) ring.style.transform = `scale(${open})`;
      if (near) near.style.transform = `rotate(var(--turn)) scaleX(${first})`;
      const [across, down] = [(to.x - from.x) * box.width * second, (to.y - from.y) * box.height * second];
      if (far) far.style.transform = `rotate(var(--turn)) scaleX(${second})`;
      if (end) {
        end.style.transform = `translate(${across}px, ${down}px)`;
        end.style.opacity = second > 0 ? '1' : '0';
      }
      const [a, b] = [write(trips.near * first), write(trips.far * second)];
      if (counters.near && counters.near.textContent !== a) counters.near.textContent = a;
      if (counters.far && counters.far.textContent !== b) counters.far.textContent = b;
      section.toggleAttribute('data-arrived', second === 1);
    };

    const update = () => {
      if (reducedMotion) return paint(FINISHED);
      const { top } = scene.parentElement?.getBoundingClientRect() ?? { top: 0 };
      const [first, second] = roomElements.map((room) => room.getBoundingClientRect());
      const viewport = innerHeight;
      const rooms = beside.matches && first && second ? { first, second } : imagined(top, viewport);
      paint(momentOf({ viewport, top, ...rooms }));
    };

    /** Characters are drawn in the size of the box, one layer in each task. */
    const prepare = () => {
      choose();
      const { width, height } = map.getBoundingClientRect();
      const corners = [0, 1].flatMap((x) =>
        [0, 1].map((y) => Math.hypot((x - from.x) * width, (y - from.y) * height)),
      );
      box = { width, height, reach: Math.max(...corners) };
      const [dx, dy] = [(to.x - from.x) * width, (to.y - from.y) * height];
      map.style.setProperty('--turn', `${Math.atan2(dy, dx)}rad`);
      map.style.setProperty('--trip', `${Math.hypot(dx, dy)}px`);
      const styles = getComputedStyle(title);
      // In its corner the name is never wider than the map, or it would go under the photos.
      const size = Number.parseFloat(styles.fontSize);
      const room = beside.matches ? width : scene.clientWidth;
      const corner = Math.min(
        Number.parseFloat(styles.getPropertyValue('--small')),
        room / Number.parseFloat(styles.getPropertyValue('--ems')),
      );
      small = Math.min(1, corner / size) || 1;
      start = title.offsetTop - Number.parseFloat(styles.getPropertyValue('--corner')) || 0;
      update();
      if (!pieces || !grid) return;
      const shape = grid;
      const { ink, control, paper, red } = colours();
      const layers = [
        () => land && writeLetters(land, shape, lettersOf(shape), { ink: control, paper, weight: 300 }),
        () => {
          reached = -1;
          update();
        },
        () =>
          edge &&
          writeLetters(
            edge,
            shape,
            lettersOf(shape).map((cell) => ({ ...cell, letter: scramble(cell.x, cell.y) })),
            { ink: red, paper, weight: 400 },
          ),
        () => {
          if (!glass) return;
          const own = lettersOf(pieces.paraiba);
          writeLetters(glass, pieces.paraiba, own, { ink: control, weight: 300 });
        },
        () => {
          const front = layer('glass-dark');
          const own = lettersOf(pieces.paraiba, (state) => state === 'PB');
          if (front) writeLetters(front, pieces.paraiba, own, { ink, paper, weight: 700 });
        },
      ];
      const next = () => {
        layers.shift()?.();
        if (layers.length) waiting = window.setTimeout(next);
      };
      clearTimeout(waiting);
      waiting = window.setTimeout(next);
    };

    let gone = false;
    const resize = new ResizeObserver(prepare);
    loadLetters(300, 400, 700, 800).then(() => {
      if (gone) return;
      resize.observe(map);
      resize.observe(title);
    });
    // Browsers send one scroll event in each frame, so there is no loop.
    addEventListener('scroll', update, { passive: true });
    const stop = subscribeToTheme(prepare);
    const unwatch = watchPixelRatio(prepare);
    update();
    return () => {
      gone = true;
      clearTimeout(waiting);
      resize.disconnect();
      removeEventListener('scroll', update);
      stop();
      unwatch();
    };
  }, [root, pieces, reducedMotion, lang]);
}
