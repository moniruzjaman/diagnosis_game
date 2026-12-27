#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve(process.cwd(), 'dist');
const assetsDir = path.join(dist, 'assets');
if (!fs.existsSync(assetsDir)) {
  console.error('build-pwa-assets: dist/assets is missing — run the Vite build first.');
  process.exit(1);
}

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) return walk(absolute);
    if (entry.isFile() && !entry.name.endsWith('.map')) {
      return [path.relative(dist, absolute).split(path.sep).join('/')];
    }
    return [];
  });
}

// The 108 handbook photographs (public/symptom-photos/) are excluded from the
// install-time precache on purpose: they are ~1.2 MB and rural installs stay
// light this way, while the service worker still runtime-caches every photo
// the moment it is first viewed (network-first strategy in sw.js), so each
// game is fully offline on its second play.
const assets = walk(dist)
  .filter((asset) => asset !== 'sw.js' && asset !== 'precache-manifest.json' && !asset.startsWith('symptom-photos/'))
  .sort();
if (assets.length === 0) {
  console.error('build-pwa-assets: no built assets found to precache.');
  process.exit(1);
}

const output = path.join(dist, 'precache-manifest.json');
fs.writeFileSync(output, `${JSON.stringify(assets, null, 2)}\n`);
console.log(`build-pwa-assets: wrote ${assets.length} offline assets to dist/precache-manifest.json.`);
