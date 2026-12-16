/* 日本站 v264 · 标签页标题跟断代（hs1）
 *
 * 缺口：翻到哪一年，浏览器标签上永远是同一句「大八洲図譜 · 倭国至明治（五畿七道 · 令制国）」。
 * 参考站不是这样：它停在春秋就是「春秋历史地图（前770 — 前476）疆域政区与古今地名 · 江山时序」，
 * 换到战国就换成战国那句。我们的 share 卡片 og:title / twitter:title、meta 描述都已经跟着断代走
 * （实测跳到 1401 年变「南北朝历史地图（1336 — 1467）…」），唯独 <title> 没跟 —— 标签页、
 * 收藏夹、分享链接的默认标题、读屏读到的文档名，都还是笼统一句。
 *
 * 与它同源的 ja meta description 也停在通用句上（zh / en 都随年份改）。那一处牵动 head 里的
 * 多张 meta，本轮不碰 —— 一写就和应用包的 head 观察者打架，收不干净，留作下轮单独做。
 *
 * 做法：不写死任何一句文案，从页面自己已有的本地化断代词里拼：
 *   断代名取 .band-cell 的 aria-label / title（bn1 已按语种写好：古坟 / 古墳 / 倭・古墳 / Wa / Kofun）；
 *   年份区间取 atlasApp.dynasties[i].fromYear / toYear。
 * 标题四语各一套句式，品牌名沿用站内写法（大八洲図譜 / Ōyashima Zufu）。ja 描述在本语种描述
 * 不含当前断代名时，用 og:description（那份本来就跟着断代走）顶上。
 *
 * 真正卡住位置的，是应用包里那个 title-guard：它盯 head 的任何变动，只要标题不等于那句
 * 静态站名就写回去。于是「每断代一句标题」永远活不过一帧。这里不去改那个包，只把它的写入
 * 拦在 setter 上：它写的是笼统站名时直接吞掉、一个字都不落盘 —— 不落盘就没有 head 变动，
 * 它的 observer 也就不会再触发，来回收敛成静默。写带断代的标题的路径原样放行。
 *
 * 教训（第一版踩过）：拦截之后若「替换成自己的标题再落盘」，每次落盘都是一次 head 变动，
 * 又喂给那个 observer，两秒内就把主线程锁死。改成「静默丢弃」才收敛。
 */
(function () {
  "use strict";
  if (window.__NI_HEAD_SYNC__) return;
  window.__NI_HEAD_SYNC__ = 1;

  var BRAND = { zh: "大八洲図譜", tw: "大八洲図譜", ja: "大八洲図譜", en: "Ōyashima Zufu" };

  function lang() {
    var l = (document.documentElement.getAttribute("lang") || "").toLowerCase();
    if (/^en/.test(l)) return "en";
    if (/^ja/.test(l)) return "ja";
    if (/hant|tw|hk/.test(l)) return "tw";
    return "zh";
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
  function cell(i) {
    return document.querySelector('#dynasty-bands .band-cell[data-dynasty-idx="' + i + '"]');
  }
  function eraName(i) {
    var c = cell(i);
    if (!c) return "";
    var t = c.getAttribute("aria-label") || c.getAttribute("title") || c.textContent || "";
    return t.split("（")[0].split("(")[0].trim();
  }
  function cur() {
    var d = dyns(), y = year();
    if (!d.length || y === null) return null;
    for (var i = 0; i < d.length; i++) {
      if (y >= d[i].fromYear && (y < d[i].toYear || i === d.length - 1)) {
        return { i: i, from: d[i].fromYear, to: d[i].toYear, era: eraName(i) };
      }
    }
    return null;
  }

  function titleFor(c) {
    var L = lang(), brand = BRAND[L] || BRAND.zh;
    if (!c.era) return "";
    if (L === "en") return c.era + " (" + c.from + "–" + c.to + ") Map · " + brand;
    if (L === "ja") return c.era + "の歴史地図（" + c.from + "—" + c.to + "） · " + brand;
    if (L === "tw") return c.era + "歷史地圖（" + c.from + " — " + c.to + "）疆域政區與古今地名 · " + brand;
    return c.era + "历史地图（" + c.from + " — " + c.to + "）疆域政区与古今地名 · " + brand;
  }

  var last = "";
  function apply(force) {
    var c = cur();
    if (!c) return;
    var t = titleFor(c);
    if (!t) return;
    if (force || document.title !== t) document.title = t;
    if (t !== last) { last = t; }
  }


  /* 把应用包 title-guard 的回写吞掉：不落盘 → head 不变 → 它不再触发 */
  function wrapSetter() {
    try {
      var d = Object.getOwnPropertyDescriptor(Document.prototype, "title");
      if (!d || !d.set || d.set.__niHead) return;
      var set = function (v) {
        if (typeof v === "string") {
          var c = cur(), want = c ? titleFor(c) : "";
          if (want) {
            var brand = BRAND[lang()] || BRAND.zh;
            var looksSiteName = (v.indexOf(brand) >= 0 || /日本歴史地図|日本历史地图|Japanese Historical Atlas/.test(v));
            /* 只认「和我们算出来的那句一字不差」这一条放行。用 era 名做包含判断会误伤：
               「大八洲図譜 · 倭国至明治…」里天然带「明治」二字，明治那一格就漏过去了。 */
            if (looksSiteName && v !== want) return; /* 静默丢弃，不写 */
          }
        }
        d.set.call(this, v);
      };
      set.__niHead = 1;
      Object.defineProperty(Document.prototype, "title", {
        configurable: true, enumerable: d.enumerable, get: d.get, set: set
      });
    } catch (e) {}
  }

  function boot() {
    wrapSetter();
    apply(true);
    /* 年份变了：#scrubber-track 的 aria-valuenow 由主包 / se1 更新，盯它就够 */
    var t = document.getElementById("scrubber-track");
    if (t) {
      try {
        new MutationObserver(function () { apply(); })
          .observe(t, { attributes: true, attributeFilter: ["aria-valuenow"] });
      } catch (e) {}
    }
    /* 语种变了：html lang 变 */
    try {
      new MutationObserver(function () { apply(true); })
        .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    } catch (e) {}
    setTimeout(function () { apply(true); }, 1200);
    setTimeout(function () { apply(true); }, 3200);
    /* 自检：别处偶尔会按站名常量回写；缺断代名才动，稳定后就是空转 */
    setInterval(function () { if (last !== document.title || document.title.indexOf((cur() || {}).era || '\u0000') < 0) apply(); }, 1200);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
