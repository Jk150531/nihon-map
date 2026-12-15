/* 搜索补漏（对照江山时序）
 *
 * 本站的搜索框能搜人物、古城、年号，但有漏：史志里的史事名有一半搜不到，
 * 比如「长篠之战」「小牧长久手之战」——索引建得比文案补丁早，改名后没重建。
 * 这里不再碰应用的索引，只在它「未找到」或结果太少时，用当前史志数据现算一遍：
 * 史事名、事发地、注释都进候选，简繁日异体字先归一，再比对。
 * 点结果 = 跳到那一年 + 镜头推近到事发地。
 */
(function () {
  'use strict';
  if (window.__NI_SEARCH_BOOST__) return;
  window.__NI_SEARCH_BOOST__ = 1;

  var NS = 'http://www.w3.org/2000/svg';
  var MAX = 6;

  /* 日文汉字 / 繁体 / 简体 三套写法统一到同一个字，输入哪套都能撞上 */
  var PAIRS = [
    ['篠', '筱'], ['長', '长'], ['戰', '战'], ['関', '关'], ['關', '关'], ['國', '国'],
    ['織', '织'], ['田', '田'], ['豊', '丰'], ['豐', '丰'], ['臣', '臣'], ['徳', '德'],
    ['広', '广'], ['島', '岛'], ['嶋', '岛'], ['津', '津'], ['対', '对'], ['對', '对'],
    ['馬', '马'], ['来', '來'], ['來', '来'], ['応', '应'], ['應', '应'], ['仁', '仁'],
    ['乱', '亂'], ['亂', '乱'], ['変', '变'], ['變', '变'], ['復', '复'], ['興', '兴'],
    ['興', '兴'], ['権', '权'], ['權', '权'], ['鎌', '镰'], ['倉', '仓'], ['幕', '幕'],
    ['府', '府'], ['仏', '佛'], ['佛', '佛'], ['教', '教'], ['伝', '传'], ['傳', '传'],
    ['薩', '萨'], ['摩', '摩'], ['肥', '肥'], ['前', '前'], ['後', '后'], ['后', '后'],
    ['駿', '骏'], ['河', '河'], ['甲', '甲'], ['斐', '斐'], ['信', '信'], ['濃', '浓'],
    ['濃', '浓'], ['尾', '尾'], ['張', '张'], ['三', '三'], ['河', '河'], ['遠', '远'],
    ['江', '江'], ['備', '备'], ['備', '备'], ['中', '中'], ['山', '山'], ['陰', '阴'],
    ['陽', '阳'], ['勢', '势'], ['芸', '艺'], ['藝', '艺'], ['石', '石'], ['見', '见'],
    ['見', '见'], ['筑', '筑'], ['紫', '紫'], ['筑', '筑'], ['前', '前'], ['筑', '筑'],
    ['後', '后'], ['佐', '佐'], ['賀', '贺'], ['賀', '贺'], ['伊', '伊'], ['勢', '势'],
    ['土', '土'], ['佐', '佐'], ['日', '日'], ['向', '向'], ['大', '大'], ['隅', '隅'],
    ['隈', '隈'], ['本', '本']
  ];
  var UNI = {};
  PAIRS.forEach(function (p) { UNI[p[0]] = p[1]; UNI[p[1]] = p[1]; });

  function norm(s) {
    if (!s) return '';
    var out = String(s).replace(/<[^>]*>/g, '');
    out = out.replace(/[ぁ-ん]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) + 0x60); }); /* 平假名→片假名，去掉假名差异 */
    out = out.replace(/[\s　・·、,，。.「」『』（）()【】\[\]「」]/g, '');
    out = out.replace(/[の之戦战役]/g, '');
    var buf = '';
    for (var i = 0; i < out.length; i++) {
      var c = out[i];
      buf += (UNI[c] || c);
    }
    return buf.toLowerCase();
  }

  var INDEX = null;
  function buildIndex() {
    var a = window.atlasApp;
    if (!a || !a.dynasties) return null;
    var arr = [];
    a.dynasties.forEach(function (d, di) {
      (d.milestones || []).forEach(function (m, mi) {
        var head = String(m.headline || '');
        if (!head) return;
        arr.push({
          di: di, mi: mi, year: m.year, m: m,
          head: head.replace(/<[^>]*>/g, ''),
          site: String(m.site || ''),
          hay: norm(head + ' ' + (m.site || '') + ' ' + (m.note || ''))
        });
      });
    });
    INDEX = arr;
    return arr;
  }

  function lookup(q) {
    var nq = norm(q);
    if (nq.length < 2) return [];
    var idx = INDEX || buildIndex();
    if (!idx) return [];
    var hits = [];
    for (var i = 0; i < idx.length; i++) {
      if (idx[i].hay.indexOf(nq) >= 0) hits.push(idx[i]);
      if (hits.length >= MAX) break;
    }
    return hits;
  }

  function list() { return document.getElementById('map-search-results'); }
  function emptyNow() {
    var ul = list();
    if (!ul) return false;
    var t = ul.textContent || '';
    return t.indexOf('未找到') >= 0 || ul.children.length === 0;
  }

  function isHant() {
    var de = document.documentElement;
    var h = (de.getAttribute('lang') || '').toLowerCase();
    if (h === 'zh-hant' || h === 'zh-tw' || h === 'zh-hk' || h === 'zh-mo') return true;
    var d = (de.getAttribute('data-locale') || '').toLowerCase();
    return d === 'zh-tw' || d === 'zh-hk' || d === 'zh-mo' || d === 'hant';
  }

  /* 繁体界面里这几行还是简体（「史事 · 补」「关原之战」）：补漏行是这里现拼的，
     不经过主包的繁化。有 ZH_HANT_CONV 就过一遍，没有就原样。 */
  function hant(s) {
    if (!s || !isHant()) return s;
    var c = window.ZH_HANT_CONV;
    if (c && typeof c.toHant === 'function') {
      try { return c.toHant(s); } catch (e) { /* 回落原样 */ }
    }
    return s;
  }

  function render(q, hits, append) {
    var ul = list();
    if (!ul || !hits.length) return;
    var hasReal = !emptyNow();
    if (append) {
      var have = {};
      var mains = ul.querySelectorAll('.sr-main');
      for (var k = 0; k < mains.length; k++) have[norm(mains[k].textContent)] = 1;
      hits = hits.filter(function (h) { return !have[norm(h.head)]; });
      if (!hits.length) return;
    } else {
      ul.innerHTML = '';
    }
    hits.forEach(function (h, i) {
      var li = document.createElement('li');
      li.className = 'ni-sr' + (i === 0 && !append ? ' is-active' : '');
      li.setAttribute('role', 'option');
      li.setAttribute('data-ni-year', h.year);
      li.setAttribute('data-ni-di', h.di);
      li.setAttribute('data-ni-mi', h.mi);
      var d = document.createElement('div');
      var main = document.createElement('span');
      main.className = 'sr-main';
      main.textContent = hant(h.head);
      var sub = document.createElement('span');
      sub.className = 'sr-sub';
      sub.textContent = h.year + '年' + (h.site ? ' · ' + hant(h.site) : '');
      d.appendChild(main);
      d.appendChild(sub);
      var tag = document.createElement('span');
      tag.className = 'sr-tag';
      tag.setAttribute('data-bucket', 'event');
      tag.textContent = append ? (isHant() ? '史事 · 補' : '史事 · 补') : '史事';
      li.appendChild(d);
      li.appendChild(tag);
      ul.appendChild(li);
    });
    /* 主包/繁化层会在我写完这几行之后再动文字，补一轮收尾，保证繁体界面里
       标题、副行、胶签三处都是繁体（「關原之戰」「史事 · 補」） */
    [0, 400, 1200].forEach(function (ms) { setTimeout(function () { fixRows(ul); }, ms); });
    watchList(ul);
  }

  function fixRows(ul) {
    if (!isHant()) return;
    var els = ul.querySelectorAll('.sr-main, .sr-sub, .sr-tag');
    for (var i = 0; i < els.length; i++) {
      var t = els[i].textContent;
      var c = hant(t);
      if (c !== t) els[i].textContent = c;
    }
  }

  /* 主包自己那几行（人物、城、史事）在繁体界面里也会漏字：例如「1600年 · 关原 · 大坂城」。
     列表一变就补一遍，只在真的不一样时才写，转换是幂等的，不会来回打架。 */
  function watchList(ul) {
    if (!ul || ul.__niHantFix) return;
    ul.__niHantFix = 1;
    var timer = 0;
    try {
      new MutationObserver(function () {
        if (timer) return;
        timer = setTimeout(function () { timer = 0; fixRows(ul); }, 120);
      }).observe(ul, { childList: true, subtree: true, characterData: true });
    } catch (e) {}
  }

  function ring(coord) {
    var a = window.atlasApp;
    if (!a || !a.svg || !a.projector) return;
    var xy;
    try { xy = a.projector.toScreen(coord[0], coord[1]); } catch (e) { return; }
    if (!isFinite(xy[0]) || !isFinite(xy[1])) return;
    var g = document.createElementNS(NS, 'g');
    g.setAttribute('pointer-events', 'none');
    g.setAttribute('transform', 'translate(' + xy[0].toFixed(1) + ',' + xy[1].toFixed(1) + ')');
    var c1 = document.createElementNS(NS, 'circle');
    c1.setAttribute('fill', 'none');
    c1.setAttribute('stroke', '#8c1d18');
    c1.setAttribute('stroke-width', '1.6');
    g.appendChild(c1);
    var c2 = document.createElementNS(NS, 'circle');
    c2.setAttribute('r', '2.4');
    c2.setAttribute('fill', '#8c1d18');
    g.appendChild(c2);
    a.svg.appendChild(g);
    var t0 = 0;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / 950);
      c1.setAttribute('r', (5 + 30 * p).toFixed(2));
      c1.setAttribute('opacity', (1 - p).toFixed(3));
      c2.setAttribute('opacity', (1 - p * 0.7).toFixed(3));
      if (p < 1) requestAnimationFrame(step);
      else if (g.parentNode) g.parentNode.removeChild(g);
    }
    requestAnimationFrame(step);
  }

  function go(li) {
    var a = window.atlasApp;
    if (!a) return;
    var y = Number(li.getAttribute('data-ni-year'));
    var di = Number(li.getAttribute('data-ni-di'));
    var mi = Number(li.getAttribute('data-ni-mi'));
    var d = a.dynasties && a.dynasties[di];
    var m = d && d.milestones && d.milestones[mi];
    if (!m) return;
    var c = m.siteCoords && m.siteCoords[0];
    try { a.jumpToYear(y); } catch (e) {}
    if (c) {
      if (!m.coord) m.coord = [Number(c[0]), Number(c[1])];
      setTimeout(function () {
        if (typeof a._panToward === 'function') { try { a._panToward(m.coord[0], m.coord[1]); } catch (e) {} }
      }, 120);
      setTimeout(function () { ring(m.coord); }, 780);
      setTimeout(function () { ring(m.coord); }, 1400);
    }
    var inp = document.getElementById('inp-map-search');
    if (inp) inp.blur();
    var ul = list();
    if (ul) ul.innerHTML = '';
  }

  document.addEventListener('click', function (ev) {
    var li = ev.target.closest ? ev.target.closest('#map-search-results li.ni-sr') : null;
    if (!li) return;
    ev.preventDefault();
    ev.stopPropagation();
    go(li);
  }, true);

  var lastQ = '';
  function onInput() {
    var inp = document.getElementById('inp-map-search');
    if (!inp) return;
    var q = inp.value;
    lastQ = q;
    if (!q || q.length < 2) return;
    setTimeout(function () {
      if (lastQ !== q) return;
      var ul = list();
      if (!ul) return;
      if (ul.querySelector('li.ni-sr')) return;      /* 已经补过，别重复 */
      var hits = lookup(q);
      if (!hits.length) return;
      if (!emptyNow()) {
        /* 原生有结果就不抢位置，只在末尾追加同名史事 */
        if (ul.children.length > 3) return;
        render(q, hits.slice(0, 2), true);
      } else {
        render(q, hits);
      }
    }, 260);
  }

  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Enter') return;
    var act = document.querySelector('#map-search-results li.ni-sr.is-active');
    if (!act) return;
    ev.preventDefault();
    ev.stopPropagation();
    go(act);
  }, true);

  document.addEventListener('input', function (ev) {
    if (ev.target && ev.target.id === 'inp-map-search') onInput();
  }, true);

  /* 原生每次输入都会重建 <ul>，重建后我们补的那几条会被清掉，这里看着重补一次 */
  try {
    var obs = new MutationObserver(function () {
      var inp = document.getElementById('inp-map-search');
      if (!inp || !inp.value || inp.value.length < 2) return;
      var ul = list();
      if (!ul || ul.querySelector('li.ni-sr')) return;
      if (!emptyNow()) return;
      var hits = lookup(inp.value);
      if (hits.length) render(inp.value, hits);
    });
    var ul0 = list();
    if (ul0) obs.observe(ul0, { childList: true });
    else setTimeout(function () { var u = list(); if (u) obs.observe(u, { childList: true }); }, 3000);
  } catch (e) {}
})();
