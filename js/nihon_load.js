/* nihon_load.js — 首屏：晕渲改 HTML 图层、去 CSS mask/filter、手机 lodpi、收缩超大底板矩形、加载遮罩 */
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
  var NARROW = Math.min(window.innerWidth, window.innerHeight) < 520;
  function clampBigRects() {
    collectBig();
    if (!NARROW || !clampSvg || !BIG.length) return;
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
      /* 原始超大底板（>1500 单位）才收；收过的每次跟着视野重设，保证始终盖满 */
      if (r.__big === undefined) r.__big = (w > 1500 || h > 1500) ? 1 : 0;
      if (!r.__big) continue;
      if (r.getAttribute('x') !== X) r.setAttribute('x', X);
      if (r.getAttribute('y') !== Y) r.setAttribute('y', Y);
      if (r.getAttribute('width') !== W) r.setAttribute('width', W);
      if (r.getAttribute('height') !== H) r.setAttribute('height', H);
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

  /* ---- 3b. 晕渲改普通 HTML <img> 叠在 SVG 底下 ----
     iPhone 上 SVG 里那张大 <image> 只画出一部分（左半屏只剩底色+方格网），
     换 HTML 图层后它就只是普通合成层，不再走 SVG 的栅格/裁切路径。
     同时藏掉 SVG 里的海色底/青海波/波纹底，免得盖住图片（晕渲本身就带海面颜色）。
     ?svg=1 回到旧做法做对照。 */
  var flatOn = NARROW && !/[?&]svg=1/.test(location.search);
  function buildFlat() {
    if (!flatOn) return;
    var svg = document.getElementById('atlas-svg');
    var frame = document.getElementById('viewport-frame');
    var timg = document.getElementById('terrain-relief-img');
    if (!svg || !frame || !timg || document.getElementById('ni-flat')) return;

    var hideCss = document.createElement('style');
    hideCss.id = 'ni-flat-css';
    hideCss.textContent =
      '#grp-terrain{display:none!important;}' +
      '#grp-sea-far,#ocean-bg,#ocean-weave-fill{display:none!important;}' +
      '#viewport-frame{position:relative;overflow:hidden;}' +
      '#ni-flat{position:absolute;left:0;top:0;will-change:transform;transform-origin:0 0;}' +
      '#ni-flat img{display:block;width:100%;height:100%;pointer-events:none;-webkit-user-drag:none;}';
    document.head.appendChild(hideCss);

    var box = document.createElement('div');
    box.id = 'ni-flat';
    var im = document.createElement('img');
    im.alt = '';
    im.decoding = 'async';
    im.draggable = false;
    im.src = timg.getAttribute('href') || timg.getAttribute('data-lodpi');
    box.appendChild(im);
    frame.insertBefore(box, frame.firstChild);

    var geo = null;
    function geoOf() {
      var x = parseFloat(timg.getAttribute('x')), y = parseFloat(timg.getAttribute('y'));
      var w = parseFloat(timg.getAttribute('width')), h = parseFloat(timg.getAttribute('height'));
      if (isNaN(x) || isNaN(y) || !w || !h) return null;
      return [x, y, w, h];
    }
    var lastT = '';
    var baseW = 0, baseH = 0, cw = 0, ch = 0;
    function measure() {
      cw = svg.clientWidth || 0;
      ch = svg.clientHeight || 0;
    }
    /* 只改 transform（合成层），不写 width/height：
       旧写法每帧写宽高会让这块 3 倍分辨率大图整片重排，
       手机上拖动/缩放就是这样掉帧的。 */
    function place() {
      if (!im.naturalWidth) return;
      var vb = (svg.getAttribute('viewBox') || '').split(/\s+/).map(Number);
      if (vb.length !== 4 || !vb[2]) return;
      if (!geo) geo = geoOf();
      if (!geo) return;
      if (!cw || !ch) {
        measure();
        if (!cw || !ch) return;
      }
      var k = Math.min(cw / vb[2], ch / vb[3]);
      var offX = (cw - vb[2] * k) / 2, offY = (ch - vb[3] * k) / 2;
      var px = (geo[0] - vb[0]) * k + offX, py = (geo[1] - vb[1]) * k + offY;
      if (!baseW || !baseH) {
        baseW = geo[2];
        baseH = geo[3];
        box.style.width = baseW + 'px';
        box.style.height = baseH + 'px';
      }
      var t = 'translate(' + px.toFixed(2) + 'px,' + py.toFixed(2) + 'px) scale(' + k.toFixed(5) + ')';
      if (t !== lastT) {
        lastT = t;
        box.style.transform = t;
      }
    }
    im.addEventListener('load', place);
    place();
    (function loop() {
      var busy = false;
      function sched() {
        if (busy) return;
        busy = true;
        requestAnimationFrame(function () { busy = false; place(); });
      }
      try { new MutationObserver(sched).observe(svg, { attributes: true, attributeFilter: ['viewBox'] }); } catch (e) {}
      sched();
    })();
    /* 视口尺寸变化也重算（只在真的变尺寸时读一次布局） */
    window.addEventListener('resize', function () { measure(); place(); });
    window.addEventListener('orientationchange', function () { setTimeout(function () { measure(); place(); }, 260); });
    try {
      if (window.ResizeObserver) {
        new ResizeObserver(function () { measure(); place(); }).observe(svg);
      }
    } catch (e) {}
    /* 晕渲地址被 lodpi/hidpi 切换时同步 */
    try {
      new MutationObserver(function () {
        var h = timg.getAttribute('href');
        if (h && im.getAttribute('src') !== h) { im.src = h; }
      }).observe(timg, { attributes: true, attributeFilter: ['href'] });
    } catch (e) {}
  }
  buildFlat();

  /* ---- 4. 首屏遮罩 ---- */
  var CSS = [
    '#ni-boot{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;',
    'background:#f3ecdc;color:#6b5f4c;font:500 13px/1.6 system-ui,-apple-system,"Hiragino Sans",sans-serif;',
    'letter-spacing:.12em;transition:opacity .25s ease;}',
    '#ni-boot.is-done{opacity:0;pointer-events:none;}',
    '#ni-boot .ni-boot-in{display:flex;flex-direction:column;align-items:center;gap:10px;padding:0 24px;text-align:center;}',
    '#ni-boot .ni-boot-hint{font-size:11px;opacity:0;letter-spacing:.06em;line-height:1.5;max-width:20em;',
    'animation:ni-hint-in .45s ease 4s forwards;}',
    '@keyframes ni-hint-in{to{opacity:.62}}',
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

  /* ---- 首屏骨架屏接管 ---- */
  /* index.html 的 #boot-skeleton 只有一条 12s 的 CSS 自动淡出，没有任何脚本管它。
     慢网下主包要下十几秒（400kbps 实测 17s），骨架到点先退了，剩下半张空地图，
     看着就是"卡死/半屏"。这里接管：先关掉自动淡出，等地图真画出来再淡出；
     40 秒还没成就放行，绝不把首屏盖死。 */
  (function skeleton() {
    var st = document.createElement('style');
    st.id = 'ni-skel-css';
    st.textContent = '#boot-skeleton{animation:none!important}';
    (document.head || document.documentElement).appendChild(st);

    function hide() {
      var el = document.getElementById('boot-skeleton');
      if (!el || el.__niGone) return;
      el.__niGone = true;
      el.classList.add('is-gone');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 700);
    }
    function drawn() {
      var svg = document.getElementById('atlas-svg');
      return !!(window.atlasApp && window.atlasApp.camera && svg &&
        svg.querySelectorAll('path').length > 40);
    }
    var iv = setInterval(function () { if (drawn()) { clearInterval(iv); hide(); } }, 350);
    setTimeout(hide, 40000);
    window.addEventListener('pageshow', function (e) { if (e.persisted) hide(); });
  })();

  function done() {
    var el = document.getElementById('ni-boot');
    if (!el || el.__done) return;
    el.__done = true;
    el.classList.add('is-done');
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 320);
  }

  /* 载入文案跟随界面语言：这层比 lang_default 早，按同一套优先级自己判定
     （手动选择 > 地址参数 > 浏览器语言 > 简体）。 */
  function bootLang() {
    try {
      var p = localStorage.getItem('ni-lang-pref');
      if (p === 'ja' || p === 'zh' || p === 'en') return p;
    } catch (e) {}
    var q = /[?&]lang=(ja|en|zh)/.exec(location.search);
    if (q) return q[1];
    var n = (navigator.language || '').toLowerCase();
    if (n.indexOf('ja') === 0) return 'ja';
    if (n.indexOf('en') === 0) return 'en';
    return 'zh';
  }
  var BOOT_T = {
    ja: ['読み込み中', '初回は地図データ（約 1.8MB）を読み込みます'],
    zh: ['正在载入地图', '首次打开需下载约 1.8MB 地图数据'],
    en: ['Loading the atlas', 'First visit loads about 1.8 MB of map data']
  };

  if (document.body && !/[?&]noboot=1/.test(location.search)) {
    var L = BOOT_T[bootLang()] || BOOT_T.zh;
    var box = document.createElement('div');
    box.id = 'ni-boot';
    var inr = document.createElement('div');
    inr.className = 'ni-boot-in';
    var dot = document.createElement('span');
    dot.className = 'ni-boot-dot';
    var tx = document.createElement('span');
    tx.textContent = L[0];
    /* 慢网兜底：靠 CSS 动画延迟 4 秒淡入，不用 JS 定时器
       （遮罩可能在 3 秒兜底里被提前撤掉，JS 定时器会被一起清掉） */
    var hint = document.createElement('span');
    hint.className = 'ni-boot-hint';
    hint.textContent = L[1];
    inr.appendChild(dot);
    inr.appendChild(tx);
    inr.appendChild(hint);
    box.appendChild(inr);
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
