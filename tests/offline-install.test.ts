import { createHash, webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';

const version = '0123456789abcdef';
const shell = 'spreek-shell-' + version;
const marker = '/__spreek_shell_complete__';
const html = '<main>Spreek</main>';
const asset = { url: '/index.html', sha256: createHash('sha256').update(html).digest('hex') };
const script = readFileSync('public/sw.js', 'utf8').replace('spreek-shell-build', shell);

function installer(cached: Map<string, Map<string, Response>>, assetResponse: Response, versionOverride = version, failWrite = false) {
  let install: ((event: { waitUntil: (promise: Promise<void>) => void }) => void) | undefined;
  runInNewContext(script, {
    Response, Headers, URL,
    crypto: webcrypto,
    self: {
      location: { origin: 'https://spreek.pages.dev' },
      addEventListener(name: string, handler: typeof install) { if (name === 'install') install = handler; },
    },
    caches: {
      async open(name: string) {
        const cache = cached.get(name) ?? new Map<string, Response>();
        cached.set(name, cache);
        return {
          match: async (url: string) => cache.get(url),
          put: async (url: string, response: Response) => {
            if (failWrite && url === marker) throw new DOMException('Cache full', 'QuotaExceededError');
            cache.set(url, response);
          },
          delete: async (url: string) => cache.delete(url),
        };
      },
      delete: async (name: string) => cached.delete(name),
    },
    fetch: async (url: string) => url === '/precache-manifest.json'
      ? Response.json({ version: versionOverride, assets: [asset] })
      : assetResponse,
  });
  return new Promise<void>((resolve, reject) => {
    install!({ waitUntil: (run) => { void run.then(resolve, reject); } });
  });
}

describe('offline shell verification', () => {
  it('rejects corrupt bytes while preserving the last working version', async () => {
    const previous = new Map([['/index.html', new Response('previous build')]]);
    const caches = new Map([['spreek-shell-old', previous]]);
    await expect(installer(caches, new Response('corrupt'))).rejects.toThrow('verification failed');
    expect(caches.get('spreek-shell-old')).toBe(previous);
    expect(caches.has(shell)).toBe(false);
  });

  it.each([
    ['an interrupted asset download', new Response(null, { status: 503 }), false, 'Could not fetch'],
    ['quota exhaustion during commit', new Response(html), true, 'Cache full'],
  ] as const)('preserves the previous shell after %s', async (_scenario, response, failWrite, message) => {
    const previous = new Map([['/index.html', new Response('previous build')]]);
    const caches = new Map([['spreek-shell-old', previous]]);
    await expect(installer(caches, response, version, failWrite)).rejects.toThrow(message);
    expect(await caches.get('spreek-shell-old')?.get('/index.html')?.text()).toBe('previous build');
    expect(caches.has(shell)).toBe(false);
  });

  it('reuses a completed shell when a same-version reinstall cannot download its assets', async () => {
    const caches = new Map<string, Map<string, Response>>();
    await installer(caches, new Response(html));
    expect(await caches.get(shell)?.get(marker)?.text()).toBe(version);
    await installer(caches, new Response(null, { status: 503 }));
    expect(await caches.get(shell)?.get('/index.html')?.text()).toBe(html);
  });

  it('stores a redirect-free navigation response after same-origin canonicalization', async () => {
    const caches = new Map<string, Map<string, Response>>();
    const response = new Response(html, { headers: { 'Content-Type': 'text/html', 'Content-Encoding': 'gzip' } });
    Object.defineProperties(response, {
      redirected: { value: true },
      url: { value: 'https://spreek.pages.dev/' },
    });
    await installer(caches, response);
    const stored = caches.get(shell)?.get('/index.html');
    expect(stored?.redirected).toBe(false);
    expect(stored?.headers.get('Content-Encoding')).toBeNull();
    expect(await stored?.text()).toBe(html);
  });

  it('rejects a manifest from a different build without staging a cache', async () => {
    const caches = new Map<string, Map<string, Response>>();
    await expect(installer(caches, new Response(html), 'unexpected')).rejects.toThrow('Invalid Spreek shell manifest');
    expect(caches.size).toBe(0);
  });
});
