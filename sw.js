// Sodor Steam Racers · keeps a copy of the game in the browser, so that once opened online it also opens without a network, from a
// phone's home screen too. Online, every file still comes from the network, and the copy follows it: an update arrives at once, as
// without this file. Offline, the copy answers. index.html starts it, from a server only (a page opened from its file cannot).
const CACHE = 'sodor-steam-racers';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/game.css', 'vendor/three.min.js', 'music/menu.js',   // every file the game loads
  'js/data.js', 'js/setup.js', 'js/textures.js', 'js/faces.js', 'js/liveries.js', 'js/look.js', 'js/effects.js', 'js/engines.js', 'js/world.js',
  'js/audio.js', 'js/music.js', 'js/state.js', 'js/input.js', 'js/race.js', 'js/hud.js', 'js/menu.js', 'js/hollow.js', 'js/shed17.js', 'js/coldyfell.js', 'js/main.js',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'];
const KEPT = new Set(FILES.map(f => new URL(f, self.registration.scope).href));

self.addEventListener('install', e => {   // the whole copy at once, checked with the server rather than taken from the browser's own cache
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {   // the files the game no longer loads leave the copy
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    const c = await caches.open(CACHE);
    for (const r of await c.keys()) if (!KEPT.has(r.url)) await c.delete(r);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url); url.search = '';   // the page with a query string after its address is the page
  if (req.method !== 'GET' || !KEPT.has(url.href)) return;   // anything else goes to the network as usual
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const res = await fetch(req);
      if (res.ok && !res.redirected) await c.put(url.href, res.clone());
      return res;
    } catch (err) {   // no network: the copy
      const kept = await c.match(url.href);
      if (kept) return kept;
      throw err;
    }
  })());
});
