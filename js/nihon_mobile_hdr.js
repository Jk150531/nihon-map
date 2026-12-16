/* 大八洲図譜 · 移动端顶栏压缩 + 导览条收编（mh4）
 * 对照参考站：手机端顶栏过高（68px）且导览胶囊浮在图例上。
 * 本脚本：①压薄顶栏（品牌行 + 控件行，总高约 48px）；②把 #ni-tour-mini 收到顶栏正下方通栏，
 * 不再压图例卡；③用 CSS 变量 --ni-hdr 随时跟踪顶栏真实高度（旋屏/字体缩放都跟手）。
 * 手机端只看 max-width:760px；桌面端只加一条：点地溯源（沿革卡）打开时导览小条退场。
 * mh4：手机「編年」列表展开时史话卡压住前两条（点不动），列表开着让史话卡让位；
 * 点中条目后自动收起列表，回到地图看气球与播报。
 */
(function () {
  'use strict';
  if (window.__NI_MOBILE_HDR__) return;
  window.__NI_MOBILE_HDR__ = true;

  var VER = 'mh5';
  var CSS_ID = 'ni-mh-css';

  var CSS = [
    '@media (max-width:760px){',
    /* 顶栏：品牌行压到 15px，控件行压到 26px，上下留白收到最小 */
    'header{padding:2px 8px 2px!important;gap:1px!important}',
    'header .brand-group{height:24px!important}',
    'header #site-heading,header .home-link,header #site-heading a{font-size:15px!important;line-height:24px!important}',
    'header .control-strip{height:24px!important;gap:4px!important;align-items:center!important}',
    'header .control-strip .action-btn{height:24px!important;min-height:24px!important;padding:0 7px!important}',
    'header .control-strip .action-btn span{font-size:11.5px!important;line-height:22px!important}',
    'header .control-strip .locale-pill-group,',
    'header .control-strip .music-pill-group,',
    'header .control-strip .github-pill-group{height:24px!important}',
    'header .control-strip .locale-pill-group .action-btn,',
    'header .control-strip .music-pill-group .action-btn,',
    'header .control-strip .github-pill-group .action-btn{height:24px!important;min-height:24px!important}',
    'header .more-dots-mark{line-height:15px!important}',
    /* 控件顺序对齐参考站：繁简、TikTok、更多 依次靠右 */
    'header .control-strip .locale-pill-group{order:1!important}',
    'header .control-strip .tiktok-pill-group{order:2!important}',
    'header .control-strip .more-menu-btn{order:3!important}',
    /* 导览条：顶栏正下方通栏，左端让出搜索圆钮，右侧居中单行 */
    '#ni-tour-mini{top:calc(var(--ni-hdr,96px) + 2px)!important;left:52px!important;right:8px!important;',
    'transform:none!important;width:auto!important;max-width:none!important;',
    'justify-content:center!important;box-sizing:border-box!important;',
    'height:34px!important;align-items:center!important}',
    /* 搜索框展开时它是整行输入条，导览条让位 */
    'html.ni-srch-open #ni-tour-mini{display:none!important}',
    /* 編年列表展开：史话卡（z 56）正压列表前两条，让位 */
    'html.ni-chron-open #ni-et{opacity:0!important;pointer-events:none!important;',
    'transform:translateY(8px) scale(.985);transition:opacity .16s ease,transform .16s ease}',
    /* 导览条本体会在本站多出「点人溯事」「试读年号」两项而溢出 334px 被硬裁：
       收字号与内距塞进一行，仍溢出则允许横向轻滑，不出现半截字 */
    '#start-guide{overflow-x:auto!important;overflow-y:hidden!important;gap:0!important;',
    'overscroll-behavior-x:contain;scrollbar-width:none;-webkit-overflow-scrolling:touch;',
    'padding:0 4px!important;box-sizing:border-box!important}',
    '#start-guide::-webkit-scrollbar{display:none!important}',
    '#start-guide .sg-head{display:none!important}',
    '#start-guide .sg-item{font-size:12px!important;line-height:22px!important;',
    'padding:0 2px!important;margin:0!important;white-space:nowrap!important}',
    '#start-guide .sg-sep{font-size:10px!important;margin:0!important;opacity:.55}',
    '#start-guide .sg-close{width:24px!important;min-width:24px!important;',
    'padding:0!important;text-align:center!important;',
    'font-size:14px!important;margin-left:2px!important}',
    /* 超窄屏（≤345px）一行放不下 5 项：允许轻滑，右缘内阴影示意后面还有内容 */
    '#start-guide.ni-sg-over{box-shadow:inset -16px 0 12px -10px rgba(124,45,23,.4)}',
    '}',
    /* 超窄屏（≤345px，如 SE 一代）：TikTok 文字按钮放不下，收起，入口仍在「⋯」菜单 */
    '@media (max-width:345px){',
    'header .control-strip .tiktok-pill-group{display:none!important}',
    '}',
    /* 桌面：点地溯源的沿革卡自视口上方铺下来，导览小条（随芭蕉行脚/试读年号）
       正压在卡片标题上。卡片开着时让它退场，关掉即回。 */
    '@media (min-width:761px){',
    'html.ni-gen-open #ni-tour-mini{opacity:0!important;pointer-events:none!important;',
    'transition:opacity .18s ease}',
    '}'
  ].join('');

  function injectCSS() {
    var old = document.getElementById(CSS_ID);
    if (old) old.parentNode.removeChild(old);
    var st = document.createElement('style');
    st.id = CSS_ID;
    st.setAttribute('data-ver', VER);
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function syncHeight() {
    var hdr = document.querySelector('header');
    if (!hdr) return;
    var b = hdr.getBoundingClientRect();
    var h = Math.max(0, Math.round(b.bottom));
    var cur = document.documentElement.style.getPropertyValue('--ni-hdr');
    var want = (h + 6) + 'px';
    if (cur !== want) {
      document.documentElement.style.setProperty('--ni-hdr', want);
    }
  }

  function fitGuide() {
    var g = document.getElementById('start-guide');
    if (!g) return;
    var over = g.scrollWidth - g.clientWidth > 2;
    if (g.classList.contains('ni-sg-over') !== over) g.classList.toggle('ni-sg-over', over);
  }

  function watchSearch() {
    var box = document.getElementById('map-search-box');
    if (!box) return false;
    var upd = function () {
      var on = box.classList.contains('is-expanded');
      if (document.documentElement.classList.contains('ni-srch-open') !== on) {
        document.documentElement.classList.toggle('ni-srch-open', on);
      }
    };
    upd();
    if (window.MutationObserver) {
      try {
        new MutationObserver(upd).observe(box, { attributes: true, attributeFilter: ['class'] });
      } catch (e) {}
    }
    return true;
  }

  /* 沿革卡（点地溯源）开着时，让导览小条退场，别压住卡片标题 */
  function watchGenealogy() {
    var vf = document.getElementById('viewport-frame');
    if (!vf) return;
    var upd = function () {
      var on = vf.classList.contains('has-active-genealogy');
      if (document.documentElement.classList.contains('ni-gen-open') !== on) {
        document.documentElement.classList.toggle('ni-gen-open', on);
      }
    };
    upd();
    if (window.MutationObserver) {
      try {
        new MutationObserver(upd).observe(vf, { attributes: true, attributeFilter: ['class'] });
      } catch (e) {}
    }
  }

  /* 「編年」列表开着时史话卡让位，点中条目后自动收起列表 */
  function watchChronicle() {
    var btn = document.getElementById('act-mobile-chronicle');
    if (!btn) return false;
    var upd = function () {
      var on = btn.getAttribute('aria-expanded') === 'true';
      if (document.documentElement.classList.contains('ni-chron-open') !== on) {
        document.documentElement.classList.toggle('ni-chron-open', on);
      }
    };
    upd();
    if (window.MutationObserver) {
      try { new MutationObserver(upd).observe(btn, { attributes: true, attributeFilter: ['aria-expanded'] }); } catch (e) {}
    }
    var list = document.getElementById('milestone-list');
    if (list) {
      list.addEventListener('click', function (ev) {
        if (window.innerWidth > 760) return;
        var li = ev.target && ev.target.closest ? ev.target.closest('li') : null;
        if (!li || btn.getAttribute('aria-expanded') !== 'true') return;
        setTimeout(function () {
          if (btn.getAttribute('aria-expanded') === 'true') btn.click();
        }, 160);
      }, true);
    }
    return true;
  }

  function boot() {
    injectCSS();
    syncHeight();
    watchSearch();
    watchGenealogy();
    watchChronicle();
    fitGuide();
    // 顶栏高度受字体、缩放、旋屏影响，多触发点兜底
    window.addEventListener('resize', function () { syncHeight(); fitGuide(); });
    window.addEventListener('orientationchange', function () { setTimeout(syncHeight, 120); });
    if (window.ResizeObserver) {
      try {
        var hdr = document.querySelector('header');
        if (hdr) new ResizeObserver(syncHeight).observe(hdr);
      } catch (e) {}
    }
    var n = 0;
    var t = setInterval(function () {
      syncHeight();
      watchSearch();
      watchChronicle();
      fitGuide();
      if (++n > 12) clearInterval(t);
    }, 400);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
