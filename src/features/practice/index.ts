import { later } from '@/shared/lib/later';
import '@/shared/ui/drafted.css';
import './components/practice.css';

export type { PracticeText } from './model/practice-text';

export const Practice = later('practice', () =>
  import('./components/practice').then((part) => part.Practice),
);
