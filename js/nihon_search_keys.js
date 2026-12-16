/* 日本站 v261 · 搜索结果的键盘导航（sk2）
   缺口：结果行的 is-active 只由鼠标 hover 产生，方向键完全没接，键盘用户只能吃第一条；
   参考站是同一套外壳，↑↓ 能把焦点送进结果行，这里对齐同样的做法：
     · 输入框里按 ↓ / ↑，焦点落进结果行（行补 tabindex="-1"）
     · 行内 ↑↓ 继续移动、Enter / 空格 打开这一行、Esc 退回输入框
     · 引导行（li.sr-search-guide，里面是「试试搜」按钮）不参与
   列表只是普通 ul（v261 已去掉空名字的 role="listbox"，两个渲染模块也不再给行标 option），
   顺手把主包塞在引导行上的 role="presentation" 摘掉，否则 ul 的子项不算列表项。
   不动渲染、不动样式、不发请求；列表每次输入都会重建，靠 MutationObserver 重标。 */
(function () {
  "use strict";
  if (window.__NI_SR_KEYS__) return;
  window.__NI_SR_KEYS__ = 1;

  var INP = "inp-map-search", LIST = "map-search-results";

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
  }
  function mark(el) {
    var rs = rows();
    for (var k = 0; k < rs.length; k++) rs[k].classList.toggle("is-active", rs[k] === el);
  }
  function focusRow(el) {
    if (!el) return false;
    mark(el);
    try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (e2) { return false; } }
    try { el.scrollIntoView({ block: "nearest" }); } catch (e) { try { el.scrollIntoView(false); } catch (e2) {} }
    return document.activeElement === el;
  }

  function onKey(ev) {
    var i = inp(), ul = list();
    var t = ev.target;
    var inInput = i && t === i;
    var row = ul && t && t.nodeType === 1 && ul.contains(t) ? (t.closest ? t.closest("li") : null) : null;
    if (!inInput && !row) return;
    if (!open()) return;
    var rs = rows();
    if (!rs.length) return;
    var key = ev.key;
    if (key === "ArrowDown" || key === "ArrowUp") {
      ev.preventDefault(); ev.stopPropagation();
      if (inInput) { focusRow(key === "ArrowDown" ? rs[0] : rs[rs.length - 1]); return; }
      var n = rs.indexOf(row);
      if (n < 0) n = 0;
      n = key === "ArrowDown" ? (n + 1) % rs.length : (n - 1 + rs.length) % rs.length;
      focusRow(rs[n]);
      return;
    }
    if (key === "Enter" || key === " " || key === "Spacebar") {
      if (!row || isGuide(row)) return;   /* 输入框里的 Enter 交给主包：它自己认 is-active */
      ev.preventDefault(); ev.stopPropagation();
      try { row.click(); } catch (e) {}
      mark(null);
      return;
    }
    if (key === "Escape" && row) {
      ev.preventDefault(); ev.stopPropagation();
      mark(null);
      if (i) { try { i.focus({ preventScroll: true }); } catch (e) { try { i.focus(); } catch (e2) {} } }
    }
  }

  function boot() {
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("mouseover", function (ev) {
      var li = ev.target && ev.target.closest ? ev.target.closest("#" + LIST + " li") : null;
      if (li && !isGuide(li)) mark(li);
    }, true);
    var ul = list();
    if (ul) {
      tag();
      try { new MutationObserver(tag).observe(ul, { childList: true }); } catch (e) {}
    } else {
      setTimeout(boot, 1500);
    }
    var i = inp();
    if (i) i.addEventListener("input", function () { setTimeout(tag, 60); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
