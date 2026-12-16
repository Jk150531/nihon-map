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
    /* sep：分句之间用分号，名字之间仍用顿号。原先两者都用「、」，
       「北朝（足利）、南朝（吉野） 登场、鎌倉幕府（残）、建武政権 归并」
       四个名字与两个动词混成一张平表，看不出哪个动词管哪几家。 */
    zh: { tag: '较上一帧', add: '登场', gone: '归并', ren: '改称', same: '无变化', more: '等{n}家', first: '起始帧', sum: '{v} {n} 家', sep: '；' },
    'zh-tw': { tag: '較上一幀', add: '登場', gone: '歸併', ren: '改稱', same: '無變化', more: '等{n}家', first: '起始幀', sum: '{v} {n} 家', sep: '；' },
    ja: { tag: '前の画面から', add: '登場', gone: '併合', ren: '改称', same: '変化なし', more: 'ほか{n}', first: '最初の画面', sum: '{v} {n}', sep: '／' },
    en: { tag: 'vs previous frame', add: 'appear', gone: 'absorbed', ren: 'renamed', same: 'no change', more: 'and {n} more', first: 'first frame', sum: '{n} {v}', sep: '; ',
           past: { add: 'new', gone: 'absorbed', ren: 'renamed' } }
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
  var STAGE = {};
  var DIFF = {};   /* 每帧差集留一份，补量时不必重算 */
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

  /* 三级降级：0 原名 → 1 去掉括号限定词（（足利）（残）这类）→ 2 每家只留一个名字。
     图例卡窄、两行封顶，宁可按序降级，也不要把名字断在「建…」中间。 */
  function render(app, snap) {
    var key = document.getElementById('map-key');
    if (!key || !snap) return;

    var k = keyOf(app, snap);
    var table = build(app);
    var d = table && table[k];
    if (!d) return;
    DIFF[k] = d;

    var old = document.getElementById('ni-ld');
    if (old && old.parentNode) old.parentNode.removeChild(old);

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
    var SEG = L.sep || (isEn ? '; ' : '；');
    var stage = STAGE[k] || 0;
    var LIMIT = stage >= 2 ? 1 : 2;
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var nm = function (x) {
      var s = tr(app, x);
      if (stage >= 1) s = s.replace(/[（(][^）)]*[）)]/g, '').replace(/\s+/g, ' ').trim();
      return s || String(x || '');
    };

    var parts = [], plain = [];
    function push(list, verb) {
      if (!list || !list.length) return;
      var names = list.slice(0, LIMIT).map(nm);
      var head = '<b>' + esc(names.join(isEn ? ', ' : '、')) + '</b>';
      var tail = '';
      if (list.length > LIMIT) {
        /* three 个语种的 more 都读作「另有 n 家」：填超出前 LIMIT 条的余数 */
        tail = L.more.replace('{n}', String(list.length - LIMIT));
        head += ' <i>' + tail + '</i>';
      }
      parts.push(head + ' ' + verb);
      plain.push((names.join(isEn ? ', ' : '、') + ' ' + (tail ? tail + ' ' : '') + verb).trim());
    }
    push(d.add, L.add);
    push(d.gone, L.gone);
    d.ren.slice(0, 1).forEach(function (pair) {
      var a = nm(pair[0]), z = nm(pair[1]);
      parts.push('<b>' + esc(a) + '</b> → <b>' + esc(z) + '</b>' + (isEn ? ' ' : '') + L.ren);
      plain.push(a + ' → ' + z + ' ' + L.ren);
    });

    var countsOnly = stage >= 3;
    var body = countsOnly ? '' : (parts.length ? parts.join(SEG) : L.same);
    var flat = parts.length ? plain.join(SEG) : L.same;
    var sum = [];
    var sf = L.sum || '{v} {n}';
    /* 计数式里英文要过去式：句子里的「and 5 more appear」成立，
       但「1 appear / 26 absorbed」并列时「1 appear」不成话，所以计数走 appeared/absorbed */
    function sumOf(verb, n) {
      var v = verb;
      if (isEn && L.past) v = verb === L.add ? L.past.add : verb === L.gone ? L.past.gone : L.past.ren;
      return sf.replace('{v}', '<b>' + v + '</b>').replace('{n}', String(n));
    }
    if (d.add.length) sum.push(sumOf(L.add, d.add.length));
    if (d.gone.length) sum.push(sumOf(L.gone, d.gone.length));
    if (d.ren.length) sum.push(sumOf(L.ren, d.ren.length));

    var el = document.createElement('div');
    el.id = 'ni-ld';
    el.innerHTML = '<span class="ni-ld-tag">' + L.tag + '</span>' +
      '<span class="ni-ld-body"' + (parts.length ? ' title="' + esc(L.tag + ' · ' + flat) + '"' : '') + (countsOnly ? ' style="display:none"' : '') + '>' + body + '</span>' +
      '<span class="ni-ld-sum"' + (countsOnly ? ' style="display:block"' : '') + '>' + (sum.length ? sum.join(SEG) : L.same) + '</span>';
    /* 只留计数时名字藏在悬停提示里，鼠标停一下还能看全 */
    if (countsOnly && flat) el.title = L.tag + ' · ' + flat;
    key.appendChild(el);

    /* 图例这一下变高了：史事播报卡是按「图例底边」落位的，若它已经开着，
       会把新露出来的这行压住，把它顺下去。 */
    try { nudgeTheater(key); } catch (e) {}

    /* 两行装不下就降一级重画。量的时机很要紧：线上字体与主包样式往往在首帧之后才到，
       只量一次 rAF 会漏判（v247 线上 en 1868 就是这样漏掉的），所以 rAF 之后再补两次定时量。 */
    ctx.app = app; ctx.snap = snap; ctx.key = k;
    if (stage < 3) {
      var check = function () { maybeDegrade(); };
      try { requestAnimationFrame(function () { requestAnimationFrame(check); }); } catch (e) { setTimeout(check, 30); }
      setTimeout(check, 400);
      setTimeout(check, 1600);
    }
  }

  /* 当前这一帧的上下文：降级与语言切换后的重画都要用它 */
  var ctx = { app: null, snap: null, key: null };

  function maybeDegrade() {
    if (!ctx.app || !ctx.key) return;
    var k = ctx.key, stage = STAGE[k] || 0;
    if (stage >= 3) return;
    var now = document.getElementById('ni-ld');
    if (!now) return;
    var bd = now.querySelector('.ni-ld-body');
    if (!bd || bd.offsetParent === null) return;
    if (bd.scrollHeight <= bd.clientHeight + 1) return;
    var d = DIFF[k];
    if (!d) return;
    if (!((d.add && d.add.length > 1) || (d.gone && d.gone.length > 1) || (d.ren && d.ren.length))) return;
    STAGE[k] = stage + 1;
    render(ctx.app, ctx.snap);
  }

  /* 语种是后面才落定的（首帧常先按静态 lang 画一遍），落定后这一行也得跟着换 */
  function watchLocale() {
    if (window.__niLdLocaleWatch) return;
    window.__niLdLocaleWatch = 1;
    try {
      var mo = new MutationObserver(function () {
        if (ctx.app && ctx.snap) { try { render(ctx.app, ctx.snap); } catch (e) {} }
      });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'data-locale'] });
    } catch (e) {}
  }

  /* 视口变窄会把已经装下的行重新挤爆，缩放后补量一次 */
  function watchResize() {
    if (window.__niLdResizeWatch) return;
    window.__niLdResizeWatch = 1;
    var t = 0;
    window.addEventListener('resize', function () {
      clearTimeout(t);
      t = setTimeout(function () { maybeDegrade(); }, 260);
    });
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
    watchLocale(); watchResize();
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
