// scripts/precache-manifest.js — §6.2 Offline pack generation
// Runs after `vite build`. Scans dist/assets, computes sha256 for each file,
// and writes dist/precache-manifest.json consumed by public/sw.js at install.
// The SW hash-verifies every listed asset before activating (fail closed).

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const DIST = path.resolve('dist');
const OUT = path.join(DIST, 'precache-manifest.json');

function sha256File(filePath) {
  const buffer = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

function main() {
  if (!fs.existsSync(DIST)) {
    console.error('[precache-manifest] dist/ not found; run vite build first');
    process.exit(1);
  }

  const entries = [];
  const assetsDir = path.join(DIST, 'assets');

  function addAsset(url) {
    const full = path.join(DIST, url === '/index.html' ? 'index.html' : path.join('assets', path.basename(url)));
    // index.html is at dist/index.html; assets at dist/assets/*
    let resolved;
    if (url === '/index.html') {
      resolved = path.join(DIST, 'index.html');
    } else {
      resolved = path.join(DIST, url);
    }
    if (!fs.existsSync(resolved)) return;
    const stat = fs.statSync(resolved);
    if (!stat.isFile()) return;
    const sha = sha256File(resolved);
    entries.push({ url, revision: sha.slice(0, 12), sha256: sha, sizeBytes: stat.size });
  }

  // Always include the app shell HTML.
  addAsset('/index.html');

  // Include every built asset under /assets/.
  if (fs.existsSync(assetsDir)) {
    for (const file of fs.readdirSync(assetsDir)) {
      const url = `/assets/${file}`;
      addAsset(url);
    }
  }

  entries.sort((a, b) => a.url.localeCompare(b.url));

  const manifest = { version: '2', generatedAt: new Date().toISOString(), assets: entries };
  fs.writeFileSync(OUT, JSON.stringify(manifest, null, 2));
  console.log(`[precache-manifest] wrote ${OUT} with ${entries.length} assets`);
}

main();
