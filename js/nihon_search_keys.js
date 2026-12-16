/* 日本站 v261 · 搜索结果的键盘导航（sk3）
   缺口：结果行的 is-active 只由鼠标 hover 产生，方向键完全没接，键盘用户只能吃第一条；
   参考站是同一套外壳，↑↓ 能把焦点送进结果行，这里对齐同样的做法：
     · 输入框里按 ↓ / ↑，焦点落进结果行（行补 tabindex="-1"）
     · 行内 ↑↓ 继续移动、Enter / 空格 打开这一行、Esc 退回输入框
     · 引导行（li.sr-search-guide，里面是「试试搜」按钮）不参与
   列表只是普通 ul（v261 已去掉空名字的 role="listbox"，两个渲染模块也不再给行标 option），
   顺手把主包塞在引导行上的 role="presentation" 摘掉，否则 ul 的子项不算列表项。
   列表每次输入都会重建（主包、topic、boost 三方各自渲染），行一换节点焦点就掉到 body；
   所以记一个行号 cur，重建后若焦点空了就按行号把焦点接回去，Esc / Enter 也认行号，
   不依赖 ev.target 还在不在。不动渲染、不动样式、不发请求。 */
(function () {
  "use strict";
  if (window.__NI_SR_KEYS__) return;
  window.__NI_SR_KEYS__ = 1;

  var INP = "inp-map-search", LIST = "map-search-results";
  var cur = -1, last = 0;

  function inp() { return document.getElementById(INP); }
  function list() { return document.getElementById(LIST); }

  function isGuide(li) {
    if (!li) return true;
    if (li.classList.contains("sr-search-guide")) return true;
    return !!li.querySelector("button,a[href],input,select,textarea");
  }
  function rows() {
    var ul = list();
    if (!ul) return [];
    return [].slice.call(ul.children).filter(function (li) {
      return li && li.nodeType === 1 && li.getClientRects().length && !isGuide(li);
    });
  }
  function open() {
    var ul = list();
    if (!ul) return false;
    return !ul.classList.contains("is-hidden") && ul.children.length > 0;
  }
  function unrole() {
    var ul = list();
    if (!ul) return;
    var bad = ul.querySelectorAll('.sr-search-guide[role], [role="option"], [role="presentation"]');
    for (var k = 0; k < bad.length; k++) bad[k].removeAttribute("role");
  }
  function tag() {
    unrole();
    var rs = rows();
    for (var k = 0; k < rs.length; k++) {
      if (rs[k].getAttribute("tabindex") !== "-1") rs[k].setAttribute("tabindex", "-1");
    }
    /* 重建后焦点掉到 body：行号还在，就把焦点接回同一个位置 */
    if (cur >= 0 && Date.now() - last < 1200 && rs.length) {
      var a = document.activeElement;
      var drop = !a || a === document.body || !document.contains(a) || a === inp();
      if (drop && open()) park(rs[Math.min(cur, rs.length - 1)]);
    }
    if (cur >= rs.length) cur = rs.length - 1;
  }
  function mark(el) {
    var rs = rows();
    for (var k = 0; k < rs.length; k++) rs[k].classList.toggle("is-active", rs[k] === el);
  }
  function park(el) {
    if (!el) return false;
    mark(el);
    try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (e2) { return false; } }
    try { el.scrollIntoView({ block: "nearest" }); } catch (e) { try { el.scrollIntoView(false); } catch (e2) {} }
    return document.activeElement === el;
  }
  function focusRow(el) {
    var rs = rows();
    cur = rs.indexOf(el);
    last = Date.now();
    if (!park(el)) { cur = -1; return false; }
    return true;
  }
  function backToInput() {
    var i = inp();
    cur = -1;
    mark(null);
    if (!i) return;
    try { i.focus({ preventScroll: true }); } catch (e) { try { i.focus(); } catch (e2) {} }
  }

  function onKey(ev) {
    var i = inp(), ul = list();
    if (!i || !ul) return;
    var t = ev.target;
    var inInput = t === i;
    var rowEl = t && t.nodeType === 1 && ul.contains(t) ? (t.closest ? t.closest("li") : null) : null;
    var lost = !inInput && !rowEl;               /* 节点被重建掉，焦点落回 body */
    if (!inInput && !rowEl && !(cur >= 0 && lost)) return;
    if (!open()) { if (lost) cur = -1; return; }
    var rs = rows();
    if (!rs.length) return;
    var key = ev.key;
    var idx = inInput || lost ? cur : rs.indexOf(rowEl);

    if (key === "ArrowDown" || key === "ArrowUp") {
      if (!inInput && !rowEl && !(cur >= 0)) return;   /* 别抢页面上的其它方向键 */
      ev.preventDefault(); ev.stopPropagation();
      if (inInput && cur < 0) { focusRow(key === "ArrowDown" ? rs[0] : rs[rs.length - 1]); return; }
      var n = idx < 0 ? 0 : idx;
      n = key === "ArrowDown" ? (n + 1) % rs.length : (n - 1 + rs.length) % rs.length;
      if (!focusRow(rs[n]) && inInput) cur = -1;
      return;
    }
    if (key === "Enter" || key === " " || key === "Spacebar") {
      /* 输入框里的 Enter 交给主包：它自己认 is-active */
      var target = rowEl || (idx >= 0 ? rs[Math.min(idx, rs.length - 1)] : null);
      if (!target || isGuide(target)) return;
      ev.preventDefault(); ev.stopPropagation();
      cur = -1;
      try { target.click(); } catch (e) {}
      mark(null);
      return;
    }
    if (key === "Escape" && (rowEl || idx >= 0)) {
      ev.preventDefault(); ev.stopPropagation();
      backToInput();
    }
  }

  function boot() {
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("mouseover", function (ev) {
      var li = ev.target && ev.target.closest ? ev.target.closest("#" + LIST + " li") : null;
      if (li && !isGuide(li)) { cur = rows().indexOf(li); last = 0; mark(li); }
    }, true);
    document.addEventListener("focusin", function (ev) {
      if (ev.target === inp()) return;
      var ul = list();
      if (!ul || !ul.contains(ev.target)) { cur = -1; mark(null); }
    }, true);
    var ul = list();
    if (ul) {
      tag();
      try {
        new MutationObserver(function () { tag(); }).observe(ul, { childList: true });
        new MutationObserver(function () {
          var i = inp();
          if (cur >= 0 && !open()) { cur = -1; }
          else if (cur >= 0 && open() && document.activeElement === document.body) setTimeout(tag, 0);
        }).observe(ul, { attributes: true, attributeFilter: ["class"] });
      } catch (e) {}
    } else {
      setTimeout(boot, 1500);
    }
    var i = inp();
    if (i) {
      i.addEventListener("input", function () { cur = -1; setTimeout(tag, 60); });
      i.addEventListener("keydown", function (ev) {
        if (ev.key === "Escape" && cur >= 0) { mark(null); cur = -1; }
      }, true);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
