import again from '@phosphor-icons/core/regular/arrow-counter-clockwise.svg?url';
import arrowLeft from '@phosphor-icons/core/regular/arrow-left.svg?url';
import arrowUpRight from '@phosphor-icons/core/regular/arrow-up-right.svg?url';
import caretDown from '@phosphor-icons/core/regular/caret-down.svg?url';
import check from '@phosphor-icons/core/regular/check.svg?url';
import copy from '@phosphor-icons/core/regular/copy.svg?url';
import eyes from '@phosphor-icons/core/regular/eyes.svg?url';
import gitMerge from '@phosphor-icons/core/regular/git-merge.svg?url';
import magnifyingGlass from '@phosphor-icons/core/regular/magnifying-glass.svg?url';
import moon from '@phosphor-icons/core/regular/moon.svg?url';
import pause from '@phosphor-icons/core/regular/pause.svg?url';
import play from '@phosphor-icons/core/regular/play.svg?url';
import sun from '@phosphor-icons/core/regular/sun.svg?url';
import x from '@phosphor-icons/core/regular/x.svg?url';
import type { CSSProperties } from 'react';

const icons = {
  again,
  arrowLeft,
  arrowUpRight,
  caretDown,
  check,
  copy,
  eyes,
  gitMerge,
  magnifyingGlass,
  moon,
  pause,
  play,
  sun,
  x,
};

/** Names of the Phosphor icons in use. Add one by importing its SVG above. */
export type IconName = keyof typeof icons;

/**
 * Draws a Phosphor icon in the current text colour.
 *
 * It masks the original SVG instead of using the React package, which ships six weights of every icon.
 * It is always decorative: the control around it carries the label.
 */
export function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  const style = { '--icon': `url("${icons[name]}")` } as CSSProperties;
  return <span aria-hidden="true" className={`icon ${className}`} style={style} />;
}
