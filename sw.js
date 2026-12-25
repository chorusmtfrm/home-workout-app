'use strict';

const CACHE_NAME = 'workout-pwa-v17';
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './exercise-motion-v4.js',
  './manifest.webmanifest',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(PRECACHE_ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (key) {
          return key.startsWith('workout-pwa-') && key !== CACHE_NAME;
        }).map(function (oldKey) {
          return caches.delete(oldKey);
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const asset = PRECACHE_ASSETS.find(path => new URL(path, self.registration.scope).pathname === url.pathname);
  if (!asset) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    if (asset !== './' && asset !== './index.html') {
      return (await cache.match(asset)) || fetch(req);
    }

    // Both entry URLs should show the same last successful version offline.
    const fresh = fetch(req).then(async response => {
      if (response.ok && response.headers.get('content-type')?.includes('text/html')) {
        await cache.put('./index.html', response.clone()).catch(() => {});
      }
      return response;
    });
    // On a weak connection open the saved copy and let the update finish in the background.
    event.waitUntil(fresh.catch(() => {}));
    const late = new Promise(resolve => setTimeout(resolve, 2500));
    const response = await Promise.race([fresh, late]).catch(() => null);
    return response || (await cache.match('./index.html')) || fresh.catch(() => Response.error());
  })());
});
