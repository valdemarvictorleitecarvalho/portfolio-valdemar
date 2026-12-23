import { desktop } from './data/portrait.generated';
import { fine } from './data/portrait-lens.generated';

/** Characters per line of the face, and of what the lens shows over it. For texts, so they never say another number. */
export const portraitColumns = { face: desktop.columns, lens: fine.columns };
