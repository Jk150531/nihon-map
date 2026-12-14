/* 史事播报：跳年或点史志条目时，在地图左上浮现一张编年小卡。
 * 与右栏列表互补——列表给全景，卡片给「这一年这件大事」的一句读法，
 * 并可直接把镜头推到事发地（siteCoords）。
 * 只在用户主动换年/点条目时出现，首屏静默；可一键永久关闭。
 * 手机上是贴地图底边的横幅，不占地图中心。 */
(function () {
  'use strict';
  if (window.__NI_ET__) return;
  window.__NI_ET__ = 1;

  var OFF_KEY = 'ni-et-off';
  var box = null, items = [], cur = 0, timer = 0, hideTimer = 0;
  var lastYear = null, lastDi = null, lastFired = 0, bootAt = Date.now();
  var suppressUntil = 0;
  var HANT_OK = false;

  function store(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      localStorage.setItem(k, v);
    } catch (e) { return null; }
  }
  function isOff() { return store(OFF_KEY) === '1'; }

  function loc() {
    var d = document.documentElement.getAttribute('data-locale') || '';
    if (d === 'zh-tw') return 'zh-tw';
    if (d.indexOf('en') === 0) return 'en';
    if (d.indexOf('ja') === 0) return 'ja';
    if (d.indexOf('zh') === 0) return 'zh';
    var l = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    if (l.indexOf('ja') === 0) return 'ja';
    if (l.indexOf('en') === 0) return 'en';
    return 'zh';
  }

  var hantAsked = 0;
  function ensureHant() {
    if (hantAsked) return;
    hantAsked = 1;
    if (window.ZH_HANT_CONV) { HANT_OK = true; return; }
    var s = document.createElement('script');
    s.src = 'js/zh_hant.js?v=vHant';
    s.onload = function () {
      HANT_OK = true;
      if (box && box.classList.contains('is-on')) paint();
    };
    document.head.appendChild(s);
  }

  /* 转繁只在繁体态做，转换表三千六百字，用到才取 */
  function hant(s) {
    if (loc() !== 'zh-tw') return s;
    var c = window.ZH_HANT_CONV;
    if (c && typeof c.toHant === 'function') {
      HANT_OK = true;
      try { return c.toHant(s); } catch (e) { return s; }
    }
    ensureHant();
    return s;
  }

  var S = {
    zh: { kicker: '史事播报', go: '前往事发地 ›', skip: '跳过 ›', mute: '不再自动播报',
          site: '事发地 · ', trace: '点地溯源 · ', empty: '本年无纪事' },
    ja: { kicker: '史話', go: '現地へ ›', skip: 'とばす ›', mute: '自動表示を止める',
          site: '現地 · ', trace: '現地の沿革 · ', empty: 'この年の記事なし' },
    en: { kicker: 'Chronicle', go: 'Go to the site ›', skip: 'Skip ›', mute: 'Stop auto notes',
          site: 'Site · ', trace: 'Place history · ', empty: 'No entry this year' }
  };
  function t() {
    var l = loc();
    var o = l === 'en' ? S.en : l === 'ja' ? S.ja : S.zh;
    var r = {};
    for (var k in o) r[k] = (l === 'zh-tw') ? hant(o[k]) : o[k];
    return r;
  }

  function app() { return window.atlasApp; }
  function eraOf(a, y, d) {
    try {
      if (a && typeof a.formatEraLabel === 'function') return String(a.formatEraLabel(y, d) || '');
    } catch (e) {}
    return '';
  }

  var CSS = ''
    + '#ni-et{position:fixed;left:22px;top:118px;width:308px;z-index:56;box-sizing:border-box;'
    + 'background:rgba(251,246,236,.972);border:1px solid rgba(140,29,24,.16);'
    + 'border-left:3px solid rgba(140,29,24,.62);border-radius:3px 10px 10px 3px;'
    + 'box-shadow:0 10px 30px rgba(60,44,28,.16);padding:11px 14px 12px;'
    + 'font-family:"Songti SC","Source Han Serif SC",serif;color:#3b2f24;'
    + 'opacity:0;transform:translateY(7px);transition:opacity .26s ease,transform .26s ease;pointer-events:none}'
    + '#ni-et.is-on{opacity:1;transform:none;pointer-events:auto}'
    + '#ni-et .ni-et-top{display:flex;align-items:center;gap:8px;font-size:9.5px;letter-spacing:.18em;'
    + 'color:rgba(181,69,47,.92);text-transform:none}'
    + '#ni-et .ni-et-idx{color:rgba(122,100,74,.75);letter-spacing:.06em;font-size:9.5px}'
    + '#ni-et .ni-et-skip{margin-left:auto;border:0;background:none;padding:0;cursor:pointer;'
    + 'font:inherit;font-size:10px;letter-spacing:.04em;color:rgba(122,100,74,.85)}'
    + '#ni-et .ni-et-skip:hover{color:#8c1d18;text-decoration:underline}'
    + '#ni-et .ni-et-year{margin-top:7px;font-size:10.5px;letter-spacing:.1em;color:#8a6a45}'
    + '#ni-et .ni-et-title{margin-top:3px;font-size:15.5px;line-height:1.35;letter-spacing:.02em;color:#2f2519}'
    + '#ni-et .ni-et-note{margin-top:5px;font-size:11.5px;line-height:1.68;color:#61584e;'
    + 'display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}'
    + '#ni-et .ni-et-foot{margin-top:9px;padding-top:7px;border-top:1px solid rgba(140,29,24,.12);'
    + 'display:flex;align-items:center;gap:10px}'
    + '#ni-et .ni-et-site{display:inline-flex;align-items:center;gap:4px;max-width:168px;'
    + 'padding:3px 9px 3px 7px;border:1px solid rgba(140,29,24,.2);border-radius:999px;'
    + 'background:rgba(255,255,255,.62);color:#7b5a35;font:inherit;font-size:10px;'
    + 'letter-spacing:.02em;cursor:pointer;transition:background .15s,border-color .15s,color .15s}'
    + '#ni-et .ni-et-site:hover{background:rgba(140,29,24,.08);border-color:rgba(140,29,24,.52);color:#8c1d18}'
    + '#ni-et .ni-et-site:focus-visible{outline:none;box-shadow:0 0 0 2px rgba(140,29,24,.18)}'
    + '#ni-et .ni-et-site svg{flex:0 0 auto;opacity:.82}'
    + '#ni-et .ni-et-site-txt{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '#ni-et .ni-et-site-caret{opacity:.55;margin-left:1px}'
    + '#ni-et .ni-et-go{margin-left:auto;border:1px solid rgba(140,29,24,.34);background:rgba(255,255,255,.55);'
    + 'color:#8c1d18;font:inherit;font-size:10.5px;padding:3px 8px;border-radius:999px;cursor:pointer;'
    + 'letter-spacing:.02em;transition:background .15s,border-color .15s;white-space:nowrap}'
    + '#ni-et .ni-et-go:hover{background:rgba(140,29,24,.09);border-color:rgba(140,29,24,.6)}'
    + '#ni-et .ni-et-mute{display:block;margin-top:6px;border:0;background:none;padding:0;'
    + 'font:inherit;font-size:9.5px;letter-spacing:.02em;color:rgba(150,130,108,.9);cursor:pointer}'
    + '#ni-et .ni-et-mute:hover{color:#8c1d18;text-decoration:underline}'
    + '@media (prefers-reduced-motion:reduce){#ni-et{transition:none}}'
    /* 手机：贴地图底边的横幅，不占地图中心那块 */
    + '@media (max-width:960px){'
    + '#ni-et{left:10px;right:10px;width:auto;top:auto;bottom:12px;padding:9px 12px 10px;'
    + 'border-radius:8px;border-left-width:3px;box-shadow:0 6px 22px rgba(60,44,28,.2);'
    + 'transform:translateY(10px)}'
    + '#ni-et .ni-et-year{margin-top:5px;font-size:10px}'
    + '#ni-et .ni-et-title{font-size:14.5px;margin-top:2px}'
    + '#ni-et .ni-et-note{margin-top:4px;font-size:11px;line-height:1.6;-webkit-line-clamp:2}'
    + '#ni-et .ni-et-foot{margin-top:6px;padding-top:6px}'
    + '#ni-et .ni-et-mute{margin-top:5px;font-size:9px}'
    + '#ni-et .ni-et-skip{font-size:11px;padding:2px 0}'
    + '}';

  function build() {
    if (box) return box;
    var css = document.getElementById('ni-et-css');
    if (!css) {
      css = document.createElement('style');
      css.id = 'ni-et-css';
      css.textContent = CSS;
      document.head.appendChild(css);
    }
    box = document.createElement('aside');
    box.id = 'ni-et';
    box.setAttribute('aria-live', 'polite');
    box.innerHTML = '<div class="ni-et-top"><span class="ni-et-kicker"></span>'
      + '<span class="ni-et-idx"></span>'
      + '<button type="button" class="ni-et-skip"></button></div>'
      + '<div class="ni-et-year"></div>'
      + '<div class="ni-et-title"></div>'
      + '<div class="ni-et-note"></div>'
      + '<div class="ni-et-foot"><button type="button" class="ni-et-site">'
      + '<svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true"><path d="M8 1.5a4.4 4.4 0 0 0-4.4 4.4c0 3.2 4.4 8.6 4.4 8.6s4.4-5.4 4.4-8.6A4.4 4.4 0 0 0 8 1.5zm0 6a1.6 1.6 0 1 1 0-3.2 1.6 1.6 0 0 1 0 3.2z" fill="currentColor"/></svg>'
      + '<span class="ni-et-site-txt"></span><span class="ni-et-site-caret">&#8250;</span></button>'
      + '<button type="button" class="ni-et-go"></button></div>'
      + '<button type="button" class="ni-et-mute"></button>';
    document.body.appendChild(box);

    box.addEventListener('mouseenter', function () { clearTimeout(timer); timer = 0; });
    box.addEventListener('mouseleave', function () { if (items.length > 1) arm(); });
    box.addEventListener('click', function (ev) {
      var et = ev.target;
      if (et.closest('.ni-et-skip')) { ev.stopPropagation(); close(); return; }
      if (et.closest('.ni-et-mute')) {
        ev.stopPropagation();
        store(OFF_KEY, '1');
        close();
        return;
      }
      if (et.closest('.ni-et-site')) {
        ev.stopPropagation();
        tracePlace(items[cur]);
        return;
      }
      if (et.closest('.ni-et-go')) {
        ev.stopPropagation();
        goto(items[cur]);
      }
    }, true);
    return box;
  }

  function paint() {
    var b = build(), m = items[cur], a = app(), d = a && a.dynasties && a.dynasties[a.dynastyIdx];
    var w = t();
    b.querySelector('.ni-et-kicker').textContent = w.kicker;
    b.querySelector('.ni-et-skip').textContent = w.skip;
    b.querySelector('.ni-et-mute').textContent = w.mute;
    b.querySelector('.ni-et-idx').textContent = items.length > 1 ? (cur + 1) + ' / ' + items.length : '';
    if (!m) return;
    var y = Number(m.year) || 0;
    var era = eraOf(a, y, d);
    var ld = loc();
    if (ld === 'en' && /^Era Year/.test(era)) era = '';   /* 年号表在英文态还是占位，宁可不写 */
    var line = ld === 'en' ? (y + ' CE') : (hant(ld === 'ja' ? '西暦 ' : '公元 ') + y + hant(' 年'));
    b.querySelector('.ni-et-year').textContent = line + (era ? ' · ' + hant(era) : '');
    b.querySelector('.ni-et-title').textContent = hant(String(m.headline || ''));
    b.querySelector('.ni-et-note').textContent = hant(String(m.note || '').trim());
    var siteEl = b.querySelector('.ni-et-site');
    var c0 = (m.siteCoords && m.siteCoords[0]) || null;
    if (m.site && siteEl) {
      siteEl.style.display = '';
      var stxt = siteEl.querySelector('.ni-et-site-txt');
      if (stxt) stxt.textContent = hant(String(m.site));
      siteEl.title = hant((c0 ? w.trace : w.site) + String(m.site));
      siteEl.setAttribute('data-c', c0 ? '1' : '');
    } else if (siteEl) {
      siteEl.style.display = 'none';
    }
    b.querySelector('.ni-et-go').textContent = w.go;
    b.querySelector('.ni-et-go').style.display = m.siteCoords && m.siteCoords[0] ? '' : 'none';
  }

  function arm() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (items.length > 1) { cur = (cur + 1) % items.length; paint(); arm(); }
      else close();
    }, 4600);
  }

  function isPhone() { return window.innerWidth <= 960; }

  /* 左栏图例（#map-key）占着左上角，卡片来了就顺到它下面，别压着图例 */
  function place() {
    var b = build();
    if (isPhone()) {
      /* 手机没有左栏，卡片贴地图区底边，并且躲开「收起年表」那枚浮动按钮 */
      var vh = window.innerHeight;
      var vf = document.getElementById('viewport-frame');
      var gap = 12;
      if (vf) gap = Math.max(12, Math.round(vh - vf.getBoundingClientRect().bottom) + 10);
      var dk = document.getElementById('ni-dock-toggle');
      if (dk) {
        var dr = dk.getBoundingClientRect();
        if (dr.height > 0 && dr.top > vh * 0.5) gap = Math.max(gap, Math.round(vh - dr.top) + 8);
      }
      b.style.top = 'auto';
      b.style.bottom = gap + 'px';
      return;
    }
    b.style.bottom = '';
    var top = 118;
    var k = document.getElementById('map-key');
    if (k && k.offsetParent !== null) {
      var r = k.getBoundingClientRect();
      if (r.height > 50 && r.top < 300) top = Math.round(r.bottom + 12);
    }
    /* 早先按「超过视口 52% 就退回顶部」判，图例一高（1603 那张 20 多条）卡片必然落回 118、
       正好压住图例。改成按真实空间判：卡片底边留 90px 出来就往下放，真放不下才退回。 */
    var need = b.offsetHeight || 190;
    if (top + need > window.innerHeight - 90) top = 118;
    b.style.top = top + 'px';
  }

  function show(list) {
    if (!list || !list.length) return;
    if (isOff()) return;
    items = list.slice(0, 3);
    cur = 0;
    paint();
    place();
    var b = build();
    clearTimeout(hideTimer);
    /* 先落位再淡入，避免首帧从上滑进来 */
    b.classList.remove('is-on');
    void b.offsetWidth;
    b.classList.add('is-on');
    arm();
  }

  function close() {
    clearTimeout(timer);
    if (box) box.classList.remove('is-on');
  }

  /* 点「事发地」胶囊：先跳到事发年，再打开该地的历代沿革卡（app 自带 openGenealogyAt，
     参考站那个地点胶囊就是这条路径）。没有坐标时退化成原来的前往事发地。 */
  function tracePlace(m) {
    if (!m) return;
    var c = m.siteCoords && m.siteCoords[0];
    if (!c) { goto(m); return; }
    var a = app();
    suppressUntil = Date.now() + 1600;
    close();
    var y = Math.round(Number(m.year) || (a && a.year) || 0);
    try { if (a && a.jumpToYear) a.jumpToYear(y); } catch (e) {}
    setTimeout(function () {
      var ok = false;
      try {
        if (a && typeof a.openGenealogyAt === 'function') {
          a.openGenealogyAt(Number(c[0]), Number(c[1]), String(m.site || ''));
          ok = true;
        }
      } catch (e2) {}
      if (ok) return;
      try { a._panToward(c[0], c[1]); } catch (e3) {}
    }, 240);
  }

  function goto(m) {
    if (!m) return;
    var a = app();
    suppressUntil = Date.now() + 1600;
    close();
    /* 优先走右栏那条，应用自身的取景、呼吸圈与高亮都在那条路上 */
    var li = liOf(m);
    if (li) { li.click(); return; }
    var c = m.siteCoords && m.siteCoords[0];
    if (a && c) {
      m.coord = [Number(c[0]), Number(c[1])];
      try { a.jumpToYear(Math.round(Number(m.year) || a.year)); } catch (e) {}
      setTimeout(function () {
        try { a._panToward(c[0], c[1]); } catch (e) {}
      }, 140);
    }
  }

  function liOf(m) {
    var list = document.getElementById('milestone-list');
    if (!list) return null;
    var a = app();
    var d = a && a.dynasties && a.dynasties[a.dynastyIdx];
    if (!d || !d.milestones) return null;
    var idx = d.milestones.indexOf(m);
    if (idx >= 0 && list.children[idx]) return list.children[idx];
    var head = String(m.headline || '').replace(/\s+/g, '');
    for (var i = 0; i < list.children.length; i++) {
      if (String(list.children[i].textContent || '').replace(/\s+/g, '').indexOf(head) >= 0) return list.children[i];
    }
    return null;
  }

  function listOfYear(y, di) {
    var a = app();
    if (!a || !a.dynasties) return [];
    var d = a.dynasties[di];
    if (!d || !d.milestones) return [];
    var out = [];
    for (var i = 0; i < d.milestones.length; i++) {
      if (Math.round(Number(d.milestones[i].year)) === y) out.push(d.milestones[i]);
    }
    return out;
  }

  /* 换年检测：只认对用户动作带来的变化，首屏七秒内与连续拖动都不打扰 */
  function tick() {
    var a = app();
    if (!a || !a.dynasties || !a.dynasties.length) return;
    var y = Math.round(Number(a.year) || 0), di = a.dynastyIdx;
    if (lastYear === null) { lastYear = y; lastDi = di; return; }
    if (y === lastYear && di === lastDi) return;
    lastYear = y; lastDi = di;
    if (Date.now() < suppressUntil) return;
    if (Date.now() - bootAt < 7000) return;
    if (isOff()) return;
    if (Date.now() - lastFired < 9000) return;
    clearTimeout(hideTimer);
    hideTimer = setTimeout(function () {
      var list = listOfYear(y, di);
      if (!list.length) return;
      lastFired = Date.now();
      show(list);
    }, 900);
  }

  /* 点史志条目：就地播报这一条，比自动换年更跟手 */
  document.addEventListener('click', function (ev) {
    var tgt = ev.target;
    if (!tgt || !ev.isTrusted) return;   /* 卡片里代点的合成 click 不算 */
    var li = tgt.closest ? tgt.closest('#milestone-list > li') : null;
    if (!li) return;
    /* 「释」小标与注文区归史事注脚本管，点那里是要展开注释，不抢 */
    if (tgt.closest && (tgt.closest('.ni-note-tag') || tgt.closest('.ni-note-box'))) return;
    if (isOff()) return;
    var a = app();
    var d = a && a.dynasties && a.dynasties[a.dynastyIdx];
    if (!d) return;
    var idx = Array.prototype.indexOf.call(li.parentNode.children, li);
    var m = d.milestones && d.milestones[idx];
    if (!m) return;
    setTimeout(function () { suppressUntil = Date.now() + 1200; show([m]); }, 260);
  }, true);

  /* 语言切换时就地重绘，避免卡片停在旧字形 */
  try {
    new MutationObserver(function () { if (box && box.classList.contains('is-on')) paint(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-locale', 'lang'] });
  } catch (e) {}

  window.__NI_ET_SHOW__ = show;   /* 供外部（含调试）直接播报一条 */
  setInterval(tick, 300);
  tick();
})();
