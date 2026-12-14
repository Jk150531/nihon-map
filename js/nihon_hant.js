/* nihon_hant.js — 繁/简互换（v1 · ht1）
 *
 * 背景：应用包（n29_app.gz.js）本身支持 locale="zh-tw"（内置 _ensureZhHant / applyLocale 分支），
 * 但包内联的语言补丁把繁简副药丸永久隐藏、并把 zh-tw 一律折成 zh。
 * 包已 gzip+base64 打包、无法逐字 patch，因此这里从外层接管：
 *   ① 自建一颗「繁/简」药丸（不碰被隐藏的原生按钮，避免与其 1.4s 一次的 hideHant 打架）；
 *   ② 语言菜单补一条「繁體中文」；
 *   ③ 切换时直接驱动 atlasApp：locale → 懒加载 js/zh_hant.js → applyLocale；
 *   ④ 选择记在 localStorage，包内把 ?lang 删掉后刷新也能保持繁体。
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

  function app() { return window.atlasApp; }
  function loc() { return document.documentElement.getAttribute('data-locale') || 'zh'; }
  function urlLang() {
    try { return new URLSearchParams(location.search).get('lang') || ''; } catch (e) { return ''; }
  }
  function stored(mode) {
    try {
      if (mode === 'zh-tw') localStorage.setItem(LS_KEY, '1');
      else localStorage.removeItem(LS_KEY);
    } catch (e) {}
  }
  function wantHant() {
    if (urlLang() === 'zh-tw') return true;
    try { return localStorage.getItem(LS_KEY) === '1'; } catch (e) { return false; }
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
    if (!warm && loc() === 'zh' && wantHant()) stored('zh');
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
