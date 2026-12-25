import { useOutletContext } from 'react-router';
import type { BuildInfo } from '@/features/build-info';

/** What every page receives from the layout of its language. */
export type PageContext = {
  build: BuildInfo;
  /** Where the site is published, for the addresses that other sites read. */
  site: string;
};

/** What the layout of a language hands to the pages inside it. */
export const usePageContext = () => useOutletContext<PageContext>();
