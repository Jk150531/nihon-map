/* nihon_heian_phase_fix.js -- the Heian phase table had one extra entry.
 *
 * Symptom: ?year=1030 shows "Heian . Stage 2/4 (1016-1049)" but draws the Engi
 * (901-923) snapshot of provincial governors; every later phase is off by one,
 * so 1050-1179 draws the cloister government and 1180-1184 finally gets the
 * Genpei war.
 * Cause: PH.heian in the main bundle carries an extra {until:1016} entry, while
 * only three Heian snapshots exist (900 / 1050 / 1180). The table should be
 * 1050 / 1180 / 1185.
 * Fix: once DYNASTY_DATA is up, replace heian.phases with the three-phase table
 * so each window contains the year its snapshot draws. In-memory only: no new
 * request, no change to the bundle.
 */
(function () {
  'use strict';
  if (window.__NIHON_HEIAN_FIX__) return;
  window.__NIHON_HEIAN_FIX__ = 1;
  var P = [{until:1050,snap:'s_heian_900',overview:'\u5ef6\u559c \u00b7 \u56fd\u53f8\u53d7\u9886\u5236'},{until:1180,snap:'s_heian_1050',overview:'\u9662\u653f \u00b7 \u5965\u5dde\u85e4\u539f\u6c0f\u636e\u5e73\u6cc9'},{until:1185,snap:'s_heian_1180',overview:'\u6e90\u5e73\u4e89\u4e71 \u00b7 \u6cbb\u627f\u5bff\u6c38\uff08\u5e73\u5bb6\u56db\u5341\u4e94\u56fd\uff0f\u6e90\u6c0f\u5341\u56db\u56fd\uff09'}];
  function hp() {
    var d = window.DYNASTY_DATA;
    if (!d || !d.length) return false;
    for (var i = 0; i < d.length; i++) {
      var x = d[i];
      if (!x || x.key !== 'heian' || !x.phases) continue;
      var g = x.phases.map(function (q) { return q.until; }).join(',');
      if (g === '1050,1180,1185') return true;
      if (g !== '1016,1050,1180,1185') return false;
      x.phases = P.map(function (q) { return { until: q.until, snap: q.snap, overview: q.overview }; });
      window.__NIHON_HEIAN_STATE__ = 'patched';
      return true;
    }
    return false;
  }
  if (hp()) return;
  var n = 0, iv = setInterval(function () { n++; if (hp() || n > 250) clearInterval(iv); }, 30);
  setTimeout(function () { clearInterval(iv); }, 9000);
})();

/* ──────────────────────────────────────────────────────────────
   nihon_clan_palette v3（原独立文件从未被 index.html 引入，这里并入已加载文件）
   口径：统一王朝单色，割据期才分势力 ——
   · 江户四帧 1603/1700/1780/1840：整帧幕府单色（#1E4433）
   · 幕末 1868（s_nihon_1868）：按藩分色，沿用家紋色表
   · 明治三帧 ATLAS_MEIJI47：主政权单色（#2F5A78），县界 prefecture 图层不染
   · 战国按大名领、南北朝按势力，沿用家紋色表
   ────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  if (window.__NIHON_CLAN_PALETTE_V3__) return;
  window.__NIHON_CLAN_PALETTE_V3__ = 1;

  var EDO_SHOGUN = "#1E4433";
  var MEIJI = "#2F5A78";
  var UNIFIED = {
    "s_nihon_1603": EDO_SHOGUN,
    "s_nihon_1700": EDO_SHOGUN,
    "s_nihon_1780": EDO_SHOGUN,
    "s_nihon_1840": EDO_SHOGUN
  };

  var C = {
    "細川氏": "#2E5FA8", "山名氏": "#6E6478", "大内氏": "#C94F26", "尼子氏": "#1A7F8C",
    "六角氏": "#6B3FA0", "土岐氏": "#B0528F", "斯波氏": "#8A6A3C", "斯波・畠山": "#8A6A3C",
    "畠山氏": "#16886F", "上杉氏": "#4A9A46", "長尾氏（上杉）": "#4A9A46", "武田氏": "#8C1631",
    "今川氏": "#8D93D2", "北条氏（後北条）": "#33322F", "朝倉氏": "#D3B33C", "朝倉氏（残）": "#D3B33C",
    "島津氏": "#103C5E", "大友氏": "#E88E4A", "伊達氏": "#20566B", "毛利氏": "#A8456A",
    "三好氏": "#7A6B4A", "長宗我部氏": "#8FAE2E", "織田氏": "#B07A18", "織田氏（残）": "#B07A18",
    "豊臣政権": "#E8CE72", "羽柴氏": "#E8CE72", "徳川氏": "#1B5E33", "本願寺": "#8E5C9E",
    "浅井氏": "#6E9440", "赤松氏": "#5A8A50",
    "平家": "#A83430", "源氏": "#45539E", "奥州藤原氏": "#8E5C9E", "鎌倉幕府": "#2F7346",
    "鎌倉幕府（残）": "#2F7346", "室町幕府": "#3F6EA0", "建武政権": "#8A7A34",
    "北朝（足利）": "#3F5F9E", "南朝（吉野）": "#B8363F", "元（征東行省）": "#7C7A92",
    "大和朝廷": "#7A5A2E", "大和朝廷（倭王）": "#7A5A2E", "大和朝廷（邪馬台）": "#7A5A2E",
    "朝廷（国司）": "#7A5A2E", "朝廷（院政）": "#7A5A2E", "国造諸国": "#B7A277", "諸国国造": "#B7A277",
    "吉備": "#2E8A6E", "出雲": "#40639E", "毛野": "#8C5AA0", "筑紫": "#C87950", "筑紫国造": "#C87950",
    "隼人": "#9E4453", "大日本帝国": "#2F5A78", "大日本帝国（廃藩置県）": "#2F5A78",
    "明治政府（府県）": "#7A6A52", "明治政府（府藩県三治）": "#7A6A52", "府県": "#7A6A52",
    "府県（三府七十二県）": "#7A6A52",
    "諸大名": "#C2B69C", "蝦夷": "#94999B", "松前蝦夷": "#94999B", "北海道庁": "#94999B",
    "開拓使": "#94999B", "開拓使（蝦夷地）": "#94999B", "琉球": "#74A8C0", "琉球藩": "#74A8C0",
    "沖縄県": "#74A8C0",
    "江戸幕府": "#1E4433", "旧幕府・天領": "#6E6A60", "御三家": "#4E9A5A", "前田加賀": "#C9707F",
    "越前松平": "#2B6B3E", "島津薩摩": "#103C5E", "毛利長州": "#A8456A", "浅野広島": "#6F8FB8",
    "細川熊本": "#2E5FA8", "黒田福岡": "#6B4298", "鍋島佐賀": "#D0752E", "池田鳥取": "#7A4530",
    "池田岡山": "#BF9A3A", "佐竹秋田": "#A8B23C", "南部盛岡": "#3E8296", "上杉米沢": "#6CBE6A",
    "蒲生会津": "#B85AA8", "藤堂津": "#3E9484", "蜂須賀徳島": "#6E5A30", "山内土佐": "#CBE3A6",
    "堀尾出雲": "#8578A8", "伊予諸藩": "#9C8C6E", "宗対馬": "#6A4A6E", "諸藩": "#CFC3AC",
    "諸藩・新政府": "#CFC3AC"
  };

  function darker(hex, k) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.round(((n >> 16) & 255) * k);
    var g = Math.round(((n >> 8) & 255) * k);
    var b = Math.round((n & 255) * k);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  /* 单帧着色：数据落库、绘制之前就能单独调用（Proxy set 陷阱里用的就是它） */
  function colorSnap(k, s) {
    if (!s || !s.polities) return 0;
    var uni = UNIFIED[k], hit = 0;
    s.polities.forEach(function (p) {
      if (uni) {
        if (p.tint === uni) return;
        p.tint = uni;
        p.stroke = darker(uni, 0.55);
        hit++;
        return;
      }
      var c = C[p.title];
      if (!c || p.tint === c) return;
      p.tint = c;
      p.stroke = darker(c, 0.55);
      hit++;
    });
    return hit;
  }

  function colorMeiji(s) {
    if (!s || !s.p) return 0;
    var hit = 0;
    s.p.forEach(function (p) {
      if (p.category === "prefecture") return;
      if (p.tint === MEIJI) return;
      p.tint = MEIJI;
      p.stroke = darker(MEIJI, 0.55);
      hit++;
    });
    return hit;
  }

  function apply() {
    var S = window.ATLAS_SNAPSHOTS || {};
    var snapHit = 0, hit = 0;
    Object.keys(S).forEach(function (k) {
      var h = colorSnap(k, S[k]);
      hit += h; snapHit += h;
    });

    var M = window.ATLAS_MEIJI47 || {};
    Object.keys(M).forEach(function (k) {
      hit += colorMeiji(M[k]);
    });

    window.__NIHON_PALETTE_APPLY__ = apply;
    window.__NIHON_PALETTE_COLOR_SNAP__ = colorSnap;
    window.__NIHON_CLAN_PALETTE__ = hit;
    window.__NIHON_CLAN_PALETTE_SNAP__ = snapHit;
    window.__NIHON_CLAN_PALETTE__TABLE = C;
    window.__NIHON_CLAN_PALETTE__UNIFIED = UNIFIED;
    return snapHit;
  }

  /* ── 数据落库即着色（消除"先画多色再覆盖"）──
     快照是 `window.ATLAS_SNAPSHOTS = window.ATLAS_SNAPSHOTS || {}` 之后逐键塞进去的
     （snapg_nihon.js: ATLAS_SNAPSHOTS[k] = {...}），所以给存储挂 Proxy：set 陷阱里先把
     这帧的 polities 染好再放手，第一次绘制拿到的就是统一/势力色，不存在闪彩。 */
  function proxyStore(key, colorOne) {
    var cur = window[key];
    if (cur && cur.__nihonPaletteStore) return;
    var base = cur || {};
    var store;
    try {
      store = new Proxy(base, {
        set: function (t, k, v) {
          t[k] = v;
          try { if (v && typeof v === 'object') colorOne(k, v); } catch (e) {}
          return true;
        },
        /* 只嗅 set 不够：快照常常是先塞一个空壳对象、polities 之后再 push 进去，
           那一刻 set 看到的是空数据。读的时候再补一次（幂等，同色不计）。 */
        get: function (t, k) {
          var v = t[k];
          try { if (v && typeof v === 'object') colorOne(k, v); } catch (e) {}
          return v;
        }
      });
    } catch (e) {
      return;
    }
    try { Object.defineProperty(store, '__nihonPaletteStore', { value: 1 }); } catch (e) {}
    try {
      Object.defineProperty(window, key, {
        configurable: true,
        get: function () { return store; },
        set: function (v) {
          if (v === store) return;
          if (!v || typeof v !== 'object') return;
          Object.keys(v).forEach(function (k2) { try { colorOne(k2, v[k2]); } catch (e) {} });
          for (var k2 in v) if (Object.prototype.hasOwnProperty.call(v, k2)) store[k2] = v[k2];
        }
      });
      if (cur && typeof cur === 'object') {
        Object.keys(cur).forEach(function (k2) { try { colorOne(k2, store[k2]); } catch (e) {} });
      }
    } catch (e) {}
  }
  proxyStore('ATLAS_SNAPSHOTS', colorSnap);
  proxyStore('ATLAS_MEIJI47', function (k, v) { return colorMeiji(v); });

  function repaint() {
    try {
      var app = window.atlasApp;
      if (app && typeof app.render === "function") app.render();
      else window.dispatchEvent(new Event("atlas:frame"));
    } catch (e) {}
  }

  var n = 0;
  function tick() {
    n++;
    var got = apply();
    if (got) { repaint(); return true; }
    return false;
  }
  if (!tick()) {
    var iv = setInterval(function () {
      if (tick() || n > 80) clearInterval(iv);
    }, 250);
    setTimeout(function () { clearInterval(iv); }, 24000);
  }
  /* 切时代后数据可能重建，重跑一次即可（幂等，已同色则不计） */
  window.addEventListener("atlas:frame", function () {
    setTimeout(function () { if (apply()) repaint(); }, 60);
  });
})();

/* ──────────────────────────────────────────────────────────────
   首帧前置（preempt）：把配色在"画之前"套上，而不是画完再覆盖。
   为什么：原来的做法是数据就绪后 apply() + repaint()，也就是**先按原始家紋色画出多色版、
   再整帧重绘成单色**。首访或 SW 换桶后要重拉十来个文件，这个窗口能拖到十几秒，
   看起来就是"1700 帧先闪一下彩色"。
   做法：包住 app 的绘帧入口 `_renderPolitiesAndPrefectures`（以及 `render` / `_renderPolities`），
   调用原函数之前先 apply() 一次（幂等、同色不计），首帧出来就是统一的势力色。
   `window.atlasApp` 是启动时赋值的，用 setter 接住赋值立刻包；另有 60ms 轮询兜底前 6 秒。
   ────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  if (window.__NIHON_PALETTE_PREEMPT__) return;
  var ap = window.__NIHON_PALETTE_APPLY__;
  var cs = window.__NIHON_PALETTE_COLOR_SNAP__;
  if (typeof ap !== 'function' || typeof cs !== 'function') return;
  window.__NIHON_PALETTE_PREEMPT__ = 1;

  var HOOKS = ['_renderPolitiesAndPrefectures', 'render', '_renderPolities'];

  function patch(app) {
    if (!app || app.__nihonPalettePatched) return false;
    var any = false;
    HOOKS.forEach(function (k) {
      var f = app[k];
      if (typeof f !== 'function' || f.__nihonWrapped) return;
      var w = function (snapKey, data) {
        /* 直接给"这一帧"着色：绘帧入口收到的 (snapKey, data) 就是要画的快照，
           不依赖全局存储怎么塞进来的，首帧就是统一/势力色。 */
        try {
          if (typeof snapKey === 'string' && data) cs(snapKey, data);
          ap();
        } catch (e) {}
        return f.apply(app, arguments);
      };
      w.__nihonWrapped = 1;
      try { app[k] = w; any = true; } catch (e) {}
    });
    if (any) {
      app.__nihonPalettePatched = 1;
      window.__NIHON_PALETTE_PREEMPT_OK__ = 1;
    }
    return any;
  }

  patch(window.atlasApp);
  try {
    var cur = window.atlasApp;
    Object.defineProperty(window, 'atlasApp', {
      configurable: true,
      get: function () { return cur; },
      set: function (v) { cur = v; patch(v); }
    });
  } catch (e) {}

  var n = 0, iv = setInterval(function () {
    if (patch(window.atlasApp) || ++n > 100) clearInterval(iv);
  }, 60);
  window.addEventListener('atlas:frame', function () { patch(window.atlasApp); });

  /* ── DOM 兜底：谁画的都管得着 ──
     有时候首帧不是走上面任何一个入口画出来的（app 构造期自己画一遍，
     或从自己的 snapshots 副本画），钩子挂不上。MutationObserver 的回调在
     **下一次绘制之前**执行，所以在这里把 fill 改对，用户根本看不到中间色。
     做法：拿 DOM 上 path 的 data-polity-title 去匹配"已染好色的快照"，
     命中就按快照的 tint/stroke 写回；标题集合最匹配的那一帧即当前帧。 */
  var fixing = false;
  function fixFills() {
    if (fixing) return 0;
    var S = window.ATLAS_SNAPSHOTS || {};
    var ps = document.querySelectorAll('#grp-polities path.polity-shape');
    if (!ps.length) return 0;
    var keys = Object.keys(S), best = null, bestScore = -1;
    keys.forEach(function (k) {
      var s = S[k];              /* 读经代理，取到的已是染好色的 */
      if (!s || !s.polities || !s.polities.length) return;
      var m = {};
      for (var i = 0; i < s.polities.length; i++) m[s.polities[i].title] = s.polities[i];
      var sc = 0;
      for (var j = 0; j < ps.length; j++) if (m[ps[j].getAttribute('data-polity-title')]) sc++;
      if (sc > bestScore) { bestScore = sc; best = m; }
    });
    if (!best || bestScore <= 0) return 0;
    fixing = true;
    var hit = 0;
    for (var j2 = 0; j2 < ps.length; j2++) {
      var el = ps[j2], p = best[el.getAttribute('data-polity-title')];
      if (!p || !p.tint) continue;
      if (el.getAttribute('fill') !== p.tint) { el.setAttribute('fill', p.tint); hit++; }
      if (p.stroke && el.getAttribute('stroke') !== p.stroke) el.setAttribute('stroke', p.stroke);
    }
    fixing = false;
    return hit;
  }
  function watchPolities() {
    var g = document.getElementById('grp-polities');
    if (!g) return false;
    if (g.__nihonPaletteMO) return true;
    try {
      var mo = new MutationObserver(function () {
        try { if (fixFills()) window.__NIHON_PALETTE_DOMFIX__ = (window.__NIHON_PALETTE_DOMFIX__ || 0) + 1; } catch (e) {}
      });
      mo.observe(g, { childList: true, subtree: true, attributes: true, attributeFilter: ['fill'] });
      g.__nihonPaletteMO = mo;
    } catch (e) { return false; }
    try { fixFills(); } catch (e) {}
    return true;
  }
  if (!watchPolities()) {
    var w0 = 0, wv = setInterval(function () { if (watchPolities() || ++w0 > 120) clearInterval(wv); }, 50);
    setTimeout(function () { clearInterval(wv); }, 12000);
  }
})();
