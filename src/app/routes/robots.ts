import { siteAddress } from '@/config/address';

/** Everything may be read, and the sitemap says where everything is. */
export const loader = () =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${siteAddress()}/sitemap.xml\n`, {
    headers: { 'content-type': 'text/plain' },
  });
