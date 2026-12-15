/* nihon_legend_delta.js — 图例卡「较上一帧」
 *
 * 对照站 jiangshan-map 的左上图例底部有一行「较上一帧：楚并入、秦并入…」，
 * 让人一眼看出这一帧相对上一帧哪家登场、哪家归并。本站 data 里没有这条，
 * 但 37 张 snapshot 的 polities 是全的，差分即可算出来。
 *
 * 做法：拦一手 _renderLegendBox，渲染完后按「当前这张 snapshot」和上一张比，
 * 在注记下面补一行 .key-delta。词随界面语言走（简/繁/日/英）。
 * 全部前端计算，预生成一次缓存，不增加请求，不影响首屏。
 */
(function () {
  'use strict';
  if (window.__NI_LEGEND_DELTA__) return;
  window.__NI_LEGEND_DELTA__ = 1;

  var CSS = [
    '#ni-ld{display:flex;align-items:flex-start;gap:5px;margin:7px 0 0;padding:6px 0 0;',
    'border-top:1px solid rgba(124,45,23,.13);font-size:11.6px;line-height:1.5;color:var(--text-muted,#6b5a4a);}',
    '#ni-ld .ni-ld-tag{flex:none;margin-top:1px;padding:1px 5px;border-radius:3px;',
    'background:#efe0c8;color:#8c3b22;font-size:10.6px;letter-spacing:.02em;white-space:nowrap;}',
    '#ni-ld .ni-ld-body{flex:1 1 auto;min-width:0;color:#5a3826;word-break:break-word;',
    'display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;overflow:hidden;}',
    '#ni-ld .ni-ld-body b{font-weight:600;color:#7c2d17;font-style:normal;}',
    '#ni-ld .ni-ld-body i{font-style:normal;opacity:.62;font-size:10.6px;margin-left:1px;}',
    '#ni-ld .ni-ld-sum{display:none;flex:1 1 auto;color:#5a3826;}',
    '#ni-ld .ni-ld-sum b{font-weight:600;color:#7c2d17;}',
    '@media (max-width:760px){#ni-ld{font-size:10.9px;margin-top:5px;padding-top:5px}',
    '#map-key:not(.is-mobile-expanded) #ni-ld .ni-ld-body{display:none}',
    '#map-key:not(.is-mobile-expanded) #ni-ld .ni-ld-sum{display:inline}',
    '#map-key.is-mobile-expanded #ni-ld .ni-ld-body{-webkit-line-clamp:5;line-clamp:5}}'
  ].join('');

  function css() {
    if (document.getElementById('ni-ld-css')) return;
    var st = document.createElement('style');
    st.id = 'ni-ld-css';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  var T = {
    zh: { tag: '较上一帧', add: '登场', gone: '归并', ren: '改称', same: '无变化', more: '等{n}家', first: '起始帧', sum: '{v} {n} 家' },
    'zh-tw': { tag: '較上一幀', add: '登場', gone: '歸併', ren: '改稱', same: '無變化', more: '等{n}家', first: '起始幀', sum: '{v} {n} 家' },
    ja: { tag: '前の画面から', add: '登場', gone: '併合', ren: '改称', same: '変化なし', more: 'ほか{n}', first: '最初の画面', sum: '{v} {n}' },
    en: { tag: 'vs previous frame', add: 'appear', gone: 'absorbed', ren: 'renamed', same: 'no change', more: 'and {n} more', first: 'first frame', sum: '{n} {v}' }
  };

  /* 势力身份归一：去掉括号限定（（残）「（倭王）」等），统一错序写法 */
  var ALIAS = { '国造諸国': '諸国国造' };
  function norm(s) {
    var t = String(s || '').replace(/\s+/g, '').replace(/[（(][^）)]*[）)]/g, '');
    return ALIAS[t] || t || String(s || '');
  }

  function yearOf(key) {
    var m = /_(\d+)$/.exec(key || '');
    return m ? Number(m[1]) : NaN;
  }

  function identity(p) {
    var a = (p && p.anchor) || [0, 0];
    return { tint: (p && p.tint) || '', x: a[0], y: a[1] };
  }

  /* 预生成：每张 snapshot → 与上一张的差异 */
  var CACHE = null;
  function build(app) {
    if (CACHE) return CACHE;
    var S = (app && app.snapshots) || {};
    var rows = Object.keys(S)
      .filter(function (k) { return /^s_.*_\d+$/.test(k) && S[k] && Array.isArray(S[k].polities); })
      .map(function (k) { return { k: k, y: yearOf(k), snap: S[k] }; })
      .filter(function (r) { return !isNaN(r.y); })
      .sort(function (a, b) { return a.y - b.y; });

    CACHE = {};
    for (var i = 0; i < rows.length; i++) {
      var cur = rows[i];
      if (i === 0) { CACHE[cur.k] = { first: true }; continue; }
      var prev = rows[i - 1];
      var curList = (cur.snap.polities || []).filter(function (p) { return p && p.role !== 'neighbor'; });
      var prevList = (prev.snap.polities || []).filter(function (p) { return p && p.role !== 'neighbor'; });

      var prevByName = {};
      prevList.forEach(function (p) { var n = norm(p.title); if (!prevByName[n]) prevByName[n] = p; });
      var curNames = {};
      var added = [], seenCur = {};
      curList.forEach(function (p) {
        var n = norm(p.title);
        if (curNames[n]) return;
        curNames[n] = 1;
        if (!prevByName[n]) added.push(p);
      });
      var gone = prevList.filter(function (p) { var n = norm(p.title); return !curNames[n] && !seenCur[n]; });

      /* 更名：一进一出、同色、锚点接近 → 视为同一家换了招牌 */
      var renamed = [];
      var restAdd = [];
      added.forEach(function (a) {
        var ia = identity(a), hit = -1;
        for (var j = 0; j < gone.length; j++) {
          var g = gone[j], ig = identity(g);
          if (!ig.tint || ig.tint !== ia.tint) continue;
          var d = Math.abs(ig.x - ia.x) + Math.abs(ig.y - ia.y);
          if (d < 1.6) { hit = j; break; }
        }
        if (hit >= 0) { renamed.push([gone[hit].title, a.title]); gone.splice(hit, 1); }
        else restAdd.push(a);
      });

      CACHE[cur.k] = {
        add: restAdd.map(function (p) { return p.title; }),
        gone: gone.map(function (p) { return p.title; }),
        ren: renamed
      };
    }
    return CACHE;
  }

  /* 日文页面主包把 app.locale 报成 'en'，只看它会把这行图例增量写成英文
     （「vs previous frame / 諸大名, 徳川氏 and 4 more appear」），所以先认 data-locale。 */
  function locale(app) {
    var d = (document.documentElement.getAttribute('data-locale') || '').toLowerCase();
    if (d === 'ja') return 'ja';
    if (d === 'zh-tw' || d === 'zh-hk' || d === 'zh-mo' || d === 'zh-hant' || d === 'hant') return 'zh-tw';
    if (d === 'zh' || d === 'zh-cn') return 'zh';
    if (d === 'en') return 'en';
    var l = (app && (app._effectiveRenderedLocale && app._effectiveRenderedLocale())) || (app && app.locale) || 'zh';
    if (l === 'en') return 'en';
    if (l === 'ja') return 'ja';
    if (l === 'zh-tw' || l === 'zh-hant' || l === 'hant') return 'zh-tw';
    return 'zh';
  }

  function tr(app, s) {
    try {
      if (app && typeof app.trTerm === 'function') return app.trTerm(s) || s;
    } catch (e) {}
    return s;
  }

  function keyOf(app, snap) {
    var ak = app && app.activeSnapKey;
    if (ak && app.snapshots && app.snapshots[ak] === snap) return ak;
    if (app && app.snapshots) {
      for (var k in app.snapshots) if (app.snapshots[k] === snap) return k;
    }
    return ak || '';
  }

  function render(app, snap) {
    var key = document.getElementById('map-key');
    if (!key || !snap) return;
    var old = document.getElementById('ni-ld');
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var k = keyOf(app, snap);
    var table = build(app);
    var d = table && table[k];
    if (!d) return;

    var L = T[locale(app)] || T.zh;
    if (d.first) {
      var fe = document.createElement('div');
      fe.id = 'ni-ld';
      fe.innerHTML = '<span class="ni-ld-tag">' + L.tag + '</span><span class="ni-ld-body">' + L.first +
        '</span><span class="ni-ld-sum">' + L.first + '</span>';
      key.appendChild(fe);
      return;
    }
    var isEn = L === T.en;
    var parts = [];
    /* 图例卡本身二十来条，这一行不能长；正文按两行截断，全文挂在 title 上 */
    var LIMIT = 2;
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var plain = [];

    function push(list, verb) {
      if (!list || !list.length) return;
      var names = list.slice(0, LIMIT).map(function (x) { return tr(app, x); });
      var head = '<b>' + esc(names.join(isEn ? ', ' : '、')) + '</b>';
      var tail = '';
      if (list.length > LIMIT) {
        /* 三种语言的 more 都读作「另有 n 家」，所以一律填「超出前两条的余数」；
           以前中文/日文填的是总数，于是「諸大名、徳川氏 等6家」和英文的 and 4 more 对不上。 */
        tail = L.more.replace('{n}', String(list.length - LIMIT));
        head += ' <i>' + tail + '</i>';
      }
      parts.push(head + ' ' + verb);
      plain.push((names.join(isEn ? ', ' : '、') + ' ' + (tail ? tail + ' ' : '') + verb).trim());
    }
    push(d.add, L.add);
    push(d.gone, L.gone);
    d.ren.slice(0, 1).forEach(function (pair) {
      var a = tr(app, pair[0]), z = tr(app, pair[1]);
      parts.push('<b>' + esc(a) + '</b> → <b>' + esc(z) + '</b>' + (isEn ? ' ' : '') + L.ren);
      plain.push(a + ' → ' + z + ' ' + L.ren);
    });

    var body = parts.length ? parts.join(isEn ? ', ' : '、') : L.same;
    var flat = parts.length ? plain.join(isEn ? ', ' : '、') : L.same;
    var sum = [];
    var sf = L.sum || '{v} {n}';
    function sumOf(verb, n) {
      return sf.replace('{v}', '<b>' + verb + '</b>').replace('{n}', String(n));
    }
    if (d.add.length) sum.push(sumOf(L.add, d.add.length));
    if (d.gone.length) sum.push(sumOf(L.gone, d.gone.length));
    if (d.ren.length) sum.push(sumOf(L.ren, d.ren.length));
    var el = document.createElement('div');
    el.id = 'ni-ld';
    el.innerHTML = '<span class="ni-ld-tag">' + L.tag + '</span>' +
      '<span class="ni-ld-body"' + (parts.length ? ' title="' + esc(L.tag + ' · ' + flat) + '"' : '') + '>' + body + '</span>' +
      '<span class="ni-ld-sum">' + (sum.length ? sum.join(isEn ? ', ' : '、') : L.same) + '</span>';
    key.appendChild(el);

    /* 图例这一下变高了：史事播报卡是按「图例底边」落位的，若它已经开着，
       会把新露出来的这行压住，把它顺下去。 */
    try { nudgeTheater(key); } catch (e) {}
  }

  function nudgeTheater(key) {
    var et = document.getElementById('ni-et');
    if (!et || et.getBoundingClientRect().height < 10) return; /* fixed 定位的元素 offsetParent 恒为 null，只能量高度 */
    if (window.innerWidth <= 960) return; /* 手机上播报卡贴地图底边，跟图例无关 */
    var kr = key.getBoundingClientRect();
    var er = et.getBoundingClientRect();
    if (er.top >= kr.bottom + 6) return;
    var top = Math.round(kr.bottom + 12);
    if (top + er.height > window.innerHeight - 90) return;
    et.style.top = top + 'px';
    et.style.bottom = 'auto';
  }

  function wrap(app) {
    if (!app || typeof app._renderLegendBox !== 'function' || app.__niLdWrapped) return !!app.__niLdWrapped;
    var orig = app._renderLegendBox;
    app._renderLegendBox = function (snap) {
      var r = orig.apply(this, arguments);
      try { render(this, snap); } catch (e) {}
      return r;
    };
    app.__niLdWrapped = 1;
    return true;
  }

  function kick(tries) {
    var app = window.atlasApp;
    if (!app) { if (tries > 0) setTimeout(function () { kick(tries - 1); }, 400); return; }
    css();
    if (!wrap(app)) { if (tries > 0) setTimeout(function () { kick(tries - 1); }, 400); return; }
    /* 首帧通常在本脚本之前已经画过，强制重画一次把这一行补进去 */
    try {
      var snap = (app.snapshots && app.activeSnapKey && app.snapshots[app.activeSnapKey]) || null;
      if (snap) { app._lastLegendSnap = null; app._renderLegendBox(snap); }
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { kick(6); });
  else kick(6);

  window.__NI_LEGEND_DELTA_RENDER__ = function () {
    css(); render(window.atlasApp, window.atlasApp && window.atlasApp.snapshots && window.atlasApp.activeSnapKey ? window.atlasApp.snapshots[window.atlasApp.activeSnapKey] : null);
  };
})();
