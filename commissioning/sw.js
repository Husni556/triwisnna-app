/* Service worker: tampilan dibuka dari simpanan HP (cepat, tetap terbuka saat sinyal hilang),
   lalu diperbarui diam-diam di latar belakang. Panggilan ke Apps Script tidak pernah disimpan di sini. */
var CACHE = 'app-comm-744dba9b53', LIB = 'lib-v1'; // LIB: pustaka suara offline (tetap disimpan walau app diperbarui)
var ASET = ['./', './index.html', './pwa.js', './config.js', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASET); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE && k !== LIB; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (/script\.google(usercontent)?\.com$/.test(url.hostname)) return; // data selalu langsung ke server
  if (url.hostname === 'cdn.jsdelivr.net') { // pustaka berversi tetap: ambil dari simpanan dulu
    e.respondWith(caches.open(LIB).then(function (c) { return c.match(req).then(function (ada) { return ada || fetch(req).then(function (r) { if (r && r.ok) c.put(req, r.clone()); return r; }); }); }));
    return;
  }
  var simpanan = url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!simpanan) return;
  var kunci = req.mode === 'navigate' ? './index.html' : req;
  if (req.mode === 'navigate') { // halaman: ambil versi terbaru dulu (maks 4 detik), simpanan hanya cadangan saat sinyal lemah
    e.respondWith(caches.open(CACHE).then(function (c) {
      var jaringan = fetch(req).then(function (r) { if (r && r.ok && !r.redirected) c.put(kunci, r.clone()); return r; });
      var batas = new Promise(function (ok) { setTimeout(ok, 4000); }).then(function () { return c.match(kunci); });
      return Promise.race([jaringan.catch(function () { return c.match(kunci); }), batas.then(function (x) { return x || jaringan; })])
        .then(function (r) { return r || jaringan; });
    }));
    return;
  }
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(kunci, { ignoreSearch: req.mode === 'navigate' }).then(function (lama) {
      var baru = fetch(req).then(function (r) { if (r && (r.ok || r.type === 'opaque') && !r.redirected) c.put(kunci, r.clone()); return r; }).catch(function () { return lama; });
      return lama || baru;
    });
  }));
});
