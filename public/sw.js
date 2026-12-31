const SHELL_CACHE = 'spreek-shell-build';
const MANIFEST_URL = '/precache-manifest.json';

async function verifyAndCache(cache, entry) {
  const response = await fetch(entry.url, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Could not fetch ${entry.url}`);
  const bytes = await response.clone().arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const hash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
  if (hash !== entry.sha256) throw new Error(`Precache verification failed for ${entry.url}`);
  await cache.put(entry.url, response);
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const response = await fetch(MANIFEST_URL, { cache: 'no-store' });
    if (!response.ok) throw new Error('Spreek precache manifest unavailable');
    const { assets } = await response.json();
    if (!assets.some((entry) => entry.url === '/index.html')) throw new Error('Spreek app shell missing');
    const cache = await caches.open(SHELL_CACHE);
    try {
      for (const entry of assets) await verifyAndCache(cache, entry);
    } catch (error) {
      await caches.delete(SHELL_CACHE);
      throw error;
    }
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith('spreek-shell-') && key !== SHELL_CACHE)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(SHELL_CACHE);
    if (request.mode === 'navigate') {
      const shell = await cache.match('/index.html');
      if (shell) return shell;
    }
    return (await cache.match(request)) ?? fetch(request);
  })());
});
