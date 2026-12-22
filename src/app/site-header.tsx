import { owner } from '@/config/site';
import { ThemeToggle } from '@/features/theme';

/** Header of every page. It fades into the page instead of drawing a bar over the stage. */
export function SiteHeader() {
  return (
    <header className="site-header fixed inset-x-0 top-0 z-20 flex items-center gap-4 px-4 py-3 font-medium desktop:px-12 desktop:py-4">
      <a className="mr-auto py-2" href="/">
        {owner.name}
      </a>
      <ThemeToggle labels={{ toDark: 'Switch to dark theme', toLight: 'Switch to light theme' }} />
    </header>
  );
}
