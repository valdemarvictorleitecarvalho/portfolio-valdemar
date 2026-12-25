import { describe, expect, it } from 'vitest';
import { fileFor } from './serve';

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
