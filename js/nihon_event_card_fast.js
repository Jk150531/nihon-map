/* 日本站 v158 · 英文界面史事播报卡「首现不再先露中文」（ecf1）
   #ni-et 由 nihon_event_theater.js 在第一次播报时才创建，nihon_event_en.js（es1）靠 700ms
   轮询才挂上 MutationObserver 并替换文本，实测 710 年「迁都平城京」那张卡会先显示中文标题、
   正文与地名约 0.7 秒才变英文（首屏第一次播报必然发生，切年/点史志条目都会碰到）。
   这里补一层毫秒级接管：
     ① 卡片出现但 es1 尚未接管（es1 在元素上置 __niEvEn）且文本含汉字时，先给元素打
        data-ni-wait，用一条 CSS 把它藏住，避免中文闪出；
     ② 同时对卡片标题派发一次无害 click，触发 es1 自己的 120ms 补丁通道，把等待压到百毫秒级；
     ③ 文本变成纯西文或 es1 已接管即解除隐藏，之后 es1 的观察器同步接管，本脚本退位。
   仅在 data-locale 为 en 时生效，中/日文界面完全不受影响。 */
(function () {
  'use strict';
  if (window.__NIHON_EV_FAST__) return;
  window.__NIHON_EV_FAST__ = 1;

  var PARTS = ['.ni-et-title', '.ni-et-note', '.ni-et-site-txt', '.ni-et-year'];

  /* 用码位判断，避免正则里的反斜杠在注入/转义环节被吃掉 */
  function hasCJK(s) {
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c >= 0x2e80 && c <= 0x9fff) return true;
      if (c >= 0xac00 && c <= 0xd7af) return true;
    }
    return false;
  }

  function isEn() {
    return (document.documentElement.getAttribute('data-locale') || '').indexOf('en') === 0;
  }
  function card() {
    return document.getElementById('ni-et');
  }
  function chinese(b) {
    for (var i = 0; i < PARTS.length; i++) {
      var el = b.querySelector(PARTS[i]);
      if (el && hasCJK(String(el.textContent || ''))) return true;
    }
    return false;
  }
  function css() {
    if (document.getElementById('ni-et-fast-css')) return;
    var st = document.createElement('style');
    st.id = 'ni-et-fast-css';
    st.textContent = 'html[data-locale^=en] #ni-et[data-ni-wait]{visibility:hidden !important}';
    document.head.appendChild(st);
  }
  function unhide(b) {
    if (b.hasAttribute('data-ni-wait')) b.removeAttribute('data-ni-wait');
  }

  var lastClick = 0;
  var tries = 0;
  function step() {
    tries++;
    if (tries > 2400) { clearInterval(iv); return; }
    var b = card();
    if (!b) return;
    if (!isEn() || b.__niEvEn) { unhide(b); return; }
    if (!b.classList.contains('is-on')) { unhide(b); return; }
    /* es1 还没接管：卡片是「先加 is-on 再逐段写文本」，中文可能晚一帧才出现，
       所以这里不等看见汉字，只要标题还没落定就继续保持隐藏，避免闪现 */
    var tt = b.querySelector('.ni-et-title');
    if (tt && String(tt.textContent || '') && !chinese(b)) { unhide(b); return; }
    b.setAttribute('data-ni-wait', '');
    var now = Date.now();
    if (now - lastClick > 300) {
      lastClick = now;
      var t = b.querySelector('.ni-et-title');
      if (t) {
        try { t.dispatchEvent(new MouseEvent('click', { bubbles: true })); } catch (e) {}
      }
    }
  }

  css();

  /* 微任务级接管：卡片创建、写文本、加 is-on 都是 DOM 变更，body 级观察器在同一次任务结束时
     就会被回调，比定时器快一个数量级（实测定时器在后台页会被节流到 100ms 以上） */
  function boot() {
    if (!document.body) return setTimeout(boot, 50);
    try {
      new MutationObserver(function () { step(); })
        .observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
    try {
      new MutationObserver(function () { step(); })
        .observe(document.documentElement, { attributes: true, attributeFilter: ['data-locale', 'lang'] });
    } catch (e) {}
    step();
  }
  boot();
  var iv = setInterval(step, 120);
  window.__NIHON_EV_FAST_STEP__ = step;
})();
