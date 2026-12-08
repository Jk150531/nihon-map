const VER = 'v97';
const CORE = 'nihon-core-' + VER;
const RUNTIME = 'nihon-rt-' + VER;
const PRECACHE = [
  './',
  'css/style.css?v=n29f',
  'css/china_link.css?v=cn1',
  'css/tiktok_link.css?v=tt4',
  'js/n29_glue.js?v=n29h',
  'js/nihon_ports.js?v=p6',
  'js/nihon_more.js?v=m8',
  'js/nihon_lang_default.js?v=ld6',
  'js/nihon_polish.js?v=po3',
  'js/nihon_locale_nav.js?v=ln3',
  'js/nihon_gest.js?v=g3',
  'js/nihon_load.js?v=l3',
  'js/nihon_fullmap.js?v=f1',
  'js/nihon_diag.js?v=d1',
  'js/nihon_polity.js?v=p1',
  'js/nihon_brand.js?v=bd1',
  'js/nihon_neighbor_era.js?v=e1',
  'assets/nihon_wave_crest.webp?v=w5',
  'assets/nihon_sea_foam.webp?v=w4',
  'assets/nihon_sea_mask.webp?v=w4',
  'assets/nihon_relief_merc.webp?v=ja23b',
  'assets/icons/kiku_solid_192.webp'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CORE).then(function (c) { return c.addAll(PRECACHE); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) {
      if (k !== CORE && k !== RUNTIME) return caches.delete(k);
    }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/nihon-map/') !== 0) return;
  if (/version.json|sw.js/.test(url.pathname)) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(function () { return caches.match('./'); }));
    return;
  }
  if (/\/(js|css|webp|png|jpg|jpeg|svg|woff|mp3|webmanifest)$/i.test(url.pathname)) {
    e.respondWith(caches.open(RUNTIME).then(function (c) {
      return c.match(req).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (res) {
          if (res && res.ok) c.put(req, res.clone());
          return res;
        });
      });
    }));
  }
});
