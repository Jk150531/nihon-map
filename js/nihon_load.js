/* nihon_load.js — 首屏：去 SVG mask + 手机降采样晕渲 + 加载遮罩
   1) iPhone 上「左半空白、右半张地形」是 Safari 对「带 SVG mask 的大图」分块栅格化
      的中间态：mask 强制离屏合成，整张 640×699 的晕渲要逐块画。mask 只是左右各 96
      单位的淡出，默认视野看不到 → 直接摘掉，整张直接画。
   2) iPhone（DPR 3、窄屏）改用 1200×1311 的 lodpi 晕渲，而不是 2560×2796 的 2x 图：
      解码 700 万像素只为了铺 390pt 的屏，纯粹是浪费。
   3) 加载遮罩：网络慢时先出纸色底 + 「読み込み中」，不再看到半张图。 */
(function () {
  'use strict';
  if (window.__NI_LOAD__) return;
  window.__NI_LOAD__ = 1;

  /* ---- 1. 摘掉晕渲的 mask ---- */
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

  /* ---- 2. 手机降采样 ---- */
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

  /* app 在断代切换、尺寸变化时会重建图层，盯住 mask/href，别让它们回来 */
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
})();
