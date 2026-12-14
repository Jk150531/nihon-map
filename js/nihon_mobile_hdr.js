/* 大八洲図譜 · 移动端顶栏压缩 + 导览条收编
 * 对照参考站：手机端顶栏过高（68px）且导览胶囊浮在图例上。
 * 本脚本：①压薄顶栏（品牌行 + 控件行，总高约 48px）；②把 #ni-tour-mini 收到顶栏正下方通栏，
 * 不再压图例卡；③用 CSS 变量 --ni-hdr 随时跟踪顶栏真实高度（旋屏/字体缩放都跟手）。
 * 只作用于 max-width:760px，桌面端零改动；纯 CSS/一次测量，无额外请求。
 */
(function () {
  'use strict';
  if (window.__NI_MOBILE_HDR__) return;
  window.__NI_MOBILE_HDR__ = true;

  var VER = 'mh1';
  var CSS_ID = 'ni-mh-css';

  var CSS = [
    '@media (max-width:760px){',
    /* 顶栏：品牌行压到 15px，控件行压到 26px，上下留白收到最小 */
    'header{padding:2px 8px 2px!important;gap:1px!important}',
    'header .brand-group{height:17px!important}',
    'header #site-heading,header .home-link,header #site-heading a{font-size:15px!important;line-height:17px!important}',
    'header .control-strip{height:26px!important;gap:4px!important;align-items:center!important}',
    'header .control-strip .action-btn{height:24px!important;min-height:24px!important;padding:0 7px!important}',
    'header .control-strip .action-btn span{font-size:11.5px!important;line-height:22px!important}',
    'header .control-strip .locale-pill-group,',
    'header .control-strip .music-pill-group,',
    'header .control-strip .github-pill-group{height:26px!important}',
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
    '}',
    /* 超窄屏（≤345px，如 SE 一代）：TikTok 文字按钮放不下，收起，入口仍在「⋯」菜单 */
    '@media (max-width:345px){',
    'header .control-strip .tiktok-pill-group{display:none!important}',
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

  function boot() {
    injectCSS();
    syncHeight();
    watchSearch();
    // 顶栏高度受字体、缩放、旋屏影响，多触发点兜底
    window.addEventListener('resize', syncHeight);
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
      if (++n > 12) clearInterval(t);
    }, 400);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
