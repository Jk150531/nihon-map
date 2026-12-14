/* 史志条目点击定位（v114）
 *
 * 日本分支的事件各带 siteCoords（该事件发生地），但数据里没有 coord 字段。
 * 应用的点按逻辑只认 coord，于是点一下只是把年份跳过去、镜头纹丝不动，
 * 看不出「这件事发生在哪」。这里在点击时把该条的 siteCoords 补成 coord，
 * 应用自己的取景逻辑随即把镜头推近到事发地，再在原地点一下呼吸圈作为落点提示。
 */
(function () {
  'use strict';
  if (window.__NI_FOCUS__) return;
  window.__NI_FOCUS__ = 1;

  var NS = 'http://www.w3.org/2000/svg';

  function app() { return window.atlasApp; }

  function liOf(t) {
    while (t) {
      if (t.nodeType === 1 && t.tagName === 'LI' && t.parentNode && t.parentNode.id === 'milestone-list') return t;
      t = t.parentNode;
    }
    return null;
  }

  function locate(li) {
    var a = app();
    if (!a || a.activePolity) return null;
    var list = document.getElementById('milestone-list');
    if (!list || !list.children) return null;
    var idx = Array.prototype.indexOf.call(list.children, li);
    if (idx < 0) return null;
    var d = a.dynasties && a.dynasties[a.dynastyIdx];
    if (!d || !d.milestones || !d.milestones[idx]) return null;
    return d.milestones[idx];
  }

  function ping(coord) {
    var a = app();
    if (!a || !a.svg || !a.projector) return;
    var xy;
    try { xy = a.projector.toScreen(coord[0], coord[1]); } catch (e) { return; }
    if (!isFinite(xy[0]) || !isFinite(xy[1])) return;
    var g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'ni-focus-ping');
    g.setAttribute('transform', 'translate(' + xy[0].toFixed(1) + ',' + xy[1].toFixed(1) + ')');
    g.setAttribute('pointer-events', 'none');
    var ring = document.createElementNS(NS, 'circle');
    ring.setAttribute('fill', 'none');
    ring.setAttribute('stroke', '#8c1d18');
    ring.setAttribute('stroke-width', '1.6');
    g.appendChild(ring);
    var dot = document.createElementNS(NS, 'circle');
    dot.setAttribute('r', '2.4');
    dot.setAttribute('fill', '#8c1d18');
    g.appendChild(dot);
    a.svg.appendChild(g);
    var t0 = 0, DUR = 950;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / DUR);
      ring.setAttribute('r', (5 + 30 * p).toFixed(2));
      ring.setAttribute('opacity', (1 - p).toFixed(3));
      dot.setAttribute('opacity', (1 - p * 0.7).toFixed(3));
      if (p < 1) requestAnimationFrame(step);
      else if (g.parentNode) g.parentNode.removeChild(g);
    }
    requestAnimationFrame(step);
  }

  function schedule(coord) {
    /* 镜头动画约 0.4s，落点圈等它走完再画，位置才准 */
    setTimeout(function () { ping(coord); }, 480);
    setTimeout(function () { ping(coord); }, 1100);
  }

  document.addEventListener('click', function (ev) {
    var li = liOf(ev.target);
    if (!li) return;
    var m = locate(li);
    if (!m) return;
    if (m.coord) return;             /* 已有坐标的条目，应用本来就会取景 */
    var c = m.siteCoords && m.siteCoords[0];
    if (!c) return;
    m.coord = [Number(c[0]), Number(c[1])];
    schedule(m.coord);
  }, true);
})();
