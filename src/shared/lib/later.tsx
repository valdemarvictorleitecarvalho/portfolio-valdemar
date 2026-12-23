import { type ComponentType, lazy, Suspense } from 'react';

/** How far a part can be when its code is asked for, in screens. Enough to arrive before the visitor does. */
const AHEAD = '150% 0px';

/** Waits until an element is near the screen or gets the focus. One that is not on the page is needed at once. */
export function whenNear(id: string): Promise<void> {
  const target = document.getElementById(id);
  if (!target) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => {
      observer.disconnect();
      target.removeEventListener('focusin', done);
      resolve();
    };
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.at(-1)?.isIntersecting) done();
      },
      { rootMargin: AHEAD },
    );
    observer.observe(target);
    target.addEventListener('focusin', done);
  });
}

type Later<Props> = ComponentType<Props> & {
  /** Asks for the code now. A page that is opened by the router waits for it, so its links to a part work. */
  preload: () => Promise<unknown>;
};

/**
 * A part of a page whose HTML is there from the start and whose code arrives when the visitor is near. Until then the
 * prerendered page is what they see, complete, only without answers.
 *
 * `id` is the one of its first element. Styles must be imported by whoever calls this, or they would arrive late too.
 */
export function later<Props extends object>(
  id: string,
  load: () => Promise<ComponentType<Props>>,
): Later<Props> {
  let ready: ComponentType<Props> | null = null;
  const preload = async () => {
    ready ??= await load();
    return ready;
  };
  const Waiting = lazy(async () => {
    await whenNear(id);
    return { default: await preload() };
  });
  // biome-ignore lint/correctness/noComponentHookFactories: called once for each part, when its module loads
  function Part(props: Props) {
    const Known = ready ?? (Waiting as unknown as ComponentType<Props>);
    return (
      <Suspense>
        <Known {...props} />
      </Suspense>
    );
  }
  return Object.assign(Part, { preload });
}
