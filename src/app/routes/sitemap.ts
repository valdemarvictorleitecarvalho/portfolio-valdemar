import { siteAddress } from '@/config/address';
import { enabledLocales, locales } from '@/config/locales';
import { pages } from '@/config/pages';
import { addressOf } from '@/config/paths';

/** Every page in every language, for search engines. */
export function loader() {
  const site = siteAddress();
  const entries = pages().flatMap((page) =>
    enabledLocales.map((locale) => {
      const others = enabledLocales.map(
        (other) =>
          `<xhtml:link rel="alternate" hreflang="${locales[other].lang}" href="${site}${addressOf(page, other)}"/>`,
      );
      return `<url><loc>${site}${addressOf(page, locale)}</loc>${others.join('')}</url>`;
    }),
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`,
    { headers: { 'content-type': 'application/xml' } },
  );
}
