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

async function serveRange(response, range) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  const bytes = await response.arrayBuffer();
  const size = bytes.byteLength;
  if (!match || (!match[1] && !match[2])) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  }
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (start > end || start >= size) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  }
  return new Response(bytes.slice(start, end + 1), {
    status: 206,
    headers: {
      'Accept-Ranges': 'bytes',
      'Content-Type': response.headers.get('Content-Type') || 'application/octet-stream',
      'Content-Length': String(end - start + 1),
      'Content-Range': `bytes ${start}-${end}/${size}`,
    },
  });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname === '/version.json') return;
  event.respondWith((async () => {
    const cache = await caches.open(SHELL_CACHE);
    if (request.mode === 'navigate') {
      const shell = await cache.match('/index.html');
      if (shell) return shell;
    }
    // Precached URLs are same-origin, immutable build assets. Requests
    // for modules can carry a different Origin on a browser reload.
    const cached = await cache.match(request.url, { ignoreVary: true });
    const range = request.headers.get('Range');
    return cached ? (range ? serveRange(cached, range) : cached) : fetch(request);
  })());
});
