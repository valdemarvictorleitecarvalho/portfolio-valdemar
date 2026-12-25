import { describe, expect, it } from 'vitest';
import { fileFor, headersFor } from './serve';

const files = ['/index.html', '/es/index.html', '/es/_.data', '/404.html'];
const find = (address: string) => fileFor(address, (path) => files.includes(path));

describe('fileFor', () => {
  it('opens the index of a folder, and a file by its name', () => {
    expect(find('/')).toEqual({ path: '/index.html', status: 200 });
    expect(find('/es/?ref=cv')).toEqual({ path: '/es/index.html', status: 200 });
    expect(find('/es/_.data')).toEqual({ path: '/es/_.data', status: 200 });
  });

  it('answers the 404 page for anything else, including addresses that try to leave the folder', () => {
    expect(find('/%').status).toBe(404);
    expect(find('/nothing')).toEqual({ path: '/404.html', status: 404 });
    expect(find('/../package.json').status).toBe(404);
    expect(find('/%2e%2e/%2e%2e/etc/passwd').status).toBe(404);
  });
});

it('sends a folder asked without its slash to the address with it, as the host does', () => {
  expect(find('/es?ref=cv')).toEqual({ path: '/es/?ref=cv', status: 308 });
});

it('sends the headers that the host is told to send', () => {
  const rules = [
    { source: '/assets/(.*)', headers: [{ key: 'Cache-Control', value: 'immutable' }] },
    { source: '/(.*)', headers: [{ key: 'X-Frame-Options', value: 'DENY' }] },
  ];
  expect(headersFor('/assets/a.js', rules)).toEqual({
    'cache-control': 'immutable',
    'x-frame-options': 'DENY',
  });
  expect(headersFor('/es/', rules)).toEqual({ 'x-frame-options': 'DENY' });
});
