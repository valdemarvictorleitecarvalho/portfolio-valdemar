import type { Config } from '@react-router/dev/config';
import { addresses } from './src/config/pages';

export default {
  appDirectory: 'src/app',
  // Every page is a static file: see docs/adr/0001-prerender-with-react-router.md
  ssr: false,
  // With the final slash, because that is the address the language menu links to. The router asks for the
  // data of `/es/` in `/es/_.data`, and without the slash the build would write `/es.data`.
  prerender: [...addresses(), '/sitemap.xml', '/robots.txt'],
} satisfies Config;
