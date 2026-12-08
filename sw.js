const VER = 'v103';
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
  e.waitUntil((async function () {
    const c = await caches.open(CORE);
    await Promise.all(PRECACHE.map(function (u) {
      return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
    }));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    const keys = await caches.keys();
    await Promise.all(keys.map(function (k) {
      if (k !== CORE && k !== RUNTIME) return caches.delete(k);
    }));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    e.respondWith((async function () {
      try { return await fetch(req); }
      catch (err) {
        const c = await caches.open(CORE);
        return (await c.match('./')) || (await c.match('index.html')) || Response.error();
      }
    })());
    return;
  }

  if (/\.(?:js|css|webp|png|jpg|jpeg|svg|woff2?|mp3|webmanifest)(?:\?|$)/.test(url.pathname + url.search)) {
    e.respondWith((async function () {
      const c = await caches.open(RUNTIME);
      const hit = await c.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req, { cache: 'reload' });
        if (res && res.status === 200) c.put(req, res.clone());
        return res;
      } catch (err) {
        const core = await caches.open(CORE);
        return (await core.match(req)) || Response.error();
      }
    })());
  }
});
