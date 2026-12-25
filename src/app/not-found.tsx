import { useEffect, useRef, useSyncExternalStore } from 'react';
import { Link, useLocation } from 'react-router';
import { defaultLocale, homeAddress, type Locale, locales } from '@/config/locales';
import { localeFromPath } from '@/features/i18n';
import './not-found.css';

/** This page has no data from the build, so its text is here, in every language. */
const texts: Record<Locale, { title: string; text: string; home: string; work: string }> = {
  en: {
    title: 'This page was never drawn',
    text: 'The address may be old, or have a typo.',
    home: 'Go to the start',
    work: 'See the work',
  },
  'pt-br': {
    title: 'Esta página nunca foi desenhada',
    text: 'O endereço pode ser antigo ou ter um erro.',
    home: 'Ir para o início',
    work: 'Ver os projetos',
  },
  es: {
    title: 'Esta página nunca fue dibujada',
    text: 'La dirección puede ser antigua o tener un error.',
    home: 'Ir al inicio',
    work: 'Ver los proyectos',
  },
};

const failed: Record<Locale, { title: string; text: string; again: string }> = {
  en: { title: 'This page did not load', text: 'The connection may have failed.', again: 'Try again' },
  'pt-br': {
    title: 'Esta página não carregou',
    text: 'A conexão pode ter falhado.',
    again: 'Tentar de novo',
  },
  es: { title: 'Esta página no cargó', text: 'La conexión puede haber fallado.', again: 'Intentar de nuevo' },
};

/** For a page that exists and did not arrive. The link loads it whole, which also gets the files of a new build. */
export function LoadFailed() {
  const { pathname } = useLocation();
  const locale = localeFromPath(pathname);
  const text = failed[locale];
  return (
    <main lang={locales[locale].lang} className="not-found">
      <title>{text.title}</title>
      <h1 className="font-heading font-strong text-section">{text.title}</h1>
      <p className="mt-4 text-lead">{text.text}</p>
      <p className="mt-6">
        <a className="link" href={pathname}>
          {text.again}
        </a>
      </p>
    </main>
  );
}

const never = () => () => {};

/** For an address that does not exist, in the language that it seems to be in. The number is only an outline. */
export function NotFound() {
  const { pathname } = useLocation();
  // The same file answers every unknown address, so it arrives in English and changes once it knows where it is.
  const locale = useSyncExternalStore(
    never,
    () => localeFromPath(pathname),
    () => defaultLocale,
  );
  const text = texts[locale];
  const home = homeAddress(locale);
  const number = useRef<HTMLParagraphElement>(null);
  // The file of the 404 is the English one, so the document is told the language too.
  useEffect(() => {
    document.documentElement.lang = locales[locale].lang;
  }, [locale]);

  return (
    <main
      lang={locales[locale].lang}
      className="not-found"
      onPointerMove={({ clientX, clientY }) => {
        const box = number.current?.getBoundingClientRect();
        if (!box) return;
        number.current?.style.setProperty('--x', `${clientX - box.left}px`);
        number.current?.style.setProperty('--y', `${clientY - box.top}px`);
      }}
    >
      <title>{text.title}</title>
      <meta name="robots" content="noindex" />
      <p ref={number} className="not-found-number" aria-hidden="true">
        404
        <span>404</span>
      </p>
      <h1 className="font-heading font-strong text-section">{text.title}</h1>
      <p className="mt-4 text-lead">{text.text}</p>
      <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
        <Link className="link" to={home}>
          {text.home}
        </Link>
        <Link className="link" to={`${home}#work`}>
          {text.work}
        </Link>
      </p>
    </main>
  );
}
