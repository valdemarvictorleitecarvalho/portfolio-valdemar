import { type RefObject, startTransition, useEffect, useState } from 'react';

/**
 * Becomes true, once and for good, when an element is less than half a screen away. What moves is only prepared then,
 * in small steps, so opening the page costs the same as if nothing moved.
 */
export function useNear(element: RefObject<Element | null>, enabled: boolean): boolean {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const target = element.current;
    if (!enabled || !target) return;
    const observer = new IntersectionObserver(
      (entries) => {
        // The browser can join more than one report, and only the last one is still true.
        if (!entries.at(-1)?.isIntersecting) return;
        observer.disconnect();
        startTransition(() => setNear(true));
      },
      { rootMargin: '50% 0px' },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [element, enabled]);
  return near;
}
