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
  var PING = null;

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
      var r = 5 + 30 * p;
      ring.setAttribute('r', r.toFixed(2));
      ring.setAttribute('opacity', (1 - p).toFixed(3));
      dot.setAttribute('opacity', (1 - p * 0.7).toFixed(3));
      if (p < 1) requestAnimationFrame(step);
      else if (g.parentNode) g.parentNode.removeChild(g);
    }
    requestAnimationFrame(step);
  }

  function schedule(coord) {
    /* 应用自己会先动一次镜头（版图类条目反而会退回全国视野），这里补一次推近，
       保证点任何一条都真的落到事发地 */
    setTimeout(function () {
      var a = app();
      if (a && typeof a._panToward === 'function') {
        try { a._panToward(coord[0], coord[1]); } catch (e) { /* 忽略 */ }
      }
    }, 120);
    /* 镜头动画约 0.4s，落点圈等它走完再画，位置才准 */
    setTimeout(function () { ping(coord); }, 760);
    setTimeout(function () { ping(coord); }, 1400);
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

/* ---- 初来乍到（对照江山时序的引导条）：把顶部那行死提示换成三个能点的入口 ---- */
(function () {
  var KEY = 'ni-tour-v1';
  function app() { return window.atlasApp; }
  function L(zh, ja, en) {
    var d = document.documentElement.getAttribute('data-locale') || 'ja';
    return d === 'zh' ? zh : d === 'en' ? en : ja;
  }
  function toast(txt) {
    var t = document.getElementById('ni-tour-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'ni-tour-toast';
      t.setAttribute('style', 'position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:40;'
        + 'background:rgba(250,246,236,.97);border:1px solid #c9b48a;border-radius:10px;'
        + 'padding:8px 14px;font:13px/1.5 "Songti SC",serif;color:#3b2f24;'
        + 'box-shadow:0 6px 20px rgba(60,44,28,.18);pointer-events:none;opacity:0;transition:opacity .25s');
      document.body.appendChild(t);
    }
    t.textContent = txt;
    t.style.opacity = '1';
    clearTimeout(t.__h);
    t.__h = setTimeout(function () { t.style.opacity = '0'; }, 2600);
  }
  function yearNow() { var a = app(); return a ? Math.round(a.year) : null; }

  function tourStroll() {
    var a = app(); if (!a) return;
    var stops = [1600, 1635, 1689, 1707, 1853, 1868];
    var i = 0;
    (function step() {
      if (i >= stops.length) return;
      var y = stops[i++];
      try { a.jumpToYear(y); } catch (e) {}
      toast(y + ' · ' + (a.formatEraLabel ? a.formatEraLabel(y, a.dynasties[a.dynastyIdx]) : ''));
      setTimeout(step, 2400);
    })();
  }

  function tourBattle() {
    var a = app(); if (!a) return;
    var pool = [];
    (a.dynasties || []).forEach(function (d) {
      (d.milestones || []).forEach(function (m) {
        if (/戦|战|役|合戦/.test(String(m.headline || '')) && m.siteCoords && m.siteCoords[0]) pool.push(m);
      });
    });
    if (!pool.length) return;
    var m = pool[Math.floor(Math.random() * pool.length)];
    var c = m.siteCoords[0];
    if (!m.coord) m.coord = [Number(c[0]), Number(c[1])];
    try { a.jumpToYear(m.year); } catch (e) {}
    setTimeout(function () {
      if (typeof a._panToward === 'function') { try { a._panToward(m.coord[0], m.coord[1]); } catch (e) {} }
      toast(m.year + ' · ' + String(m.headline || '').replace(/<[^>]*>/g, '') + (m.site ? ' · ' + m.site : ''));
    }, 60);
  }

  function tourEra() {
    var a = app(); if (!a) return;
    var y = yearNow(); if (y === null) return;
    var era = a.formatEraLabel ? a.formatEraLabel(y, a.dynasties[a.dynastyIdx]) : '';
    toast(L('公元 ' + y + ' 年 = ' + era, '西暦 ' + y + ' 年 = ' + era, y + ' CE = ' + era));
  }

  var closed = false;
  function paint() {
    if (closed || document.getElementById('ni-tour-bar')) return;
    var bar = document.createElement('div');
    bar.id = 'ni-tour-bar';
    bar.innerHTML = '<span class="ni-tour-lead">' + L('初来乍到', 'はじめての方へ', 'New here?') + '</span>'
      + '<button type="button" class="ni-tour-chip" data-act="stroll">' + L('随芭蕉行脚', '芭蕉の足跡をたどる', 'Follow Basho') + '</button>'
      + '<button type="button" class="ni-tour-chip" data-act="battle">' + L('寻一处古战场', '古戦場をひとつ', 'Find a battlefield') + '</button>'
      + '<button type="button" class="ni-tour-chip" data-act="era">' + L('试读年号', '年号を読む', 'Read the era') + '</button>'
      + '<button type="button" class="ni-tour-x" aria-label="close">×</button>';
    document.body.appendChild(bar);
    var g = document.getElementById('gesture-guide');
    if (g) { bar.__g = g; g.style.visibility = 'hidden'; }
    bar.addEventListener('click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('[data-act],.ni-tour-x') : null;
      if (!b) return;
      if (b.classList.contains('ni-tour-x')) {
        closed = true;
        try { localStorage.setItem(KEY, '1'); } catch (e) {}
        if (bar.__g) bar.__g.style.visibility = '';
        bar.remove();
        return;
      }
      var act = b.getAttribute('data-act');
      if (act === 'stroll') tourStroll();
      else if (act === 'battle') tourBattle();
      else if (act === 'era') tourEra();
    });
  }

  try {
    if (localStorage.getItem(KEY)) return;
  } catch (e) {}
  var css = document.createElement('style');
  css.textContent = '#ni-tour-bar{position:fixed;left:50%;top:62px;transform:translateX(-50%);z-index:70;'
    + 'display:flex;align-items:center;gap:6px;padding:5px 8px 5px 13px;max-width:calc(100vw - 24px);'
    + 'background:rgba(250,246,236,.96);border:1px solid rgba(140,29,24,.2);border-radius:999px;'
    + 'box-shadow:0 6px 18px rgba(60,44,28,.14);font:12.5px/1.35 "Songti SC","Hiragino Mincho ProN",serif;color:#3b2f24}'
    + '#ni-tour-bar .ni-tour-lead{opacity:.7;white-space:nowrap}'
    + '#ni-tour-bar .ni-tour-chip{white-space:nowrap;border:1px solid rgba(140,29,24,.32);background:rgba(255,253,247,.9);'
    + 'color:#8c1d18;border-radius:999px;padding:3px 10px;font:inherit;cursor:pointer;transition:background .18s,color .18s}'
    + '#ni-tour-bar .ni-tour-chip:hover{background:#8c1d18;color:#fdf8ee}'
    + '#ni-tour-bar .ni-tour-x{border:0;background:none;color:#8a7a64;font-size:14px;line-height:1;cursor:pointer;padding:0 2px}'
    + '@media (max-width:820px){#ni-tour-bar{top:56px;left:8px;right:8px;transform:none;flex-wrap:wrap;'
    + 'justify-content:center;border-radius:14px;padding:7px 8px}}';
  document.head.appendChild(css);
  var tries = 0;
  var timer = setInterval(function () {
    if (++tries > 40) { clearInterval(timer); return; }
    paint();
  }, 600);
  paint();

})();
