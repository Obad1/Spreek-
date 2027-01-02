const SHELL_CACHE = 'spreek-shell-build';
const FIRST_FOOD_CACHE = 'spreek-pack-00d-build';
const PACK_MARKER = '/first-food-pack.json';
const MANIFEST_URL = '/precache-manifest.json';
const COMPLETE_MARKER = '/__spreek_shell_complete__';

async function verifyAndCache(cache, entry) {
  // Pages redirects /index.html to /. Fetch the canonical document while keeping its
  // manifest key, so a cached navigation never inherits the redirect history.
  const response = await fetch(entry.url === '/index.html' ? '/' : entry.url, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Could not fetch ${entry.url}`);
  const bytes = await response.clone().arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const hash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
  if (hash !== entry.sha256) throw new Error(`Precache verification failed for ${entry.url}`);
  if (response.redirected) {
    if (new URL(response.url).origin !== self.location.origin) throw new Error('Cross-origin precache redirect');
    const headers = new Headers(response.headers);
    headers.delete('Content-Encoding');
    headers.delete('Content-Length');
    await cache.put(entry.url, new Response(bytes, { status: response.status, statusText: response.statusText, headers }));
  } else {
    await cache.put(entry.url, response);
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const response = await fetch(MANIFEST_URL, { cache: 'no-store' });
    if (!response.ok) throw new Error('Spreek precache manifest unavailable');
    const { version, assets } = await response.json();
    if (SHELL_CACHE !== `spreek-shell-${version}` || !Array.isArray(assets) ||
        !assets.every((entry) => typeof entry?.url === 'string' &&
          /^\/(?:assets\/[a-zA-Z0-9_./-]+|index\.html|offline\.html|manifest\.webmanifest|favicon\.ico)$/.test(entry.url) &&
          !entry.url.includes('..') && /^[a-f0-9]{64}$/.test(entry.sha256)) ||
        new Set(assets.map((entry) => entry.url)).size !== assets.length ||
        !assets.some((entry) => entry.url === '/index.html')) throw new Error('Invalid Spreek shell manifest');
    const cache = await caches.open(SHELL_CACHE);
    if (await cache.match(COMPLETE_MARKER) && (await Promise.all(assets.map((entry) => cache.match(entry.url)))).every(Boolean)) return;
    await cache.delete(COMPLETE_MARKER);
    try {
      const batchSize = 4;
      for (let offset = 0; offset < assets.length; offset += batchSize) {
        const results = await Promise.allSettled(
          assets.slice(offset, offset + batchSize).map((entry) => verifyAndCache(cache, entry)),
        );
        // Finish in-flight writes before the failure path deletes the incomplete cache.
        const failed = results.find((result) => result.status === 'rejected');
        if (failed) throw failed.reason;
      }
      await cache.put(COMPLETE_MARKER, new Response(version));
    } catch (error) {
      await caches.delete(SHELL_CACHE);
      throw error;
    }
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    // Keep the most recent previous shell available for a compatible rollback.
    const older = keys.filter((key) => key.startsWith('spreek-shell-') && key !== SHELL_CACHE);
    await Promise.all(older.slice(0, -1).map((key) => caches.delete(key)));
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
  if (request.method !== 'GET' || url.origin !== self.location.origin ||
      ['/version.json', PACK_MARKER].includes(url.pathname) ||
      url.pathname.startsWith('/dictionary/reference/')) return;
  event.respondWith((async () => {
    const cache = await caches.open(SHELL_CACHE);
    if (request.mode === 'navigate') {
      const shell = await cache.match('/index.html');
      if (shell) return shell;
    }
    // Precached URLs are same-origin, immutable build assets. Requests
    // for modules can carry a different Origin on a browser reload.
    let cached = await cache.match(request.url, { ignoreVary: true });
    if (!cached && url.pathname.startsWith('/assets/lessons/00d/')) {
      const pack = await caches.match(PACK_MARKER, { cacheName: FIRST_FOOD_CACHE });
      if (pack) cached = await caches.match(url.pathname, { cacheName: FIRST_FOOD_CACHE, ignoreVary: true });
    }
    const range = request.headers.get('Range');
    return cached ? (range ? serveRange(cached, range) : cached) : fetch(request);
  })());
});
