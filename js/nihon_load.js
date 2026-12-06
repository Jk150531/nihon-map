/* nihon_load.js — 首屏加载遮罩 + 去掉晕渲的 SVG mask
   1) iPhone 上「左半边空白、右半张地形」是 Safari 对「带 SVG mask 的大图」分块栅格化
      的中间态：mask 会强制离屏合成，整张 640×699 的晕渲要逐块画。晕渲的 mask 只是左右
      各 96 单位的淡出，默认视野里根本看不到，所以这里直接把 mask 摘掉，改成整张直接画。
   2) 加载遮罩：网络慢时先出纸色底 + 一枚「読み込み中」，避免看到半张图。 */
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
  /* app 在断代切换、尺寸变化时可能重建图层，保持一直无 mask */
  try {
    new MutationObserver(function () { stripMask(); }).observe(document.body, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['mask', 'id']
    });
  } catch (e) {}

  /* ---- 2. 首屏遮罩 ---- */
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
