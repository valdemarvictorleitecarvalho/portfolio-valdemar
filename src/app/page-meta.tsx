import { useLocation } from 'react-router';
import { defaultLocale, enabledLocales, locales } from '@/config/locales';
import { owner } from '@/config/site';
import { localizedPath, useLocale } from '@/features/i18n';
import { usePageContext } from './page-context';

type PageMetaProps = {
  title: string;
  description: string;
  /** Says who this is about to search engines. Only the home has it. */
  person?: { jobTitle: string };
};

/** Everything about a page that search engines and shared links read. React moves these tags to the head. */
export function PageMeta({ title, description, person }: PageMetaProps) {
  const { locale } = useLocale();
  const { site } = usePageContext();
  const { pathname } = useLocation();
  const addressIn = (other: typeof locale) => `${site}${localizedPath(pathname, other)}`;
  const image = `${site}/og/${locale}.jpg`;

  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={addressIn(locale)} />
      {enabledLocales.map((other) => (
        <link key={other} rel="alternate" hrefLang={locales[other].lang} href={addressIn(other)} />
      ))}
      <link rel="alternate" hrefLang="x-default" href={addressIn(defaultLocale)} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={owner.name} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={addressIn(locale)} />
      <meta property="og:locale" content={locales[locale].lang.replace('-', '_')} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta name="twitter:card" content="summary_large_image" />
      {person && (
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: our own constants, as search engines expect them
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Person',
              name: owner.name,
              jobTitle: person.jobTitle,
              url: addressIn(locale),
              image,
              sameAs: [owner.github, owner.linkedin],
              worksFor: { '@type': 'Organization', name: 'VTEX Lab' },
              alumniOf: { '@type': 'CollegeOrUniversity', name: 'Universidade Federal de Campina Grande' },
              address: { '@type': 'PostalAddress', addressLocality: 'Campina Grande', addressCountry: 'BR' },
            }),
          }}
        />
      )}
    </>
  );
}
