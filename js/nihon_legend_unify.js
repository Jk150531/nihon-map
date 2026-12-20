/* nihon_legend_unify.js — 单色帧的图例收敛
 *
 * 问题：江户四帧（1603/1700/1780/1840）与明治首帧按口径整帧单色，26 个势力 tint 全一样，
 *       但左上图例仍逐条列出「Edo Shogunate / Gosanke / Maeda · Kaga …」26 行。
 *       色块颜色一致、名字不同，读者会以为这些势力在图上是有区分度的。
 *
 * 做法：只读 DOM，不改主包任何渲染函数。
 *   1) 轮询 #map-key .key-polities-grid，收集每行 i.swatch 的 color；
 *   2) 行数 >=3 且颜色去重后只剩 1 种 → 判定为「统一色帧」；
 *   3) 保留第一行，其余行打 display:none 收起，网格上方插一枚徽标：
 *      「統一色 · 26 個勢力同色　展開」；点徽标在收起/展开之间切换，展开即还原全部行；
 *   4) 帧一切换、颜色不再统一，徽标自动移除、被收起的行自动还原。
 * 交互不受影响：收起只是 display:none，主包的 hover/click 绑定仍挂在节点上，展开即恢复。
 */
(function () {
  'use strict';
  if (window.__NI_LEGEND_UNIFY__) return;
  window.__NI_LEGEND_UNIFY__ = 1;

  var STYLE_ID = 'ni-uni-css';
  var BADGE_ID = 'ni-uni-badge';
  var HIDDEN_CLS = 'ni-uni-hidden';
  var expanded = false;   // 用户点开一次后，本帧内保持展开

  var CSS = [
    '#ni-uni-badge{display:flex;align-items:center;gap:6px;margin:0 0 4px;padding:2px 0;',
    'font:600 10px/1.5 system-ui,sans-serif;color:#7c2d17;letter-spacing:0;cursor:pointer;',
    'user-select:none;opacity:.92}',
    '#ni-uni-badge:hover{opacity:1}',
    '#ni-uni-badge .ni-uni-dot{width:9px;height:9px;border-radius:2px;flex:0 0 auto}',
    '#ni-uni-badge .ni-uni-act{margin-left:auto;padding:0 5px;border-radius:999px;',
    'background:rgba(124,45,23,.10);color:#7c2d17;font-weight:700}',
    '#map-key .key-polities-grid .ni-uni-hidden{display:none!important}',
    '@media (max-width:760px){#map-key .key-polities-grid{max-height:52vh;overflow:auto;',
    '-webkit-overflow-scrolling:touch}}'
  ].join('');

  function css() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function lang() {
    try {
      var a = window.atlasApp && window.atlasApp.locale;
      if (a) return String(a).toLowerCase();
    } catch (e) {}
    var q = (new URLSearchParams(location.search)).get('lang');
    if (q) return q.toLowerCase();
    return (document.documentElement.lang || 'zh').toLowerCase();
  }

  function L(zh, ja, en) {
    var l = lang();
    if (l.indexOf('en') === 0) return en;
    if (l.indexOf('ja') === 0) return ja;
    return zh;
  }

  function grid() { return document.querySelector('#map-key .key-polities-grid'); }

  function rows(g) {
    return Array.prototype.slice.call(g.querySelectorAll(':scope > .key-entry'));
  }

  function swatchColor(row) {
    var i = row.querySelector('i.swatch');
    if (!i) return null;
    var c = i.style.color || i.style.backgroundColor || '';
    return c.replace(/\s+/g, '');
  }

  /* 三态：unified（整列同色，可收敛）/ multi（明确多色，须还原）/ unknown（行或色块暂时缺失）
     unknown 一律不动 DOM —— 主包重渲染、切帧瞬间都会短暂出现这种状态，
     以前把它和 multi 一起当"非统一"处理，会在展开时把用户刚点开的列表瞬间收回。 */
  function unifyState(g) {
    var rs = rows(g);
    if (!rs.length) return { kind: 'unknown' };
    if (rs.length < 3) return { kind: 'multi' };
    var seen = {}, n = 0, color = null;
    for (var k = 0; k < rs.length; k++) {
      var c = swatchColor(rs[k]);
      if (!c) return { kind: 'unknown' };
      if (!seen[c]) { seen[c] = 1; n++; color = color || c; }
    }
    if (n !== 1) return { kind: 'multi' };
    return { kind: 'unified', total: rs.length, color: color };
  }

  function clearBadge() {
    var b = document.getElementById(BADGE_ID);
    if (b && b.parentNode) b.parentNode.removeChild(b);
    badgeEl = null;
  }

  function restoreAll(g) {
    rows(g).forEach(function (r) { r.classList.remove(HIDDEN_CLS); });
  }

  var badgeEl = null;

  function toggle() {
    expanded = !expanded;
    apply();
  }

  function ensureBadge(g) {
    if (badgeEl && badgeEl.parentNode) return badgeEl;
    badgeEl = document.createElement('div');
    badgeEl.id = BADGE_ID;
    badgeEl.setAttribute('role', 'button');
    badgeEl.tabIndex = 0;
    badgeEl.innerHTML = '<span class="ni-uni-dot"></span><span class="ni-uni-label"></span><span class="ni-uni-act"></span>';
    /* 绑定必须跟着元素走：徽标在多色/瞬时态会被 clearBadge 删除，之后重建的是新节点。
       曾用一次性 toggleBound 标志，导致重建后的徽标没有 click 监听——点了完全没反应。 */
    badgeEl.addEventListener('click', toggle);
    badgeEl.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
    g.parentNode.insertBefore(badgeEl, g);
    return badgeEl;
  }

  function updateBadge(g, st) {
    var b = ensureBadge(g);
    b.querySelector('.ni-uni-dot').style.background = st.color;
    b.querySelector('.ni-uni-label').textContent = expanded
      ? L('\u7d71\u4e00\u8272', '\u7d71\u4e00\u8272', 'Unified')
      : L('\u7d71\u4e00\u8272 \u00b7 ' + st.total + ' \u52e2\u529b', '\u7d71\u4e00\u8272 \u00b7 ' + st.total + ' \u52e2\u529b', 'Unified \u00b7 ' + st.total + ' regimes');
    b.querySelector('.ni-uni-act').textContent = expanded
      ? L('\u6536\u8d77', '\u305f\u305f\u3080', 'collapse')
      : L('\u5c55\u5f00', '\u5c55\u958b', 'expand');
  }

  function apply() {
    css();
    var g = grid();
    if (!g) return;
    var st = unifyState(g);
    if (st.kind === 'unknown') return;          // 瞬时缺数据，保留当前状态不动
    if (st.kind === 'multi') {                  // 明确多色：还原
      expanded = false;
      clearBadge();
      restoreAll(g);
      return;
    }
    updateBadge(g, st);
    var rs = rows(g);
    for (var k = 0; k < rs.length; k++) {
      if (expanded) rs[k].classList.remove(HIDDEN_CLS);
      else if (k === 0) rs[k].classList.remove(HIDDEN_CLS);
      else rs[k].classList.add(HIDDEN_CLS);
    }
  }

  var n = 0;
  var iv = setInterval(function () {
    n++;
    try { apply(); } catch (e) {}
    if (n > 2400) clearInterval(iv);   // 约 40 分钟，够覆盖一次浏览
  }, 1000);

  document.addEventListener('atlas:frame', function () { setTimeout(apply, 60); });
  window.addEventListener('atlas:frame', function () { setTimeout(apply, 60); });
  setTimeout(apply, 300);
})();
