import type { Config } from '@react-router/dev/config';

export default {
  appDirectory: 'src/app',
  // Every page is a static file: see docs/adr/0001-prerender-with-react-router.md
  ssr: false,
  prerender: ['/'],
} satisfies Config;
