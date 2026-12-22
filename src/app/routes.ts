import { index, type RouteConfig, route } from '@react-router/dev/routes';
import { enabledLocales, locales } from '../config/locales';

// The same files serve every language. Each one needs its own id because React Router uses the file as the default.
export default enabledLocales.map((locale) =>
  route(locales[locale].segment, 'routes/locale.tsx', { id: `locale-${locale}` }, [
    index('routes/home.tsx', { id: `home-${locale}` }),
    route('about-this-site', 'routes/about.tsx', { id: `about-${locale}` }),
    route('work/:slug', 'routes/work.tsx', { id: `work-${locale}` }),
  ]),
) satisfies RouteConfig;
