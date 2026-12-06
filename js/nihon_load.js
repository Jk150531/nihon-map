/* nihon_load.js — 首屏：去晕渲 CSS mask/filter、手机 lodpi、加载遮罩 */
(function () {
  'use strict';
  if (window.__NI_LOAD__) return;
  window.__NI_LOAD__ = 1;

  /* ?nosw=1：卸载 service worker 与本地缓存，用来排除 SW 干扰 */
  if (/[?&]nosw=1/.test(location.search)) {
    try {
      if (navigator.serviceWorker) {
        navigator.serviceWorker.getRegistrations().then(function (rs) {
          rs.forEach(function (r) { r.unregister(); });
        }).catch(function () {});
      }
      if (window.caches) caches.keys().then(function (ks) { ks.forEach(function (k) { caches.delete(k); }); }).catch(function () {});
    } catch (e) {}
  }

  /* ---- 0. 掐掉 CSS mask / filter ---- */
  var KILL = [
    '#terrain-relief-img{-webkit-mask-image:none!important;mask-image:none!important;}',
    '#terrain-relief-layer{filter:none!important;}'
  ].join('');
  if (!document.getElementById('ni-kill-css')) {
    var k = document.createElement('style');
    k.id = 'ni-kill-css';
    k.textContent = KILL;
    (document.head || document.documentElement).appendChild(k);
  }

  /* ---- 1. 摘掉 SVG mask 属性 ---- */
  function stripMask() {
    var img = document.getElementById('terrain-relief-img');
    if (!img) return false;
    if (img.hasAttribute('mask')) img.removeAttribute('mask');
    return true;
  }
  stripMask();
  var tries = 0;
  var t = setInterval(function () {
    if (stripMask() || ++tries > 40) clearInterval(t);
  }, 150);

  /* ---- 2. 手机改用 lodpi 晕渲（1200×1311） ---- */
  function pickLodpi() {
    var img = document.getElementById('terrain-relief-img');
    if (!img) return;
    var lo = img.getAttribute('data-lodpi');
    if (!lo) return;
    var href = img.getAttribute('href') || '';
    var narrow = Math.min(window.innerWidth, window.innerHeight) < 520;
    if (narrow && href.indexOf('nihon_relief.webp') >= 0) img.setAttribute('href', lo);
  }
  pickLodpi();

  try {
    new MutationObserver(function () { stripMask(); pickLodpi(); syncTiles(); }).observe(document.body, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['mask', 'id', 'href']
    });
  } catch (e) {}

  /* ---- 3b. WebKit 兜底：整张晕渲拆成 4×4 个小 <image>（嵌套 <svg> 裁切） ---- */
  var NS = 'http://www.w3.org/2000/svg';
  function tileTerrain() {
    var img = document.getElementById('terrain-relief-img');
    if (!img || !img.parentNode) return;
    if (document.getElementById('terrain-tiles')) return;
    var W = parseFloat(img.getAttribute('width')), H = parseFloat(img.getAttribute('height'));
    var X = parseFloat(img.getAttribute('x')), Y = parseFloat(img.getAttribute('y'));
    if (!W || !H || isNaN(X) || isNaN(Y)) return;
    var N = 4, tw = W / N, th = H / N;
    var g = document.createElementNS(NS, 'g');
    g.setAttribute('id', 'terrain-tiles');
    for (var j = 0; j < N; j++) {
      for (var i = 0; i < N; i++) {
        var cv = document.createElementNS(NS, 'svg');
        cv.setAttribute('x', X + tw * i);
        cv.setAttribute('y', Y + th * j);
        cv.setAttribute('width', tw);
        cv.setAttribute('height', th);
        cv.setAttribute('viewBox', '0 0 ' + tw + ' ' + th);
        cv.setAttribute('preserveAspectRatio', 'none');
        cv.setAttribute('overflow', 'hidden');
        cv.style.overflow = 'hidden';
        var im = document.createElementNS(NS, 'image');
        im.setAttribute('class', 'terrain-tile-img');
        im.setAttribute('x', -tw * i);
        im.setAttribute('y', -th * j);
        im.setAttribute('width', W);
        im.setAttribute('height', H);
        im.setAttribute('preserveAspectRatio', 'none');
        im.setAttribute('href', img.getAttribute('href'));
        cv.appendChild(im);
        g.appendChild(cv);
      }
    }
    img.parentNode.insertBefore(g, img.nextSibling);
    img.style.display = 'none';
    window.__NI_TILED__ = 1;
  }
  setTimeout(tileTerrain, 90);
  var tilePoll = setInterval(function () {
    tileTerrain();
    syncTiles();
    if (window.__NI_TILED__ && document.getElementById('terrain-relief-img') &&
        document.getElementById('terrain-relief-img').style.display === 'none') clearInterval(tilePoll);
  }, 200);

  function syncTiles() {
    var img = document.getElementById('terrain-relief-img');
    var g = document.getElementById('terrain-tiles');
    if (!img || !g) return;
    var href = img.getAttribute('href');
    var tt = g.querySelectorAll('.terrain-tile-img');
    for (var i = 0; i < tt.length; i++) if (tt[i].getAttribute('href') !== href) tt[i].setAttribute('href', href);
  }

  /* ---- 3. 首屏遮罩 ---- */
  var CSS = [
    '#ni-boot{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;',
    'background:#f3ecdc;color:#6b5f4c;font:500 13px/1.6 system-ui,-apple-system,"Hiragino Sans",sans-serif;',
    'letter-spacing:.12em;transition:opacity .25s ease;}',
    '#ni-boot.is-done{opacity:0;pointer-events:none;}',
    '#ni-boot .ni-boot-in{display:flex;flex-direction:column;align-items:center;gap:10px;}',
    '#ni-boot .ni-boot-dot{width:26px;height:26px;border-radius:50%;border:2px solid #c9bda4;border-top-color:#8a6a3b;',
    'animation:ni-spin .9s linear infinite;}',
    '@keyframes ni-spin{to{transform:rotate(360deg)}}'
  ].join('');
  if (!document.getElementById('ni-load-css')) {
    var st = document.createElement('style');
    st.id = 'ni-load-css';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function done() {
    var el = document.getElementById('ni-boot');
    if (!el || el.__done) return;
    el.__done = true;
    el.classList.add('is-done');
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 320);
  }

  if (document.body) {
    var box = document.createElement('div');
    box.id = 'ni-boot';
    box.innerHTML = '<div class="ni-boot-in"><span class="ni-boot-dot"></span><span>読み込み中</span></div>';
    document.body.appendChild(box);
  }

  function ready() {
    var ok = !!(window.atlasApp && window.atlasApp.camera);
    if (!ok) return false;
    done();
    return true;
  }
  if (!ready()) {
    var w = setInterval(function () { if (ready()) clearInterval(w); }, 120);
    setTimeout(function () { clearInterval(w); done(); }, 9000);
  }
  window.addEventListener('load', function () { setTimeout(done, 600); });
})();
