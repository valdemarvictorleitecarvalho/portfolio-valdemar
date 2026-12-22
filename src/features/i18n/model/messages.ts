import type { en } from '../data/en';

type Text<T> = { [K in keyof T]: T[K] extends string ? string : Text<T[K]> };

/** Shape of the interface text. A language with a missing or extra key does not compile, so it cannot ship. */
export type Messages = Text<typeof en>;
