import { useSyncExternalStore } from 'react';
import { owner } from '@/config/site';

const never = () => () => {};
const assemble = () => atob(owner.encodedEmail);

/**
 * The email address, put together in the browser so that it is never written in the page or in a file. Programs that
 * collect addresses mostly read text. It is null in the prerendered page.
 */
export const useEmail = (): string | null => useSyncExternalStore(never, assemble, () => null);
