import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocale } from '@/features/i18n';
import { useReducedMotion } from '@/shared/lib/motion';
import type { DemoText } from '../model/demo-text';
import { Player } from './player';
import { type DemoModule, largestOf } from './view';
import './demo.css';

const modules: Record<string, () => Promise<{ demo: DemoModule }>> = {
  vsentinel: () => import('../scenes/vsentinel/view'),
  tiabete: () => import('../scenes/tiabete/view'),
};

type DemoProps = {
  slug: string;
  title: string;
  text: DemoText;
  /** The screens of the cover. */
  screens: readonly { name: string; srcSet: string }[];
};

/**
 * The app of a project being used, over the cover of its page. It goes right after the cover, inside the same box.
 *
 * With reduced motion or without JavaScript there is only the cover. Its code and its images are asked for when the
 * place is near the screen, and the space of the controls is already there, so nothing on the page moves.
 */
export function Demo({ slug, title, text, screens }: DemoProps) {
  const { projects } = useLocale().messages;
  const reducedMotion = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const [module, setModule] = useState<DemoModule>();
  const covers = useMemo(
    () => screens.map(({ name, srcSet }) => ({ name, src: largestOf(srcSet) })),
    [screens],
  );

  useEffect(() => {
    const load = modules[slug];
    if (reducedMotion || !load || !root.current) return;
    let gone = false;
    const observer = new IntersectionObserver(
      (entries) => {
        // The browser can join more than one report, and only the last one is still true.
        if (!entries.at(-1)?.isIntersecting) return;
        observer.disconnect();
        // Without it the cover stays, which is what the page shows anyway.
        load().then(
          ({ demo }) => !gone && setModule(demo),
          () => {},
        );
      },
      { rootMargin: '50% 0px' },
    );
    observer.observe(root.current);
    return () => {
      gone = true;
      observer.disconnect();
    };
  }, [slug, reducedMotion]);

  return (
    <div ref={root} className="demo">
      {module && !reducedMotion && (
        <Player slug={slug} title={title} text={text} covers={covers} demo={module} />
      )}
      <p className="demo-sample">{projects.sampleData}</p>
    </div>
  );
}
