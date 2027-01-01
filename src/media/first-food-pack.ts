declare const __SPREEK_COMMIT__: string;

const manifestUrl = '/first-food-pack.json';
const cacheName = () => `spreek-pack-00d-${__SPREEK_COMMIT__}`;

interface PackAsset {
  url: string;
  sha256: string;
  sizeBytes: number;
}

interface FoodPack {
  id: '00d';
  commit: string;
  assets: PackAsset[];
}

async function readPack(response: Response): Promise<FoodPack> {
  if (!response.ok) throw new Error('Pack manifest unavailable');
  const pack = await response.json() as FoodPack;
  if (pack?.id !== '00d' || pack.commit !== __SPREEK_COMMIT__ || !Array.isArray(pack.assets) ||
      !pack.assets.length || !pack.assets.every((entry) =>
        /^\/assets\/lessons\/00d\/[\w.-]+$/.test(entry?.url) &&
        /^[a-f0-9]{64}$/.test(entry.sha256) && Number.isSafeInteger(entry.sizeBytes) && entry.sizeBytes > 0) ||
      new Set(pack.assets.map((entry) => entry.url)).size !== pack.assets.length) {
    throw new Error('This media pack does not match the running app');
  }
  return pack;
}

async function hasAllAssets(pack: FoodPack): Promise<boolean> {
  const matches = await Promise.all(pack.assets.map((entry) => caches.match(entry.url, { cacheName: cacheName() })));
  return matches.every(Boolean);
}

export async function firstFoodPackStatus(): Promise<{ installed: boolean; bytes: number }> {
  const marker = await caches.match(manifestUrl, { cacheName: cacheName() });
  const pack = await readPack(marker ?? await fetch(manifestUrl, { cache: 'no-store' }));
  return { installed: Boolean(marker) && await hasAllAssets(pack), bytes: pack.assets.reduce((total, entry) => total + entry.sizeBytes, 0) };
}

export async function installFirstFoodPack(progress: (done: number, total: number) => void): Promise<void> {
  const response = await fetch(manifestUrl, { cache: 'no-store' });
  const pack = await readPack(response.clone());
  const cache = await caches.open(cacheName());
  for (const [index, entry] of pack.assets.entries()) {
    const source = await fetch(entry.url, { cache: 'no-store' });
    if (!source.ok) throw new Error('Media download failed');
    const bytes = await source.clone().arrayBuffer();
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    const hash = Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join('');
    if (bytes.byteLength !== entry.sizeBytes || hash !== entry.sha256) throw new Error('Media verification failed');
    await cache.put(entry.url, source);
    progress(index + 1, pack.assets.length);
  }
  await cache.put(manifestUrl, response);
}

export async function removeFirstFoodPack(): Promise<void> {
  await caches.delete(cacheName());
}
