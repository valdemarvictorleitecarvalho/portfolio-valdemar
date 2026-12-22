import { BR, ES, US } from 'country-flag-icons/react/3x2';
import { useRef } from 'react';
import { Link, useLocation } from 'react-router';
import { enabledLocales, type Locale, locales } from '@/config/locales';
import { savePreference } from '@/shared/lib/storage';
import { Icon } from '@/shared/ui/icon';
import { useLocale } from '../model/locale-context';
import { LOCALE_KEY, localizedPath } from '../model/resolve-locale';
import './language-menu.css';

const flags = { en: US, 'pt-br': BR, es: ES } satisfies Record<Locale, unknown>;

function Flag({ locale }: { locale: Locale }) {
  const Drawing = flags[locale];
  return <Drawing aria-hidden="true" className="flag" />;
}

/**
 * Menu with one link per language, each to the same page.
 *
 * It uses the browser popover, which brings Escape, closing on an outside click and the return of focus,
 * and works before the page hydrates. The flag is never alone: the language name is always there too.
 */
export function LanguageMenu() {
  const { locale: current, messages } = useLocale();
  const { pathname } = useLocation();
  const menu = useRef<HTMLUListElement>(null);

  return (
    <>
      <button
        type="button"
        popoverTarget="language-menu"
        className="press flex cursor-pointer items-center gap-2 rounded-control p-2"
        aria-label={`${messages.header.language}: ${locales[current].name}`}
      >
        <Flag locale={current} />
        <span className="hidden tablet:inline">{locales[current].name}</span>
        <Icon name="caretDown" className="language-caret" />
      </button>
      <ul ref={menu} id="language-menu" popover="auto" className="language-menu">
        {enabledLocales.map((locale) => (
          <li key={locale}>
            <Link
              to={localizedPath(pathname, locale)}
              lang={locales[locale].lang}
              hrefLang={locales[locale].lang}
              aria-current={locale === current ? 'true' : undefined}
              className="flex items-center gap-3 rounded-control px-3 py-2 hover:bg-grid aria-[current]:font-strong"
              onClick={() => {
                savePreference(LOCALE_KEY, locale);
                menu.current?.hidePopover();
              }}
            >
              <Flag locale={locale} />
              {locales[locale].name}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
