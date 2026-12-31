/* Aufschlag funktioniert auch ohne Netz. Version und Dateiliste schreibt werkzeug/fassung.mjs, nicht von Hand ändern. */
const FASSUNG = 'aufschlag-2027-0abcb000d9';
const DATEIEN = [
  './app/ansicht.js',
  './app/app.js',
  './app/daten.js',
  './app/flaggen.js',
  './app/font/geist-ext.woff2',
  './app/font/geist.woff2',
  './app/img/a-hart-damen.webp',
  './app/img/a-hart.webp',
  './app/img/a-nacht.webp',
  './app/img/a-rasen-damen.webp',
  './app/img/a-rasen.webp',
  './app/img/a-sand-damen.webp',
  './app/img/a-sand.webp',
  './app/img/platz-hart.webp',
  './app/img/platz-nacht.webp',
  './app/img/platz-rasen.webp',
  './app/img/platz-sand.webp',
  './app/kern.js',
  './app/momente.js',
  './app/stil.css',
  './app/zeichen.js',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './index.html',
  './manifest.webmanifest',
];

// Erst wenn wirklich alles da ist, löst die neue Fassung die alte ab. So mischen sich nie zwei Stände.
self.addEventListener('install', e => e.waitUntil(
  caches.open(FASSUNG).then(c => c.addAll(DATEIEN.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())
));
const raeume = () => caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('aufschlag') && k !== FASSUNG).map(k => caches.delete(k))));
self.addEventListener('activate', e => e.waitUntil(raeume().then(() => self.clients.claim())));
// Spielplan und Rangliste kommen von einem anderen Server und laufen hier nicht durch.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const start = e.request.mode === 'navigate' && ['', 'index.html'].includes(e.request.url.replace(self.registration.scope, '').replace(/[?#].*/, ''));
  if (start) e.waitUntil(raeume()); // Die alte App kann beim Wechsel noch etwas nachgelegt haben.
  e.respondWith(caches.open(FASSUNG).then(c => c.match(start ? './index.html' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
