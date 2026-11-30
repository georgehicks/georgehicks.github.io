const CACHE = 'couplegames-v10';
const ASSETS = ['./', './index.html', './base.css', './kit.js', './music.js', './oasis.js', './spinner-content.js', './spinner.js', './mindmeld-content.js', './mindmeld.js', './samepage-content.js', './samepage.js', './heartbeat.js', './pray.js', './watch.js', './haul.js', './callitout.js', './stage-content.js', './stage.js', './tilt.js', './connect4.js', './memory.js', './slap.js', './blackjack.js', './pong.js', './darts.js', './race.js', './cannon.js', './tanks.js', './fighter.js', './jenga.js', './app.js', './manifest.json', './icon.svg', './apple-touch-icon.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('couplegames-') && k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

// Network first (an updated file is never hidden behind an older neighbour); the cache is the offline fallback.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(new Request(e.request.url, { cache: 'no-cache' })).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request).then(c => c || caches.match('./index.html')))
  );
});
