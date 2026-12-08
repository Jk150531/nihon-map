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

  /* 英文界面的阶段名比中文长得多，桌面 236px 一样会被切。按实际文字宽度把卡放宽，
     只增不减，最多到 360px 或视口宽度 - 16。 */
  function fit() {
    var k = document.getElementById('map-key');
    if (!k) return;
    var badge = k.querySelector('.key-phase-badge');
    var tog = k.querySelector('.key-mobile-toggle');
    if (!badge || !tog) return;
    if (badge.clientWidth >= badge.scrollWidth) return;
    var cs = getComputedStyle(k);
    var pad = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    var cnt = document.getElementById('ni-legend-count');
    var cntW = (cnt && getComputedStyle(cnt).display !== 'none') ? cnt.getBoundingClientRect().width + 6 : 0;
    var need = badge.scrollWidth + tog.getBoundingClientRect().width + cntW + pad + 14;
    var cur = k.getBoundingClientRect().width;
    var max = Math.min(360, window.innerWidth - 16);
    var target = Math.min(Math.max(cur, need), max);
    if (target > cur + 1) k.style.setProperty('width', Math.round(target) + 'px', 'important');
  }

  function boot() {
    setTimeout(fit, 700);
    setInterval(fit, 900);
    window.addEventListener('resize', function () { setTimeout(fit, 200); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* 英文势力名的补丁也从这里带一脚，省一次 poem_pill 改动（它自身仍是 v104 那份） */
(function () {
  if (document.getElementById('nihon-enpol-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-enpol-loader';
  s.src = 'js/nihon_en_polity_names.js?v=epn1';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

/* 搜索框短提示（同文件顺带，省一次 poem_pill 改动） */
(function () {
  if (document.getElementById('nihon-searchhint-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-searchhint-loader';
  s.src = 'js/nihon_search_hint.js?v=sh1';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

/* 年表带朝代名切字（同文件顺带） */
(function () {
  if (document.getElementById('nihon-bandlabels-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-bandlabels-loader';
  s.src = 'js/nihon_band_labels.js?v=bl1';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();
