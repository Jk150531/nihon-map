/* nihon_heian_phase_fix.js -- the Heian phase table had one extra entry.
 *
 * Symptom: ?year=1030 shows "Heian . Stage 2/4 (1016-1049)" but draws the Engi
 * (901-923) snapshot of provincial governors; every later phase is off by one,
 * so 1050-1179 draws the cloister government and 1180-1184 finally gets the
 * Genpei war.
 * Cause: PH.heian in the main bundle carries an extra {until:1016} entry, while
 * only three Heian snapshots exist (900 / 1050 / 1180). The table should be
 * 1050 / 1180 / 1185.
 * Fix: once DYNASTY_DATA is up, replace heian.phases with the three-phase table
 * so each window contains the year its snapshot draws. In-memory only: no new
 * request, no change to the bundle.
 */
(function () {
  'use strict';
  if (window.__NIHON_HEIAN_FIX__) return;
  window.__NIHON_HEIAN_FIX__ = 1;
  var P = [{until:1050,snap:'s_heian_900',overview:'\u5ef6\u559c \u00b7 \u56fd\u53f8\u53d7\u9886\u5236'},{until:1180,snap:'s_heian_1050',overview:'\u9662\u653f \u00b7 \u5965\u5dde\u85e4\u539f\u6c0f\u636e\u5e73\u6cc9'},{until:1185,snap:'s_heian_1180',overview:'\u6e90\u5e73\u4e89\u4e71 \u00b7 \u6cbb\u627f\u5bff\u6c38\uff08\u5e73\u5bb6\u56db\u5341\u4e94\u56fd\uff0f\u6e90\u6c0f\u5341\u56db\u56fd\uff09'}];
  function hp() {
    var d = window.DYNASTY_DATA;
    if (!d || !d.length) return false;
    for (var i = 0; i < d.length; i++) {
      var x = d[i];
      if (!x || x.key !== 'heian' || !x.phases) continue;
      var g = x.phases.map(function (q) { return q.until; }).join(',');
      if (g === '1050,1180,1185') return true;
      if (g !== '1016,1050,1180,1185') return false;
      x.phases = P.map(function (q) { return { until: q.until, snap: q.snap, overview: q.overview }; });
      window.__NIHON_HEIAN_STATE__ = 'patched';
      return true;
    }
    return false;
  }
  if (hp()) return;
  var n = 0, iv = setInterval(function () { n++; if (hp() || n > 250) clearInterval(iv); }, 30);
  setTimeout(function () { clearInterval(iv); }, 9000);
})();
