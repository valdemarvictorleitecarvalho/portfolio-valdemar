import type { Cut } from '../../model/page';
import { rules } from '../../model/rules';
import { Bench } from '../bench';
import { BladeTitle } from '../blade-title';
import { CutName } from '../cut-name';
import { Razor } from '../razor';
import { SplitScreens } from '../split-screens';
import type { Story } from './story';

/** Told with a razor: what is left over is cut, and the system is a shortener that works on the page. */
export function razorStory(cut: Cut): Story {
  // The link that the reader cuts is the last one of the shortener, so both show the same code.
  const code = rules.start(cut.counter, cut.saved).links[0]?.[0];
  return {
    className: 'work-cut',
    name: (part, heading) => (
      <CutName id={`${part}-title`} excess={cut.words.excess[part]}>
        {heading}
      </CutName>
    ),
    problem: code && <Razor cut={cut} code={code} />,
    how: <Bench cut={cut} />,
    decisionTitle: (title) => <BladeTitle>{title}</BladeTitle>,
    afterDecisions: (
      <div className="clouds">
        {cut.clouds.map((name, i) => (
          <div key={name} className="cloud">
            <strong>{name}</strong>
            <p>{cut.words.clouds[i]}</p>
          </div>
        ))}
      </div>
    ),
    // The blade needs two screens to stand between.
    frameScreens: (_, [left, right]) =>
      left && right ? <SplitScreens left={left} right={right} words={cut.words} /> : undefined,
  };
}
