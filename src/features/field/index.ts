import { later } from '@/shared/lib/later';
import '@/shared/ui/drafted.css';
import './components/field.css';

export type { FieldContent } from './index.server';

/** Its code arrives only when the visitor is near. */
export const Field = later('field', () => import('./components/field').then((part) => part.Field));
