import type { ReactNode } from 'react';
import { owner } from '@/config/site';
import { useLocale } from '@/features/i18n';
import { Portrait } from '@/features/portrait';
import './stage.css';

/** First screen: the name as an outline, the portrait in front of it and the introduction in the corner. */
export function Stage({ children }: { children: ReactNode }) {
  const { stage } = useLocale().messages;
  const [firstName] = owner.name.split(' ');

  return (
    <section className="stage">
      <div className="stage-scene">
        <h1 className="sr-only">{owner.name}</h1>
        <div className="stage-name" aria-hidden="true">
          {firstName}
        </div>
        <Portrait label={stage.portrait} className="stage-face" />
        <div className="stage-lede max-w-lede">{children}</div>
      </div>
    </section>
  );
}
