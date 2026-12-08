/* nihon_legend_mobile.js — 图例卡在手机上的表头挤压
 *
 * 手机 390 宽时这张卡只有 236px：表头一行塞着「乱世 · 阶段 2/7 (1493—1501)」「图例 ▴」和那颗 18 徽标，
 * 阶段名被压掉尾巴，字直接切在按钮边上（英文 "Sengoku · Stage 2/7 (1493—1501)" 更糟，被吃掉一截年份）；
 * 网格也因此只排得下两列，18 个势力只露 5 个。
 *
 * 处理：手机上把卡片放宽到 min(280px, 100vw - 16px)，并把那颗自家加的 18 徽标让位给阶段名
 * （展开就看得到全部，徽标在手机上属多余）。宽度只增 44px，卡高不变，桌面端不受影响。
 * 只是 CSS，不加请求。
 */
(function () {
  'use strict';
  if (window.__NI_LEGEND_MOBILE__) return;
  window.__NI_LEGEND_MOBILE__ = 1;
  if (document.getElementById('ni-legend-mobile-css')) return;

  var st = document.createElement('style');
  st.id = 'ni-legend-mobile-css';
  st.textContent =
    '@media (max-width:760px){' +
      '#map-key{width:min(280px,calc(100vw - 16px))!important}' +
      '#ni-legend-count{display:none!important}' +
      '#map-key .key-phase-badge{min-width:0;overflow:hidden;text-overflow:ellipsis}' +
    '}';
  (document.head || document.documentElement).appendChild(st);
})();
