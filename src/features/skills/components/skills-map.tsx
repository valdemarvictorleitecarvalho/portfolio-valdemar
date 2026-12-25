import { type CSSProperties, useState } from 'react';
import { Link } from 'react-router';
import { fill } from '@/features/i18n';
import { Drafted } from '@/shared/ui/drafted';
import { type LineId, lines, type StationId, stations } from '../data/map';
import { laneAt, linesAt, MAP, marks, routeOf } from '../model/routes';
import type { SkillsText } from '../model/skills-text';

/** Which side of the drawing a name leans on, when its station is too close to it to stay centred. */
function anchorOf(x: number) {
  if (x < 40) return 'start';
  return x > 1050 ? 'end' : undefined;
}

/** Where the name of a station hangs from: the edge that it leans on, or the station. */
function edgeOf(x: number) {
  if (x < 40) return 0;
  return x > 1050 ? MAP.width : x;
}

/** The whole network. The chosen line is drawn over it in red, from its first stop to its last. */
function Network({
  chosen,
  pointed,
  onPoint,
}: Readonly<{
  chosen: LineId;
  pointed: StationId | null;
  onPoint: (station: StationId | null) => void;
}>) {
  const line = lines.find(({ id }) => id === chosen);
  const stops: readonly StationId[] = line?.stops.map(([station]) => station) ?? [];
  const viewBox = `0 0 ${MAP.width} ${MAP.height}`;
  return (
    <>
      <svg viewBox={viewBox} className="network" aria-hidden="true">
        {lines.map(({ id, dashes, stops: all }) => (
          <path key={id} d={routeOf(all)} strokeDasharray={dashes} />
        ))}
      </svg>
      {/* A new key starts the drawing again. */}
      <svg key={chosen} viewBox={viewBox} className="network network-chosen" aria-hidden="true">
        {line && <path d={routeOf(line.stops)} />}
      </svg>
      <svg viewBox={viewBox} className="network network-stations" aria-hidden="true">
        {marks.map(({ id, x, top, bottom }) => (
          <rect
            key={id}
            x={x - 7}
            y={top - 7}
            width={14}
            height={bottom - top + 14}
            rx={7}
            data-on={stops.includes(id) || undefined}
            onPointerEnter={() => onPoint(id)}
            onPointerLeave={() => onPoint(null)}
          />
        ))}
      </svg>
      {/* The names are not part of the drawing, so their letters keep their size when it gets narrower. */}
      <div className="map-names" aria-hidden="true">
        {marks.map(({ id, name, x, labelY }) => (
          <span
            key={id}
            className="map-name"
            data-anchor={anchorOf(x)}
            data-on={stops.includes(id) || undefined}
            data-pointed={id === pointed || undefined}
            style={
              {
                left: `${(edgeOf(x) / MAP.width) * 100}%`,
                top: `${(labelY / MAP.height) * 100}%`,
              } as CSSProperties
            }
            onPointerEnter={() => onPoint(id)}
            onPointerLeave={() => onPoint(null)}
          >
            {name}
          </span>
        ))}
      </div>
    </>
  );
}

/** Which tools I used to build what, as a map of lines and stops. On a phone it shows one line at a time. */
export function SkillsMap({ text }: Readonly<{ text: SkillsText }>) {
  const [chosen, setChosen] = useState<LineId>('vsentinel');
  const [pointed, setPointed] = useState<StationId | null>(null);
  const line = lines.find(({ id }) => id === chosen);
  const others = (station: StationId) => linesAt(station).filter(({ id }) => id !== chosen);
  const namesOf = (list: { id: LineId }[]) => list.map(({ id }) => text.lines[id].name).join(', ');

  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="skills"
      style={{ '--ems': text.ems } as CSSProperties}
    >
      <h2 id="skills-title" className="skills-title">
        {text.heading}
      </h2>
      <p className="max-w-prose text-lead">{text.lead}</p>
      <Drafted className="map">
        <Network chosen={chosen} pointed={pointed} onPoint={setPointed} />
        <fieldset className="map-lines">
          <legend className="sr-only">{text.choose}</legend>
          {lines.map(({ id, stops }) => (
            <label
              key={id}
              className="choice map-line"
              style={{ '--lane': laneAt(stops[0][1]) / MAP.height } as CSSProperties}
            >
              <input
                type="radio"
                name="line"
                className="sr-only"
                checked={id === chosen}
                onChange={() => setChosen(id)}
              />
              {text.lines[id].name}
            </label>
          ))}
        </fieldset>
      </Drafted>
      <p className="map-about">
        {pointed ? (
          <>
            <strong className="font-strong">{stations[pointed].name}</strong>: {namesOf(linesAt(pointed))}
          </>
        ) : (
          <>
            <strong className="font-strong">{text.lines[chosen].name}</strong>: {text.lines[chosen].about}{' '}
            {line?.project && (
              <Link className="whitespace-nowrap underline underline-offset-4" to={`#${line.project}`}>
                {text.project}
              </Link>
            )}
          </>
        )}
      </p>
      {lines.map(({ id, stops }) => (
        <ol key={id} className="map-stops" hidden={id !== chosen} aria-label={text.lines[id].name}>
          {stops.map(([station]) => (
            <li key={station}>
              {stations[station].name}
              {others(station).length > 0 && (
                <span className="block text-body text-muted">
                  {fill(text.also, { lines: namesOf(others(station)) })}
                </span>
              )}
            </li>
          ))}
        </ol>
      ))}
      <p className="mt-8 max-w-prose text-muted">{text.more}</p>
    </section>
  );
}
