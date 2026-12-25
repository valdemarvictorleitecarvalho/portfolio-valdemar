import { later } from '@/shared/lib/later';
import '@/shared/ui/drafted.css';
import './components/skills-map.css';

export type { SkillsText } from './model/skills-text';

/** Its code arrives only when the visitor is near. */
export const SkillsMap = later('skills', () =>
  import('./components/skills-map').then((part) => part.SkillsMap),
);
