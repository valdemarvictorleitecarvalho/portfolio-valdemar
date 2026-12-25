import type { ReactNode } from 'react';
import type { Layout } from '../model/scene';
import { type AppWindow, SIZE } from '../model/window';
import { at, Layer } from './layer';

type WindowProps = { layout: Layout; frame: AppWindow; children: ReactNode };

/** The part of the stage where the app is. Outside of it there is the paper of the explanations. */
export function Window({ layout, frame, children }: Readonly<WindowProps>) {
  return (
    <>
      <Layer
        className="demo-window"
        pose={(now) => {
          const { left, top, bottom } = frame.frameAt(layout, now).margin;
          return { clipPath: `inset(${top}px 0 ${bottom}px ${left}px)` };
        }}
      >
        {children}
      </Layer>
      <Edges layout={layout} frame={frame} />
    </>
  );
}

/** What the camera of a window sees. More than one layer can share the same camera. */
export const cameraPose = (frame: AppWindow, layout: Layout) => (now: number) => {
  const { middle, camera } = frame.frameAt(layout, now);
  return {
    transform: at(middle.x - camera.x * camera.zoom, middle.y - camera.y * camera.zoom, camera.zoom),
  };
};

/** The edges of the window. Each one is a line that moves, because changing the size of a box is slow. */
function Edges({ layout, frame }: Readonly<Omit<WindowProps, 'children'>>) {
  const { width, height } = SIZE[layout];
  const edge = (side: 'left' | 'right' | 'top' | 'bottom') => (now: number) => {
    const { left, top, bottom } = frame.frameAt(layout, now).margin;
    const across = side === 'top' || side === 'bottom';
    const x = { left, right: width - 1, top: 0, bottom: 0 }[side];
    const y = { left: 0, right: 0, top, bottom: height - bottom - 1 }[side];
    return {
      transform: `translate(${x}px, ${y}px)`,
      clipPath: across ? `inset(0 0 0 ${left}px)` : `inset(${top}px 0 ${bottom}px 0)`,
      opacity: Math.min(1, Math.max(left, top) / 24),
    };
  };
  return (
    <>
      <Layer className="demo-edge" style={{ width: 1, height }} pose={edge('left')} />
      <Layer className="demo-edge" style={{ width: 1, height }} pose={edge('right')} />
      <Layer className="demo-edge" style={{ width, height: 1 }} pose={edge('top')} />
      <Layer className="demo-edge" style={{ width, height: 1 }} pose={edge('bottom')} />
    </>
  );
}
