import { Link } from 'react-router';
import { homeAddress } from '@/config/locales';
import { type BuildInfo, BuildNote } from '@/features/build-info';
import { useLocale } from '@/features/i18n';

/** Footer of every page. */
export function SiteFooter({ build }: { build: BuildInfo }) {
  const { locale, messages } = useLocale();
  return (
    <footer className="flex flex-wrap justify-between gap-x-12 gap-y-3 border-line border-t px-4 py-8 text-muted text-small tablet:px-8 desktop:px-12">
      <BuildNote build={build} />
      <Link className="underline underline-offset-4" to={`${homeAddress(locale)}about-this-site/`}>
        {messages.footer.about}
      </Link>
    </footer>
  );
}
