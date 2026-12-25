import { startTransition, useEffect, useMemo, useRef, useState } from 'react';
import { useLocale } from '@/features/i18n';
import { useReducedMotion } from '@/shared/lib/motion';
import { useNear } from '@/shared/lib/near';
import type { DemoText } from '../model/demo-text';
import { Player } from './player';
import { type DemoModule, largestOf } from './view';
import './demo.css';

const modules: Record<string, () => Promise<{ demo: DemoModule }>> = {
  vsentinel: () => import('../scenes/vsentinel/view'),
  ockhamlink: () => import('../scenes/ockhamlink/view'),
  'data-portal': () => import('../scenes/data-portal/view'),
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
export function Demo({ slug, title, text, screens }: Readonly<DemoProps>) {
  const { projects } = useLocale().messages;
  const reducedMotion = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const [module, setModule] = useState<DemoModule>();
  const covers = useMemo(
    () => screens.map(({ name, srcSet }) => ({ name, src: largestOf(srcSet) })),
    [screens],
  );

  const near = useNear(root, !reducedMotion);

  useEffect(() => {
    if (!near) return;
    let gone = false;
    modules[slug]?.().then(
      ({ demo }) => !gone && startTransition(() => setModule(demo)),
      // Without it the cover stays, which is what the page shows anyway.
      () => {},
    );
    return () => {
      gone = true;
    };
  }, [slug, near]);

  return (
    <div ref={root} className="demo">
      {module && !reducedMotion && (
        <Player slug={slug} title={title} text={text} covers={covers} demo={module} />
      )}
      <p className="demo-sample">{projects.sampleData}</p>
    </div>
  );
}
