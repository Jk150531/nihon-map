/* 中国大陆 → 中国历史地图（江山时序，https://jiangshan-map-epp.pages.dev/）
 * 行为与 japan_link.js（江山时序 → 本站）完全对称：
 *   悬停整块中国陆块浮起（投影 + 暖色罩），点击在新标签页打开中国地图的同一时期。
 * 年份：本站 250—1912 全部落在对方 -770—2027 区间内，直接透传，不需要夹取。
 * 热区轮廓由 _tools/gen_china_hotzone.py 从 china_se.webp 同一批 DEM 瓦片提取，
 * 与页面画出的海岸线逐点重合（不凭印象描边）。
 */
(function () {
  'use strict';
  if (window.__CHINA_LINK_LOADED__) return;
  window.__CHINA_LINK_LOADED__ = 1;

  var CN_BASE = 'https://jiangshan-map-epp.pages.dev/';
  var NS = 'http://www.w3.org/2000/svg';
  var HOT = 'cn-hot';
  var layer = null;
  var hitPath = null;
  var down = null;
  var suppressClick = false;

  /* 这些图层里的点/标签本身可点（人物轨迹①、事件点、地名、聚落），
     它们落在陆块内时优先响应自己，不被中国热区吞掉。 */
  var GUARD = ['#grp-settlements', '#grp-milestones', '#grp-journey', '#grp-genealogy',
               '#grp-challenge', '#grp-railway', '#grp-prov-names', '#grp-corridors'];

  function label() {
    var lg = (document.documentElement.lang || '').toLowerCase();
    if (lg.indexOf('ja') === 0) return '中国 · 中国歴史地図を開く';
    if (lg.indexOf('en') === 0) return 'China · Open the China historical map';
    return '中国 · 打开中国历史地图';
  }

  function ensure() {
    var rig = document.getElementById('camera-rig');
    if (!rig) return;
    if (!layer || !layer.parentNode) {
      layer = document.createElementNS(NS, 'g');
      layer.setAttribute('id', 'cn-link-layer');
      hitPath = document.createElementNS(NS, 'path');
      hitPath.setAttribute('id', 'cn-link-hit');
      hitPath.setAttribute('class', HOT);
      hitPath.setAttribute('d', window.__CHINA_PATH_D || '');
      hitPath.setAttribute('role', 'link');
      hitPath.setAttribute('tabindex', '0');
      hitPath.setAttribute('aria-label', label());
      /* 不设 title：浏览器原生黑底提示框会一直挂在鼠标下面 */
      layer.appendChild(hitPath);
      /* 放在地形之上、国郡与标签之下：悬停罩色不会盖住文字与人物卡 */
      var terrain = document.getElementById('grp-terrain');
      if (terrain && terrain.nextSibling) rig.insertBefore(layer, terrain.nextSibling);
      else rig.appendChild(layer);
    }
    hitPath.setAttribute('d', window.__CHINA_PATH_D || '');
    var lb = label();
    if (hitPath.getAttribute('aria-label') !== lb) hitPath.setAttribute('aria-label', lb);
  }

  function currentYear() {
    var app = window.atlasApp;
    if (app && typeof app.year === 'number' && isFinite(app.year)) return app.year;
    var m = /[?&]year=(-?\d+)/.exec(location.search);
    return m ? parseInt(m[1], 10) : 250;
  }

  function cnUrl() {
    /* 只带 year 与一个纯标记用参数：对方 app 的 from/to 是 embed 年份区间，
       不能占用 from，否则可能被当成起始年。 */
    return CN_BASE + '?year=' + Math.round(currentYear()) + '&src=nihon';
  }

  function openCN(e, silent) {
    if (e && !silent) {
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    }
    window.open(cnUrl(), '_blank', 'noopener');
  }

  function pointIn(el, x, y) {
    if (!el || !el.ownerSVGElement) return false;
    try {
      var m = el.getScreenCTM();
      if (!m) return false;
      var p = el.ownerSVGElement.createSVGPoint();
      p.x = x; p.y = y;
      p = p.matrixTransform(m.inverse());
      if (el.isPointInFill && el.isPointInFill(p)) return true;
      if (el.isPointInStroke && el.isPointInStroke(p)) return true;
      return false;
    } catch (err) {
      return false;
    }
  }

  function guarded(target) {
    if (!target || !target.closest) return false;
    if (target.closest('.' + HOT)) return false;
    for (var i = 0; i < GUARD.length; i++) {
      if (target.closest(GUARD[i])) return true;
    }
    return false;
  }

  function onPointerDown(e) {
    var onCN = false;
    if (!guarded(e.target)) {
      ensure();
      onCN = pointIn(hitPath, e.clientX, e.clientY);
    }
    down = onCN ? { x: e.clientX, y: e.clientY, pid: e.pointerId } : null;
  }

  /* app 把指针捕获到 <svg> 上做拖拽，跳走前必须交还，
     否则回到本站时光标还「抓」在地图上，一动就拖图。 */
  function releasePointer(pid) {
    try {
      var svg = document.getElementById('atlas-svg');
      if (svg && pid != null && svg.hasPointerCapture && svg.hasPointerCapture(pid)) {
        svg.releasePointerCapture(pid);
      }
    } catch (err) { /* 忽略 */ }
    try {
      if (document.body && document.body.style && document.body.style.cursor === 'grabbing') {
        document.body.style.cursor = '';
      }
    } catch (err2) { /* 忽略 */ }
  }

  function dropFocus() {
    setTimeout(function () {
      try {
        var a = document.activeElement;
        if (a && a.blur && a !== document.body) a.blur();
        var svg = document.getElementById('atlas-svg');
        if (svg && svg.blur) svg.blur();
      } catch (err) { /* 忽略 */ }
    }, 0);
  }

  function hideHoverTip() {
    var tip = document.getElementById('hover-tip');
    if (!tip) return;
    tip.style.opacity = '0';
    tip.style.visibility = 'hidden';
    setTimeout(function () {
      tip.style.opacity = '';
      tip.style.visibility = '';
    }, 1200);
  }

  function onPointerUp(e) {
    if (!down) return;
    var dx = Math.abs(e.clientX - down.x);
    var dy = Math.abs(e.clientY - down.y);
    var pid = down.pid;
    var fire = dx < 8 && dy < 8;
    down = null;
    if (!fire) return;
    suppressClick = true;
    setTimeout(function () { suppressClick = false; }, 400);
    /* 绝不 stopImmediatePropagation：app 靠自己的 pointerup 收尾拖拽状态 */
    openCN(e, true);
    releasePointer(pid);
    hideHoverTip();
    dropFocus();
  }

  function onClickCapture(e) {
    if (suppressClick) {
      suppressClick = false;
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      return;
    }
    var t = e.target;
    if (t && t.closest && t.closest('.' + HOT)) openCN(e);
  }

  function onKey(e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var t = e.target;
    if (t && t.classList && t.classList.contains(HOT)) openCN(e);
  }

  function boot() {
    if (!document.getElementById('camera-rig')) { setTimeout(boot, 300); return; }
    ensure();
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('pointerup', onPointerUp, true);
    document.addEventListener('pointercancel', function () { down = null; }, true);
    document.addEventListener('click', onClickCapture, true);
    document.addEventListener('keydown', onKey, true);
    /* 语言切换后补 aria-label */
    setInterval(function () { if (hitPath) ensure(); }, 1500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
