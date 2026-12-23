import type { PhotoName } from '../data/photos';
import type { StopId } from '../data/places';

/** Everything the section says in one language. */
export type FieldText = {
  heading: string;
  lead: string;
  /** What the red line says when it points to Valdemar. */
  me: string;
  /** What choosing a small photo does. `{photo}` is its description. */
  choose: string;
  stops: Record<StopId, { name: string; text: string }>;
  /** Link to the official list of Campus Mobile. */
  list: string;
  /** Where and when the article came out. */
  article: string;
  photos: Record<PhotoName, { alt: string; caption: string }>;
};
