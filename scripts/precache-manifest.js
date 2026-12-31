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
const assets = urls.sort().map((url) => {
  const bytes = fs.readFileSync(path.join(dist, url.slice(1)));
  return { url, sha256: sha256(bytes), sizeBytes: bytes.length };
});
const workerPath = path.join(dist, 'sw.js');
const worker = fs.readFileSync(workerPath, 'utf8');
const version = sha256(JSON.stringify(assets) + worker).slice(0, 16);
fs.writeFileSync(path.join(dist, 'precache-manifest.json'), JSON.stringify({ version, assets }, null, 2));
fs.writeFileSync(workerPath, worker.replace('spreek-shell-build', `spreek-shell-${version}`));
console.log(`[precache-manifest] Version ${version}, ${assets.length} assets`);

fs.writeFileSync(path.join(dist, 'version.json'), JSON.stringify({
  ...releaseSource(), buildId: version, builtAt: new Date().toISOString(),
}, null, 2) + '\n');
