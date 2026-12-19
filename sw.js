// Bookshelf service worker: lets the app open offline.
const V = 'bookshelf-v72';
const OCR = 'bookshelf-ocr';
const RT = 'bookshelf-fonts';
const COV = 'bookshelf-covers';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './icon-maskable-512.png',
  './splash/splash.js', './splash/logo.svg', './splash/logo.webp', './lib/supabase-2.120.0.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== V && k !== RT && k !== COV && k !== OCR).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // App files: network first so updates arrive, cache when offline. 'no-cache' asks the server
  // every time (a cheap 304 when nothing changed) instead of reusing the browser's 10-minute copy.
  if (url.origin === location.origin) {
    e.respondWith(
      fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
        .then(res => {
          if (res.ok) { const copy = res.clone(); caches.open(V).then(c => c.put(req, copy)); }
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }).then(m => m || caches.match('./index.html')))
    );
    return;
  }

  // Fonts: cache first.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(
      caches.open(RT).then(c => c.match(req).then(m => m || fetch(req).then(res => {
        if (res.ok || res.type === 'opaque') c.put(req, res.clone());
        return res;
      })))
    );
  }
  // Text reader for quotes (Tesseract from jsDelivr): pinned versions, so cache first.
  if (url.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(
      caches.open(OCR).then(c => c.match(req).then(m => m || fetch(req).then(res => {
        if (res.ok) c.put(req, res.clone());
        return res;
      })))
    );
    return;
  }
  // Book covers: once downloaded they are kept on the phone and never fetched again.
  if (/^(covers\.openlibrary\.org|books\.google\.com|books\.googleusercontent\.com)$/.test(url.hostname) || /(^|\.)archive\.org$/.test(url.hostname)) {
    e.respondWith(caches.open(COV).then(async c => {
      const hit = await c.match(req.url);
      if (hit) return hit;
      let res = null;
      try { res = await fetch(req.url, { mode: 'cors', credentials: 'omit' }); } catch (_) {}
      if (!res || !res.ok) { try { res = await fetch(req.url, { mode: 'no-cors' }); } catch (_) { return Response.error(); } }
      if (res.ok || res.type === 'opaque') c.put(req.url, res.clone());
      return res;
    }));
    return;
  }
  // Everything else (book search) goes straight to the network.
});
