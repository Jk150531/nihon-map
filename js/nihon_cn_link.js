/* nihon_cn_link.js — 点唐土：整块中国陆块悬停浮起，点一下开同年份的中国历史地图
 *
 * 不用再拉 58KB 的国界路径：主包自己画的 .neighbor-shape 就是中国陆块，
 * 与海岸线逐点重合，且换年代重建后依旧在树上。这里只做三件事：
 *   1) 认出 title 里含「中国」的那块，挂 .ni-cn-open（手型 + 暖色罩）
 *   2) pointer 距离判据的点击 → 打开江山时序的同年地图
 *   3) 双击只开一个标签页；拖图、点人物/事件/地名一律不触发
 */
(function () {
  'use strict';
  if (window.__NI_CN_LINK__) return;
  window.__NI_CN_LINK__ = 1;

  var CN = 'https://jiangshan-map-epp.pages.dev/';
  var GUARD = ['#grp-settlements', '#grp-milestones', '#grp-journey', '#grp-genealogy',
               '#grp-challenge', '#grp-railway', '#grp-prov-names', '#grp-corridors',
               '#map-key', '#map-search-box', '#hover-tip'];
  var HOVER_FILL = 'rgba(170, 108, 58, 0.22)';
  var down = null, lastOpen = 0, lastUrl = '';

  function year() {
    var a = window.atlasApp;
    if (a && typeof a.year === 'number' && isFinite(a.year)) return a.year;
    var m = /[?&]year=(-?\d+)/.exec(location.search);
    return m ? parseInt(m[1], 10) : 250;
  }

  function label() {
    var lg = (document.documentElement.lang || document.documentElement.getAttribute('data-locale') || '').toLowerCase();
    if (lg.indexOf('ja') === 0) return '中国 · 中国歴史地図を開く';
    if (lg.indexOf('en') === 0) return 'China · Open the China historical map';
    return '中国 · 打开中国历史地图';
  }

  function css() {
    if (document.getElementById('ni-cn-link-css')) return;
    var s = document.createElement('style');
    s.id = 'ni-cn-link-css';
    s.textContent =
      '.ni-cn-open{cursor:pointer;transition:fill .18s ease,filter .18s ease}' +
      '.ni-cn-open.is-hot{fill:' + HOVER_FILL + '!important;filter:drop-shadow(0 3px 6px rgba(92,58,26,.34))}';
    (document.head || document.documentElement).appendChild(s);
  }

  /* 主包把国名写在 dataset.countryTitle，换年代时整块重建，所以每轮都重扫 */
  function mark() {
    css();
    var arr = document.querySelectorAll('.neighbor-shape');
    var lb = label();
    for (var i = 0; i < arr.length; i++) {
      var s = arr[i];
      var t = s.dataset.countryTitle || s.dataset.niBase || '';
      var isCN = t.indexOf('中国') >= 0;
      if (isCN) {
        if (!s.classList.contains('ni-cn-open')) s.classList.add('ni-cn-open');
        if (!s.dataset.niCnAria) {
          s.dataset.niCnAria = '1';
          s.setAttribute('role', 'link');
          s.setAttribute('tabindex', '0');
        }
        if (s.getAttribute('aria-label') !== lb) s.setAttribute('aria-label', lb);
      } else if (s.classList.contains('ni-cn-open')) {
        s.classList.remove('ni-cn-open');
        s.classList.remove('is-hot');
      }
    }
  }

  function guarded(t) {
    if (!t || !t.closest) return true;
    for (var i = 0; i < GUARD.length; i++) if (t.closest(GUARD[i])) return true;
    return false;
  }

  function hotEl() { return document.querySelector('.ni-cn-open.is-hot'); }

  function onOver(e) {
    var t = e.target;
    var on = (t && t.closest) ? t.closest('.ni-cn-open') : null;
    var cur = hotEl();
    if (cur && cur !== on) cur.classList.remove('is-hot');
    if (on && !on.classList.contains('is-hot')) on.classList.add('is-hot');
  }

  function onOut(e) {
    var on = (e.target && e.target.closest) ? e.target.closest('.ni-cn-open') : null;
    if (on) on.classList.remove('is-hot');
  }

  function openCN() {
    var url = CN + '?year=' + Math.round(year()) + '&src=nihon';
    var now = Date.now();
    if (url === lastUrl && now - lastOpen < 700) return;   /* 双击只开一个 */
    lastOpen = now; lastUrl = url;
    /* 不靠 window.open：有些壳会把它换掉。临时 <a> 点一下最稳。 */
    var a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener';
    a.style.display = 'none';
    a.setAttribute('aria-hidden', 'true');
    document.body.appendChild(a);
    try { a.click(); } finally { setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); }, 300); }
  }

  function onDown(e) {
    var t = e.target;
    if (guarded(t) || !t.closest('.ni-cn-open')) { down = null; return; }
    down = { x: e.clientX, y: e.clientY, id: e.pointerId };
  }

  function release(pid) {
    try {
      var svg = document.getElementById('atlas-svg');
      if (svg && pid != null && svg.hasPointerCapture && svg.hasPointerCapture(pid)) svg.releasePointerCapture(pid);
    } catch (e) {}
    try { if (document.body && document.body.style.cursor === 'grabbing') document.body.style.cursor = ''; } catch (e2) {}
  }

  function hideTip() {
    var tip = document.getElementById('hover-tip');
    if (!tip) return;
    tip.style.opacity = '0';
    tip.style.visibility = 'hidden';
    setTimeout(function () { tip.style.opacity = ''; tip.style.visibility = ''; }, 1200);
  }

  function onUp(e) {
    if (!down) return;
    var d = down; down = null;
    if (Math.abs(e.clientX - d.x) > 8 || Math.abs(e.clientY - d.y) > 8) return;
    /* 主包 pointerup 前会把指针捕获到 <svg>，event.target 已经不是陆块了，
       所以按下时命中过中国、没拖动，就当点击处理。 */
    release(d.id);
    hideTip();
    openCN();
  }

  function onKey(e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var t = e.target;
    if (t && t.classList && t.classList.contains('ni-cn-open')) { e.preventDefault(); openCN(); }
  }

  function boot() {
    mark();
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('pointerup', onUp, true);
    document.addEventListener('pointercancel', function () { down = null; }, true);
    document.addEventListener('pointerover', onOver, true);
    document.addEventListener('pointerout', onOut, true);
    document.addEventListener('keydown', onKey, true);
    setInterval(mark, 800);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', mark);
})();
