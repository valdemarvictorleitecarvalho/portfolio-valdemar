/**
 * What the stage shows at a scroll position. Everything is measured in screens: 1 is one full screen of scroll.
 * It is a pure function, so the same position always gives the same picture, in both directions.
 */
export type Scene = {
  /** From 0, projects in orbit, to 1, one project at a time in the middle. */
  staged: number;
  /** Project in the middle. A fraction means that one is leaving and the next is arriving. */
  focus: number;
  /** Opacity of the introduction. */
  intro: number;
  /** How much of each drawing has become the real screen. */
  reveal: number[];
  /** Opacity of the text of each project. */
  text: number[];
};

/** Scroll until the first project is in place. After it, each project takes one screen. */
const ARRIVAL = 1;
/** Part of each screen in which the project stands still. The rest brings the next one. */
const HOLD = 0.62;
/** The pen starts before the project stops, and finishes shortly after. */
const PEN = { early: 0.28, length: 0.5 };
/** The text leaves before the next project moves in, and the next text arrives after it. */
const TEXT = { arrives: 0.22, arrivalSpeed: 6, leaves: 0.68, exitSpeed: 8 };
/** Scroll left on the last project before the stage leaves. */
const FAREWELL = 0.4;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Eases both ends of a movement between 0 and 1. */
export const smooth = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

/** Scroll position where a project is in the middle and finished. Links to a project go here. */
export const stopOf = (project: number) => ARRIVAL + project + 0.3;

/** Scroll distance from the first to the last picture of the stage. */
export const trackLength = (projects: number) => ARRIVAL + projects - 1 + FAREWELL + 0.6;

/** The picture at a scroll position, from 0 to `trackLength`. */
export function sceneAt(scroll: number, projects: number): Scene {
  const list = Array.from({ length: projects }, (_, i) => scroll - ARRIVAL - i);
  const last = projects - 1;
  const travelled = Math.max(0, scroll - ARRIVAL);
  const current = Math.min(last, Math.floor(travelled));
  const leaving = current < last ? smooth((travelled - current - HOLD) / (1 - HOLD)) : 0;
  return {
    staged: smooth(scroll / 0.92),
    focus: current + leaving,
    intro: clamp(1 - scroll * 3.2),
    reveal: list.map((since) => clamp((since + PEN.early) / PEN.length)),
    text: list.map((since, i) => {
      if (since < 0) return clamp((since + TEXT.arrives) * TEXT.arrivalSpeed);
      return i === last ? 1 : clamp((TEXT.leaves - since) * TEXT.exitSpeed);
    }),
  };
}

/**
 * How far the closing scene is, by how much of a screen is left until it fills the window. The face comes back
 * first, and the projects follow it into the orbit.
 */
export function gathering(left: number): { scatter: number; orbiting: number } {
  const arrived = 1 - clamp(left);
  return { scatter: 1 - smooth(arrived / 0.85), orbiting: smooth((arrived - 0.55) / 0.4) };
}

/** A rectangle on the stage, by its middle and half of each side. */
export type Area = { x: number; y: number; halfWidth: number; halfHeight: number };

/** Pixels between a sheet and the text where the sheet starts to fade. */
const FADE = 72;

/** How visible a sheet can be next to a text, from 0, over it, to 1, clear of it. Text always wins. */
export function clearOf(text: Area, sheet: Area): number {
  const sideways = Math.abs(sheet.x - text.x) - sheet.halfWidth - text.halfWidth;
  const upwards = Math.abs(sheet.y - text.y) - sheet.halfHeight - text.halfHeight;
  return smooth(Math.max(sideways, upwards) / FADE + 0.5);
}
