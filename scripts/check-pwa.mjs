#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const fail = (message) => {
  console.error(`PWA check failed: ${message}`);
  process.exit(1);
};
const manifestPath = path.join(root, 'public', 'manifest.webmanifest');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const sw = fs.readFileSync(path.join(root, 'public', 'sw.js'), 'utf8');
const entry = fs.readFileSync(path.join(root, 'src', 'main.tsx'), 'utf8');
const app = fs.readFileSync(path.join(root, 'src', 'App.tsx'), 'utf8');
const html = fs.readFileSync(path.join(root, 'dist', 'index.html'), 'utf8');
const dist = path.join(root, 'dist');
const expectedBase = process.env.GITHUB_PAGES ? '/diagnosis_game/' : '/';

if (manifest.display !== 'standalone') fail('manifest must launch in standalone app mode');

if (manifest.start_url !== './') fail('installed PWA must launch at the home hub root');
if (!Array.isArray(manifest.shortcuts) || manifest.shortcuts.length < 3) fail('manifest must provide quick-launch shortcuts for core learning stages');
if (!app.includes("beforeinstallprompt") || !app.includes("home-navigation-drawer")) fail('the Home drawer must expose the native PWA install flow');

if (!manifest.start_url || !manifest.scope) fail('manifest must define start_url and scope');
if (manifest.scope !== './' || !manifest.start_url.startsWith('./')) {
  fail('manifest start_url and scope must be relative so Vercel and GitHub Pages both work');
}
for (const size of ['192x192', '512x512']) {
  const icon = manifest.icons.find((item) => item.sizes === size && item.type === 'image/png');
  if (!icon) fail(`manifest is missing its ${size} PNG icon`);
  const iconPath = path.join(root, 'public', icon.src.replace(/^\.\//, ''));
  if (!fs.existsSync(iconPath)) fail(`manifest icon does not exist: ${icon.src}`);
  const bytes = fs.readFileSync(iconPath);
  if (bytes.length < 100 || bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') {
    fail(`manifest icon is not a valid PNG: ${icon.src}`);
  }
}
if (!entry.includes('import.meta.env.BASE_URL') || !entry.includes('navigator.serviceWorker') || !entry.includes('.register(')) {
  fail('service worker must register using Vite BASE_URL');
}
if (!sw.includes('self.skipWaiting()') || !sw.includes('self.clients.claim()')) {
  fail('service worker must activate updates and claim controlled pages');
}
if (!sw.includes('request.mode === \'navigate\'') || !sw.includes('api/') || !sw.includes('precache-manifest.json') || !sw.includes('new Set([...APP_SHELL, ...assetUrls])')) {
  fail('service worker must provide an offline navigation fallback and bypass API requests');
}
if (!html.includes(`${expectedBase}manifest.webmanifest`)) {
  fail(`built HTML does not reference the manifest at ${expectedBase}`);
}
const precachePath = path.join(dist, 'precache-manifest.json');
if (!fs.existsSync(precachePath)) fail('built precache manifest is missing');
const precacheAssets = JSON.parse(fs.readFileSync(precachePath, 'utf8'));
if (!Array.isArray(precacheAssets) || precacheAssets.length === 0) fail('precache manifest must include built application assets');
for (const gameAsset of ['games/diagnosis/game/index.html', 'smart_farmer_game_v3.html']) {
  if (!precacheAssets.includes(gameAsset)) fail(`offline precache is missing the game entry: ${gameAsset}`);
}
for (const asset of precacheAssets) {
  if (!fs.existsSync(path.join(dist, asset))) fail(`precache asset is missing from build: ${asset}`);
}
if (!html.includes(`${expectedBase}icons/app-192.png`) || !html.includes('mobile-web-app-capable')) fail('HTML must provide a base-aware Android/iOS app icon and mobile app metadata');
if (!html.includes(`${expectedBase}assets/`) || html.includes(`${expectedBase}src/main.tsx`)) fail('Vite must rewrite the source entry to a base-aware built asset path');
for (const asset of ['sw.js', 'manifest.webmanifest', 'precache-manifest.json', 'icons/app-192.png', 'icons/app-512.png']) {
  if (!fs.existsSync(path.join(dist, asset))) fail(`built PWA asset is missing: ${asset}`);
}
console.log(`PWA checks passed (base: ${expectedBase}; standalone, manifest icons, service worker and offline fallback).`);
