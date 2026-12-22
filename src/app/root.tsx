import type { ReactNode } from 'react';
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router';
import bodyFont from '@/assets/fonts/archivo-body.woff2?url';
import nameFont from '@/assets/fonts/archivo-name.woff2?url';
import { themeScript } from '@/features/theme';
import type { Route } from './+types/root';
import { SiteHeader } from './site-header';
import './app.css';

// Only the two fonts of the first screen are preloaded: they decide the largest paint.
export const links: Route.LinksFunction = () =>
  [bodyFont, nameFont].map((href) => ({
    rel: 'preload',
    href,
    as: 'font',
    type: 'font/woff2',
    crossOrigin: 'anonymous',
  }));

/** The HTML document shared by every page, prerendered at build time. */
export function Layout({ children }: { children: ReactNode }) {
  return (
    // The head script sets data-theme before React runs, so the attribute differs from the HTML on purpose.
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: our own constant, and it must run before the first paint */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <>
      <SiteHeader />
      <Outlet />
    </>
  );
}
