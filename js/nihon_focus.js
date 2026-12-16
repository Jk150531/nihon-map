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

/* ---- 初来乍到：往应用自带的功能导览条里补两个能真的动起来的入口 ----
 * 应用自己已有一条 #start-guide（初来乍到 ｜ 点人溯事 · 寻一处故地 · 国名小试），
 * 这里不另起一条，只往里加「随芭蕉行脚」「试读年号」两项，样式沿用 .sg-item。
 */
(function () {
  function app() { return window.atlasApp; }
  function L(zh, ja, en) {
    var d = document.documentElement.getAttribute('data-locale') || 'ja';
    if (d === 'zh') return zh;
    if (d === 'en') return en;
    /* 繁体是 v205 才通的入口，此前只分 zh / en / 其余（=ja），繁体读者于是看到日文标签。
       这里把 zh 文案过一遍繁化，转换器没就位时退回简体，至少不是日文。 */
    if (d === 'zh-tw') {
      var C = window.ZH_HANT_CONV;
      return (C && typeof C.toHant === 'function') ? C.toHant(zh) : zh;
    }
    return ja;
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
    t.__h = setTimeout(function () { t.style.opacity = '0'; }, 2800);
  }

  /* 芭蕉行脚：《奥の細道》一路的年份，逐站推过去 */
  function stroll() {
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

  function eraRead() {
    var a = app(); if (!a) return;
    var y = Math.round(a.year);
    if (y < 645) {
      toast(L('公元 ' + y + ' 年 · 年号始于大化元年（645）', '西暦 ' + y + ' 年 · 年号は大化元年（645）から',
        y + ' CE · era names begin with Taika 1 (645)'));
      return;
    }
    var era = a.formatEraLabel ? a.formatEraLabel(y, a.dynasties[a.dynastyIdx]) : '';
    toast(L('公元 ' + y + ' 年 = ' + era, '西暦 ' + y + ' 年 = ' + era, y + ' CE = ' + era));
  }

  var LAB = { stroll: ['随芭蕉行脚', '芭蕉の足跡をたどる', 'Follow Basho'],
              era: ['试读年号', '年号を読む', 'Read the era'] };

  function relabel() {
    var bs = document.querySelectorAll('.ni-sg-item');
    for (var i = 0; i < bs.length; i++) {
      var t = LAB[bs[i].getAttribute('data-ni-act')];
      if (t) bs[i].textContent = L(t[0], t[1], t[2]);
    }
  }

  function inject() {
    var g = document.getElementById('start-guide');
    if (!g || g.querySelector('.ni-sg-item') || g.classList.contains('is-hidden')) return false;
    var host = g.querySelector('.sg-close') || null;
    var frag = document.createDocumentFragment();
    ['stroll', 'era'].forEach(function (act) {
      var sep = document.createElement('span');
      sep.className = 'sg-sep ni-sg-sep';
      sep.setAttribute('aria-hidden', 'true');   /* 纯装饰分隔符，避免 axe region */
      sep.textContent = '·';
      frag.appendChild(sep);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sg-item ni-sg-item';
      b.setAttribute('data-ni-act', act);
      b.textContent = L(LAB[act][0], LAB[act][1], LAB[act][2]);
      frag.appendChild(b);
    });
    if (host) g.insertBefore(frag, host); else g.appendChild(frag);
    return true;
  }

  /* 预设了年份或刷新回来的老访客看不到功能导览条，这时只留一枚小胶囊，
     免得两个入口彻底消失 */
  function fallback() {
    if (document.getElementById('ni-tour-mini')) return;
    var g = document.getElementById('start-guide');
    if (g && !g.classList.contains('is-hidden') && g.getBoundingClientRect().width > 10) return;
    var css = document.getElementById('ni-tour-mini-css');
    if (!css) {
      css = document.createElement('style');
      css.id = 'ni-tour-mini-css';
      css.textContent = '#ni-tour-mini{position:fixed;left:50%;top:104px;transform:translateX(-50%);z-index:70;'
        + 'display:flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;'
        + 'background:rgba(250,246,236,.94);border:1px solid rgba(140,29,24,.16);'
        + 'box-shadow:0 4px 14px rgba(60,44,28,.1);font:12px/1.3 "Songti SC",serif}'
        + '#ni-tour-mini button{border:0;background:none;color:#8c1d18;font:inherit;cursor:pointer;padding:2px 4px}'
        + '#ni-tour-mini button:hover{text-decoration:underline}'
        + '#ni-tour-mini i{color:#c2b399;font-style:normal}'
        + '@media (max-width:820px){#ni-tour-mini{top:96px}}';
      document.head.appendChild(css);
    }
    var d = document.createElement('div');
    d.id = 'ni-tour-mini';
    d.innerHTML = '<button type="button" class="ni-sg-item" data-ni-act="stroll">' + L(LAB.stroll[0], LAB.stroll[1], LAB.stroll[2]) + '</button>'
      + '<i aria-hidden="true">·</i>'
      + '<button type="button" class="ni-sg-item" data-ni-act="era">' + L(LAB.era[0], LAB.era[1], LAB.era[2]) + '</button>';
    document.body.appendChild(d);
  }

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('.ni-sg-item') : null;
    if (!b) return;
    var act = b.getAttribute('data-ni-act');
    if (act === 'stroll') stroll();
    else if (act === 'era') eraRead();
  }, true);

  var tries = 0;
  var timer = setInterval(function () {
    if (++tries > 60 || inject()) { clearInterval(timer); }
  }, 500);
  inject();
  setTimeout(function () { try { fallback(); } catch (e) {} }, 6000);
  try {
    new MutationObserver(relabel).observe(document.documentElement, { attributes: true, attributeFilter: ['data-locale'] });
  } catch (e) {}
  try {
    var host0 = document.getElementById('start-guide');
    if (host0) new MutationObserver(function () { if (!inject()) relabel(); }).observe(host0, { childList: true });
  } catch (e) {}
})();
