import type { ProjectDiagram } from '../model/project';
import './diagram.css';

/** Architecture of a project. As a drawing it has only shapes, and once built the parts have names. */
export function Diagram({ diagram, built }: { diagram: ProjectDiagram; built: boolean }) {
  const { width, height, solid, dashed, accent, nodes } = diagram;
  return (
    <svg
      className="diagram"
      data-built={built || undefined}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
    >
      {dashed.map((path) => (
        <path key={path} className="diagram-dashed" d={path} />
      ))}
      {solid.map((path) => (
        <path key={path} className="diagram-solid" d={path} />
      ))}
      {accent.map((path) => (
        <path key={path} className="diagram-accent" d={path} />
      ))}
      {nodes.map(({ label, x, y, width: w, height: h, round, bare }) => (
        <g key={label}>
          {!bare && <rect x={x} y={y} width={w} height={h} rx={round ? h / 2 : 0} />}
          {built && (
            <text x={x + w / 2} y={y + h / 2}>
              {label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
