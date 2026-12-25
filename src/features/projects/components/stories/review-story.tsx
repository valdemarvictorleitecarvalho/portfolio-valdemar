import { OutlineName } from '@/shared/ui/outline-name';
import type { Review } from '../../model/page';
import { LetteredFigure } from '../lettered-figure';
import { ReviewStage } from '../review-stage';
import type { Story } from './story';

/** Told with a pull request that is reviewed on a stage. The code and the results are invented. */
export function reviewStory(review: Review): Story {
  return {
    className: 'work-review',
    name: (part, heading) => (
      <OutlineName id={`${part}-title`} className="part-name">
        {heading}
      </OutlineName>
    ),
    problem: (
      <ul className="work-rivals" aria-label={review.words.rivals}>
        {review.rivals.map((name) => (
          <OutlineName key={name} as="li">
            {name}
          </OutlineName>
        ))}
      </ul>
    ),
    how: <ReviewStage review={review} />,
    beforeResult: <LetteredFigure figure={review.figure} word={review.words.test} />,
  };
}
