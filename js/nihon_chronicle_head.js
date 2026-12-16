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
    + '#chronicle-pane .dynasty-title-row{display:flex;align-items:baseline;gap:8px;flex-wrap:nowrap}'
    + '#chronicle-pane .dynasty-title-row #dynasty-title{flex:1 1 auto;min-width:0}'
    + '#chronicle-pane .dynasty-title-row #dynasty-span{flex:0 0 auto;white-space:nowrap}'
    + 'html[data-locale="en"] #chronicle-pane #dynasty-title{font-size:32px;line-height:1.12}'
    + '#chronicle-pane .dynasty-banner .seat-row{height:auto;min-height:36px;align-items:flex-start}'
    + '#chronicle-pane .dynasty-banner .seat-row #dynasty-seat{line-height:1.45;word-break:keep-all;font-size:13px}'
    + '@media (max-width:640px){'
      + '#chronicle-pane:has(.polity-backbar.is-hidden) .dynasty-banner{top:-4px;margin:-4px -8px 0;padding:10px 8px 8px}'
    + '}';

  /* 抬头当前高度（常驻态才是真正遮挡的高度） */
  function bannerH() {
    var pane = document.getElementById('chronicle-pane');
    if (!pane) return 0;
    var bn = pane.querySelector('.dynasty-banner');
    if (!bn) return 0;
    if (getComputedStyle(bn).position !== 'sticky') return 0;
    return bn.offsetHeight || 0;
  }

  /* 滚动落点对齐到条目边界：抬头下面第一条要么整条露出来，要么整条藏起来，
     不留半行压在抬头底下。只在主包自己滚动后 0.9s 内动手，用户手动滚动不碰。 */
  function snap() {
    var pane = document.getElementById('chronicle-pane');
    if (!pane || !pane.__niProg) return;
    if (Date.now() - pane.__niProg > 900) return;
    var h = bannerH();
    if (!h) return;
    var ul = pane.querySelector('ul');
    if (!ul) return;
    var kids = ul.children, line = pane.scrollTop + h, target = null;
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i], top = k.offsetTop, bottom = top + k.offsetHeight;
      if (bottom <= line) continue;
      target = top;
      break;
    }
    if (target === null) return;
    if (target < line && line - target < 60) pane.scrollTop = Math.max(0, target - h);
  }

  /* 主包用 pane.scrollTo({top}) 定位当年条目；退一个抬头高度，条目落到抬头下面 */
  function wrapScroll() {
    var pane = document.getElementById('chronicle-pane');
    if (!pane || pane.__niScrollWrapped || typeof pane.scrollTo !== 'function') return;
    pane.__niScrollWrapped = 1;
    var orig = pane.scrollTo;
    pane.scrollTo = function (o) {
      try {
        if (o && typeof o === 'object' && typeof o.top === 'number') {
          var h = bannerH();
          if (h > 0 && o.top > 0) {
            var o2 = {};
            for (var k in o) o2[k] = o[k];
            o2.top = Math.max(0, o.top - h + 8);
            this.__niProg = Date.now();
            var self = this;
            setTimeout(function () { snap(); }, 320);
            return orig.call(this, o2);
          }
        }
      } catch (e) {}
      return orig.apply(this, arguments);
    };
  }

  function inject() {
    if (document.getElementById('ni-chron-head-css')) return;
    var st = document.createElement('style');
    st.id = 'ni-chron-head-css';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
    wrapScroll();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject);
  else inject();
})();
