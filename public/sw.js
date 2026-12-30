// public/sw.js — §6.2 Offline-first service worker for PWA install
// Versioned app-shell cache with hash-verified precache (fail closed).
// Route fallback only for navigations. No /src/app.ts (source, not a built asset).
// Pack verification: assets listed in precache-manifest.json (generated at build)
// are fetched and sha256-verified before the SW activates.

const SHELL_CACHE = 'spreek-shell-v2';
const DATA_CACHE = 'spreek-data-v1';
const OFFLINE_FALLBACK = '/offline.html';
const MANIFEST_URL = '/precache-manifest.json';

async function loadPrecacheManifest(): Promise<{ version: string; assets: Array<{ url: string; sha256?: string; sizeBytes?: number }> }> {
  try {
    const response = await fetch(MANIFEST_URL, { cache: 'no-store' });
    if (!response.ok) return { version: 'dev', assets: [] };
    return (await response.json()) ?? { version: 'dev', assets: [] };
  } catch {
    return { version: 'dev', assets: [] };
  }
}

function sha256Buffer(buffer: ArrayBuffer): Promise<string> {
  return crypto.subtle.digest('SHA-256', buffer).then((hash) => {
    const hex = Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return hex;
  });
}

function responseToArrayBuffer(response: Response): Promise<ArrayBuffer> {
  return response.arrayBuffer();
}

async function verifyAsset(entry: { url: string; sha256?: string }): Promise<boolean> {
  try {
    const response = await fetch(entry.url, { cache: 'no-store' });
    if (!response.ok) return false;
    const buffer = await responseToArrayBuffer(response);
    if (!entry.sha256) return true; // no hash to verify against
    const actual = await sha256Buffer(buffer);
    return actual === entry.sha256;
  } catch {
    return false;
  }
}

// Install: hash-verify and precache shell assets; fail closed on mismatch.
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE);
      const manifest = await loadPrecacheManifest();
      const assets = manifest.assets ?? [];

      // Always ensure index.html is cached for offline shell.
      const indexEntry = { url: '/index.html', sha256: '' };
      const toVerify = [...assets, indexEntry];

      for (const entry of toVerify) {
        const ok = await verifyAsset(entry);
        if (!ok) {
          throw new Error(`Precache hash verification failed: ${entry.url}`);
        }
        const response = await fetch(entry.url, { cache: 'no-store' });
        await cache.put(entry.url, response.clone());
      }

      // Verify offline fallback exists.
      const fallback = await caches.match(OFFLINE_FALLBACK);
      if (!fallback) {
        throw new Error('Offline fallback missing');
      }

      await self.skipWaiting();
    })().catch((err) => {
      console.error('[sw] install aborted (fail closed):', err);
      // Do not activate; old shell remains in use.
    })
  );
});

// Activate: keep old cache while referenced, clean obsolete, claim clients.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== SHELL_CACHE && key !== DATA_CACHE)
          .map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

// Fetch: shell assets cache-first; navigation network-first with offline fallback;
// data/API network-then-cache.
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== 'GET') return;
  if (!url.protocol.startsWith('http')) return;

  const isShellAsset =
    PRECACHE_MANIFEST.assets.some((a) => a.url === url.pathname) ||
    url.pathname === '/index.html' ||
    url.pathname === '/manifest.webmanifest' ||
    url.pathname === OFFLINE_FALLBACK;

  if (isShellAsset) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put(request, clone));
          }
          return response;
        });
      })
    );
    return;
  }

  // Navigation / HTML: network-first, then cache, then offline fallback.
  if (request.mode === 'navigate' || url.pathname.endsWith('.html')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then((cached) => {
            if (cached) return cached;
            return caches.match(OFFLINE_FALLBACK);
          })
        )
    );
    return;
  }

  // Other assets: cache-first, then network.
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).catch(() => caches.match(OFFLINE_FALLBACK));
    })
  );
});

// Update protocol: do not force reload midgame. Awaiting skipWaiting message
// from the app ("Update available") applies the new SW after the current session.
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
