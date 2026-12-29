/*
 * GPverse — Masters of Eternia TCG — service worker (gioco offline)
 * Il nome della cache contiene la versione: a ogni rilascio la cache si rinnova.
 */
const CACHE = 'moe-tcg-v0.4.1';
const ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  /* BUILD:ASSETS */
  './src/version.js',
  './src/cards.js',
  './src/art.js',
  './src/engine.js',
  './src/collection.js',
  './src/ai.js',
  './src/ui.js',
  './src/main.js'
  /* /BUILD:ASSETS */
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('moe-tcg-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
