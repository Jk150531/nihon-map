/* 日本站 · 史事与人物去重（build nihon21）
   仅在同一断代（同一人物）内部判定，规则：年份相近 + 题面同指 → 合并为一条，
   保留信息更全的注文，删掉重复项。跨断代/跨人物的“同一事件多人记载”不删，
   避免把不同视角的史实当成重复内容。 */
(function () {
  "use strict";

  function nrm(s) {
    return String(s == null ? "" : s)
      .replace(/\d+/g, "")
      .replace(/[，。、；：！？“”‘’（）()《》〈〉·・—…「」『』,.;:!?'"\[\]\-\s　]/g, "");
  }
  function sim(a, b) {
    a = nrm(a); b = nrm(b);
    if (!a || !b) return 0;
    if (a === b) return 1;
    if (a.length > 5 && (a.indexOf(b) >= 0 || b.indexOf(a) >= 0)) return 0.9;
    var n = Math.min(a.length, b.length), c = 0;
    for (var i = 0; i < n; i++) { if (a.charAt(i) === b.charAt(i)) c++; }
    return c / Math.max(a.length, b.length);
  }
  function mergeNote(a, b) {
    a = String(a || ""); b = String(b || "");
    if (!a) return b;
    if (!b) return a;
    if (a === b) return a;
    if (a.indexOf(b) >= 0) return a;
    if (b.indexOf(a) >= 0) return b;
    return a + "；" + b;
  }
  /* 语义同指、但字面相似度低的成对项：按 (断代, 年份集合) 指定，只认同一史实 */
  var PAIRS = {
    "3": [[794, 794], [1086, 1095]],      // 迁都平安京两写；白河院政两写
    "7": [[1592, 1593]]                    // 文禄之役 出兵与胶着同属一役
  };

  function dedupeList(list, log, tag) {
    if (!Array.isArray(list) || list.length < 2) return 0;
    var removed = 0;
    for (var i = 0; i < list.length; i++) {
      if (!list[i]) continue;
      for (var j = i + 1; j < list.length; j++) {
        if (!list[j]) continue;
        var a = list[i], b = list[j];
        var ya = Number(a.year || 0), yb = Number(b.year || 0);
        var s = sim(a.headline, b.headline);
        var hit = false;
        var pr = PAIRS[tag] || [];
        for (var k = 0; k < pr.length; k++) {
          var lo = Math.min(pr[k][0], pr[k][1]), hi = Math.max(pr[k][0], pr[k][1]);
          if (ya >= lo && ya <= hi && yb >= lo && yb <= hi) { hit = true; break; }
        }
        if (!hit && Math.abs(ya - yb) <= 2 && s >= 0.55) hit = true;
        if (!hit) continue;
        var keep = ya <= yb ? a : b;
        var drop = ya <= yb ? b : a;
        keep.year = Math.min(ya, yb) || keep.year;
        /* plus 条目的 note/headline 是 getter-only（语言切换动态取值），直接赋值会抛
           TypeError 并中断整轮 applyLocale（表现为「点日本語没反应」）。此处容错合并。 */
        try { keep.note = mergeNote(keep.note, drop.note); } catch (eN) {}
        try {
          if (!keep.site && drop.site) { keep.site = drop.site; keep.siteCoords = drop.siteCoords; }
          if (!keep.text && drop.text) keep.text = drop.text;
        } catch (eS) {}
        list.splice(list.indexOf(drop), 1);
        removed++;
        log.push([tag, keep.year, keep.headline, "<==", drop.year, drop.headline, Math.round(s * 100) / 100]);
        j = i;
      }
    }
    return removed;
  }

  function run() {
    var D = window.DYNASTY_DATA;
    if (!D) return false;
    var log = [], total = 0;
    Object.keys(D).forEach(function (k) {
      var d = D[k] || {};
      if (Array.isArray(d.milestones)) total += dedupeList(d.milestones, log, k);
      if (Array.isArray(d.bioMilestones)) {
        // 同一人物内部才合并，不同人物同年同役保留各自视角
        var groups = {};
        d.bioMilestones.forEach(function (b) {
          var p = b.personZh || b.personKey || "?";
          (groups[p] = groups[p] || []).push(b);
        });
        Object.keys(groups).forEach(function (p) {
          total += dedupeList(groups[p], log, k + ":" + p);
        });
      }
    });
    if (total) {
      window.__NIHON_DEDUP__ = (window.__NIHON_DEDUP__ || []).concat(log);
      console.log("[nihon-dedup] removed", total, log);
    }
    return true;
  }

  var tries = 0;
  var iv = setInterval(function () {
    tries++;
    if (run() && tries > 6) clearInterval(iv);
    if (tries > 1600) clearInterval(iv);
  }, 50);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run, { once: true });
  } else { run(); }
})();
