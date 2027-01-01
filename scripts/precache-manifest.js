import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { releaseSource } from './release-info.mjs';

const dist = path.resolve('dist');
const sha256 = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
const urls = ['/index.html', '/offline.html', '/manifest.webmanifest', '/favicon.ico'];

function collectAssets(directory) {
  for (const entry of fs.readdirSync(path.join(dist, directory), { withFileTypes: true })) {
    const relative = path.posix.join(directory, entry.name);
    if (entry.isDirectory()) collectAssets(relative);
    else if (entry.isFile() && !entry.name.endsWith('.map')) urls.push('/' + relative);
  }
}

collectAssets('assets');
const entries = urls.sort().map((url) => {
  const bytes = fs.readFileSync(path.join(dist, url.slice(1)));
  return { url, sha256: sha256(bytes), sizeBytes: bytes.length };
});
const dictionaryUrl = '/dictionary/town-v1.json';
const dictionaryBytes = fs.readFileSync(path.join(dist, dictionaryUrl.slice(1)));
const dictionaryEntries = JSON.parse(dictionaryBytes);
fs.writeFileSync(path.join(dist, 'dictionary/manifest.json'), JSON.stringify({
  url: dictionaryUrl, sizeBytes: dictionaryBytes.length, sha256: sha256(dictionaryBytes),
  entries: dictionaryEntries.length,
}) + '\n');
const source = releaseSource();
const isFirstFoodMedia = (entry) => entry.url.startsWith('/assets/lessons/00d/');
const pack = entries.filter(isFirstFoodMedia);
if (!pack.length) throw new Error('First food media pack is empty.');
const assets = entries.filter((entry) => !isFirstFoodMedia(entry));
const packManifest = { id: '00d', commit: source.commit, assets: pack };
fs.writeFileSync(path.join(dist, 'first-food-pack.json'), JSON.stringify(packManifest));
const workerPath = path.join(dist, 'sw.js');
const worker = fs.readFileSync(workerPath, 'utf8');
const version = sha256(JSON.stringify(assets) + worker).slice(0, 16);
fs.writeFileSync(path.join(dist, 'precache-manifest.json'), JSON.stringify({ version, assets }, null, 2));
fs.writeFileSync(workerPath, worker.replace('spreek-shell-build', `spreek-shell-${version}`)
  .replace('spreek-pack-00d-build', `spreek-pack-00d-${source.commit}`));
console.log(`[precache-manifest] Version ${version}, ${assets.length} assets`);

fs.writeFileSync(path.join(dist, 'version.json'), JSON.stringify({
  ...source, buildId: version, builtAt: new Date().toISOString(),
}, null, 2) + '\n');
