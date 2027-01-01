/* Keeps a full copy of the app on the device, so it opens without internet. */
const V = 'futari-c5a369774b';
const FILES = [
 "./",
 "AnekD.woff2",
 "AnekW.woff2",
 "Klee-Regular.woff2",
 "Klee-SemiBold.woff2",
 "Reggae.woff2",
 "acts.js",
 "acts2.js",
 "acts3.js",
 "acts4.js",
 "app.css",
 "app.js",
 "apple-touch-icon.png",
 "art.js",
 "cards.js",
 "config.js",
 "core.js",
 "course.js",
 "favicon.png",
 "fun.js",
 "gate.js",
 "icon-192.png",
 "icon-512.png",
 "icon-maskable-512.png",
 "inflate.js",
 "ink.js",
 "kana.js",
 "manga.js",
 "mangaart.js",
 "manifest.webmanifest",
 "pics.js",
 "qr.js",
 "quiz.js",
 "sample.js",
 "scenes.js",
 "start.js",
 "store.js",
 "strokes.js",
 "ui.js",
 "views.js",
 "voice.js",
 "write.js"
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('futari-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  /* the settings file: always the newest one, the stored one only without internet */
  if (/\/config\.js$/.test(u.pathname)) { e.respondWith(fetch(e.request, { cache: 'no-store' }).then(r => { const k = r.clone(); if (r.ok) caches.open(V).then(c => c.put('config.js', k)); return r; }).catch(() => caches.open(V).then(c => c.match('config.js')))); return; }
  if (/\.mp4$/.test(u.pathname)) return;          /* films come straight from the net, in pieces */
  const home = e.request.mode === 'navigate' && /\/(index\.html)?$/.test(u.pathname);
  e.respondWith(caches.open(V).then(c => c.match(home ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
