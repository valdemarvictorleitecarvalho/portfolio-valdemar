import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { enabledLocales, homeAddress, locales } from '../src/config/locales.ts';
import { serve } from './serve.ts';

/**
 * Takes the picture that appears when someone shares a link: the first screen of the finished site, in each language,
 * without the controls. Also makes the icon for phones. Usage, after a build: `pnpm og:build`
 */
const PORT = 4175;
const SIZE = { width: 1200, height: 630 };
const HIDDEN = '.site-header, .stage-controls, .stage-foot ul { visibility: hidden !important }';

const server = serve(PORT);
const browser = await chromium.launch();
try {
  mkdirSync('public/og', { recursive: true });
  for (const locale of enabledLocales) {
    const page = await browser.newPage({
      viewport: SIZE,
      deviceScaleFactor: 2,
      colorScheme: 'light',
      locale: locales[locale].lang,
    });
    await page.goto(`http://127.0.0.1:${PORT}${homeAddress(locale)}`, { waitUntil: 'networkidle' });
    await page.addStyleTag({ content: HIDDEN });
    await page.locator('section.stage[data-ready]').waitFor();
    // Enough for the fine face inside the lens to be drawn.
    await page.waitForTimeout(1500);
    const picture = await page.screenshot();
    const { size } = await sharp(picture)
      .resize(SIZE)
      .jpeg({ quality: 82, mozjpeg: true })
      .toFile(`public/og/${locale}.jpg`);
    console.log(`og/${locale}.jpg: ${Math.round(size / 1024)} KB`);
    await page.close();
  }
  await sharp('public/favicon.svg', { density: 400 })
    .resize(140, 140)
    .extend({ top: 20, bottom: 20, left: 20, right: 20, background: '#f5f7f9' })
    .flatten({ background: '#f5f7f9' })
    .png()
    .toFile('public/apple-touch-icon.png');
} finally {
  await browser.close();
  server.close();
}
