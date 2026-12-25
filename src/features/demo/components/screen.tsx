import type { CSSProperties } from 'react';
import type { Rect } from '../model/states';
import { boxed } from './layer';

/** An image of the app in its place. It is part of the drawing, so its description is on the cover and not here. */
export function Screen({ src, rect }: Readonly<{ src: string; rect: Rect }>) {
  return <img className="demo-image" src={src} style={boxed(rect)} alt="" draggable={false} />;
}

type PieceProps = {
  src: string;
  /** Size of the whole image. */
  size: { width: number; height: number };
  /** What is seen of it, which stays where it is in the image. */
  rect: Rect;
  style?: CSSProperties;
};

/** A window onto a part of an image that is already on the page. */
export function Piece({ src, size, rect, style }: Readonly<PieceProps>) {
  return (
    <div className="demo-piece-of" style={{ ...boxed(rect), ...style }}>
      <Screen src={src} rect={[-rect[0], -rect[1], size.width, size.height]} />
    </div>
  );
}
