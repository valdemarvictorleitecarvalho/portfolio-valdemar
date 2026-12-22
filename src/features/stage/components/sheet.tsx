import type { CSSProperties } from 'react';
import { Diagram, type Project, type ProjectScreen } from '@/features/projects';

/** Width of a sheet at full size, in pixels. The stage scales it down in the orbit. */
const WIDTH = { landscape: 640, portrait: 300, diagram: 480 };

const sized = (width: number, height: number) =>
  ({ '--sheet-width': `${width}px`, '--sheet-height': `${height}px` }) as CSSProperties;

function Screen({ screen }: { screen: ProjectScreen }) {
  return (
    <>
      <span className="sheet-drawing">
        <span className="sheet-ink" style={{ '--drawing': `url("${screen.drawing}")` } as CSSProperties} />
      </span>
      <span className="sheet-real">
        <img
          src={screen.src}
          alt=""
          width={screen.width}
          height={screen.height}
          draggable={false}
          decoding="async"
        />
      </span>
    </>
  );
}

/** The red line that turns the drawing into the real screen. */
const Pen = () => <span className="sheet-pen" />;

/** Size of a screen on the stage. Phone screens are narrower, so both kinds look equally large. */
function screenSize({ width, height }: ProjectScreen) {
  const shown = width > height ? WIDTH.landscape : WIDTH.portrait;
  return sized(shown, (shown * height) / width);
}

/** The main screen of a project as a sheet of paper. Choosing it goes to the project. */
export function ProjectSheet({ project, index }: { project: Project; index: number }) {
  return (
    <a
      href={`#${project.slug}`}
      className="sheet"
      data-sheet="main"
      data-project={index}
      aria-label={project.title}
      draggable={false}
      style={screenSize(project.screen)}
    >
      <Screen screen={project.screen} />
      <Pen />
    </a>
  );
}

/** A second view of the project, which is its architecture or another screen. Only the main sheet is a link. */
export function DetailSheet({ project: { detail, diagram }, index }: { project: Project; index: number }) {
  if (detail) {
    return (
      <div
        className="sheet"
        data-sheet="detail"
        data-project={index}
        aria-hidden="true"
        style={screenSize(detail)}
      >
        <Screen screen={detail} />
        <Pen />
      </div>
    );
  }
  if (!diagram) return null;
  const height = (WIDTH.diagram * diagram.height) / diagram.width;
  return (
    <div
      className="sheet"
      data-sheet="detail"
      data-project={index}
      aria-hidden="true"
      style={sized(WIDTH.diagram, height)}
    >
      <span className="sheet-drawing">
        <Diagram diagram={diagram} built={false} />
      </span>
      <span className="sheet-real sheet-paper">
        <Diagram diagram={diagram} built />
      </span>
      <Pen />
    </div>
  );
}
