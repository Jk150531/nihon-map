/* nihon_key_header.js — 图例卡顶行：阶段标签不再折行
 *
 * 原状态：`Wa · Stage 1/3 (250—399)` 在 210px 的卡里被挤成两行（"(250-" / "399)"），
 * 右侧还挂着三个阶段点和 Legend 按钮，整行像挤爆的工具栏。
 * 这里只改排版，不动文案、不动交互：
 *   1) 卡片放到 236px（窄屏仍以视口为上限），给整行留出一行的宽度；
 *   2) 阶段标签 nowrap，字号 11.5px；Legend 按钮靠右，margin-left:auto 吸收剩余空间；
 *   3) 阶段点保持原样（窄屏/展开态照旧显示），只是不再把标签挤断。
 * 纯样式，无网络请求。
 */
(function () {
  'use strict';
  if (window.__NI_KEY_HEADER__) return;
  window.__NI_KEY_HEADER__ = 1;

  var ID = 'ni-key-header-css';

  function css() {
    var s = document.getElementById(ID);
    if (!s) {
      s = document.createElement('style');
      s.id = ID;
      (document.head || document.documentElement).appendChild(s);
    }
    var out =
      '#map-key{width:236px!important;max-width:calc(100vw - 16px)!important}' +
      '#map-key .key-phase-bar{flex-wrap:nowrap!important;column-gap:6px!important;' +
        'align-items:center!important}' +
      '#map-key .key-phase-badge{white-space:nowrap!important;font-size:11.5px!important;' +
        'letter-spacing:0!important}' +
      '#map-key .key-phase-dots{flex:0 0 auto!important}' +
      '#map-key .key-mobile-toggle{white-space:nowrap!important;font-size:11px!important;' +
        'margin-left:auto!important}';
    if (s.textContent !== out) s.textContent = out;
  }

  function boot() {
    css();
    /* 主包换纪元时会重写卡内文案与内联样式，隔几次补一遍即可（不挂 DOM 观察器，省开销） */
    [400, 1200, 2400, 4000].forEach(function (ms) { setTimeout(css, ms); });
    window.addEventListener('resize', function () { setTimeout(css, 120); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
