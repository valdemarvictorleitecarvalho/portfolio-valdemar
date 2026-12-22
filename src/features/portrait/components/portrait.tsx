import { useEffect, useRef } from 'react';
import { currentTheme, subscribeToTheme } from '@/features/theme';
import { createFace } from '../model/face';

/** The portrait, still and complete. It is redrawn only when its size or the theme changes. */
export function Portrait({ label, className }: { label: string; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let stop = () => {};
    let cancelled = false;
    createFace(element).then((face) => {
      if (cancelled) return;
      const redraw = () => {
        face.prepare(currentTheme());
        face.draw();
      };
      const size = new ResizeObserver(redraw);
      size.observe(element);
      const unsubscribe = subscribeToTheme(redraw);
      stop = () => {
        size.disconnect();
        unsubscribe();
      };
    });
    return () => {
      cancelled = true;
      stop();
    };
  }, []);

  return <canvas ref={canvas} role="img" aria-label={label} className={className} />;
}
