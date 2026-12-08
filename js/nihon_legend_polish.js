/* nihon_legend_polish.js — 图例卡（左上）两处小修
 *
 * 一、折叠时只露前 6 个势力，看不出后面还有十几个；主包那颗「图例 ▴」也没给数量。
 *     这里不动主包的按钮文案（它每次点击/本地化都会重写 textContent，改它只会来回跳），
 *     而是在按钮右边挂一颗自己的小计数「18」，点了展开就知道自己看的是全份还是被截的。
 * 二、主包把卡片高度封在 190px，战国 18 条时最后一行被切掉半截（展开也只能滚）。
 *     只放开「卡片」这一层的高度上限，内层网格保持主包原样 —— 早先给网格加
 *     overflow:auto 封顶，实测会把展开态压成 23px 的一条缝，已撤掉。
 * 三、桌面端同样卡在 300px：1603 年这张卡内容 314px，末行是许可说明
 *     「…（地図）」被切成半截，而且没有可见滚动条，看着就是一句没写完的话。
 *     桌面给 min(62vh,520px)，把整段说明露出来；仍超长时补一条细滚动条，让人知道还能滚。
 */
(function () {
  'use strict';
  if (window.__NI_LEGEND_POLISH__) return;
  window.__NI_LEGEND_POLISH__ = 1;

  var CSS = [
    '#ni-legend-count{display:inline-flex;align-items:center;justify-content:center;min-width:16px;height:15px;',
    'margin:0 0 0 3px;padding:0 4px;border-radius:999px;background:rgba(124,45,23,.10);color:#7c2d17;',
    'font:600 9.5px/1 system-ui,sans-serif;letter-spacing:0;align-self:center;flex:0 0 auto;}',
    '@media (min-width:761px){#ni-legend-count{display:none!important}}',
    '@media (min-width:761px){#map-key{max-height:min(62vh,520px)!important;scrollbar-width:thin}}',
    '@media (min-width:761px){#map-key::-webkit-scrollbar{width:4px}',
    '#map-key::-webkit-scrollbar-thumb{background:rgba(124,45,23,.18);border-radius:2px}}',
    '#map-key:has(.key-mobile-toggle[aria-expanded="true"]){max-height:min(62vh,460px)!important}'
  ].join('');

  function css() {
    if (document.getElementById('ni-legend-css')) return;
    var st = document.createElement('style');
    st.id = 'ni-legend-css';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function total() {
    var g = document.querySelector('#map-key .key-polities-grid');
    return g ? g.querySelectorAll('.key-entry').length : 0;
  }

  function sync() {
    var btn = document.querySelector('#map-key .key-mobile-toggle');
    if (!btn) return;
    var n = total();
    if (!n) return;
    var tag = document.getElementById('ni-legend-count');
    if (!tag) {
      tag = document.createElement('span');
      tag.id = 'ni-legend-count';
      btn.parentNode.insertBefore(tag, btn.nextSibling);
    }
    var v = String(n);
    if (tag.textContent !== v) tag.textContent = v;
    if (tag.title !== v + ' 项') { tag.title = v + ' 项'; tag.setAttribute('aria-label', v + ' 项'); }
  }

  function boot() {
    css();
    var last = 0;
    setInterval(function () {
      var now = Date.now();
      if (now - last < 800) return;
      last = now;
      if (!document.getElementById('map-key')) return;
      if (window.__PERF_BUSY__) return;
      sync();
    }, 800);
    sync();
    [700, 1800, 3600].forEach(function (ms) { setTimeout(sync, ms); });
    window.addEventListener('pageshow', function () { setTimeout(sync, 200); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
