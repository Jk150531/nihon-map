/* nihon_hant.js — 繁/简互换（v4 · ht4）
 *
 * 背景：应用包（n29_app.gz.js）本身支持 locale="zh-tw"（内置 _ensureZhHant / applyLocale 分支），
 * 但包内联的语言补丁把繁简副药丸永久隐藏、并把 zh-tw 一律折成 zh。
 * 包已 gzip+base64 打包、无法逐字 patch，因此这里从外层接管：
 *   ① 自建一颗「繁/简」药丸（不碰被隐藏的原生按钮，避免与其 1.4s 一次的 hideHant 打架）；
 *   ② 语言菜单补一条「繁體中文」；
 *   ③ 切换时直接驱动 atlasApp：locale → 懒加载 js/zh_hant.js → applyLocale；
 *   ④ 选择记在 localStorage，包内把 ?lang 删掉后刷新也能保持繁体。
 * v2（ht2）补首访：包在 boot 后 0.5 秒内就把 ?lang=zh-tw 改写成 ?lang=zh，等我们的
 *   tick 跑起来时「用户想读繁体」这条线索已经没了，于是繁体读者首访只看到简体。
 *   现在在脚本求值的那一刻先把语言意图存下来（BOOT_LANG），并承认 navigator.language
 *   的 zh-TW / zh-HK / zh-Hant —— 繁体系统的人默认就该读到繁体；用户手动点过「简」
 *   会写一个 '0' 记住，之后不再往回抢。
 * v3（ht3）补第二处缺口：人物小传、史事列表、点地溯源卡、地图势力名都是 applyLocale
 *   之后由渲染循环/每秒 keepBio 重建的，只在切换那一刻转一遍会留下「朝仓义景」「长篠之戰」
 *   这种半简半繁。现在对五个热区补扫（每 tick）并挂 MutationObserver 跟随重建；
 *   离开繁体时用 toHans 反向回滚，避免简体界面里残留繁体字。
 */
(function () {
  'use strict';
  if (window.__NI_HANT__) return;
  window.__NI_HANT__ = true;

  var PILL_ID = 'ni-hant-pill';
  var LBL_ID = 'ni-hant-lbl';
  var CONV_SRC = 'js/zh_hant.js?v=vHant';
  var LS_KEY = 'ni-hant-tw';
  var loading = null;
  /* 脚本执行这一刻的语言意图：此后包会把 ?lang 改写掉，晚了就抓不到 */
  var BOOT_LANG = (function () {
    if (typeof window.__NI_BOOT_LANG__ === 'string') return window.__NI_BOOT_LANG__;
    try { return new URLSearchParams(location.search).get('lang') || ''; } catch (e) { return ''; }
  })();
  var NAV_HANT = (function () {
    try {
      var raw = (navigator.languages && navigator.languages[0]) || navigator.language || '';
      return /^zh-(tw|hk|mo|hant)/i.test(raw);
    } catch (e) { return false; }
  })();

  function app() { return window.atlasApp; }
  function loc() { return document.documentElement.getAttribute('data-locale') || 'zh'; }
  function urlLang() {
    try { return new URLSearchParams(location.search).get('lang') || ''; } catch (e) { return ''; }
  }
  function stored(mode) {
    /* '1' 明确要繁体；'0' 明确不要（点过简体），两者都压过系统语言 */
    try { localStorage.setItem(LS_KEY, mode === 'zh-tw' ? '1' : '0'); } catch (e) {}
  }
  function choice() {
    try { return localStorage.getItem(LS_KEY); } catch (e) { return null; }
  }
  function wantHant() {
    var c = choice();
    if (c === '1') return true;
    if (c === '0') return false;
    if (urlLang() === 'zh-tw' || BOOT_LANG === 'zh-tw') return true;
    if (NAV_HANT && (loc() === 'zh' || loc() === 'zh-tw')) return true;
    return false;
  }

  /* ---------- ① 转换器（懒加载，不拖首屏） ---------- */
  function ensureConv() {
    if (window.ZH_HANT_CONV) return Promise.resolve(window.ZH_HANT_CONV);
    if (loading) return loading;
    loading = new Promise(function (res) {
      var s = document.createElement('script');
      s.src = CONV_SRC;
      s.async = true;
      s.onload = function () { res(window.ZH_HANT_CONV || null); };
      s.onerror = function () { loading = null; res(null); };
      (document.head || document.documentElement).appendChild(s);
    });
    return loading;
  }

  /* ---------- ③ 切换 ---------- */
  function applyMode(mode) {
    var a = app();
    if (!a || typeof a.applyLocale !== 'function') return false;
    stored(mode);
    var go = function () {
      a.locale = mode;
      try { a.applyLocale(); } catch (e) {}
      var de = document.documentElement;
      de.setAttribute('data-locale', mode);
      de.lang = mode === 'zh-tw' ? 'zh-TW' : 'zh-CN';
      try {
        var u = new URL(location.href);
        u.searchParams.set('lang', mode === 'zh-tw' ? 'zh-tw' : 'zh');
        history.replaceState(history.state || null, '', u.toString());
      } catch (e2) {}
      paint();
    };
    if (mode === 'zh-tw') { ensureConv().then(go); }
    else { go(); }
    return true;
  }

  /* ---------- ① 药丸 ---------- */
  function makePill() {
    var group = document.querySelector('.locale-pill-group');
    if (!group) return null;
    var p = document.getElementById(PILL_ID);
    if (!p) {
      p = document.createElement('button');
      p.id = PILL_ID;
      p.type = 'button';
      p.className = 'action-btn subtle locale-switch locale-pill-left';
      var sp = document.createElement('span');
      sp.id = LBL_ID;
      sp.textContent = '繁';
      p.appendChild(sp);
      p.style.setProperty('padding-right', '6px', 'important');
      group.insertBefore(p, group.firstChild);
      p.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        applyMode(loc() === 'zh-tw' ? 'zh' : 'zh-tw');
      }, true);
    }
    return p;
  }

  function paint() {
    var p = makePill();
    if (!p) return;
    var l = loc();
    var show = l === 'zh' || l === 'zh-tw';
    var main = document.getElementById('act-locale');
    if (show) {
      if (p.style.display === 'none') p.style.display = '';
      var lbl = document.getElementById(LBL_ID);
      var want = l === 'zh-tw' ? '简' : '繁';
      if (lbl && lbl.textContent !== want) lbl.textContent = want;
      var tip = l === 'zh-tw' ? '切换至简体中文' : '切換至繁體中文';
      if (p.title !== tip) { p.title = tip; p.setAttribute('aria-label', tip); }
      /* 与主药丸拼成一枚双段胶囊（包内给的 locale-single 是单颗样式，就地覆盖） */
      if (main) {
        main.style.setProperty('border-radius', '0 999px 999px 0', 'important');
        main.style.setProperty('padding-left', '8.5px', 'important');
        main.style.setProperty('border-left', '1px solid rgba(43,38,34,.12)', 'important');
      }
    } else {
      if (p.style.display !== 'none') p.style.display = 'none';
      if (main) {
        main.style.removeProperty('border-radius');
        main.style.removeProperty('padding-left');
        main.style.removeProperty('border-left');
      }
    }
  }

  /* ---------- ② 菜单补一项 ---------- */
  function decorateMenu() {
    var m = document.getElementById('locale-menu');
    if (!m || m.querySelector('[data-ni-hant]')) return;
    var row = document.createElement('button');
    row.type = 'button';
    row.className = 'locale-item' + (loc() === 'zh-tw' ? ' is-active' : '');
    row.setAttribute('data-ni-hant', '1');
    var n = document.createElement('span');
    n.className = 'li-name';
    n.textContent = '繁體中文';
    row.appendChild(n);
    row.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      applyMode('zh-tw');
      if (m.parentNode) m.remove();
    }, true);
    m.appendChild(row);
  }

  /* 有些热区是被渲染循环/每分钟重建的：地图势力标签（#grp-label-top）逐帧重写，
     人物小传（#bio-section）被 polish 的 keepBio 每秒重建回简体。对这两类只能挂
     MutationObserver 跟着改；自身写入会再触发一次回调，靠 busy 标记 + 幂等比较收敛。 */
  var OBS = [];
  var WATCH = ['#grp-label-top', '#bio-section', '#genealogy-card', '#milestone-list', '#map-key', '#src-sheet'];
  function watchHot(on) {
    var i;
    if (!on) {
      for (i = 0; i < OBS.length; i++) { try { OBS[i].disconnect(); } catch (e) {} }
      OBS = [];
      return;
    }
    if (OBS.length || !window.MutationObserver) return;
    var C = window.ZH_HANT_CONV, rx = s2tRx();
    if (!C || !rx) return;
    for (i = 0; i < WATCH.length; i++) {
      var g = null;
      try { g = document.querySelector(WATCH[i]); } catch (e) { g = null; }
      if (!g) continue;
      (function (root) {
        var busy = false;
        var mo = new MutationObserver(function () {
          if (busy) return;
          busy = true;
          try {
            var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
            while ((n = w.nextNode())) {
              var v = n.nodeValue;
              if (!v || !rx.test(v)) continue;
              var nv = C.toHant(v);
              if (nv !== v) n.nodeValue = nv;
            }
          } catch (e) {} finally { busy = false; }
        });
        mo.observe(root, { childList: true, characterData: true, subtree: true });
        OBS.push(mo);
      })(g);
    }
  }

  /* ---------- ④ 补转：applyLocale 之后才写进 DOM 的文本 ----------
     人物小传、史事列表、点地溯源卡都是换年/换语言时整段重建的，重建后的文字是简体
     （数据源就是简体），转换器只在切换那一刻跑过一次，于是繁体界面里会出现
     「朝仓义景」「织田信长」这种半简半繁的段落。这里在 tick 里补扫几个热区。 */
  var S2T_RX = null;
  function s2tRx() {
    if (S2T_RX || !window.ZH_HANT_CONV || !window.ZH_HANT_CONV.CHAR_S2T) return S2T_RX;
    var ks = Object.keys(window.ZH_HANT_CONV.CHAR_S2T).filter(function (c) {
      return /[\u3400-\u9fff]/.test(c);
    });
    if (ks.length) { try { S2T_RX = new RegExp('[' + ks.join('') + ']'); } catch (e) { S2T_RX = null; } }
    return S2T_RX;
  }
  var HOT = ['#bio-section', '#milestone-list', '#genealogy-card', '#map-key', '#ev-card', '.ev-card', '#scrubber-dock',
            '#src-sheet']; /* v4：原文面板的正文是开面板那刻注入的，不在热区就一直停在简体 */
  /* SVG 地图标签（港町名、势力名）节点多，单独低频率扫，避免每 tick 全量走一遍 */
  var HOT_SLOW = ['svg#atlas-svg'];
  var slowTick = 0;
  function convIn(sel, rx, C) {
    var el = null;
    try { el = document.querySelector(sel); } catch (e) { el = null; }
    if (!el) return;
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      var v = n.nodeValue;
      if (!v || !rx.test(v)) continue;
      var nv = C.toHant(v);
      if (nv !== v) n.nodeValue = nv;
    }
  }
  function convHot() {
    var C = window.ZH_HANT_CONV;
    if (!C || typeof C.toHant !== 'function') return;
    var rx = s2tRx();
    if (!rx) return;
    slowTick++;
    var i;
    for (i = 0; i < HOT_SLOW.length; i++) {
      if (slowTick % 6 === 1) convIn(HOT_SLOW[i], rx, C);
    }
    for (i = 0; i < HOT.length; i++) {
      var el = null;
      try { el = document.querySelector(HOT[i]); } catch (e) { el = null; }
      if (!el) continue;
      convIn(HOT[i], rx, C);
    }
  }

  /* 从繁体切回简体：包内 applyLocale 对「人物」这类热区并不重写（它们由 polish 的
     keepBio 每秒从简体源重建，但慢一步），已经转成繁体的字符就会滞留成半繁半简。
     离开繁体时补一次反向转换，一次性，不进 tick 常驻。 */
  var touched = false; /* 本次会话是否真的转出过繁体（决定离开后要不要持续回滚） */
  var T2S_RX = null;
  function t2sRx() { /* 反向回滚要按「繁体字」判定，用简体表会一个都匹配不上 */
    if (T2S_RX || !window.ZH_HANT_CONV || !window.ZH_HANT_CONV.CHAR_T2S) return T2S_RX;
    var ks = Object.keys(window.ZH_HANT_CONV.CHAR_T2S).filter(function (c) {
      return /[\u3400-\u9fff]/.test(c);
    });
    if (ks.length) { try { T2S_RX = new RegExp('[' + ks.join('') + ']'); } catch (e) { T2S_RX = null; } }
    return T2S_RX;
  }
  function revertHans(onlyHot) {
    var C = window.ZH_HANT_CONV;
    if (!C || typeof C.toHans !== 'function') return;
    var rx = t2sRx();
    if (!rx) return;
    var all = onlyHot ? HOT : HOT.concat(HOT_SLOW), i;
    for (i = 0; i < all.length; i++) {
      var el = null;
      try { el = document.querySelector(all[i]); } catch (e) { el = null; }
      if (!el) continue;
      var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        var v = n.nodeValue;
        if (!v || !rx.test(v)) continue;
        var nv = C.toHans(v);
        if (nv !== v) n.nodeValue = nv;
      }
    }
  }

  var lastLoc = null;
  /* ---------- ④ 纠偏：包内把 zh-tw 折成 zh，这里盯回 ---------- */
  var born = Date.now();
  function tick() {
    var warm = Date.now() - born < 7000;
    /* 启动窗口内：包内把 zh-tw 折成 zh（还会顺手删掉 ?lang），此时按记忆的偏好纠回来 ——
       刷新保持靠这段。窗口之外不再抢，用户手动选简体就该是简体。 */
    if (warm && wantHant() && loc() === 'zh' && app()) {
      applyMode('zh-tw');
      return;
    }
    /* 注意：这里原先会把 '0'（明确不要繁体）写进存储，恰好把 wantHant 的偏好反着记下来，
       繁体读者刷新一次就永久掉回简体。删掉——偏好只由 applyMode/点药丸写入。 */
    var nowLoc = loc();
    if (nowLoc === 'zh-tw') touched = true;
    /* 离开繁体后，polish 的 keepBio 会把手上的繁体快照再贴回来，所以回滚不能只做一次；
       每 tick 对几个热区跑一遍 toHans，代价是几十个短文本节点，可忽略。 */
    if (nowLoc !== 'zh-tw' && touched) { try { revertHans(true); } catch (e) {} }
    lastLoc = nowLoc;
    if (nowLoc === 'zh-tw') {
      try { convHot(); } catch (e) {}
      try { watchHot(true); } catch (e) {}
    } else {
      try { watchHot(false); } catch (e) {}
    }
    paint();
    decorateMenu();
  }

  function boot() {
    paint();
    if (!window.__NI_HANT_OBS__) {
      var pend = 0;
      window.__NI_HANT_OBS__ = new MutationObserver(function () {
        if (pend) return;
        pend = setTimeout(function () { pend = 0; decorateMenu(); }, 200);
      });
      window.__NI_HANT_OBS__.observe(document.body, { childList: true, subtree: true });
    }
    setInterval(tick, 700);
    setTimeout(tick, 300);
    setTimeout(tick, 1500);
    setTimeout(tick, 3500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
