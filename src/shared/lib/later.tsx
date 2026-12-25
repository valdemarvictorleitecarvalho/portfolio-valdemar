import { type ComponentType, useEffect, useLayoutEffect, useRef, useState } from 'react';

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

/** What the keyboard can reach inside a part, in order, to find the same place again after it is redrawn. */
const reachable = (part: Element | null) => [
  ...(part?.querySelectorAll<HTMLElement>('a[href], button, input, textarea, select, summary, [tabindex]') ??
    []),
];

/**
 * A part of a page whose HTML is there from the start and whose code arrives when the visitor is near. Until then the
 * prerendered page is what they see, complete, only without answers.
 *
 * It does not use `lazy` and `Suspense` on purpose. React throws away the HTML of a boundary that changes before it can
 * hydrate, and any link to a part of the page is such a change. Here React is told to leave that HTML alone until the
 * code is there, and then the part is drawn again in its place.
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
  // biome-ignore lint/correctness/noComponentHookFactories: called once for each part, when its module loads
  function Part(props: Props) {
    const [arrived, setArrived] = useState<ComponentType<Props> | null>(null);
    const host = useRef<HTMLDivElement>(null);
    const focused = useRef(-1);
    const Known = ready ?? arrived;

    useEffect(() => {
      if (Known) return;
      let gone = false;
      whenNear(id)
        .then(preload)
        .then((component) => {
          if (gone) return;
          focused.current = reachable(host.current).indexOf(document.activeElement as HTMLElement);
          setArrived(() => component);
        })
        // Without its code the prerendered part stays, complete and without answers.
        .catch(() => {});
      return () => {
        gone = true;
      };
    }, [Known]);

    // The keyboard can arrive before the code. The redrawn element takes the focus that the old one had.
    useLayoutEffect(() => {
      if (!Known || focused.current < 0) return;
      reachable(host.current)[focused.current]?.focus({ preventScroll: true });
      focused.current = -1;
    }, [Known]);

    if (Known) {
      return (
        <div ref={host} className="contents">
          <Known {...props} />
        </div>
      );
    }
    return (
      <div
        ref={host}
        className="contents"
        suppressHydrationWarning
        // biome-ignore lint/security/noDangerouslySetInnerHtml: empty, it only keeps React away from the prerendered HTML
        dangerouslySetInnerHTML={{ __html: '' }}
      />
    );
  }
  return Object.assign(Part, { preload });
}
