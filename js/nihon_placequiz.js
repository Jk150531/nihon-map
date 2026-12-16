/* nihon_placequiz.js — 舆图寻址（v1 · pq1）
 *
 * 对照站（江山时序）的功能条里有一项「古地名小试」：它给一个古地名，让读者直接在地图上
 * 点位置，按偏差计分。本站原有的两条入口是「随芭蕉行脚」（导览）与「试读年号」（年号小测），
 * 缺的正是这条「在地图上找地方」的入口。这里补上，题库不用另造：
 *   直接取当前年份已渲染的城郭标记（#grp-settlements 上带 data-ancient / data-lng / data-lat /
 *   data-remark），既能保证题目都落在画面里，也自带现成的「掌故」当提示。
 * 判分在地理坐标上算（先用标记点做二次拟合把 SVG 用户坐标反解成经纬度，再算球面距离），
 * 不依赖打包体内部的投影函数。
 * 全部懒加载：模块 9 KB 左右，无网络请求，题目生成在点击入口时才发生。
 */
(function () {
  'use strict';
  if (window.__NI_PQ__) return;
  window.__NI_PQ__ = true;

  var LAB = {
    zh: {
      btn: '古地名小试', title: '舆图寻址',
      q: '第 {n} / {t} 题', score: '得分 {s}',
      ask: '请在舆图上标定【{y}】时期的「{p}」',
      hint: '掌故：{h}',
      hit: '命中！偏差约 {d} 公里（+1）',
      near: '靠近了，偏差约 {d} 公里',
      miss: '偏了 {d} 公里，红圈是原位',
      none: '点得离陆地太远了，再来一次',
      done: '十题结束，得分 {s} / {t}',
      again: '再来一组', skip: '跳过', close: '关闭', tip: '点地图标位置'
    },
    'zh-tw': {
      btn: '古地名小試', title: '輿圖尋址',
      q: '第 {n} / {t} 題', score: '得分 {s}',
      ask: '請在輿圖上標定【{y}】時期的「{p}」',
      hint: '掌故：{h}',
      hit: '命中！偏差約 {d} 公里（+1）',
      near: '靠近了，偏差約 {d} 公里',
      miss: '偏了 {d} 公里，紅圈是原位',
      none: '點得離陸地太遠了，再來一次',
      done: '十題結束，得分 {s} / {t}',
      again: '再來一組', skip: '跳過', close: '關閉', tip: '點地圖標位置'
    },
    ja: {
      btn: '古地名小試', title: '地図当て',
      q: '{n} / {t} 問', score: '{s} 点',
      ask: '【{y}】年ごろの「{p}」を地図上で指してください',
      hint: '由緒：{h}',
      hit: '正解！誤差約 {d} km（+1）',
      near: 'おしい、誤差約 {d} km',
      miss: '{d} km ずれ。赤丸が実際の位置です',
      none: '陸地から遠すぎます。もう一度',
      done: '{t} 問終了、{s} 点',
      again: 'もう一度', skip: 'スキップ', close: '閉じる', tip: '地図をクリック'
    },
    en: {
      btn: 'Find the place', title: 'Locate on the map',
      q: 'Question {n} / {t}', score: 'Score {s}',
      ask: 'Tap where “{p}” stood around {y}',
      hint: 'Note: {h}',
      hit: 'Hit! off by about {d} km (+1)',
      near: 'Close — off by about {d} km',
      miss: 'Off by {d} km; the red ring is the spot',
      none: 'That tap is far out to sea — try again',
      done: 'Finished: {s} / {t}',
      again: 'Play again', skip: 'Skip', close: 'Close', tip: 'Tap the map'
    }
  };

  var TOTAL = 10;
  var state = null;
  var card = null;
  var marks = null;

  function loc() { return document.documentElement.getAttribute('data-locale') || 'zh'; }
  /* 题库里的地名/掌故是原始数据（简体为主），繁体界面下要跟着转，
     否则卡片正文是繁体、引号里的地名却是简体，一眼看得出错位。 */
  function tx(v) {
    var d = loc();
    if (d !== 'zh-tw' || !v) return v;
    var cv = window.ZH_HANT_CONV;
    return cv && cv.toHant ? cv.toHant(String(v)) : v;
  }
  function L() { return LAB[loc()] || LAB.zh; }
  function fmt(s, o) {
    return String(s).replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; });
  }
  function year() {
    var a = window.atlasApp;
    var y = a && a.year;
    return y ? Math.round(y) : 1600;
  }

  /* ---------- 题库：当前帧已渲染的城郭标记 ---------- */
  function pool() {
    var out = [];
    var nodes = document.querySelectorAll('#grp-settlements [data-ancient]');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      var an = n.getAttribute('data-ancient');
      var x = parseFloat(n.getAttribute('data-x'));
      var y = parseFloat(n.getAttribute('data-y'));
      var lng = parseFloat(n.getAttribute('data-lng'));
      var lat = parseFloat(n.getAttribute('data-lat'));
      if (!an || !isFinite(x) || !isFinite(y) || !isFinite(lng) || !isFinite(lat)) continue;
      out.push({
        name: an,
        modern: n.getAttribute('data-modern') || '',
        remark: (n.getAttribute('data-remark') || '').replace(/[{}$]/g, ''),
        x: x, y: y, lng: lng, lat: lat
      });
    }
    return out;
  }

  /* ---------- 坐标反解：y≈二次、x≈线性，最小二乘拟合 ---------- */
  function fit(pts) {
    if (pts.length < 6) return null;
    var n = pts.length, i;
    /* x = a*lng + b */
    var sx = 0, sy = 0, sxx = 0, sxy = 0;
    for (i = 0; i < n; i++) { var p = pts[i]; sx += p.lng; sy += p.x; sxx += p.lng * p.lng; sxy += p.lng * p.x; }
    var d = n * sxx - sx * sx;
    if (Math.abs(d) < 1e-9) return null;
    var ax = (n * sxy - sx * sy) / d, bx = (sy - ax * sx) / n;
    /* y = c2*lat^2 + c1*lat + c0（墨卡托在小纬度范围近似二次） */
    var A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], B = [0, 0, 0];
    for (i = 0; i < n; i++) {
      var q = pts[i], la = q.lat, v = [1, la, la * la];
      for (var r = 0; r < 3; r++) {
        B[r] += v[r] * q.y;
        for (var c = 0; c < 3; c++) A[r][c] += v[r] * v[c];
      }
    }
    var sol = solve3(A, B);
    if (!sol) return null;
    return { ax: ax, bx: bx, c2: sol[2], c1: sol[1], c0: sol[0] };
  }
  function solve3(A, B) {
    var m = [[A[0][0], A[0][1], A[0][2], B[0]], [A[1][0], A[1][1], A[1][2], B[1]], [A[2][0], A[2][1], A[2][2], B[2]]];
    for (var i = 0; i < 3; i++) {
      var piv = i;
      for (var r = i + 1; r < 3; r++) if (Math.abs(m[r][i]) > Math.abs(m[piv][i])) piv = r;
      if (Math.abs(m[piv][i]) < 1e-12) return null;
      var t = m[i]; m[i] = m[piv]; m[piv] = t;
      for (var r2 = 0; r2 < 3; r2++) {
        if (r2 === i) continue;
        var f = m[r2][i] / m[i][i];
        for (var c = 0; c < 4; c++) m[r2][c] -= f * m[i][c];
      }
    }
    return [m[0][3] / m[0][0], m[1][3] / m[1][1], m[2][3] / m[2][2]];
  }
  function invert(f, x, y) {
    var lng = (x - f.bx) / f.ax;
    /* 解 c2*lat^2 + c1*lat + (c0 - y) = 0 */
    var a = f.c2, b = f.c1, c = f.c0 - y;
    var lat;
    if (Math.abs(a) < 1e-12) { lat = -c / b; }
    else {
      var disc = b * b - 4 * a * c;
      if (disc < 0) return null;
      var r1 = (-b + Math.sqrt(disc)) / (2 * a), r2 = (-b - Math.sqrt(disc)) / (2 * a);
      lat = Math.abs(r1 - 35) <= Math.abs(r2 - 35) ? r1 : r2;
    }
    if (!isFinite(lng) || !isFinite(lat)) return null;
    return { lng: lng, lat: lat };
  }
  function km(a, b) {
    var R = 6371, rad = Math.PI / 180;
    var dLa = (b.lat - a.lat) * rad, dLo = (b.lng - a.lng) * rad;
    var h = Math.sin(dLa / 2) * Math.sin(dLa / 2)
      + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  }

  /* ---------- 卡片 ---------- */
  function css() {
    if (document.getElementById('ni-pq-css')) return;
    var s = document.createElement('style');
    s.id = 'ni-pq-css';
    s.textContent = ''
      + '#ni-pq-card{position:fixed;right:16px;top:120px;z-index:86;width:346px;max-width:calc(100vw - 24px);'
      + 'background:#faf6ec;border:1px solid rgba(140,29,24,.22);border-radius:10px;'
      + 'box-shadow:0 14px 34px rgba(60,44,28,.22);padding:13px 15px 12px;'
      + 'font:13px/1.55 "Songti SC",serif;color:#2b2622}'
      + '#ni-pq-card .pq-title{margin:0 22px 3px 0;font-size:13px;font-weight:600;letter-spacing:.06em;color:#8c1d18}'
      + '#ni-pq-card .pq-meta{display:flex;justify-content:space-between;font-size:11.5px;color:#6b5c49;'
      + 'padding-bottom:7px;border-bottom:1px solid rgba(140,29,24,.12);margin-bottom:8px}'
      + '#ni-pq-card .pq-ask{font-size:13.5px;line-height:1.6;margin:4px 0 6px}'
      + '#ni-pq-card .pq-ask b{color:#8c1d18;font-weight:600}'
      + '#ni-pq-card .pq-hint{font-size:11.5px;color:#7a6d5c;border-left:2px solid rgba(140,29,24,.2);padding-left:7px;margin:0 0 8px}'
      + '#ni-pq-card .pq-fb{font-size:12.5px;min-height:1.4em;margin:2px 0 8px}'
      + '#ni-pq-card .pq-fb.is-hit{color:#2f6d3a}#ni-pq-card .pq-fb.is-near{color:#8a6a12}#ni-pq-card .pq-fb.is-miss{color:#8c1d18}'
      + '#ni-pq-card .pq-row{display:flex;gap:8px;justify-content:flex-end}'
      + '#ni-pq-card button{font:inherit;font-size:12px;padding:3px 10px;border-radius:999px;cursor:pointer;'
      + 'border:1px solid rgba(140,29,24,.28);background:rgba(255,255,255,.6);color:#8c1d18}'
      + '#ni-pq-card button:hover{background:rgba(140,29,24,.08)}'
      + '#ni-pq-card .pq-close{position:absolute;right:7px;top:5px;border:0;background:none;font-size:16px;line-height:1;color:#7a6d5c;padding:4px 6px}'
      + '#ni-pq-card .pq-row{margin-top:2px}'
      + 'body.ni-pq-on #atlas-svg{cursor:crosshair}'
      + '@media (max-width:820px){#ni-pq-card{left:10px;right:10px;width:auto;top:auto;bottom:96px}}';
    document.head.appendChild(s);
  }
  function cardEl() {
    if (card && document.body.contains(card)) return card;
    css();
    card = document.createElement('aside');
    card.id = 'ni-pq-card';
    /* aside 上放 role="dialog" 是 ARIA 里不允许的组合（axe: aria-allowed-role），
       而且 dialog 必须有无障碍名（axe: aria-dialog-name）。这张卡本来就不是模态对话：
       不锁焦点、不遮罩、和地图同时可点。所以保留 aside 自带的 complementary，
       只把标题用 aria-labelledby 挂上去；标题层级也用 h2——原先写 h4，从 h1 直接跳到 h4，
       手机端卡片一弹就给 axe 记一条 heading-order。视觉由 .pq-title 控制，改标签不影响排版。 */
    card.setAttribute('aria-labelledby', 'ni-pq-title');
    card.innerHTML = '<button type="button" class="pq-close" aria-label="Close">×</button>'
      + '<h2 class="pq-title" id="ni-pq-title"></h2>'
      + '<div class="pq-meta"><span class="pq-n"></span><span class="pq-s"></span></div>'
      + '<div class="pq-ask"></div><div class="pq-hint"></div><div class="pq-fb" aria-live="polite"></div>'
      + '<div class="pq-row"><button type="button" class="pq-skip"></button>'
      + '<button type="button" class="pq-again" style="display:none"></button></div>';
    document.body.appendChild(card);
    card.querySelector('.pq-close').addEventListener('click', stop);
    card.querySelector('.pq-skip').addEventListener('click', function () {
      if (!state || state.done) return;
      state.idx++; render();
    });
    card.querySelector('.pq-again').addEventListener('click', function () { start(); });
    return card;
  }

  function render() {
    var c = cardEl(), L10 = L();
    c.style.display = '';
    c.querySelector('.pq-title').textContent = L10.title;
    var xb = c.querySelector('.pq-close');
    if (xb) { xb.setAttribute('aria-label', L10.close); xb.setAttribute('title', L10.close); }
    if (!state) return;
    c.querySelector('.pq-n').textContent = fmt(L10.q, { n: Math.min(state.idx + 1, state.total), t: state.total });
    c.querySelector('.pq-s').textContent = fmt(L10.score, { s: state.score });
    var ask = c.querySelector('.pq-ask'), hint = c.querySelector('.pq-hint');
    var fb = c.querySelector('.pq-fb'), skip = c.querySelector('.pq-skip'),
        again = c.querySelector('.pq-again');
    if (state.done) {
      ask.innerHTML = fmt(L10.done, { s: state.score, t: state.total });
      hint.textContent = '';
      fb.textContent = '';
      fb.className = 'pq-fb';
      skip.style.display = 'none';
      again.style.display = '';
      return;
    }
    var q = state.items[state.idx];
    ask.innerHTML = fmt(L10.ask, { y: state.year, p: '<b>' + esc(tx(q.name)) + '</b>' });
    hint.textContent = q.remark ? fmt(L10.hint, { h: tx(q.remark) }) : '';
    hint.style.display = q.remark ? '' : 'none';
    if (!state.fbUntil || Date.now() > state.fbUntil) {
      fb.textContent = L10.tip;
      fb.className = 'pq-fb';
    }
    skip.style.display = '';
    skip.textContent = L10.skip;
    again.style.display = 'none';
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function feedback(txt, kind, holdMs) {
    var fb = cardEl().querySelector('.pq-fb');
    fb.textContent = txt;
    fb.className = 'pq-fb' + (kind ? ' is-' + kind : '');
    if (state) state.fbUntil = Date.now() + (holdMs || 1600);
  }

  /* ---------- 地图标记 ---------- */
  function rig() { return document.getElementById('camera-rig'); }
  function mark(x, y, tone) {
    var g = rig();
    if (!g) return;
    if (!marks || !document.body.contains(marks)) {
      marks = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      marks.setAttribute('id', 'ni-pq-marks');
      marks.setAttribute('pointer-events', 'none');
      g.appendChild(marks);
    }
    var col = tone === 'guess' ? '#2f6d3a' : '#8c1d18';
    var g2 = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 9);
    c.setAttribute('fill', col); c.setAttribute('fill-opacity', '0.12');
    c.setAttribute('stroke', col); c.setAttribute('stroke-width', 2.2);
    g2.appendChild(c);
    var dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('cx', x); dot.setAttribute('cy', y); dot.setAttribute('r', 1.9);
    dot.setAttribute('fill', col);
    g2.appendChild(dot);
    marks.appendChild(g2);
    setTimeout(function () { if (g2.parentNode) g2.parentNode.removeChild(g2); }, 2600);
  }

  /* ---------- 交互 ---------- */
  function svgPoint(ev) {
    var svg = document.getElementById('atlas-svg');
    if (!svg || !svg.getScreenCTM) return null;
    var m = svg.getScreenCTM();
    if (!m) return null;
    var pt = svg.createSVGPoint();
    pt.x = ev.clientX; pt.y = ev.clientY;
    var p = pt.matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  }

  function onDown(ev) { if (state && !state.done) state.down = { x: ev.clientX, y: ev.clientY, t: Date.now() }; }
  function onUp(ev) {
    if (!state || state.done || !state.down) return;
    var dx = ev.clientX - state.down.x, dy = ev.clientY - state.down.y;
    state.down = null;
    if (Math.hypot(dx, dy) > 6) return;          /* 拖动/缩放不算答题 */
    var p = svgPoint(ev);
    if (!p) return;
    ev.stopPropagation(); ev.preventDefault();
    judge(p);
  }

  function judge(p) {
    var q = state.items[state.idx];
    var geo = invert(state.fit, p.x, p.y);
    if (!geo || geo.lat < 15 || geo.lat > 55 || geo.lng < 110 || geo.lng > 160) {
      feedback(L().none, 'near');
      return;
    }
    var d = Math.round(km(geo, q));
    mark(p.x, p.y, 'guess');
    mark(q.x, q.y, 'answer');
    if (d <= 30) { state.score++; feedback(fmt(L().hit, { d: d }), 'hit'); }
    else if (d <= 90) { feedback(fmt(L().near, { d: d }), 'near'); }
    else { feedback(fmt(L().miss, { d: d }), 'miss'); }
    state.idx++;
    var c = cardEl();
    c.querySelector('.pq-s').textContent = fmt(L().score, { s: state.score });
    setTimeout(function () {
      if (!state) return;
      if (state.idx >= state.total) state.done = true;
      render();
    }, 1500);
  }

  function start() {
    var pts = pool();
    var f = fit(pts);
    if (!f || pts.length < 6) { return; }
    var src = pts.slice();
    for (var i = src.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = src[i]; src[i] = src[j]; src[j] = t;
    }
    /* 同名去重 */
    var items = [], seen = {};
    for (i = 0; i < src.length && items.length < TOTAL; i++) {
      if (seen[src[i].name]) continue;
      seen[src[i].name] = 1;
      items.push(src[i]);
    }
    if (items.length < 4) return;
    state = { items: items, idx: 0, score: 0, done: false, fit: f, year: year(), down: null,
      total: Math.min(TOTAL, items.length) };
    document.body.classList.add('ni-pq-on');
    render();
  }

  function stop() {
    state = null;
    document.body.classList.remove('ni-pq-on');
    if (card) card.style.display = 'none';
    if (marks && marks.parentNode) marks.parentNode.removeChild(marks);
  }

  /* ---------- 入口：挂到现有功能条上 ---------- */
  function ensureBtn() {
    var hosts = document.querySelectorAll('#start-guide, #ni-tour-mini');
    var placed = false;
    for (var i = 0; i < hosts.length; i++) {
      var h = hosts[i];
      if (h.querySelector('[data-ni-act="place"]')) { placed = true; continue; }
      /* 锚点优先级：已有「试读年号」→ 条内最后一颗 sg-item。
         后者是给 focus.js 还没到位时的兜底：首访指引条一出现就该有第三条入口，
         不能等另一支脚本把前两条建好才补上。 */
      var era = h.querySelector('[data-ni-act="era"]');
      if (!era) {
        var items = h.querySelectorAll('.sg-item');
        era = items.length ? items[items.length - 1] : null;
      }
      if (!era) continue;
      var sep = era.previousElementSibling;
      /* 必须紧跟在「试读年号」之后插入：首访指引条末尾还有一颗 × 关闭，
         追加到容器尾部会跑到 × 右边去。 */
      /* 沿用首访指引条自己的类名，否则按钮会带浏览器默认边框、和相邻两项不一致 */
      var dot = sep && sep.tagName === 'SPAN' ? sep.cloneNode(true) : document.createElement('span');
      if (!dot.className) dot.className = 'sg-sep';
      if (!dot.className.match(/sg-sep/)) dot.className += ' sg-sep';
      if (!dot.className.match(/ni-sg-sep/)) dot.className += ' ni-sg-sep';
      dot.textContent = '·';
      dot.setAttribute('aria-hidden', 'true');   /* 装饰分隔符：不进无障碍树，免得 axe region */
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = /start-guide/.test(h.id) ? 'sg-item ni-sg-item' : 'ni-sg-item';
      btn.setAttribute('data-ni-act', 'place');
      btn.textContent = L().btn;
      era.insertAdjacentElement('afterend', btn);
      era.insertAdjacentElement('afterend', dot);
      placed = true;
    }
    return placed;
  }

  function bind() {
    document.addEventListener('click', function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest('[data-ni-act="place"]') : null;
      if (t) {
        ev.preventDefault();
        ev.stopPropagation();
        if (state) { stop(); return; }
        start();
        return;
      }
      /* 答题时点图只算作答：手机上一击会被底下那层的「地点溯源」接走，
         它的卡片会盖住答题卡。这里把图上的 click 全部截住。 */
      if (state && ev.target && ev.target.closest && ev.target.closest('#atlas-svg')) {
        ev.preventDefault();
        ev.stopPropagation();
      }
    }, true);
    document.addEventListener('pointerdown', function (ev) {
      if (!state || state.done) return;
      if (!ev.target.closest || !ev.target.closest('#atlas-svg')) return;
      onDown(ev);
    }, true);
    document.addEventListener('pointerup', function (ev) {
      if (!state || state.done) return;
      if (!ev.target.closest || !ev.target.closest('#atlas-svg')) return;
      onUp(ev);
    }, true);
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && state) stop();
    });
  }

  function boot() {
    ensureBtn();
    bind();
    var pend = 0;
    if (window.MutationObserver) {
      new MutationObserver(function () {
        if (pend) return;
        pend = setTimeout(function () { pend = 0; if (!document.querySelector('[data-ni-act="place"]')) ensureBtn(); }, 400);
      }).observe(document.body, { childList: true, subtree: true });
    }
    var lastLoc = loc();
    setInterval(function () {
      var ls = document.querySelectorAll('[data-ni-act="place"]');
      if (!ls.length) ensureBtn();
      var lb = L().btn;
      for (var i = 0; i < ls.length; i++) if (ls[i].textContent !== lb) ls[i].textContent = lb;
      /* 语言若在答题中途才切过来（繁体首访在 boot 后几秒才生效），卡片文案要跟着重画 */
      var l = loc();
      if (l !== lastLoc) {
        lastLoc = l;
        if (state) render();
      }
    }, 1500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.NIPlaceQuiz = {
    start: start, stop: stop,
    _judge: function (x, y) { if (state) judge({ x: x, y: y }); },
    _state: function () { return state ? { idx: state.idx, score: state.score, items: state.items.map(function (o) { return { n: o.name, lng: o.lng, lat: o.lat, x: o.x, y: o.y }; }) } : null; }
  };
})();
