import { at, Layer } from '../../components/layer';
import { Pointer } from '../../components/pointer';
import { Screen } from '../../components/screen';
import type { DemoModule, ViewProps } from '../../components/view';
import { cameraPose, Window } from '../../components/window';
import states from '../../data/data-portal/states.generated.json';
import { type Rect, statesOf } from '../../model/states';
import { easeInOut, linear, ramp } from '../../model/timing';
import { APP } from '../../model/window';
import { appWindow, MOMENT, PRESS, pointerAt, ROUTE, STOPS, scenes } from './score';
import './data-portal.css';

const { addresses, stateOf } = statesOf(
  states,
  import.meta.glob<string>('../../data/data-portal/*.avif', {
    eager: true,
    query: '?url&no-inline',
    import: 'default',
  }),
);
/** A state of the app, or the part of it that a press changed. */
const State = ({ name }: { name: string }) => <Screen {...stateOf(name)} />;
const SCREEN: Rect = [0, 0, APP.width, APP.height];
const ANSWER = ['answer2', 'answer3', 'answer4', 'answered'];
/** Letters of what is searched, and the space of the field where they are. */
const SEARCH = { letters: 5, left: 82, width: 36 };

/** The word is typed letter by letter, and the button that clears it comes with the first one. */
function Typed() {
  const [left, top, width, height] = stateOf('typed').rect;
  const typing = (now: number) =>
    Math.floor(ramp(now, PRESS.search + 0.1, 0.5, linear) * SEARCH.letters) / SEARCH.letters;
  return (
    <Layer
      className="demo-page"
      style={{ width: APP.width, height: APP.height }}
      show={[PRESS.search]}
      pose={(now) => {
        const end = SEARCH.left + typing(now) * SEARCH.width;
        if (typing(now) === 1) return {};
        return {
          clipPath: `inset(${top}px ${APP.width - Math.min(left + width, end)}px ${APP.height - top - height}px ${left}px)`,
        };
      }}
    >
      <State name="typed" />
    </Layer>
  );
}

/** The portal, from the home to the answer. Each press adds its part over what was already there. */
function App({ cover }: Readonly<{ cover: string }>) {
  return (
    <>
      <Layer show={[0, MOMENT.fresh]}>
        <Screen src={cover} rect={SCREEN} />
      </Layer>
      <Layer show={[MOMENT.fresh, PRESS.back]}>
        <State name="home" />
        <Layer show={[PRESS.tables]}>
          <State name="tables" />
          <Typed />
        </Layer>
        <Layer show={[MOMENT.found]}>
          <State name="found" />
        </Layer>
        <Layer show={[PRESS.row]}>
          <State name="table" />
        </Layer>
        <Layer show={[PRESS.groups]}>
          <State name="asked" />
          {ANSWER.map((name, i) => (
            <Layer key={name} show={[MOMENT.answers[i] ?? 0]}>
              <State name={name} />
            </Layer>
          ))}
        </Layer>
        <Layer
          className="portal-dim"
          style={{ width: APP.width, height: APP.height }}
          show={[PRESS.request, PRESS.groups]}
          pose={(now) => ({ opacity: ramp(now, PRESS.request, 0.2) * 0.47 })}
        />
        <Layer
          show={[PRESS.request, PRESS.groups]}
          pose={(now) => ({ opacity: ramp(now, PRESS.request, 0.2) })}
        >
          <State name="warning" />
        </Layer>
      </Layer>
      <Layer show={[PRESS.back]}>
        <Screen src={cover} rect={SCREEN} />
      </Layer>
    </>
  );
}

/** What was found so far, as the stops of a line: a word, a table and the group that gives access to it. */
function Route() {
  return (
    <Layer pose={(now) => ({ opacity: 1 - ramp(now, MOMENT.leave - 0.2, 0.4) })}>
      {STOPS.map(({ at: arrives, name }, i) => {
        const y = ROUTE.top + i * ROUTE.gap;
        return (
          <div key={name}>
            {i > 0 && (
              <Layer
                className="portal-way"
                style={{ left: ROUTE.x - 2, top: y - ROUTE.gap, height: ROUTE.gap }}
                pose={(now) => ({ transform: `scaleY(${ramp(now, arrives - 0.3, 0.4, easeInOut)})` })}
              />
            )}
            <Layer
              className="portal-stop"
              style={{ left: ROUTE.x, top: y }}
              pose={(now) => ({ transform: at(0, 0, ramp(now, arrives, 0.3)) })}
            />
            <Layer
              className="portal-name"
              style={{ left: ROUTE.x + 22, top: y - 11 }}
              pose={(now) => {
                const here = ramp(now, arrives + 0.1, 0.35);
                return { transform: at((here - 1) * 10, 0), opacity: here };
              }}
            >
              {name}
            </Layer>
          </div>
        );
      })}
    </Layer>
  );
}

/** Data Portal is a route: it turns at right angles, stops at what was found, and ends where the access is. */
function View({ layout, covers }: Readonly<ViewProps>) {
  return (
    <>
      <div className="demo-paper" />
      {layout === 'wide' && <Route />}
      <Window layout={layout} frame={appWindow}>
        <Layer pose={cameraPose(appWindow, layout)}>
          <App cover={covers[0]?.src ?? ''} />
        </Layer>
      </Window>
      <Pointer place={(now) => pointerAt(layout, now)} presses={Object.values(PRESS)} />
    </>
  );
}

/** What the player loads from this folder. */
export const demo: DemoModule = {
  scenes,
  names: { steps: ['search', 'open', 'request', 'ask'], presses: Object.keys(PRESS) },
  kind: 'route',
  images: addresses,
  View,
};
