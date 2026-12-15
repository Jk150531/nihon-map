/* 日本站 v162 · 英文界面：搜索下拉里的史事标题不再夹中文（ms3）
   se1 只翻地名与副行，主名剩下的 `应仁之乱` 这类是 milestone.headline，
   由主包直接拼进候选条目，绕过所有译名入口。
   me1（nihon_milestone_en.js）在 en 下已经逐条写好了 milestone.headlineEn，
   126/126 全覆盖，所以这里不另抄一张表：直接从 DYNASTY_DATA 反查，
   me1 以后加词条这里自动跟着走，两处不会不同步。
   只碰 #map-search-results 的 .sr-main / .sr-sub 尾巴 / .sr-tag，只在英文界面动手；
   把本补丁写进去的文本按记录还原，避免 ja/zh 冷启动先渲染一帧英文再切语言
   时留下中英混排。表最多每秒重建一次，128 条循环，开销可以忽略。 */
(function () {
  'use strict';
  if (window.__NIHON_SEARCH_MS_EN__) return;
  window.__NIHON_SEARCH_MS_EN__ = true;

  function isEn() {
    return (document.documentElement.getAttribute('data-locale') || '').indexOf('en') === 0;
  }
  function cjk(s) {
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c >= 0x2e80 && c <= 0x9fff) return true;
    }
    return false;
  }
  function norm(s) {
    var x = String(s || ''), t = '';
    for (var i = 0; i < x.length; i++) {
      var c = x.charCodeAt(i);
      if (c === 32 || c === 9 || c === 10 || c === 13 || c === 12288) continue;
      t += x.charAt(i);
    }
    return t;
  }

  /* 候选条目右侧的类型标签（.sr-tag）。主包按 data-bucket 拼「时代 · 类型」，
     时代缺失时回落成中文「史事 · 补」（126 条里只有跨代补录的那 6 条会这样），
     实测 en 下全表只有这一种中文标签，其余都是 Sengoku · Event 这种。 */
  var TAGS = {
    '史事·补': 'Event · Extra',
    '史事·補': 'Event · Extra'
  };

  /* 史事数据里的 site 字段（要地名）。58 个取值里 trTerm / PLACE 已经盖住 54 个，
     剩下这 4 条（含并写「関ヶ原 · 大坂城」「鹿児島 · 平戸」）在英文界面里裸奔：
     搜索下拉的副行 1570 CE · 姉川、以及地标条目自己的主名。 */
  var SITE = {
    '姉川': 'Anegawa',
    '姊川': 'Anegawa',
    '長島': 'Nagashima',
    '长岛': 'Nagashima',
    '関ヶ原': 'Sekigahara',
    '关原': 'Sekigahara',
    '大坂城': 'Osaka Castle',
    '大阪城': 'Osaka Castle',
    '鹿児島': 'Kagoshima',
    '鹿儿岛': 'Kagoshima',
    '平戸': 'Hirado',
    '平户': 'Hirado'
  };
  function siteTr(str) {
    var parts = String(str || '').split(' · '), hit = 0, out = [], i, v;
    for (i = 0; i < parts.length; i++) {
      v = SITE[norm(parts[i])];
      if (v) { out.push(v); hit++; } else out.push(parts[i]);
    }
    return hit ? out.join(' · ') : null;
  }

  var MS = null, MS_AT = 0;
  function msMap() {
    var now = Date.now();
    if (MS && now - MS_AT < 1000) return MS;
    var D = window.DYNASTY_DATA;
    if (!D) return MS;
    var m = {}, k, i, arr, x;
    for (k in D) {
      arr = (D[k] && D[k].milestones) || [];
      for (i = 0; i < arr.length; i++) {
        x = arr[i];
        if (x && x.headline && x.headlineEn && !cjk(x.headlineEn)) m[norm(x.headline)] = x.headlineEn;
      }
    }
    MS = m;
    MS_AT = now;
    return m;
  }

  function restoreAll() {
    var ul = document.getElementById('map-search-results');
    if (!ul || !ul.querySelectorAll) return 0;
    var nodes = ul.querySelectorAll('.sr-main,.sr-sub,.sr-tag'), n = 0;
    for (var i = 0; i < nodes.length; i++) {
      var nd = nodes[i];
      if (nd.__msMine !== undefined && nd.textContent === nd.__msMine && nd.__msOrig !== undefined) {
        nd.textContent = nd.__msOrig;
        nd.__msMine = undefined;
        nd.__msOrig = undefined;
        n++;
      }
    }
    return n;
  }

  function apply() {
    if (!isEn()) { restoreAll(); return 0; }
    var ul = document.getElementById('map-search-results');
    if (!ul) return 0;
    var M = msMap();
    if (!M) return 0;
    var n = 0, lis = ul.children, i, li, m, cur, en;
    for (i = 0; i < lis.length; i++) {
      li = lis[i];
      if (!li.querySelector) continue;
      m = li.querySelector('.sr-main');
      if (!m) continue;
      cur = m.textContent || '';
      if (!cjk(cur)) continue;
      en = M[norm(cur)] || siteTr(cur);
      if (!en || en === cur) continue;
      if (m.__msMine === undefined || cur !== m.__msMine) m.__msOrig = cur;
      m.textContent = en;
      m.__msMine = en;
      n++;
    }
    var subs = ul.querySelectorAll('.sr-sub'), q, sb, st, cut, stail, str2;
    for (q = 0; q < subs.length; q++) {
      sb = subs[q];
      st = sb.textContent || '';
      if (!cjk(st)) continue;
      cut = st.indexOf(' CE · ');
      if (cut < 0) continue;
      str2 = siteTr(st.slice(cut + 6));
      if (!str2) continue;
      stail = st.slice(0, cut + 6) + str2;
      if (sb.__msMine === undefined || st !== sb.__msMine) sb.__msOrig = st;
      sb.textContent = stail;
      sb.__msMine = stail;
      n++;
    }
    var tags = ul.querySelectorAll('.sr-tag'), j, tg, tt, tv;
    for (j = 0; j < tags.length; j++) {
      tg = tags[j];
      tt = tg.textContent || '';
      if (!cjk(tt)) continue;
      tv = TAGS[norm(tt)];
      if (!tv) continue;
      if (tg.__msMine === undefined || tt !== tg.__msMine) tg.__msOrig = tt;
      tg.textContent = tv;
      tg.__msMine = tv;
      n++;
    }
    return n;
  }

  var ul = null;
  function watch() {
    var el = document.getElementById('map-search-results');
    if (!el || el === ul) return !!el;
    ul = el;
    try {
      new MutationObserver(function () { apply(); })
        .observe(el, { childList: true, subtree: true, characterData: true });
    } catch (e) {}
    apply();
    return true;
  }

  var tries = 0;
  var iv = setInterval(function () {
    tries++;
    watch();
    apply();
    if (tries > 2400) clearInterval(iv);
  }, 150);

  try {
    new MutationObserver(function () { watch(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-locale', 'lang'] });
  } catch (e) {}
  watch();
  window.__NIHON_SEARCH_MS_EN_APPLY__ = apply;
})();
