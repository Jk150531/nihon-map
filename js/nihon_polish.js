/* nihon_polish.js — 收尾层（桌面重复卡片 / 英文模式未译文 / 日语残留简体字）
   1) 桌面隐藏 #phase-lower：它和左上 #map-key 是同一段「阶段 / 政权」文案，
      两处同时显示等于把同一张卡片画了两次，还遮住左下角海面。
   2) 英文模式下隐藏 #bio-section「人物·略伝」：该列表的数据只有中文原文，
      英文界面里显示中文比不显示更糟；英文读者看右侧事件列即可。
   3) 日语模式把残留的简体「岁」改成「歳」（数据里「壹与十三岁立为女王」）。
*/
(function () {
  'use strict';
  if (window.__NI_POLISH__) return;
  window.__NI_POLISH__ = 1;

  /* ---- 1. 桌面隐藏重复的阶段卡片 ---- */
  try {
    var st = document.createElement('style');
    st.id = 'ni-polish-style';
    st.textContent =
      '@media (min-width:900px){#phase-lower{display:none!important}}';
    (document.head || document.documentElement).appendChild(st);
  } catch (e) { /* 忽略 */ }

  function locale() {
    var d = document.documentElement.getAttribute('data-locale');
    if (d) return d;
    var q = /[?&]lang=(ja|en|zh|zh-tw)/.exec(location.search);
    return q ? q[1] : '';
  }

  /* ---- 2. 英文模式下收起未翻译的人物列表 ---- */
  function bioEn() {
    var s = document.getElementById('bio-section');
    if (!s) return;
    if (locale() !== 'en') {
      if (s.getAttribute('data-ni-hidden') === '1') {
        s.style.display = '';
        s.removeAttribute('data-ni-hidden');
      }
      return;
    }
    var lst = document.getElementById('bio-list');
    var t = ((lst || s).textContent || '');   /* 只看条目，别把英文标题算进来 */
    var hasEn = /[A-Za-z]{3,}/.test(t);
    var hasCjk = /[\u4e00-\u9fff]/.test(t);
    if (hasCjk && !hasEn) {
      if (s.getAttribute('data-ni-hidden') !== '1') {
        s.setAttribute('data-ni-hidden', '1');
        s.style.display = 'none';
      }
    } else if (s.getAttribute('data-ni-hidden') === '1') {
      s.style.display = '';
      s.removeAttribute('data-ni-hidden');
    }
  }

  /* ---- 3. 日语模式清理残留简体字 ---- */
  var SIMP = { '岁': '歳', '历': '歴', '县': '県', '图': '図', '关': '関', '开': '開', '军': '軍' };

  function fixJa(root) {
    if (locale() !== 'ja' || !root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
    var rx = /[岁历县图关开军]/;
    while ((n = w.nextNode())) {
      var v = n.nodeValue;
      if (!v || !rx.test(v)) continue;
      n.nodeValue = v.replace(/[岁历县图关开军]/g, function (c) { return SIMP[c] || c; });
    }
  }

  function heading() {
    var h = document.getElementById('txt-bio-heading');
    if (!h) return;
    var v = (h.textContent || '').trim();
    var l = locale();
    if (l === 'zh' && v.indexOf('伝') >= 0) h.textContent = '人物 · 略传';
    else if (l === 'ja' && v.indexOf('传') >= 0) h.textContent = '人物・略伝';
  }

  function ping() {
    heading();
    bioEn();
    fixJa(document.getElementById('seo-atlas-directory') || document.body);
    var s = document.getElementById('bio-section');
    if (s) fixJa(s);
  }

  var pend = 0;
  function schedule() {
    if (pend) return;
    pend = setTimeout(function () { pend = 0; ping(); }, 220);
  }

  function boot() {
    ping();
    [1200, 3000, 6000, 10000].forEach(function (t) { setTimeout(ping, t); });

    /* 只盯这两个容器：语言/年份切换会重建它们，地图平移缩放不会 */
    try {
      var mo = new MutationObserver(function () { schedule(); });
      var a = document.getElementById('bio-section');
      var b = document.getElementById('seo-atlas-directory');
      if (a) mo.observe(a, { childList: true, subtree: true, characterData: true });
      if (b) mo.observe(b, { childList: true, subtree: true, characterData: true });
      window.__NI_POLISH_MO__ = mo;
    } catch (e) { /* 忽略 */ }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
  window.__NI_POLISH_PING__ = ping;
})();
