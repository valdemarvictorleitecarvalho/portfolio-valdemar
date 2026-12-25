import type { CSSProperties } from 'react';
import type { FieldContent } from '../index.server';

const at = ({ x, y }: { x: number; y: number }) => ({ left: `${x * 100}%`, top: `${y * 100}%` });

/**
 * Brazil, written with the letters of its states, and what the scene moves over it. Everything here is also said next
 * to the photos, so screen readers skip it.
 */
export function Country({ home, map, stops }: Readonly<Pick<FieldContent, 'home' | 'map' | 'stops'>>) {
  const [first] = stops;
  const { lens } = map;
  // Heights are fractions of the height, and the line needs both sides in the same measure.
  const [across, down] = [lens.end.x - lens.home.x, (lens.end.y - lens.home.y) / lens.ratio];
  const near = {
    width: `${Math.hypot(across, down) * 100}%`,
    '--turn': `${Math.atan2(down, across)}rad`,
  } as CSSProperties;
  return (
    <div className="field-map" style={{ aspectRatio: map.ratio }} aria-hidden="true">
      <canvas className="field-layer field-edge" />
      <canvas className="field-layer field-land" />
      <canvas className="field-layer field-dark" />
      <div className="field-trips">
        <span className="field-far" style={at(map.home)} />
        <span className="field-dot" style={at(map.home)}>
          <span className="field-home">{home}</span>
        </span>
        <span className="field-end field-dot" style={at(map.home)}>
          <span className="field-km field-far-km" />
        </span>
        <span className="field-wire" style={at(map.end)} />
      </div>
      <div className="field-glass-box">
        <div className="field-lens" style={{ aspectRatio: lens.ratio }}>
          <canvas className="field-layer field-glass" />
          <canvas className="field-layer field-glass-dark" />
          <span className="field-near" style={{ ...near, ...at(lens.home) }} />
          <span className="field-dot" style={at(lens.home)}>
            <span className="field-home">{home}</span>
          </span>
          <span className="field-dot" style={at(lens.end)}>
            <span className="field-home" data-side="right">
              {first?.name}
            </span>
          </span>
          <span
            className="field-km field-near-km"
            style={{ '--x': (lens.home.x + lens.end.x) / 2, '--y': lens.home.y } as CSSProperties}
          />
        </div>
        <span className="field-ring" />
      </div>
    </div>
  );
}
