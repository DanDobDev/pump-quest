/* Keeps a copy of the app on the phone so it opens with no signal.
   When you change any app file, raise the number below so phones fetch the new version. */
const VERSION = 'pumpquest-9';
const FILES = ['./', './index.html', './style.css', './parts.js', './library.js', './art.js', './hero.js', './game.js', './stats.js', './charts.js', './charts.css', './hero-look.js', './coach.css', './coach-data.js', './coach.js', './tales.js', './tales.css', './extras-data.js', './extras-art.js', './extras.js', './extras.css', './rest.js', './rest.css', './village-art.js', './village.js', './village.css', './stage.css', './stage.js', './stage-foe.js', './stage-icons.js', './fonts/instrument.woff2', './fonts/jersey15.woff2', './fonts/figtree.woff2', './manifest.json', './icon.png'];

/* The ?v= part makes sure we never store an old copy from GitHub's own cache */
const fill = () => caches.open(VERSION).then(c => Promise.all(FILES.map(async f => {
    const res = await fetch(f + '?v=' + VERSION, { cache: 'reload' });
    if (!res.ok) throw Error(f + ' ' + res.status);
    await c.put(f, res);
  })));
self.addEventListener('install', e => e.waitUntil(fill()));
self.addEventListener('activate', e => {
  /* If an even newer version is downloading, leave every copy alone: one of them is its own. It tidies up later. */
  const busy = self.registration.installing || self.registration.waiting;
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('pumpquest-') && k !== VERSION && !busy).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'go') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const nav = e.request.mode === 'navigate';
  let refill; /* if the phone has cleared the offline copy, opening the app with signal fetches it again */
  if (nav) e.waitUntil(new Promise(r => refill = r));
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(nav ? './index.html' : e.request, { ignoreSearch: true });
    if (nav) refill(hit ? 0 : fill().catch(() => {}));
    return hit || fetch(e.request);
  }));
});
