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

const assets = walk(dist).filter((asset) => asset !== 'sw.js' && asset !== 'precache-manifest.json').sort();
if (assets.length === 0) {
  console.error('build-pwa-assets: no built assets found to precache.');
  process.exit(1);
}

const output = path.join(dist, 'precache-manifest.json');
fs.writeFileSync(output, `${JSON.stringify(assets, null, 2)}\n`);
console.log(`build-pwa-assets: wrote ${assets.length} offline assets to dist/precache-manifest.json.`);
