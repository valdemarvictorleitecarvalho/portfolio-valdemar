import { later } from '@/shared/lib/later';
import '@/shared/ui/drafted.css';
import './components/field.css';

export type { FieldContent } from './index.server';

export const Field = later('field', () => import('./components/field').then((part) => part.Field));
