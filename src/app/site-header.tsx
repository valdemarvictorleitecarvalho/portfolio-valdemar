import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { owner } from '@/config/site';
import { LanguageMenu, localeFromPath, localizedPath, useLocale } from '@/features/i18n';
import { ThemeToggle } from '@/features/theme';

/** Header of every page. It fades into the page instead of drawing a bar over the stage. */
export function SiteHeader({ children }: Readonly<{ children?: ReactNode }>) {
  const { messages } = useLocale();
  const home = localizedPath('/', localeFromPath(useLocation().pathname));

  return (
    <>
      {/* The router only scrolls to the content. The focus has to go too, or the next Tab would come back here. */}
      <Link className="skip" to="#content" onClick={() => document.getElementById('content')?.focus()}>
        {messages.header.skip}
      </Link>
      <header className="site-header fixed inset-x-0 top-0 z-20 flex items-center gap-1 px-4 py-3 font-medium tablet:gap-2 desktop:px-12 desktop:py-4">
        <Link
          className="mr-auto whitespace-nowrap py-2 text-small tablet:text-body"
          to={home}
          aria-label={messages.header.home}
        >
          {owner.name}
        </Link>
        <nav className="mr-4 hidden gap-6 tablet:flex" aria-label={messages.header.main}>
          <Link className="py-2" to={`${home}#work`}>
            {messages.header.work}
          </Link>
          <Link className="py-2" to={`${home}#contact`}>
            {messages.header.contact}
          </Link>
        </nav>
        {children}
        <LanguageMenu />
        <ThemeToggle labels={messages.header} />
      </header>
    </>
  );
}
