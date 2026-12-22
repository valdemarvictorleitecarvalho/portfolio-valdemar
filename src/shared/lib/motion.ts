/** Asked at the moment of use, because the visitor can change the setting while the page is open. */
export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
