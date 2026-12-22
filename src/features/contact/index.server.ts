import { existsSync } from 'node:fs';
import { owner } from '@/config/site';

/** Address of the resume, or nothing while the PDF is not in `public`. A missing file never becomes a broken link. */
export const resumeAddress = (folder = 'public'): string | undefined =>
  existsSync(`${folder}/${owner.resume}`) ? `/${owner.resume}` : undefined;
