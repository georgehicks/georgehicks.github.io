// The version lives only here; Settings reads it back from the cache name.
const CACHE = 'microdrills-v2';
const ASSETS = ['./', './index.html', './draw.js', './app.js', './decks/index.js', './decks/ai.js', './decks/ux.js', './decks/patterns.js', './decks/dev.js', './decks/interview.js', './decks/react.js', './decks/js.js', './decks/web.js', './decks/systems.js', './decks/containers.js', './manifest.json', './icon.svg', './apple-touch-icon.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('microdrills-') && k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

// Network first, so new drills show up as soon as there is signal; the cache is the offline fallback.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(new Request(e.request.url, { cache: 'no-cache' })).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(c => c || caches.match('./index.html')))
  );
});
