import { later } from '@/shared/lib/later';
import '@/shared/ui/drafted.css';
import './components/experience.css';

export type { ExperienceContent } from './index.server';

export const Experience = later('experience', () =>
  import('./components/experience').then((part) => part.Experience),
);
