import type { CSSProperties } from 'react';
import { Link } from 'react-router';
import type { ProjectScreen } from '@/features/projects';

type SheetProps = {
  screen: ProjectScreen;
  /** Address of the project, and its name. */
  slug: string;
  title: string;
  /** Position of the project in the list, and of the screen in the project. */
  project: number;
  position: number;
  /** For the closing scene, where the keyboard and screen readers have already met every project. */
  decorative?: boolean;
};

/**
 * A screen of a project as a sheet of paper. Every sheet goes to its own project. The keyboard and screen readers
 * only get the first one of each, since the others lead to the same place.
 *
 * It is a router link and not a plain one. A plain link to a hash leaves no mark in the history, and the router
 * would then bring back the scroll position of another page over it.
 */
export function Sheet({ screen, slug, title, project, position, decorative = false }: Readonly<SheetProps>) {
  const { width, height, src, srcSet, sketch, drawing } = screen;
  const style = {
    '--ratio': width / height,
    '--sketch': `url("${sketch}")`,
    '--drawing': `url("${drawing}")`,
  } as CSSProperties;
  return (
    <Link
      to={`#${slug}`}
      className="sheet"
      style={style}
      data-project={project}
      data-screen={position}
      data-drawing={drawing}
      draggable={false}
      {...(position === 0 && !decorative ? { 'aria-label': title } : { 'aria-hidden': true, tabIndex: -1 })}
    >
      <span className="sheet-drawing">
        <span className="sheet-ink" />
      </span>
      <span className="sheet-real">
        <img src={src} srcSet={srcSet} sizes="240px" alt="" width={width} height={height} draggable={false} />
      </span>
      {/* The same image, enlarged under the lens. The stage gives it a source the first time it is used. */}
      <span className="sheet-zoom">
        <img alt="" width={width} height={height} draggable={false} />
      </span>
      {/* The red line that turns the drawing into the real screen. */}
      <span className="sheet-pen" />
    </Link>
  );
}
