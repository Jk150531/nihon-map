/* 大八洲図譜 · 右栏「都城」可点胶囊
 * 对照参考站：那边「都城」是一排可点地名（东京（武藏）· 京都（山城）），点一下地图飞到该城；
 * 本站只是一行纯文本。本脚本把 #dynasty-seat 里的地名切成胶囊，点击调 atlasApp._panToward 定位。
 * 只加一次 DOM 改写 + 一张 15 条都城坐标表，无新增请求。
 */
(function () {
  'use strict';
  if (window.__NI_SEAT_CHIP__) return;
  window.__NI_SEAT_CHIP__ = true;

  var VER = 'sc1';
  var CSS_ID = 'ni-seat-chip-css';

  /* 都城坐标（WGS84，取城址/宫城中心）；names 里含简繁日英常见写法 */
  var CAPS = [
    { names: ['大和', '邪馬台国', '邪马台国', 'Yamato'], c: [135.78, 34.55] },
    { names: ['飛鳥', '飞鸟', 'Asuka'], c: [135.81, 34.47] },
    { names: ['難波', '难波', 'Namba', 'Naniwa'], c: [135.50, 34.66] },
    { names: ['平城京', '平城', 'Heijō-kyō', 'Heijo-kyo', 'Heijokyo', 'Nara'], c: [135.80, 34.68] },
    { names: ['平安京', 'Heian-kyō', 'Heian-kyo', 'Heiankyo'], c: [135.75, 35.02] },
    { names: ['鎌倉', '镰仓', 'Kamakura'], c: [139.55, 35.32] },
    { names: ['京都', 'Kyoto', 'Kyōto'], c: [135.75, 35.02] },
    { names: ['吉野', 'Yoshino'], c: [135.86, 34.40] },
    { names: ['安土', 'Azuchi'], c: [136.14, 35.16] },
    { names: ['大坂', '大阪', 'Osaka', 'Ōsaka'], c: [135.50, 34.69] },
    { names: ['伏見', '伏见', 'Fushimi'], c: [135.76, 34.94] },
    { names: ['江戸', '江户', 'Edo'], c: [139.75, 35.69] },
    { names: ['東京', '东京', 'Tokyo', 'Tōkyō'], c: [139.75, 35.69] },
    { names: ['京', 'Kyo', 'Kyō'], c: [135.75, 35.02] },
    { names: ['奈良', 'Nara'], c: [135.80, 34.68] }
  ];

  var CSS = [
    /* 「都城」小标签不被胶囊挤压换行 */
    '.seat-row{align-items:flex-start}',
    '.seat-row #txt-seat-label,.seat-row .seat-tag{flex:0 0 auto!important;white-space:nowrap!important}',
    '#dynasty-seat{flex:1 1 auto;min-width:0}',
    '.ni-seat-chip{display:inline-flex;align-items:center;gap:2px;margin:1px 3px 1px 0;',
    'padding:1px 7px 1px 8px;border:1px solid rgba(124,45,23,.24);border-radius:999px;',
    'background:#f6ead6;color:#7c2d17;font-size:12.5px;line-height:18px;cursor:pointer;',
    'transition:background .15s ease,border-color .15s ease;vertical-align:baseline}',
    '.ni-seat-chip:hover{background:#f2e2c9;border-color:rgba(124,45,23,.34)}',
    '.ni-seat-chip:active{background:#ecd9b9}',
    '.ni-seat-chip .ni-seat-arrow{opacity:.5;font-size:10px;line-height:1;font-style:normal}',
    '.ni-seat-plain{color:inherit;opacity:.72;font-size:12.5px}',
    '.ni-seat-sep{opacity:.35;margin:0 3px;font-size:12px}',
    '@media (max-width:760px){',
    '.ni-seat-chip{font-size:12px;line-height:17px;padding:1px 6px 1px 7px}',
    '.ni-seat-plain{font-size:12px}',
    '}'
  ].join('');

  function injectCSS() {
    if (document.getElementById(CSS_ID)) return;
    var st = document.createElement('style');
    st.id = CSS_ID;
    st.setAttribute('data-ver', VER);
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* 「東京（武蔵）」→ base「東京」；括号里是令制国，不进坐标表 */
  function baseName(s) {
    return String(s || '').replace(/[（(].*?[）)]/g, '').replace(/[›»]\s*$/g, '').replace(/^[\s·・]+|[\s·・]+$/g, '');
  }

  function findCap(s) {
    var b = baseName(s);
    if (!b) return null;
    for (var i = 0; i < CAPS.length; i++) {
      var names = CAPS[i].names;
      for (var j = 0; j < names.length; j++) {
        if (names[j] === b) return CAPS[i];
      }
    }
    return null;
  }

  function flyTo(cap) {
    var app = window.atlasApp;
    if (!app || !cap) return;
    try {
      if (typeof app._panToward === 'function') app._panToward(cap.c[0], cap.c[1]);
      else if (typeof app.panTo === 'function') app.panTo(cap.c[0], cap.c[1]);
    } catch (e) {}
  }

  function render(el, raw) {
    var parts = raw.split(/\s*[·・]\s*/).filter(function (p) { return p !== ''; });
    if (!parts.length) return;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < parts.length; i++) {
      if (i) {
        var sep = document.createElement('span');
        sep.className = 'ni-seat-sep';
        sep.textContent = '·';
        frag.appendChild(sep);
      }
      var cap = findCap(parts[i]);
      if (cap) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'ni-seat-chip';
        b.setAttribute('data-ni-lon', cap.c[0]);
        b.setAttribute('data-ni-lat', cap.c[1]);
        b.title = ((document.documentElement.lang || '').indexOf('en') === 0 ? 'Locate · ' : '定位 · ') + baseName(parts[i]);
        b.textContent = parts[i];
        var ar = document.createElement('i');
        ar.className = 'ni-seat-arrow';
        ar.textContent = '›';
        b.appendChild(ar);
        frag.appendChild(b);
      } else {
        var sp = document.createElement('span');
        sp.className = 'ni-seat-plain';
        sp.textContent = parts[i];
        frag.appendChild(sp);
      }
    }
    el.textContent = '';
    el.appendChild(frag);
    el._niSig = el.textContent || '';   /* 记渲染后的文本，避免自触发重绘 */
  }

  function hook(el) {
    if (el._niSeatBound) return;
    el._niSeatBound = true;
    el.addEventListener('click', function (ev) {
      var t = ev.target;
      while (t && t !== el && !(t.classList && t.classList.contains('ni-seat-chip'))) t = t.parentNode;
      if (!t || t === el || !t.classList) return;
      ev.preventDefault();
      ev.stopPropagation();
      var lon = parseFloat(t.getAttribute('data-ni-lon'));
      var lat = parseFloat(t.getAttribute('data-ni-lat'));
      if (isFinite(lon) && isFinite(lat)) flyTo({ c: [lon, lat] });
    }, true);
  }

  function tick() {
    var el = document.getElementById('dynasty-seat');
    if (!el) return;
    hook(el);
    var cur = el.textContent || '';
    if (!cur) return;
    if (el._niSig === cur) return;        /* 已按当前文本渲染过，且未被外部改写 */
    render(el, cur);
  }

  function boot() {
    injectCSS();
    tick();
    var el = document.getElementById('dynasty-seat');
    if (el && window.MutationObserver) {
      try {
        new MutationObserver(function () { setTimeout(tick, 0); })
          .observe(el, { childList: true, characterData: true, subtree: true });
      } catch (e) {}
    }
    var n = 0;
    var t = setInterval(function () {
      if (!document.getElementById('dynasty-seat')) return;
      tick();
      if (++n > 10) clearInterval(t);
    }, 500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
