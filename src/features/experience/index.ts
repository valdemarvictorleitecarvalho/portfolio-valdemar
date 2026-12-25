import { later } from '@/shared/lib/later';
import './components/experience.css';

export type { ExperienceContent } from './index.server';

/** Its code arrives only when the visitor is near. */
export const Experience = later('experience', () =>
  import('./components/experience').then((part) => part.Experience),
);
