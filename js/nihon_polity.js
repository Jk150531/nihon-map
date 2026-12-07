/* nihon_polity.js — 补全「政权面板 · 相关大事」
   问题：非 curated 的政权（如江户幕府）用 policy.keywords / places 去匹配时代年表，
   而年表标题是「江户开幕」「锁国完成」这类，不含「江户幕府」「德川」，于是匹配不到任何条目，
   面板就掉进 polity-empty 占位：「— 《左传》对本国仅零星提及……」——这本来是给春秋小国用的兜底文案。
   做法：原逻辑有结果就原样返回；为空且该政权存续 ≥25 年时，退回「该政权时间窗内的时代大事」。
   春秋小国（存续很短或时代无年表）不受影响，占位文案保持原样。 */
(function () {
  'use strict';
  if (window.__NI_POLITY__) return;
  window.__NI_POLITY__ = 1;

  function patch() {
    var A = window.atlasApp;
    if (!A || typeof A._polityEvents !== 'function') { setTimeout(patch, 150); return; }
    if (A.__niPolityPatched) return;
    A.__niPolityPatched = 1;

    var orig = A._polityEvents;
    A._polityEvents = function (t) {
      var out = orig.call(this, t);
      if (out && out.length) return out;
      try {
        if (!t || t.curated) return out;
        /* 快照里取出来的政权，from/to 常常就是当前那一年；真实存续区间要按疆域阶段算 */
        var from = t.from, to = t.to;
        var stages = (typeof this._polityStages === 'function' && this._polityStages(t)) || [];
        if (stages.length) {
          var lo = stages[0].from, hi = stages[0].to;
          for (var q = 1; q < stages.length; q++) {
            if (stages[q].from < lo) lo = stages[q].from;
            if (stages[q].to > hi) hi = stages[q].to;
          }
          from = lo; to = hi;
        }
        if (to - from < 25) {
          /* 快照政权常常查不到疆域阶段，就用当前时代本身的跨度兜底 */
          var dy = (this.dynasties || [])[this.dynastyIdx];
          if (dy && typeof dy.fromYear === 'number' && dy.toYear - dy.fromYear >= 25) {
            from = dy.fromYear; to = dy.toYear;
          }
        }
        if (!(to - from >= 25)) return out;

        var dyns = this.dynasties || [];
        var list = [], seen = {};
        for (var i = 0; i < dyns.length; i++) {
          var ms = dyns[i].milestones || [];
          for (var j = 0; j < ms.length; j++) {
            var m = ms[j];
            if (typeof m.year !== 'number') continue;
            /* 开幕、上洛这类事件常比政权元年早一两年，给 ±3 年余量 */
            if (m.year < from - 3 || m.year > to + 3) continue;
            var k = m.year + ':' + String(m.headline || '').replace(/\s+/g, '');
            if (seen[k]) continue;
            seen[k] = 1;
            list.push({ year: m.year, dynasty: dyns[i], milestone: m, coord: m.coord || null });
          }
        }
        list.sort(function (a, b) { return a.year - b.year; });
        return list;
      } catch (e) { return out; }
    };
  }
  patch();
})();
