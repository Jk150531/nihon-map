/* nihon_fullmap.js — 全屏看图（年表收放）
   手机屏幕上「顶栏 68 + 史志条 30 + 年表 91」共占 189px，占屏 22%；
   收起后地图从 662px 撑到 783px，东西向可视范围从 383 单位拓到 324 单位宽的世界（可视世界宽度多约 18%）。
   默认仍是「年表展开」，只有用户点这颗小药丸才切换，选择记在 localStorage。 */
(function () {
  'use strict';
  if (window.__NI_FULLMAP__) return;
  window.__NI_FULLMAP__ = 1;
  if (/[?&]perf=0/.test(location.search)) return;

  var KEY = 'ni-dock-hidden';
  var root = document.documentElement;

  var CSS = [
    '#ni-dock-toggle{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(128px + env(safe-area-inset-bottom,0px));',
    'z-index:58;height:26px;padding:0 13px;display:inline-flex;align-items:center;gap:5px;',
    'border:1px solid rgba(120,96,78,.26);border-radius:999px;background:rgba(243,238,228,.9);',
    '-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);',
    'font:500 11.5px/1 var(--sans-stack,"PingFang SC","Microsoft YaHei",sans-serif);',
    'letter-spacing:.08em;color:#7a5a46;cursor:pointer;-webkit-tap-highlight-color:transparent;',
    'box-shadow:0 1px 4px rgba(80,60,40,.10);}',
    '#ni-dock-toggle:active{background:rgba(235,228,214,.96);}',
    '#ni-dock-toggle .chev{font-size:9px;line-height:1;opacity:.7;}',
    'html.ni-dock-off #scrubber-dock,html.ni-dock-off #chronicle-pane{display:none!important;}',
    'html.ni-dock-off #ni-dock-toggle{bottom:calc(12px + env(safe-area-inset-bottom,0px));}',
    '@media (min-width:761px){#ni-dock-toggle{display:none!important;}}'
  ].join('');

  function pickLang() {
    try {
      var p = localStorage.getItem('ni-lang-pref');
      if (p === 'ja' || p === 'en' || p === 'zh' || p === 'zh-tw') return p;
    } catch (e) {}
    var m = /[?&]lang=(zh-tw|zh-hant|zh-hk|zh-mo|hant|ja|en|zh)/i.exec(location.search);
    if (m) {
      var mv = String(m[1]).toLowerCase();
      return ((mv === 'zh-hk' || mv === 'zh-mo' || mv === 'zh-hant' || mv === 'hant')) ? 'zh-tw' : mv;
    }
    var n = (navigator.language || 'zh').toLowerCase();
    if (n.indexOf('ja') === 0) return 'ja';
    if (n.indexOf('en') === 0) return 'en';
    return 'zh';
  }
  function label(off) {
    var l = pickLang();
    if (l === 'ja') return off ? '年表をひらく' : '年表をしまう';
    if (l === 'en') return off ? 'Show timeline' : 'Hide timeline';
    if (l === 'zh-tw') return off ? '展開年表' : '收起年表';
    return off ? '展开年表' : '收起年表';
  }

  var btn = null;

  function nudge() {
    /* 布局变了要让母版重算 viewBox：先在一帧后调一次，再等过渡结束补一次 */
    requestAnimationFrame(function () { window.dispatchEvent(new Event('resize')); });
    setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 220);
  }

  function apply(off, persist) {
    if (off) root.classList.add('ni-dock-off');
    else root.classList.remove('ni-dock-off');
    if (btn) {
      var t = label(off);
      btn.textContent = t;
      btn.setAttribute('aria-label', t);
      btn.setAttribute('aria-pressed', off ? 'true' : 'false');
    }
    nudge();
    if (persist) { try { localStorage.setItem(KEY, off ? '1' : '0'); } catch (e) {} }
  }

  function mount() {
    if (document.getElementById('ni-dock-toggle')) return;
    var st = document.createElement('style');
    st.id = 'ni-fullmap-css';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);

    btn = document.createElement('button');
    btn.id = 'ni-dock-toggle';
    btn.type = 'button';
    var off = root.classList.contains('ni-dock-off');
    btn.innerHTML = '';
    btn.textContent = label(off);
    btn.setAttribute('aria-label', label(off));
    btn.setAttribute('aria-pressed', off ? 'true' : 'false');
    btn.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      apply(!root.classList.contains('ni-dock-off'), true);
    }, { passive: false });
    document.body.appendChild(btn);

    /* 年表展开时药丸贴在年表上沿之上；折叠后用 CSS 落到底部 */
    btn.addEventListener('pointerdown', function (e) { e.stopPropagation(); }, { passive: true });
  }

  var want = false;
  try { want = localStorage.getItem(KEY) === '1'; } catch (e) {}
  if (want) root.classList.add('ni-dock-off');

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();

  /* 语言切换后重刷文案：母版切语言会改 <html lang>，盯这个属性就够 */
  function refresh() {
    if (!btn) return;
    var off = root.classList.contains('ni-dock-off');
    var t = label(off);
    if (btn.textContent !== t) { btn.textContent = t; btn.setAttribute('aria-label', t); }
  }
  try {
    new MutationObserver(refresh).observe(root, { attributes: true, attributeFilter: ['lang', 'class'] });
  } catch (e) {}
  window.addEventListener('pageshow', refresh);

  window.__niFullMap = function (off) { apply(!!off, false); };

  /* 顺手修掉母版里的年号格式化 bug：
     母版的日文补丁把 app.formatYear 换成 function(y){ ... old(y) ... }，
     old 被脱离 this 调用，而原来的 formatYear 要读 this.locale，
     于是 _syncScrubberNavigator → formatYear 这一路每次都抛 TypeError，
     年表气泡/两端年份在「窗口尺寸变化后」就不再更新（手机转屏、地址栏收放、收放年表都会踩）。
     这里把实例上的 formatYear 换成「显式绑回实例」的版本，日文格式自己实现。 */
  function patchYearFormat() {
    var app = window.atlasApp;
    if (!app || typeof app.formatYear !== 'function' || app.__niFmtFixed) return !!app;
    var proto = null;
    try { proto = Object.getPrototypeOf(app); } catch (e) {}
    var orig = proto && proto.formatYear;
    if (typeof orig !== 'function') return false;
    try {
      app.__niFmtFixed = 1;
      app.formatYear = function (y, bare) {
        var ja = false;
        try {
          ja = (document.documentElement.lang || '').indexOf('ja') === 0;
        } catch (e) {}
        if (ja) {
          var n = Number(y);
          return n < 0 ? '紀元前' + -n + '年' : n + '年';
        }
        return orig.call(app, y, bare);
      };
    } catch (e) { return false; }
    return true;
  }
  if (!patchYearFormat()) {
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      if (patchYearFormat() || tries > 80) clearInterval(iv);
    }, 250);
  }
})();
