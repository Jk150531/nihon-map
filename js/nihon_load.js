/* nihon_load.js — 首屏：去晕渲 CSS mask/filter、手机 lodpi、加载遮罩、?diag=1 诊断 */
(function () {
  'use strict';
  if (window.__NI_LOAD__) return;
  window.__NI_LOAD__ = 1;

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

  /* ---- 4. 诊断模式 ?diag=1 ---- */
  if (/[?&]diag=1/.test(location.search)) {
    var mk = function (color, dashed) {
      var d = document.createElement('div');
      d.style.cssText = 'position:fixed;z-index:2147483500;pointer-events:none;border:2px ' + (dashed ? 'dashed' : 'solid') +
        ' ' + color + ';left:0;top:0;width:0;height:0;';
      document.body.appendChild(d);
      return d;
    };
    var place = function (d, r) {
      d.style.left = r.left + 'px'; d.style.top = r.top + 'px';
      d.style.width = Math.max(0, r.width) + 'px'; d.style.height = Math.max(0, r.height) + 'px';
    };
    var panel = document.createElement('pre');
    panel.style.cssText = 'position:fixed;left:8px;top:100px;z-index:2147483600;max-width:92vw;margin:0;padding:8px;' +
      'background:rgba(20,20,20,.86);color:#ffe9a8;font:11px/1.4 ui-monospace,Menlo,monospace;' +
      'white-space:pre-wrap;border-radius:6px;pointer-events:none;';
    document.body.appendChild(panel);

    var bSvg = mk('#ff2d55'), bImg = mk('#0a84ff'), bCalc = mk('#34c759', true);
    var upd = function () {
      var svg = document.getElementById('atlas-svg');
      var img = document.getElementById('terrain-relief-img');
      var cam = window.atlasApp && window.atlasApp.camera;
      var r = svg ? svg.getBoundingClientRect() : null;
      var ri = img ? img.getBoundingClientRect() : null;
      panel.textContent = [
        'iw=' + window.innerWidth + ' ih=' + window.innerHeight + ' dpr=' + (window.devicePixelRatio || 1),
        'svg l=' + Math.round(r ? r.left : -1) + ' t=' + Math.round(r ? r.top : -1) + ' w=' + Math.round(r ? r.width : -1) + ' h=' + Math.round(r ? r.height : -1),
        'vb  ' + (svg ? svg.getAttribute('viewBox') : '-'),
        'img l=' + Math.round(ri ? ri.left : -1) + ' t=' + Math.round(ri ? ri.top : -1) + ' w=' + Math.round(ri ? ri.width : -1) + ' h=' + Math.round(ri ? ri.height : -1),
        'src ' + (img ? (img.getAttribute('href') || '') : '-') + (img && img.hasAttribute('mask') ? ' [mask]' : ''),
        'cam ' + (cam ? 'x' + cam.x.toFixed(1) + ' y' + cam.y.toFixed(1) + ' w' + cam.w.toFixed(1) + ' h' + cam.h.toFixed(1) : '-')
      ].join('\n');
      if (r) place(bSvg, r);
      if (ri) place(bImg, ri);
      if (cam && r) {
        var u = r.width / cam.w;
        place(bCalc, { left: r.left + (180.12 - cam.x) * u, top: r.top + (0.04 - cam.y) * u, width: 639.76 * u, height: 698.92 * u });
      }
    };
    upd();
    var timer = setInterval(upd, 700);
    setTimeout(function () { clearInterval(timer); upd(); }, 15000);
  }
})();
