import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { createGzip } from 'node:zlib';

const FOLDER = 'build/client';

const TYPES: Record<string, string> = {
  '.avif': 'image/avif',
  '.css': 'text/css; charset=utf-8',
  '.data': 'text/x-script; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
};
const COMPRESSED = /\.(css|data|html|js|json|svg|txt|xml)$/;

/** File that answers an address, as the host does it: folders have an index, and the rest is the 404 page. */
export function fileFor(
  address: string,
  exists: (path: string) => boolean,
): { path: string; status: number } {
  let path: string;
  try {
    path = normalize(decodeURIComponent(address.split('?')[0] ?? '/'));
  } catch {
    return { path: '/404.html', status: 404 };
  }
  const file = path.endsWith('/') ? `${path}index.html` : path;
  if (!path.startsWith('/..') && exists(file)) return { path: file, status: 200 };
  if (!path.startsWith('/..') && exists(`${path}/index.html`)) {
    const [before, ...query] = address.split('?');
    return { path: [`${before}/`, ...query].join('?'), status: 308 };
  }
  return { path: '/404.html', status: 404 };
}

/** Headers as `vercel.json` writes them. A source is a path with `(.*)` for any rest. */
type Rule = { source: string; headers: { key: string; value: string }[] };

/** The headers that the host sends for an address. */
export const headersFor = (address: string, rules: readonly Rule[]): Record<string, string> =>
  Object.fromEntries(
    rules
      .filter(({ source }) => new RegExp(`^${source}$`).test(address))
      .flatMap(({ headers }) => headers.map(({ key, value }) => [key.toLowerCase(), value])),
  );

/**
 * Serves the finished site like the host will: compressed, with files that never change kept by the browser, and
 * with the real 404 page. Used by the preview, by the browser tests and by the measurements.
 */
export function serve(port: number) {
  if (!existsSync(join(FOLDER, '404.html')))
    throw new Error('There is no finished site. Run pnpm build first.');
  const isFile = (path: string) => existsSync(join(FOLDER, path)) && statSync(join(FOLDER, path)).isFile();
  const { headers: rules }: { headers: Rule[] } = JSON.parse(readFileSync('vercel.json', 'utf8'));
  return createServer((request, response) => {
    const { path, status } = fileFor(request.url ?? '/', isFile);
    if (status === 308) {
      response.writeHead(status, { location: path }).end();
      return;
    }
    const compress = COMPRESSED.test(path) && /\bgzip\b/.test(`${request.headers['accept-encoding']}`);
    response.writeHead(status, {
      'content-type': TYPES[extname(path)] ?? 'application/octet-stream',
      'cache-control': 'no-cache',
      ...headersFor((request.url ?? '/').split('?')[0] ?? '/', rules),
      ...(compress && { 'content-encoding': 'gzip' }),
    });
    const file = createReadStream(join(FOLDER, path));
    if (compress) file.pipe(createGzip()).pipe(response);
    else file.pipe(response);
  }).listen(port, '127.0.0.1');
}

if (import.meta.main) {
  const port = Number(process.argv[2] ?? 4173);
  serve(port).on('listening', () => console.log(`http://127.0.0.1:${port}`));
}
