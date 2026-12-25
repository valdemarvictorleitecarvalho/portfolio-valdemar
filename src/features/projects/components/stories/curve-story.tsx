import type { Curve, ProjectPage } from '../../model/page';
import { CurveToy } from '../curve-toys';
import { DayLine } from '../day-line';
import { GlucoseMeter } from '../glucose-meter';
import { Ruler } from '../ruler';
import { SensorTrace } from '../sensor-trace';
import { WaveName } from '../wave-name';
import type { Story } from './story';

/** Told with a line of glucose: the day, the meals and the pantry are invented. */
export function curveStory(curve: Curve, flow: ProjectPage['flow']): Story {
  return {
    className: 'work-curve',
    name: (part, heading) => <WaveName id={`${part}-title`}>{heading}</WaveName>,
    problem: <DayLine curve={curve} />,
    how: (
      <>
        {flow && <SensorTrace flow={flow} />}
        <GlucoseMeter curve={curve} />
      </>
    ),
    toy: (at) => <CurveToy curve={curve} at={at} />,
    afterResult: <Ruler curve={curve} />,
    frameScreens: (list) => (
      <div className="thread">
        <svg className="thread-line" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 96H167C333 96 333 224 500 224C667 224 667 144 833 144H1000" />
        </svg>
        {list}
      </div>
    ),
  };
}
