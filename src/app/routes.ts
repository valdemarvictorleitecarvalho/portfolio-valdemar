import { index, type RouteConfig, route } from '@react-router/dev/routes';
import { enabledLocales, locales } from '../config/locales';

// The same files serve every language. Each one needs its own id because React Router uses the file as the default.
const pages = enabledLocales.map((locale) =>
  route(locales[locale].segment, 'routes/locale.tsx', { id: `locale-${locale}` }, [
    index('routes/home.tsx', { id: `home-${locale}` }),
    route('about-this-site', 'routes/about.tsx', { id: `about-${locale}` }),
    route('work/:slug', 'routes/work.tsx', { id: `work-${locale}` }),
  ]),
);

/** Every address of the site. The pages repeat for each language, and the two files for robots do not. */
export default [
  ...pages,
  route('sitemap.xml', 'routes/sitemap.ts'),
  route('robots.txt', 'routes/robots.ts'),
] satisfies RouteConfig;
