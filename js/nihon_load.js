/* nihon_load.js — 首屏：去晕渲 CSS mask/filter、手机 lodpi、收缩超大底板矩形、加载遮罩 */
(function () {
  'use strict';
  if (window.__NI_LOAD__) return;
  window.__NI_LOAD__ = 1;

  /* ?nosw=1：卸掉 service worker 与本地缓存，用来排除 SW 干扰 */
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
    new MutationObserver(function () { stripMask(); pickLodpi(); }).observe(document.body, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['mask', 'id', 'href']
    });
  } catch (e) {}

  /* ---- 3. 收缩超大底板矩形（只按属性判断，绝不逐元素 getBBox）----
     海色底 / 青海波 / 波纹底这些「铺满整个世界」的 rect 是 6000×6000、6800×6800、2000×1600，
     会把 #atlas-svg 的包围盒撑到上万用户单位；DPR 3 就是两万 device px，超过移动端栅格层上限，
     浏览器按 tile 丢弃 → 「半屏有图、半屏只剩底色」。收回成「视野 + 8% 余量」，跟着 viewBox 走。
     性能红线：不能对全树逐元素 getBBox()，iOS 上会强制同步布局，把主线程卡死、首屏都进不去。 */
  var clampSvg = null, BIG = [];
  function collectBig() {
    clampSvg = document.getElementById('atlas-svg');
    if (!clampSvg || BIG.length) return;
    ['ocean-bg', 'ocean-weave-fill'].forEach(function (id) {
      var e = document.getElementById(id);
      if (e) BIG.push(e);
    });
    ['grp-sea-far', 'grp-waves'].forEach(function (id) {
      var g = document.getElementById(id);
      if (!g) return;
      var rs = g.getElementsByTagName('rect');
      for (var i = 0; i < rs.length; i++) BIG.push(rs[i]);
    });
  }
  function clampBigRects() {
    collectBig();
    if (!clampSvg || !BIG.length) return;
    var vb = (clampSvg.getAttribute('viewBox') || '').split(/\s+/).map(Number);
    if (vb.length !== 4 || !vb[2]) return;
    var m = vb[2] * 0.08;
    var X = (vb[0] - m).toFixed(1), Y = (vb[1] - m).toFixed(1);
    var W = (vb[2] + 2 * m).toFixed(1), H = (vb[3] + 2 * m).toFixed(1);
    for (var i = 0; i < BIG.length; i++) {
      var r = BIG[i];
      var w = parseFloat(r.getAttribute('width'));
      var h = parseFloat(r.getAttribute('height'));
      if (isNaN(w) || isNaN(h)) continue;
      if (w > vb[2] * 2.2 || h > vb[3] * 2.2) {
        if (r.getAttribute('x') !== X) r.setAttribute('x', X);
        if (r.getAttribute('y') !== Y) r.setAttribute('y', Y);
        if (r.getAttribute('width') !== W) r.setAttribute('width', W);
        if (r.getAttribute('height') !== H) r.setAttribute('height', H);
      }
    }
  }
  clampBigRects();
  (function () {
    var busy = false;
    function schedule() {
      if (busy) return;
      busy = true;
      requestAnimationFrame(function () { busy = false; clampBigRects(); });
    }
    try {
      var svg = document.getElementById('atlas-svg');
      if (svg) new MutationObserver(schedule).observe(svg, { attributes: true, attributeFilter: ['viewBox'] });
    } catch (e) {}
    setTimeout(clampBigRects, 400);
    setTimeout(clampBigRects, 1200);
  })();

  /* ---- 4. 首屏遮罩 ---- */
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

  if (document.body && !/[?&]noboot=1/.test(location.search)) {
    var box = document.createElement('div');
    box.id = 'ni-boot';
    box.innerHTML = '<div class="ni-boot-in"><span class="ni-boot-dot"></span><span>読み込み中</span></div>';
    document.body.appendChild(box);
  }

  function ready() {
    if (!(window.atlasApp && window.atlasApp.camera)) return false;
    done();
    return true;
  }
  if (!ready()) {
    var w = setInterval(function () { if (ready()) clearInterval(w); }, 120);
  }
  window.addEventListener('load', function () { setTimeout(done, 600); });
  /* 兜底：3s 后只要 SVG 已经在画就把遮罩撤掉，绝不让它盖死首屏 */
  setTimeout(function () {
    var svg = document.getElementById('atlas-svg');
    if (svg && svg.childElementCount > 3) done();
  }, 3000);
  setTimeout(done, 7000);

})();
