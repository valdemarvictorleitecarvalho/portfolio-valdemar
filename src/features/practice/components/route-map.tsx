import { Link } from 'react-router';
import type { PracticeText } from '../model/practice-text';
import { STEPS, stepAnchor, TEAM, withTeam } from '../model/route';

/** The whole process at a glance: the branch with one commit for each step, and the second line of the team. */
export function RouteMap({ text }: Readonly<{ text: PracticeText }>) {
  return (
    <nav className="route" aria-label={text.route}>
      <p className="route-ends" aria-hidden="true" translate="no">
        <span translate="no">main</span>
        <span translate="no">merge</span>
      </p>
      <ol>
        {STEPS.map((step) => (
          <li key={step} data-team={withTeam(step) || undefined}>
            {TEAM.includes(step) && (
              <svg
                className={step === TEAM[0] ? 'route-fork' : 'route-fork route-join'}
                viewBox="0 0 48 35"
                aria-hidden="true"
              >
                <path d="M0 1.5C24 1.5 24 33.5 48 33.5" />
              </svg>
            )}
            <Link to={`#${stepAnchor(step)}`}>
              {text.steps[step].name}
              {withTeam(step) && <span className="sr-only">, {text.team}</span>}
            </Link>
          </li>
        ))}
      </ol>
      <p className="route-team" aria-hidden="true">
        {text.team}
      </p>
    </nav>
  );
}
