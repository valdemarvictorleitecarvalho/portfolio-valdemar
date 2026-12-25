import { later } from '@/shared/lib/later';
import '@/shared/ui/mark.css';
import './components/practice.css';

export type { PracticeText } from './model/practice-text';

/** Its code arrives only when the visitor is near. */
export const Practice = later('practice', () =>
  import('./components/practice').then((part) => part.Practice),
);
