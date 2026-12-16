/* 年鉴栏抬头常驻（v238 / ch1）
 *
 * 落进某一年的第一屏，右栏会把当年那条年表滚到眼前（scrollTop ≈ 550），
 * 代价是「安土桃山 / 1573 — 1603 / 都城 / 概述」整块被滚出视口——截图里
 * 右栏第一条就是「1585 年 秀吉就任关白」，抬头和概述全没了，看着像是面板被切掉。
 *
 * 这里不动主包的滚动逻辑（滚到当年确实有用），只把 .dynasty-banner 改成
 * 栏内常驻（sticky），滚动时贴在栏顶，抬头、年代区间、都城一直可见。
 */
(function () {
  'use strict';
  if (window.__NI_CHRON_HEAD__) return;
  window.__NI_CHRON_HEAD__ = 1;

  /* 只在「时代总览」形态下常驻；点进某个政权（polity-backbar 出现）时回到原样，
     免得抬头压住那条返回条。:has() 不支持的老浏览器不套任何规则，等于没装。 */
  var CSS = ''
    + '#chronicle-pane:has(.polity-backbar.is-hidden) .dynasty-banner{'
      + 'position:sticky;top:-18px;z-index:6;'
      + 'margin:-18px -20px 0;padding:18px 20px 10px;'
      + 'background:linear-gradient(180deg,#fefbf4 0%,#fbf6ec 100%);'
      + 'border-bottom:1px solid rgba(190,170,135,.22);'
      + 'box-shadow:0 6px 10px -8px rgba(120,95,60,.18);'
    + '}'
    + '#chronicle-pane .dynasty-banner .seat-row{height:auto;min-height:36px;align-items:flex-start}'
    + '#chronicle-pane .dynasty-banner .seat-row #dynasty-seat{line-height:1.45;word-break:keep-all;font-size:13px}'
    + '@media (max-width:640px){'
      + '#chronicle-pane:has(.polity-backbar.is-hidden) .dynasty-banner{top:-4px;margin:-4px -8px 0;padding:10px 8px 8px}'
    + '}';

  function inject() {
    if (document.getElementById('ni-chron-head-css')) return;
    var st = document.createElement('style');
    st.id = 'ni-chron-head-css';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject);
  else inject();
})();
