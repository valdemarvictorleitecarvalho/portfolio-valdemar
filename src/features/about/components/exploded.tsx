import { type CSSProperties, type ReactNode, useRef, useState } from 'react';
import { owner } from '@/config/site';
import { fill, useLocale } from '@/features/i18n';
import { RESOLUTION, Resolution } from '@/features/portrait';
import { useExploded } from '../hooks/use-exploded';
import type { Drawing } from '../index.server';
import { type AboutText, LAYERS, type LayerId } from '../model/about-text';
import { heightOf, VIEW } from '../model/exploded';

type ExplodedProps = { text: AboutText; drawings: readonly Drawing[] };

const [firstName] = owner.name.split(' ');

/** The numbers of the model, for the style. */
const view = {
  '--tilt': `${VIEW.tilt}deg`,
  '--spin': `${VIEW.spin}deg`,
  '--whole': VIEW.whole,
  '--apart': VIEW.apart,
  '--distance': VIEW.distance,
  '--tall': VIEW.height,
} as CSSProperties;

/** The first screen of the site, taken apart. Each layer is the real thing: the same face, drawings and words. */
export function Exploded({ text, drawings }: Readonly<ExplodedProps>) {
  const { home, stage } = useLocale().messages;
  const scene = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useState(RESOLUTION.max);
  const { layer, show, drag } = useExploded(scene);

  const inside: Record<LayerId, ReactNode> = {
    lens: <span className="layer-lens" />,
    face: <Resolution alt={stage.portrait} columns={columns} className="layer-face" />,
    drawings: (
      <>
        <svg className="layer-orbit" viewBox="0 0 100 63" aria-hidden="true">
          <ellipse cx="50" cy="33" rx="48" ry="21" transform="rotate(6 50 33)" />
        </svg>
        {drawings.map(({ sketch, ratio }) => (
          <span
            key={sketch}
            className="layer-drawing"
            style={{ '--sketch': `url("${sketch}")`, '--ratio': ratio } as CSSProperties}
          />
        ))}
      </>
    ),
    name: <span className="layer-name">{firstName}</span>,
    code: (
      <span className="layer-code">
        <i>{'<p>'}</i>
        {home.role}
        <i>{'</p>'}</i>
      </span>
    ),
  };

  return (
    <div ref={scene} className="exploded" style={view}>
      <div className="exploded-scene">
        <h1 className="exploded-title">{text.title}</h1>
        <div className="exploded-lead">
          <p>{text.lead}</p>
          <p className="text-muted">{text.hint}</p>
        </div>
        <div className="exploded-view" {...drag}>
          <div className="exploded-solid">
            {[...LAYERS].reverse().map((id) => {
              const i = LAYERS.indexOf(id);
              return (
                <div
                  key={id}
                  className="layer"
                  data-active={layer === i || undefined}
                  data-quiet={(layer >= 0 && layer !== i) || undefined}
                  style={{ '--up': heightOf(i) } as CSSProperties}
                  {...(id !== 'face' && { 'aria-hidden': true })}
                >
                  {inside[id]}
                </div>
              );
            })}
          </div>
          {LAYERS.map((id, i) => (
            <span key={id} className="exploded-wire" data-active={layer === i || undefined} />
          ))}
        </div>
        <ol className="exploded-list">
          {LAYERS.map((id, i) => (
            <li key={id} data-active={layer === i || undefined}>
              <h2>
                <button type="button" onClick={() => show(i)} aria-expanded={layer === i}>
                  {text.layers[id].name}
                </button>
                <span>{text.layers[id].name}</span>
              </h2>
              <div>
                <p>{text.layers[id].text}</p>
                {id === 'face' && (
                  <label>
                    <span aria-hidden="true">{fill(text.resolution.value, { columns: `${columns}` })}</span>
                    <input
                      type="range"
                      className="slider"
                      min={RESOLUTION.min}
                      max={RESOLUTION.max}
                      value={columns}
                      aria-label={text.resolution.control}
                      aria-valuetext={fill(text.resolution.value, { columns: `${columns}` })}
                      onChange={(event) => setColumns(Number(event.target.value))}
                    />
                  </label>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
