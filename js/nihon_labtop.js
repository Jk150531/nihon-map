<!---- nihon labtop: 势力标签 / 邻国标签 统一置顶，避免被疆域填色、河川、府县网格、残影层压住 ---->
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var CLASSES = ['polity-caption', 'neighbor-caption'];
  var reg = [];
  var running = false;

  function rig() { return document.getElementById('camera-rig'); }

  function topLayer() {
    var r = rig(); if (!r) return null;
    var g = document.getElementById('grp-label-top');
    if (!g) {
      g = document.createElementNS(NS, 'g');
      g.id = 'grp-label-top';
      g.setAttribute('pointer-events', 'none');
      r.appendChild(g);
    }
    return g;
  }

  function chainMatrix(el, stop) {
    var m = new DOMMatrix();
    var chain = [], n = el.parentElement;
    while (n && n !== stop) { chain.unshift(n); n = n.parentElement; }
    for (var i = 0; i < chain.length; i++) {
      var tr = chain[i].getAttribute && chain[i].getAttribute('transform');
      if (tr) { try { m = m.multiply(new DOMMatrix(tr)); } catch (e) { } }
    }
    return m;
  }

  function matches(el) {
    var parts = (el.getAttribute('class') || '').split(/\s+/);
    for (var i = 0; i < CLASSES.length; i++) if (parts.indexOf(CLASSES[i]) >= 0) return true;
    return false;
  }

  function restore() {
    for (var i = 0; i < reg.length; i++) {
      var it = reg[i], el = it.el;
      if (!el || !el.isConnected) continue;
      if (it.parent && it.parent.isConnected) {
        try { it.parent.appendChild(el); } catch (e) { }
      }
    }
    reg.length = 0;
    var t = document.getElementById('grp-label-top');
    if (t) while (t.firstChild) t.removeChild(t.firstChild);
  }

  function lift() {
    var r = rig(); if (!r) return;
    var t = topLayer(); if (!t) return;
    var texts = r.querySelectorAll('text');
    var seen = {};
    for (var i = 0; i < texts.length; i++) {
      var el = texts[i];
      if (!matches(el)) continue;
      if (el.closest('#grp-label-top')) continue;
      var tg = el.parentElement && el.parentElement.closest('g[id^="grp-"]');
      if (tg) {
        var cs = getComputedStyle(tg);
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      }
      var key = (el.textContent || '').trim() + '|' + (el.getAttribute('class') || '') + '|' + (el.getAttribute('transform') || '');
      if (seen[key]) continue;
      seen[key] = 1;
      var m = chainMatrix(el, r);
      var parent = el.parentElement;
      var holder = el;
      if (!(m.a === 1 && m.b === 0 && m.c === 0 && m.d === 1 && m.e === 0 && m.f === 0)) {
        var w = document.createElementNS(NS, 'g');
        w.setAttribute('transform', 'matrix(' + [m.a, m.b, m.c, m.d, m.e, m.f].map(function (v) {
          return Math.round(v * 10000) / 10000;
        }).join(',') + ')');
        w.appendChild(el); holder = w;
      }
      t.appendChild(holder);
      el.setAttribute('data-lt', '1');
      reg.push({ el: el, parent: parent });
    }
  }

  var OBS = ['#map-key', '#phase-lower', '#nav-bar', '#timeline-bar', '#timeline-strip',
    '#year-stepper', '#map-controls', '#scale-bar-box', '#search-box', '#canvas-br-dock', '#act-jump'];

  function boxOf(e) {
    var cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.3) return null;
    var r = e.getBoundingClientRect();
    return (r.width > 8 && r.height > 8) ? r : null;
  }

  function overlap(a, b) {
    var ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    var oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return (ox > 0 && oy > 0) ? ox * oy : 0;
  }

  function guardHide(t) {
    if ((t.getAttribute('class') || '').indexOf('is-guard-hidden') < 0) t.classList.add('is-guard-hidden');
    t.style.visibility = 'hidden';
  }

  /* 单一政权时代（明治）标签被数据锚在北海道方向，统一挪到本州中部 */
  function nudge(vr) {
    if (vr.right - vr.left < 600 || vr.bottom - vr.top < 260) return;
    var caps = document.querySelectorAll('#grp-label-top text.polity-caption');
    if (caps.length !== 1) return;
    var t = caps[0];
    var title = (t.getAttribute('data-full') || t.textContent || '').replace(/（[^）]*）/g, '');
    if (!/日本帝国|明治政府/.test(title)) return;
    var r = t.getBoundingClientRect();
    if (r.top > vr.top + (vr.bottom - vr.top) * 0.30) return;
    var tr = t.getAttribute('data-base-t') || t.getAttribute('transform') || '';
    var m = /translate\(([-\d.]+)[,\s]+([-\d.]+)\)\s*scale\(([-\d.]+)\)/.exec(tr);
    if (!m) return;
    var par = t.parentElement.getScreenCTM();
    var ps = Math.sqrt(par.a * par.a + par.b * par.b);
    if (!ps) return;
    var tx = (vr.left + vr.right) / 2, ty = vr.top + (vr.bottom - vr.top) * 0.60;
    /* 优先用该政权在地图上的实际包围盒中心，避免落进海里 */
    var shapes = document.querySelectorAll('#grp-polities path.polity-shape');
    var bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9, hit = false;
    for (var si = 0; si < shapes.length; si++) {
      var pt = (shapes[si].dataset && shapes[si].dataset.polityTitle) || '';
      if (pt.replace(/（[^）]*）/g, '') !== title) continue;
      var pr = shapes[si].getBoundingClientRect();
      if (pr.width < 4) continue;
      hit = true;
      bx0 = Math.min(bx0, pr.left); by0 = Math.min(by0, pr.top);
      bx1 = Math.max(bx1, pr.right); by1 = Math.max(by1, pr.bottom);
    }
    if (hit) { tx = (bx0 + bx1) / 2; ty = (by0 + by1) / 2 + (r.height / 2); }
    var dx = (tx - (r.left + r.width / 2)) / ps, dy = (ty - (r.top + r.height / 2)) / ps;
    var nt = 'translate(' + (+m[1] + dx).toFixed(1) + ',' + (+m[2] + dy).toFixed(1) + ') scale(' + m[3] + ')';
    t.setAttribute('transform', nt);
    t.setAttribute('data-base-t', nt);
  }

  function guard() {
    var svg = document.getElementById('atlas-svg'); if (!svg) return;
    var frame = document.getElementById('viewport-frame') || svg;
    var fr = frame.getBoundingClientRect();
    var vr = {
      left: Math.max(fr.left, 0), top: Math.max(fr.top, 0),
      right: Math.min(fr.right, window.innerWidth), bottom: Math.min(fr.bottom, window.innerHeight)
    };
    var obs = [];
    for (var oi = 0; oi < OBS.length; oi++) {
      var oe = document.querySelector(OBS[oi]); if (!oe) continue;
      var orr = boxOf(oe); if (orr) obs.push(orr);
    }
    var polys = [], best = null;
    nudge(vr);
    var list = document.querySelectorAll('#grp-label-top text');
    for (var i = 0; i < list.length; i++) {
      var t = list[i], cls = t.getAttribute('class') || '';
      var isNb = cls.indexOf('neighbor-caption') >= 0;
      var isPol = cls.indexOf('polity-caption') >= 0;
      if (!isNb && !isPol) continue;
      var r = t.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      var inX = Math.min(r.right, vr.right) - Math.max(r.left, vr.left);
      var inY = Math.min(r.bottom, vr.bottom) - Math.max(r.top, vr.top);
      var area = r.width * r.height;
      var ratio = (inX > 0 && inY > 0) ? (inX * inY) / area : 0;
      var chrome = 0;
      for (var k = 0; k < obs.length; k++) chrome = Math.max(chrome, overlap(r, obs[k]));
      if (ratio < (isNb ? 0.75 : 0.55) || chrome > area * 0.2) { guardHide(t); continue; }
      if (isPol) {
        var fs = parseFloat(getComputedStyle(t).fontSize) || 0;
        polys.push({ t: t, fs: fs, r: r, area: area });
        if (!best || fs > best.fs) best = { t: t, fs: fs, r: r, area: area };
        /* 放大后文字随地图一起放大，限制屏幕上最大高度，避免一个词盖住半张图 */
        var capH = 26;
        if (r.height > capH) {
          var curFs = parseFloat(t.style.fontSize) || fs;
          if (curFs > 4) t.style.fontSize = (curFs * (capH / r.height)).toFixed(1) + 'px';
        }
      }
    }
    /* 主势力标签避让交给既有剔除逻辑，避免与城市标签抢位 */
  }

  var lastRun = 0, queued = false;
  function pass() {
    if (running || queued) return;
    var now = Date.now();
    if (now - lastRun < 200) {
      queued = true;
      setTimeout(function () { queued = false; pass(); }, 220);
      return;
    }
    running = true;
    requestAnimationFrame(function () {
      lastRun = Date.now();
      running = false;
      window.__niPassN = (window.__niPassN || 0) + 1;
      restore();
      lift();
      guard();
    });
  }

  function selfMutation(rec) {
    if (rec.target && rec.target.id === 'grp-label-top') return true;
    var nodes = rec.addedNodes;
    if (!nodes || !nodes.length) return true;
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.nodeType !== 1) continue;
      if (n.tagName === 'text' && n.getAttribute('data-lt') === '1') continue;
      if (n.tagName === 'g' && n.querySelector && n.querySelector('text[data-lt="1"]')) continue;
      return false;
    }
    return true;
  }

  function boot() {
    pass();
    var r = rig();
    if (!r || !window.MutationObserver) return;
    var mo = new MutationObserver(function (recs) {
      for (var i = 0; i < recs.length; i++) {
        if (selfMutation(recs[i])) continue;
        pass(); return;
      }
    });
    mo.observe(r, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    ['input', 'change', 'click', 'pointerup', 'wheel', 'touchend'].forEach(function (ev) {
      document.addEventListener(ev, function () { setTimeout(pass, 120); }, true);
    });
    var tick = 0, iv = setInterval(function () {
      pass(); if (++tick > 90) clearInterval(iv);
    }, 500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () { setTimeout(pass, 300); setTimeout(pass, 1200); });
  window.__nihonLift = pass;
})();
