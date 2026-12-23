import { existsSync } from 'node:fs';
import type { Locale } from '@/config/locales';
import { owner } from '@/config/site';

/**
 * Address of the resume in one language, or nothing while its PDF is not in `public`. A missing file never becomes a
 * broken link.
 */
export const resumeAddress = (locale: Locale, folder = 'public'): string | undefined =>
  existsSync(`${folder}/${owner.resumes[locale]}`) ? `/${owner.resumes[locale]}` : undefined;
