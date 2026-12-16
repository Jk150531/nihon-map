/* 日本站 v265 · 日文页的 meta 描述跟断代（dj1）
 *
 * 上一轮把 <title> 接到断代上，交付时点出一处同源残留：ja 的 meta description 停在
 * 250 年那句通用文案。本轮把它补上 —— 先确认它到底跟不跟：ja 停在南北朝，标题是
 * 「南北朝の歴史地図」，而 meta description 与 og:description 仍写着「倭の古墳時代から
 * 明治までを十の断代・三十一の時代図で辿る…」。zh / en 两种语言的 description 都随年份改，
 * 只有 ja 两处都是静态句。
 *
 * 不自己编日文：站内的 ja 断代小传（atlasApp.dynasties[i].summary）本来就是日文
 * （「京都の足利氏と吉野の南朝が並び立ち、1392年に合一するまで…」），拿它的第一句就够了。
 * 句式：断代名（年 — 年）の領域・国郡と地名を描く歴史地図。＋ 小传首句。
 *
 * 但直接写不管用：实测写下去 1.5 秒内就被应用包换回那句静态长文（它盯 head，或按帧重写）。
 * 上一轮在标题上踩过同一个坑 —— 那时候「改写成自己的再落盘」把主线程锁死了。这里换另一条：
 * 把三张 meta 的写入拦在元素上（setAttribute 与 content 属性各拦一层），应用包写的那句
 * 「不含当前断代名」的静态日文直接吞掉、一个字节不落盘；落盘的就只剩我们这句。不落盘
 * 就没有 head 变动，它的观察者不会再被自己喂到。
 *
 * 只碰这三张 meta 的 content，不碰标题、不碰可见文字；非 ja 语种不介入（拦截直接放行）。
 */
(function () {
  "use strict";
  if (window.__NI_DESC_JA__) return;
  window.__NI_DESC_JA__ = 1;

  var IDS = ["meta-description", "og-description", "tw-description"];
  var CAP = 148;

  function isJa() {
    return /^ja/i.test(document.documentElement.getAttribute("lang") || "");
  }
  function year() {
    var t = document.getElementById("scrubber-track");
    var v = t && parseInt(t.getAttribute("aria-valuenow"), 10);
    if (!isNaN(v)) return v;
    try { return window.atlasApp.currentYear; } catch (e) { return null; }
  }
  function dyns() {
    try { return (window.atlasApp && window.atlasApp.dynasties) || []; } catch (e) { return []; }
  }
  function eraName(i) {
    var c = document.querySelector('#dynasty-bands .band-cell[data-dynasty-idx="' + i + '"]');
    if (!c) return "";
    var t = c.getAttribute("aria-label") || c.getAttribute("title") || c.textContent || "";
    return t.split("（")[0].split("(")[0].trim();
  }
  function cur() {
    var d = dyns(), y = year();
    if (!d.length || y === null) return null;
    for (var i = 0; i < d.length; i++) {
      if (y >= d[i].fromYear && (y < d[i].toYear || i === d.length - 1)) {
        return { i: i, from: d[i].fromYear, to: d[i].toYear, era: eraName(i), sum: d[i].summary || "" };
      }
    }
    return null;
  }
  function first(s) {
    s = String(s || "").replace(/\s+/g, " ").trim();
    if (!s) return "";
    var k = s.indexOf("。");
    var one = k > 0 ? s.slice(0, k + 1) : s;
    return one.length > 78 ? one.slice(0, 77) + "…" : one;
  }
  function textFor(c) {
    if (!c || !c.era) return "";
    var head = c.era + "（" + c.from + " — " + c.to + "）の領域・国郡と地名を描く歴史地図。";
    var body = first(c.sum);
    var s = head + body;
    if (s.length > CAP) s = s.slice(0, CAP - 1) + "…";
    return s;
  }

  /* 应用包写的那句静态日文里不含当前断代名 → 判定为「该吞掉的」 */
  function isStatic(v) {
    if (!isJa() || typeof v !== "string") return false;
    var c = cur();
    if (!c || !c.era) return false;
    return v.indexOf(c.era) < 0;
  }

  function guard(el) {
    if (!el || el.__niDescGuard) return;
    el.__niDescGuard = 1;
    var setAttr = el.setAttribute;
    el.setAttribute = function (name, val) {
      if (String(name).toLowerCase() === "content" && isStatic(val)) return;
      return setAttr.call(this, name, val);
    };
    try {
      var d = Object.getOwnPropertyDescriptor(Element.prototype, "content") ||
              Object.getOwnPropertyDescriptor(HTMLMetaElement.prototype, "content");
      if (d && d.get && d.set) {
        Object.defineProperty(el, "content", {
          configurable: true, enumerable: true,
          get: function () { return d.get.call(this); },
          set: function (v) { if (isStatic(v)) return; d.set.call(this, v); }
        });
      }
    } catch (e) {}
  }

  function write(v) {
    if (!v) return;
    for (var i = 0; i < IDS.length; i++) {
      var el = document.getElementById(IDS[i]);
      if (!el) continue;
      guard(el);
      if (el.getAttribute("content") !== v) el.setAttribute("content", v);
    }
  }

  function apply() {
    if (!isJa()) return;
    var c = cur();
    if (!c) return;
    write(textFor(c));
  }

  function boot() {
    apply();
    var t = document.getElementById("scrubber-track");
    if (t) {
      try {
        new MutationObserver(function () { apply(); })
          .observe(t, { attributes: true, attributeFilter: ["aria-valuenow"] });
      } catch (e) {}
    }
    try {
      new MutationObserver(function () { apply(); })
        .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    } catch (e) {}
    /* 应用包会在启动后一段时间写一次静态日文描述，晚一步覆盖掉它 */
    setTimeout(apply, 1500);
    setTimeout(apply, 3600);
    setTimeout(apply, 6500);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
