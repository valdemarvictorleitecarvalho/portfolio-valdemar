import { type CSSProperties, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { fill } from '@/features/i18n';
import { Icon } from '@/shared/ui/icon';
import { useLayout } from '../hooks/use-layout';
import { usePlayer } from '../hooks/use-player';
import type { DemoText } from '../model/demo-text';
import { press, take, toggle, watch } from '../model/player';
import { ramp } from '../model/timing';
import { boxed, ClockContext, Layer, within } from './layer';
import { Mark } from './mark';
import { Instruction, Note } from './note';
import { Timeline } from './timeline';
import type { Cover, DemoModule } from './view';

/** The stage appears over the cover and leaves it, so nobody sees one image take the place of the other. */
const FADE = 0.2;

type PlayerProps = {
  slug: string;
  title: string;
  text: DemoText;
  covers: readonly Cover[];
  demo: DemoModule;
};

/** The stage of a demonstration and its controls. It knows nothing about the project: the rest comes in `demo`. */
export function Player({ slug, title, text, covers, demo }: Readonly<PlayerProps>) {
  const { controls, words } = text;
  const { scenes, names, kind, curve, images, View } = demo;
  const layout = useLayout();
  const { size, score, notes, spots, rest } = scenes[layout];
  const stage = useRef<HTMLDivElement>(null);
  const spot = useRef<HTMLButtonElement>(null);
  const driver = useRef<HTMLButtonElement>(null);
  const pause = useRef<HTMLButtonElement>(null);
  const hint = useRef<HTMLSpanElement>(null);
  const needed = useMemo(() => [...images, ...covers.map(({ src }) => src)], [images, covers]);
  const { clock, view, ready } = usePlayer(score, stage, needed, slug);

  const visitor = view.driver === 'visitor';
  const now = score.presses[view.next]?.open ?? 0;
  const place = view.waiting ? spots[view.next] : undefined;
  const instruction = view.waiting ? words.presses[names.presses[view.next] ?? ''] : undefined;
  const note = view.waiting ? notes.find(({ from, until }) => within(now, [from, until + 0.01])) : undefined;

  // The drawing has a fixed size, and it is the stage that grows or shrinks.
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const resize = new ResizeObserver(() => {
      element.style.setProperty('--scale', `${element.clientWidth / size.width}`);
    });
    resize.observe(element);
    return () => resize.disconnect();
  }, [size]);

  // The next place takes the focus, unless the visitor went to do something else.
  useEffect(() => {
    const focused = document.activeElement;
    if (view.waiting && (focused === driver.current || focused === document.body))
      spot.current?.focus({ preventScroll: true });
  }, [view.waiting]);

  // The stage leaves with the place that has the focus, and the way to see it again is right there.
  useLayoutEffect(() => {
    if (view.over && document.activeElement === spot.current) pause.current?.focus({ preventScroll: true });
  }, [view.over]);

  const use = () => clock.change((moment) => take(score, moment));
  const running = view.playing ? (['pause', controls.pause] as const) : (['play', controls.play] as const);
  const [icon, action] = view.over ? (['again', controls.again] as const) : running;

  return (
    <ClockContext value={clock}>
      <div
        ref={stage}
        className="demo-stage"
        data-driver={view.driver}
        data-layout={layout}
        data-on={!view.over || undefined}
        style={{ '--ratio': `${size.width} / ${size.height}` } as CSSProperties}
        onPointerMove={({ clientX, clientY, currentTarget }) => {
          const { left, top } = currentTarget.getBoundingClientRect();
          if (hint.current)
            hint.current.style.transform = `translate(${clientX - left}px, ${clientY - top}px)`;
        }}
      >
        <Layer
          className="demo-scene"
          style={size}
          pose={(moment) => ({
            opacity: ramp(moment, 0, FADE) * (1 - ramp(moment, score.duration - FADE, FADE)),
          })}
        >
          <div aria-hidden="true">
            <View key={layout} layout={layout} covers={covers} />
            {notes.map((facts) => (
              <Note
                key={facts.name + layout}
                {...facts}
                text={words.notes[facts.name] ?? ''}
                kind={kind}
                layout={layout}
                size={size}
                instruction={facts === note ? instruction : undefined}
              />
            ))}
            {instruction && !note && (
              <div className="demo-note" style={{ left: rest.x, top: rest.y }}>
                <Instruction kind={kind}>{instruction}</Instruction>
              </div>
            )}
          </div>
          <button
            ref={spot}
            type="button"
            className="demo-spot"
            aria-label={instruction ?? fill(controls.label, { title })}
            aria-disabled={!place}
            tabIndex={place ? undefined : -1}
            style={place && boxed(place.area)}
            onClick={() => clock.change((moment) => press(score, moment))}
          >
            {place && (
              <span
                className="demo-spot-mark"
                style={{
                  ...boxed(place.mark),
                  left: place.mark[0] - place.area[0],
                  top: place.mark[1] - place.area[1],
                }}
              >
                <Mark kind={kind} width={place.mark[2]} height={place.mark[3]} />
              </span>
            )}
          </button>
        </Layer>
        {ready && !visitor && (
          // The control with the same name is below. This one is for whoever goes straight to the app.
          <button type="button" className="demo-take" tabIndex={-1} aria-hidden="true" onClick={use}>
            <span ref={hint} className="demo-hint">
              <span className="demo-hint-words">{controls.use}</span>
            </span>
          </button>
        )}
      </div>
      <section className="demo-bar" aria-label={fill(controls.label, { title })}>
        <button
          ref={pause}
          type="button"
          className="demo-pause press"
          aria-label={action}
          disabled={!ready}
          onClick={() => clock.change((moment) => toggle(score, moment))}
        >
          <Icon name={icon} />
        </button>
        <Timeline
          score={score}
          view={view}
          kind={kind}
          curve={curve}
          steps={names.steps.map((name) => words.steps[name] ?? '')}
          label={controls.time}
          disabled={!ready}
        />
        <button
          ref={driver}
          type="button"
          className="demo-driver"
          disabled={!ready}
          onClick={() => (visitor ? clock.change(watch) : use())}
        >
          {/* Both share one place, so the line never changes its length. */}
          <span className="demo-driver-words" data-current={!visitor || undefined}>
            {controls.take}
          </span>
          <span className="demo-driver-words" data-current={visitor || undefined}>
            {controls.watch}
          </span>
        </button>
        <p role="status" className="sr-only">
          {visitor && note && words.notes[note.name]}
        </p>
      </section>
    </ClockContext>
  );
}
