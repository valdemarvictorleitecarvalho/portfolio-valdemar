import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { orbitPath, type SheetPose, stageGeometry } from './orbit';
import { areaOf, drawOrbit, findSheets, placeSheet, type SheetMoment, warmUp } from './sheet-view';

function stageWith(...sheets: string[]) {
  const stage = document.createElement('div');
  stage.innerHTML = sheets.join('');
  return stage;
}

const sheetHtml = (project: number, screen: number, width: number, height: number) => `
  <a class="sheet" data-project="${project}" data-screen="${screen}" data-drawing="drawing-${screen}.svg">
    <div class="sheet-real"><img width="${width}" height="${height}" srcset="real-${screen}.webp 800w"></div>
    <div class="sheet-zoom"><img></div>
    <div class="sheet-pen"></div>
  </a>`;

function oneSheet(width = 1600, height = 1000) {
  const [sheet] = findSheets(stageWith(sheetHtml(0, 0, width, height)));
  if (!sheet) throw new Error('no sheet');
  return sheet;
}

const pose: SheetPose & { opacity: number } = {
  x: 0,
  y: 0,
  z: 0,
  turn: 0,
  roll: 0,
  width: 200,
  opacity: 1,
};

const moment = (changes: Partial<SheetMoment> = {}): SheetMoment => ({
  pose,
  slot: 0,
  inFront: true,
  onStage: false,
  orbitWidth: 200,
  stageWidth: 800,
  lens: { x: 5000, y: 5000 },
  radius: 50,
  reveal: 0,
  ...changes,
});

describe('findSheets', () => {
  it('reads each sheet in document order, with its ratio', () => {
    const found = findSheets(stageWith(sheetHtml(2, 1, 1600, 1000), sheetHtml(3, 0, 390, 844)));

    expect(found.map(({ project, screen, upright }) => [project, screen, upright])).toEqual([
      [2, 1, false],
      [3, 0, true],
    ]);
    expect(found[0]?.ratio).toBeCloseTo(1.6);
    expect(found[0]?.layout).toBe(0);
  });

  it('leaves out a sheet that lacks one of its parts', () => {
    const stage = stageWith(
      '<a class="sheet"><div class="sheet-real"><img></div><div class="sheet-pen"></div></a>',
    );

    expect(findSheets(stage)).toEqual([]);
  });
});

describe('placeSheet', () => {
  it('paints a sheet in orbit a little larger than its nominal width', () => {
    const sheet = oneSheet();

    placeSheet(sheet, moment());

    expect(sheet.layout).toBe(230);
    expect(sheet.root.style.getPropertyValue('--sheet-width')).toBe('230px');
    expect(sheet.root.dataset.size).toBe('orbit');
    expect(sheet.image.sizes).toBe('230px');
    expect(sheet.root.style.transform).toContain('scale(0.869565)');
  });

  it('paints it at the width of the stage once it is on stage', () => {
    const sheet = oneSheet();

    placeSheet(sheet, moment({ onStage: true, pose: { ...pose, width: 800 } }));

    expect(sheet.layout).toBe(800);
    expect(sheet.root.dataset.size).toBe('stage');
  });

  it('keeps the large picture while the sheet is still shrinking', () => {
    const sheet = oneSheet();
    placeSheet(sheet, moment({ onStage: true, pose: { ...pose, width: 800 } }));

    placeSheet(sheet, moment({ pose: { ...pose, width: 500 } }));

    expect(sheet.layout).toBe(800);
  });

  it.each([
    ['on stage', { onStage: true, inFront: true }, '7'],
    ['in front of the head', { onStage: false, inFront: true }, '5'],
    ['behind the head', { onStage: false, inFront: false }, '2'],
  ])('takes the layer of a sheet %s', (_, changes, layer) => {
    const sheet = oneSheet();

    placeSheet(sheet, moment(changes));

    expect(sheet.root.style.zIndex).toBe(layer);
  });

  it('keeps a faint sheet in the page for the keyboard, but out of reach of the pointer', () => {
    const sheet = oneSheet();

    placeSheet(sheet, moment({ pose: { ...pose, opacity: 0.2 } }));

    expect(sheet.root.style.opacity).toBe('0.2');
    expect(sheet.root.style.visibility).toBe('visible');
    expect(sheet.root.style.pointerEvents).toBe('none');
  });

  it('keeps the lens closed away from the sheet, and opens it over the sheet', () => {
    const sheet = oneSheet();

    placeSheet(sheet, moment());
    expect(sheet.real.style.clipPath).toBe('circle(0px)');

    placeSheet(sheet, moment({ lens: { x: 0, y: 0 } }));
    expect(sheet.real.style.clipPath).toMatch(/^ellipse\(.+ at 115px 71\.875px\)$/);
  });

  it('shows the real screen up to the pen while it is being drawn', () => {
    const sheet = oneSheet();

    placeSheet(sheet, moment({ reveal: 0.25 }));

    expect(sheet.real.style.clipPath).toBe('inset(0px 75% 0px 0px)');
    expect(sheet.pen.style.opacity).toBe('1');
    expect(sheet.pen.style.transform).toBe('translateX(57.5px)');
    expect(sheet.zoom.style.visibility).toBe('hidden');
  });

  it('magnifies a finished screen under the lens, with the same files as the screen', () => {
    const sheet = oneSheet();

    placeSheet(sheet, moment({ reveal: 1, lens: { x: 0, y: 0 } }));

    expect(sheet.real.style.clipPath).toBe('none');
    expect(sheet.pen.style.opacity).toBe('0');
    expect(sheet.zoom.style.visibility).toBe('visible');
    expect(sheet.zoom.style.clipPath).toMatch(/^ellipse/);
    expect(sheet.zoomImage.sizes).toBe('437px');
    expect(sheet.zoomImage.getAttribute('srcset')).toBe('real-0.webp 800w');
    expect(sheet.zoomImage.style.transform).toBe('scale(1.9)');
  });
});

describe('drawOrbit', () => {
  const stage = () =>
    stageWith(`
      <svg data-orbit="back"><path></path></svg>
      <svg data-orbit="front"><path></path></svg>
      <svg data-orbit="note"><path></path><text><textPath></textPath></text></svg>`);
  const paths = (root: Element) => [...root.querySelectorAll('path')].map((path) => path.getAttribute('d'));

  it.each([
    ['wide', 1440, 900, 0.125, '46%', 'start'],
    ['narrow', 390, 844, 0.07, '50%', 'middle'],
  ])('draws both halves and places the note on a %s stage', (_, width, height, further, offset, anchor) => {
    const geometry = stageGeometry(width, height);
    const root = stage();

    drawOrbit(root, geometry);

    expect(paths(root)).toEqual([
      orbitPath(geometry, 'back'),
      orbitPath(geometry, 'front'),
      orbitPath(geometry, 'front', height * further),
    ]);
    expect(root.querySelector('textPath')?.getAttribute('startOffset')).toBe(offset);
    expect(root.querySelector('textPath')?.getAttribute('text-anchor')).toBe(anchor);
  });
});

describe('areaOf', () => {
  const at = (left: number, top: number, width: number, height: number) => {
    const element = document.createElement('div');
    element.getBoundingClientRect = () => ({ left, top, width, height }) as DOMRect;
    return element;
  };

  it('measures from the middle of the stage', () => {
    expect(areaOf(at(100, 50, 200, 100), at(0, 0, 1000, 600))).toEqual({
      x: -300,
      y: -200,
      halfWidth: 100,
      halfHeight: 50,
    });
  });

  it('has no area for an element that is not there', () => {
    expect(areaOf(null, at(0, 0, 10, 10))).toBeNull();
  });
});

describe('warmUp', () => {
  let asked: HTMLImageElement[] = [];

  beforeEach(() => {
    asked = [];
    vi.useFakeTimers();
    vi.stubGlobal(
      'Image',
      class {
        constructor() {
          const image = document.createElement('img');
          image.decode = () => Promise.resolve();
          asked.push(image);
          // biome-ignore lint/correctness/noConstructorReturn: stands in for the image of the browser
          return image;
        }
      },
    );
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  const sheets = () => findSheets(stageWith(sheetHtml(0, 1, 16, 10), sheetHtml(0, 0, 16, 10)));

  it('asks for one sheet at a time, first screens first, at the width it will have', async () => {
    warmUp(sheets(), () => 640.4, new AbortController().signal);
    expect(asked).toHaveLength(0);

    await vi.advanceTimersByTimeAsync(200);
    const [real, drawing] = asked;
    expect(asked).toHaveLength(2);
    expect(real?.sizes).toBe('641px');
    expect(real?.getAttribute('srcset')).toBe('real-0.webp 800w');
    expect(drawing?.getAttribute('src')).toBe('drawing-0.svg');

    await vi.advanceTimersByTimeAsync(200);
    expect(asked).toHaveLength(4);
    expect(asked[3]?.getAttribute('src')).toBe('drawing-1.svg');
  });

  it('asks for nothing after it is aborted', async () => {
    const abort = new AbortController();
    warmUp(sheets(), () => 640, abort.signal);
    abort.abort();

    await vi.advanceTimersByTimeAsync(1000);

    expect(asked).toHaveLength(0);
  });
});
