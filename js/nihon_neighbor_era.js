/* 隣国ラベルの時代化：年スライダーに合わせて周辺政権名を切り替える
   対象: 中国大陸・朝鮮半島・北方（ロシア）の3ラベル
   ※ 地形（shape）は固定、テキストだけ年で差し替え */
(function () {
  'use strict';

  /* --- 1) 标签置顶后仍让母版里的旧容器选择器拿到全部标签 ---
     母版（n29_app.gz.js，1.8MB）里的「剔除/英文化/县名本地化」用
     #grp-polities text.polity-caption、#grp-neighbors .neighbor-caption 查找；
     标签被搬到顶层 g#grp-label-top 后这些查询会落空，这里在 DOM 查询层做等价改写。 */
  (function () {
    var EP = Element.prototype.querySelectorAll;
    Element.prototype.querySelectorAll = function (sel) {
      if (this.id === 'grp-polities' && sel === 'text.polity-caption') {
        return document.querySelectorAll('#camera-rig text.polity-caption');
      }
      return EP.apply(this, arguments);
    };
    var DP = Document.prototype.querySelectorAll;
    Document.prototype.querySelectorAll = function (sel) {
      if (sel === '#grp-polities text.polity-caption' || sel === '#grp-neighbors .neighbor-caption') {
        sel = sel.replace('#grp-polities', '#camera-rig').replace('#grp-neighbors', '#camera-rig');
      }
      return DP.call(this, sel);
    };
  })();

/* 标签置顶层：把势力名/邻国名搬到 SVG 顶层，配合边缘与浮层守卫。
   触发式调度：只在首次渲染、换年、缩放平移、尺寸变化时跑一次，空闲不再轮询。 */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var CLASSES = ['polity-caption', 'neighbor-caption'];
  var reg = [];
  var dirty = true, scheduled = 0, running = false;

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
        /* 缩放后文字随地图一起放大，限制屏幕上最大高度 */
        var capH = 26;
        if (r.height > capH) {
          var curFs = parseFloat(t.style.fontSize) || fs;
          if (curFs > 4) t.style.fontSize = (curFs * (capH / r.height)).toFixed(1) + 'px';
        }
      }
    }
  }

  function run() {
    scheduled = 0;
    if (running) return;
    running = true;
    requestAnimationFrame(function () {
      running = false;
      dirty = false;
      window.__niPassN = (window.__niPassN || 0) + 1;
      restore();
      lift();
      guard();
    });
  }

  /* 变更合并：只有真正需要时才重排一次，间隔 200ms 内多次触发只跑一次 */
  function poke(delay) {
    dirty = true;
    if (scheduled) return;
    scheduled = setTimeout(run, delay == null ? 200 : delay);
  }

  function looksLikeLabelNode(n) {
    if (!n || n.nodeType !== 1) return false;
    if (matches(n)) return true;
    if (n.querySelector && n.querySelector('text.polity-caption,text.neighbor-caption')) return true;
    return false;
  }

  function boot() {
    poke(0);
    setTimeout(function () { poke(0); }, 250);
    setTimeout(function () { poke(0); }, 900);
    setTimeout(function () { poke(0); }, 2200);
    var r = rig();
    if (r && window.MutationObserver) {
      var mo = new MutationObserver(function (recs) {
        for (var i = 0; i < recs.length; i++) {
          var rec = recs[i];
          if (rec.target && rec.target.id === 'grp-label-top') continue;
          if (rec.type === 'attributes') {
            /* 相机 transform 每帧都在变：手势中不重排标签，等 pointerup 再跑 */
            var svgEl = document.getElementById('atlas-svg');
            if (document.documentElement.classList.contains('ni-moving')) return;
            if (svgEl && svgEl.classList.contains('is-camera-moving')) return;
            poke(); return;
          }
          var nodes = rec.addedNodes || [];
          for (var j = 0; j < nodes.length; j++) {
            var n = nodes[j];
            if (n.nodeType !== 1) continue;
            if (n.getAttribute && n.getAttribute('data-lt') === '1') continue;
            if (looksLikeLabelNode(n)) { poke(); return; }
          }
        }
      });
      mo.observe(r, { childList: true, subtree: true, attributes: true, attributeFilter: ['transform'] });
    }
    var opts = { capture: true, passive: true };
    ['input', 'change', 'click', 'pointerup', 'touchend'].forEach(function (ev) {
      document.addEventListener(ev, function () { poke(150); }, opts);
    });
    var wheelT = 0;
    document.addEventListener('wheel', function () {
      if (wheelT) return;
      wheelT = setTimeout(function () { wheelT = 0; poke(0); }, 260);
    }, opts);
    window.addEventListener('resize', function () { poke(120); }, { passive: true });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) poke(0); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () { poke(0); });
  window.__nihonLift = function () { poke(0); };
})();

  /* 英語モードでは隣接地域ラベルも英語で出す（母版が 250ms ごとに書き戻すため、
     外側から textContent を書き換えても勝てない → 産出側で訳す） */
  var EN_NAME = {
    '漢・中国': 'Han · China', '三国・中国': 'Three Kingdoms · China', '晋・中国': 'Jin · China',
    '東晋・中国': 'Eastern Jin · China', '南北朝・中国': 'Northern & Southern · China',
    '隋・中国': 'Sui · China', '唐・中国': 'Tang · China', '五代・中国': 'Five Dynasties · China',
    '宋・中国': 'Song · China', '元・中国': 'Yuan · China', '明・中国': 'Ming · China',
    '清・中国': 'Qing · China', '民国・中国': 'Republic of China', '中国': 'China',
    '三国・朝鮮': 'Three Kingdoms · Korea', '統一新羅': 'Unified Silla', '高麗': 'Goryeo',
    '朝鮮': 'Joseon', '日本領朝鮮': 'Korea under Japan', '韓国・朝鮮': 'Korea',
    '北方諸族': 'Northern Peoples', 'モスクワ': 'Muscovy', 'ロシア帝国': 'Russian Empire',
    'ソ連': 'USSR', 'ロシア': 'Russia',
    '夷洲': 'Yizhou', '臺灣': 'Taiwan', '日本領台湾': 'Taiwan under Japan', '台湾': 'Taiwan',
    '先住民諸族': 'Indigenous Peoples', 'スペイン領': 'Spanish Rule', 'アメリカ領': 'US Rule',
    '比律賓': 'Philippines'
  };
  function enName(s) {
    if ((document.documentElement.getAttribute('data-locale') || '') !== 'en') return s;
    return EN_NAME[s] || s;
  }

  /* v222：中文界面也要汉字化。原表里「モスクワ／スペイン領／ロシア帝国」是日文写法，
     简体与繁体读者看到的左侧邻国名一直是片假名。这里按当前语言给中文，繁体再转一次正体。 */
  var ZH_NAME = {
    '漢・中国': '汉·中国', '三国・中国': '三国·中国', '晋・中国': '晋·中国',
    '東晋・中国': '东晋·中国', '南北朝・中国': '南北朝·中国', '隋・中国': '隋·中国',
    '唐・中国': '唐·中国', '五代・中国': '五代·中国', '宋・中国': '宋·中国',
    '元・中国': '元·中国', '明・中国': '明·中国', '清・中国': '清·中国',
    '民国・中国': '民国·中国', '中国': '中国',
    '三国・朝鮮': '三国·朝鲜', '統一新羅': '统一新罗', '高麗': '高丽', '朝鮮': '朝鲜',
    '日本領朝鮮': '日本领朝鲜', '韓国・朝鮮': '韩国·朝鲜',
    '北方諸族': '北方诸族', 'モスクワ': '莫斯科', 'ロシア帝国': '俄罗斯帝国',
    'ソ連': '苏联', 'ロシア': '俄罗斯',
    '夷洲': '夷洲', '臺灣': '台湾', '日本領台湾': '日本领台湾', '台湾': '台湾',
    '先住民諸族': '原住民诸族', 'スペイン領': '西班牙领地', 'アメリカ領': '美国领地',
    '比律賓': '菲律宾'
  };
  function isHantMode() {
    var l = document.documentElement.getAttribute('data-locale') || '';
    return /^zh-(tw|hk|mo)/.test(l) || l === 'zh-hant';
  }
  function locName(s) {
    var l = document.documentElement.getAttribute('data-locale') || '';
    if (l === 'en') return EN_NAME[s] || s;
    if (l === 'zh' || isHantMode()) {
      var v = ZH_NAME[s];
      if (!v) { v = s.replace(/・/g, '·'); if (v === s) return s; }
      if (isHantMode()) {
        try { if (window.ZH_HANT_CONV && window.ZH_HANT_CONV.toHant) v = window.ZH_HANT_CONV.toHant(v); } catch (e) {}
      }
      return v;
    }
    return s;
  }

  function china(y) {
    if (y < 220) return '漢・中国';
    if (y < 265) return '三国・中国';
    if (y < 316) return '晋・中国';
    if (y < 420) return '東晋・中国';
    if (y < 589) return '南北朝・中国';
    if (y < 618) return '隋・中国';
    if (y < 907) return '唐・中国';
    if (y < 960) return '五代・中国';
    if (y < 1271) return '宋・中国';
    if (y < 1368) return '元・中国';
    if (y < 1644) return '明・中国';
    if (y < 1912) return '清・中国';
    if (y < 1949) return '民国・中国';
    return '中国';
  }

  function korea(y) {
    if (y < 676) return '三国・朝鮮';
    if (y < 918) return '統一新羅';
    if (y < 1392) return '高麗';
    if (y < 1910) return '朝鮮';
    if (y < 1945) return '日本領朝鮮';
    return '韓国・朝鮮';
  }

  function north(y) {
    if (y < 1480) return '北方諸族';
    if (y < 1721) return 'モスクワ';
    if (y < 1917) return 'ロシア帝国';
    if (y < 1991) return 'ソ連';
    return 'ロシア';
  }

  function taiwan(y) {
    if (y < 1600) return '夷洲';
    if (y < 1895) return '臺灣';
    if (y < 1945) return '日本領台湾';
    return '台湾';
  }

  function philippines(y) {
    if (y < 1565) return '先住民諸族';
    if (y < 1898) return 'スペイン領';
    if (y < 1946) return 'アメリカ領';
    return '比律賓';
  }

  function pick(raw, y) {
    if (raw.indexOf('中国') >= 0) return china(y);
    if (raw.indexOf('朝鮮') >= 0 || raw.indexOf('高麗') >= 0) return korea(y);
    if (raw.indexOf('ロシア') >= 0 || raw.indexOf('ソ連') >= 0) return north(y);
    if (raw.indexOf('台湾') >= 0 || raw.indexOf('臺灣') >= 0 || raw.indexOf('夷洲') >= 0) return taiwan(y);
    if (raw.indexOf('比律賓') >= 0) return philippines(y);
    return raw;
  }

  // 初回に出会った元のラベルを索引ごとに覚えておく（再描画でノードが作り直されても復元できる）
  var BASE = [];

  function apply(y) {
    var caps = document.querySelectorAll('#camera-rig .neighbor-caption');
    for (var i = 0; i < caps.length; i++) {
      var c = caps[i];
      var raw = c.getAttribute('data-base-title') || BASE[i];
      if (!raw) {
        raw = c.getAttribute('data-base-title') || '';
        if (!raw) raw = c.getAttribute('data-raw-name') || '';
        if (!raw) continue;
        BASE[i] = raw;
        c.setAttribute('data-base-title', raw);
      }
      var txt = locName(pick(raw, y));
      if (c.textContent !== txt) {
        c.textContent = txt;
        c.setAttribute('data-raw-name', txt);
      }
    }
  }

  function currentYear() {
    var b = document.getElementById('bubble-text');
    if (b && b.textContent) {
      var m = b.textContent.match(/-?\d+/);
      if (m) return parseInt(m[0], 10);
    }
    var inp = document.getElementById('inp-year');
    if (inp && inp.value) {
      var n = parseInt(inp.value, 10);
      if (!isNaN(n)) return n;
    }
    return null;
  }

  function tick() {
    var y = currentYear();
    if (y !== null) apply(y);
  }

  function start() {
    tick();
    setInterval(tick, 250);
    var b = document.getElementById('bubble-text');
    if (b && window.MutationObserver) {
      new MutationObserver(tick).observe(b, { childList: true, characterData: true, subtree: true });
    }
    document.addEventListener('pointerup', tick, true);
    document.addEventListener('touchend', tick, true);
    document.addEventListener('keydown', tick, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
