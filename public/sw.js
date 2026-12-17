const CACHE_PREFIX = 'krishiai-game-shell-';
const CACHE_NAME = `${CACHE_PREFIX}v3`;
const APP_BASE = new URL('./', self.registration.scope);
const APP_SHELL = [
  '',
  'index.html',
  'games/',
  'games/index.html',
  'manifest.webmanifest',
  'icons/app-icon.svg',
  'icons/app-192.png',
  'icons/app-512.png',
].map((path) => new URL(path, APP_BASE).toString());

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      const manifestUrl = new URL('precache-manifest.json', APP_BASE);
      const manifestResponse = await fetch(manifestUrl);
      if (!manifestResponse.ok) throw new Error('Unable to load PWA precache manifest');
      const assets = await manifestResponse.json();
      if (!Array.isArray(assets)) throw new Error('Invalid PWA precache manifest');
      const assetUrls = assets.map((asset) => new URL(asset, APP_BASE).toString());
      const uniqueUrls = [...new Set([...APP_SHELL, ...assetUrls])];
      await cache.addAll(uniqueUrls);
      await self.skipWaiting();
    }),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  const appPath = new URL(APP_BASE).pathname;

  if (
    request.method !== 'GET' ||
    url.origin !== self.location.origin ||
    !url.pathname.startsWith(appPath) ||
    url.pathname.startsWith(`${appPath}api/`)
  ) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(request);
      if (response && response.ok && response.type === 'basic') {
        await cache.put(request, response.clone());
      }
      return response;
    } catch {
      const cached = await caches.match(request);
      if (cached) return cached;

      if (request.mode === 'navigate') {
        const appIndex = new URL('index.html', APP_BASE).toString();
        return (await caches.match(appIndex)) || Response.error();
      }
      return Response.error();
    }
  })());
});
