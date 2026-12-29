/* ============================================================
   Service Worker generik untuk wrapper PWA GAS
   Tidak perlu diubah per aplikasi.
   ============================================================ */
const CACHE_NAME = 'gas-pwa-wrapper-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './config.js',
  './sw.js'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(CORE_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; })
            .map(function (k) { return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;

  // Navigation → network first, fallback halaman offline rapi
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(function () {
        return new Response(
          '<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8">' +
          '<meta name="viewport" content="width=device-width,initial-scale=1">' +
          '<title>Offline</title></head>' +
          '<body style="font-family:system-ui,sans-serif;display:flex;flex-direction:column;' +
          'align-items:center;justify-content:center;height:100vh;margin:0;background:#eee;' +
          'color:#333;text-align:center;padding:20px;">' +
          '<div style="width:44px;height:44px;border:4px solid #ccc;border-top-color:#4f46e5;' +
          'border-radius:50%;animation:spin .8s linear infinite;margin-bottom:14px;"></div>' +
          '<style>@keyframes spin{to{transform:rotate(360deg)}}</style>' +
          '<h3 style="margin:0 0 8px;">Koneksi Internet Terputus</h3>' +
          '<p style="font-size:14px;color:#555;margin:0 0 20px;max-width:280px;">' +
          'Aplikasi memerlukan koneksi internet untuk memuat data.</p>' +
          '<button onclick="location.reload()" style="padding:10px 20px;border:none;' +
          'border-radius:8px;background:#4f46e5;color:#fff;font-size:14px;cursor:pointer;">' +
          'Coba Lagi</button></body></html>',
          { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
        );
      })
    );
    return;
  }

  // Cross-origin (iframe GAS) → biarkan browser urus
  var url;
  try { url = new URL(event.request.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  // Same-origin asset: network-first, fallback cache
  event.respondWith(
    fetch(event.request)
      .then(function (res) {
        if (res && res.ok && res.type === 'basic') {
          var clone = res.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(event.request, clone);
          });
        }
        return res;
      })
      .catch(function () { return caches.match(event.request); })
  );
});