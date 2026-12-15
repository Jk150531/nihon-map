/* 日本站 v162 · 英文界面：搜索下拉里的史事标题不再夹中文（ms2）
   se1 只翻地名与副行，主名剩下的 `应仁之乱` 这类是 milestone.headline，
   由主包直接拼进候选条目，绕过所有译名入口。
   me1（nihon_milestone_en.js）在 en 下已经逐条写好了 milestone.headlineEn，
   126/126 全覆盖，所以这里不另抄一张表：直接从 DYNASTY_DATA 反查，
   me1 以后加词条这里自动跟着走，两处不会不同步。
   只碰 #map-search-results 的 .sr-main，只在英文界面动手；离开英文界面时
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
    var nodes = ul.querySelectorAll('.sr-main'), n = 0;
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
      en = M[norm(cur)];
      if (!en || en === cur) continue;
      if (m.__msMine === undefined || cur !== m.__msMine) m.__msOrig = cur;
      m.textContent = en;
      m.__msMine = en;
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
