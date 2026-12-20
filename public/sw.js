// Service worker for the Data Engineering Learning Hub.
// Bump VERSION when this file's caching rules change; old caches are removed on activate.
const VERSION = 'v1';
const SHELL = `deh-shell-${VERSION}`;
const ASSETS = `deh-assets-${VERSION}`;
const CONTENT = `deh-content-${VERSION}`;
const KEEP = [SHELL, ASSETS, CONTENT];
const NETWORK_TIMEOUT_MS = 4000;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL)
      .then((c) => c.addAll(['./', './index.html', './manifest.webmanifest', './icon-192.png']))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !KEEP.includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network first (fresh when online), falling back to the cache when offline or slow.
async function networkFirst(request, cacheName, fallbackKey) {
  const cache = await caches.open(cacheName);
  const fresh = fetch(request).then((res) => {
    if (res && res.ok) cache.put(request, res.clone());
    return res;
  });
  try {
    return await Promise.race([
      fresh,
      new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), NETWORK_TIMEOUT_MS)),
    ]);
  } catch (err) {
    const hit = (await cache.match(request)) || (fallbackKey && (await cache.match(fallbackKey)));
    if (hit) return hit;
    fresh.catch(() => {}); // avoid an unhandled rejection
    return fresh; // nothing cached: wait for the network (or fail)
  }
}

// Cache first for fingerprinted build files, which never change under the same URL.
async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res && res.ok) cache.put(request, res.clone());
  return res;
}

// Serve the cached copy immediately and refresh it in the background.
async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  const refresh = fetch(request)
    .then((res) => {
      if (res && res.ok) cache.put(request, res.clone());
      return res;
    })
    .catch(() => hit);
  return hit || refresh;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, SHELL, './index.html'));
  } else if (url.pathname.includes('/assets/')) {
    event.respondWith(cacheFirst(request, ASSETS));
  } else if (url.pathname.includes('/courses/')) {
    event.respondWith(networkFirst(request, CONTENT));
  } else {
    event.respondWith(staleWhileRevalidate(request, SHELL));
  }
});
