// Keeps every file of the game on the device. The build script fills in the version and the file list.
const NAME = 'emberwick-5a30736338', FILES = ["./css/style.css", "./icon-180.png", "./icon-192.png", "./icon-512.png", "./index.html", "./js/art-more.js", "./js/art.js", "./js/audio.js", "./js/boot.js", "./js/classes-art.js", "./js/classes.js", "./js/combat.js", "./js/company.js", "./js/data.js", "./js/depth.js", "./js/fallout.js", "./js/game.js", "./js/growth.js", "./js/items.js", "./js/main.js", "./js/paths.js", "./js/render.js", "./js/save.js", "./js/shapes.js", "./js/ui-depth.js", "./js/ui-more.js", "./js/ui.js", "./js/util.js", "./js/world.js", "./manifest.webmanifest", "./pixelify.woff2"];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('emberwick-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(NAME).then(async c => (await c.match(e.request.mode === 'navigate' ? './index.html' : e.request, { ignoreSearch: true })) || fetch(e.request)));
});
