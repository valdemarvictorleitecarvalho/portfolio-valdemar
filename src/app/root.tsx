import type { ReactNode } from 'react';
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
} from 'react-router';
import bodyFont from '@/assets/fonts/archivo-body.woff2?url';
import nameFont from '@/assets/fonts/archivo-name.woff2?url';
import { enabledLocales, locales } from '@/config/locales';
import { localeFromPath, localeScript } from '@/features/i18n';
import { themeColors, themeScript } from '@/features/theme';
import type { Route } from './+types/root';
import { LoadFailed, NotFound } from './not-found';
import './app.css';

/** Files that the browser should know about before it reads the page. */
// Only the two fonts of the first screen are preloaded: they decide the largest paint.
export const links: Route.LinksFunction = () => [
  ...[bodyFont, nameFont].map(
    (href) => ({ rel: 'preload', href, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' }) as const,
  ),
  { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
  { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
];

const headScript = `${localeScript(enabledLocales)};${themeScript}`;

/** The HTML document shared by every page, prerendered at build time. */
export function Layout({ children }: Readonly<{ children: ReactNode }>) {
  const { lang } = locales[localeFromPath(useLocation().pathname)];
  return (
    // The head script sets data-theme before React runs, so the attribute differs from the HTML on purpose.
    <html lang={lang} suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light dark" />
        {/* The head script sets the colour of the theme that it chose. */}
        <meta name="theme-color" content={themeColors.light} suppressHydrationWarning />
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: our own constants, and they must run before the first paint */}
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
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

/** Adds nothing around the page: each route draws its own frame. */
export default function App() {
  return <Outlet />;
}

/** What an unknown address receives before JavaScript runs. The host serves it as the 404 page. */
export const HydrateFallback = NotFound;

/** An address without a page is one thing, and a page that did not arrive, on a bad connection, is another. */
export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  return isRouteErrorResponse(error) && error.status === 404 ? <NotFound /> : <LoadFailed />;
}
