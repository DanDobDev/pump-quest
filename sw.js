/* Keeps a copy of the app on the phone so it opens with no signal.
   When you change any app file, raise the number below so phones fetch the new version. */
const VERSION = 'pumpquest-3';
const FILES = ['./', './index.html', './style.css', './parts.js', './art.js', './hero.js', './game.js', './stats.js', './charts.js', './charts.css', './fonts/jersey15.woff2', './manifest.json', './icon.png'];

self.addEventListener('install', e => {
  /* The ?v= part makes sure we never store an old copy from GitHub's own cache */
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(FILES.map(async f => {
    const res = await fetch(f + '?v=' + VERSION, { cache: 'reload' });
    if (!res.ok) throw Error(f + ' ' + res.status);
    await c.put(f, res);
  }))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('pumpquest-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'go') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(VERSION).then(async c =>
    (await c.match(e.request.mode === 'navigate' ? './index.html' : e.request, { ignoreSearch: true })) || fetch(e.request)));
});
