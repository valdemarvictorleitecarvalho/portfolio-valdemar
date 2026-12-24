import Sqids from 'sqids';
import { shortener } from './cut';

let sqids: Sqids | undefined;

/**
 * The same library and options as the API, so the same number gets the same code. It is set up at the first code,
 * because every project page shares this script and only one of them shortens anything.
 */
export const rules = shortener((id) => {
  sqids ??= new Sqids({ minLength: 6 });
  return sqids.encode([id]);
});
