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

/* ──────────────────────────────────────────────────────────────
   nihon_clan_palette v3（原独立文件从未被 index.html 引入，这里并入已加载文件）
   口径：统一王朝单色，割据期才分势力 ——
   · 江户四帧 1603/1700/1780/1840：整帧幕府单色（#1E4433）
   · 幕末 1868（s_nihon_1868）：按藩分色，沿用家紋色表
   · 明治三帧 ATLAS_MEIJI47：主政权单色（#2F5A78），县界 prefecture 图层不染
   · 战国按大名领、南北朝按势力，沿用家紋色表
   ────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  if (window.__NIHON_CLAN_PALETTE_V3__) return;
  window.__NIHON_CLAN_PALETTE_V3__ = 1;

  var EDO_SHOGUN = "#1E4433";
  var MEIJI = "#2F5A78";
  var UNIFIED = {
    "s_nihon_1603": EDO_SHOGUN,
    "s_nihon_1700": EDO_SHOGUN,
    "s_nihon_1780": EDO_SHOGUN,
    "s_nihon_1840": EDO_SHOGUN
  };

  var C = {
    "細川氏": "#2E5FA8", "山名氏": "#6E6478", "大内氏": "#C94F26", "尼子氏": "#1A7F8C",
    "六角氏": "#6B3FA0", "土岐氏": "#B0528F", "斯波氏": "#8A6A3C", "斯波・畠山": "#8A6A3C",
    "畠山氏": "#16886F", "上杉氏": "#4A9A46", "長尾氏（上杉）": "#4A9A46", "武田氏": "#8C1631",
    "今川氏": "#8D93D2", "北条氏（後北条）": "#33322F", "朝倉氏": "#D3B33C", "朝倉氏（残）": "#D3B33C",
    "島津氏": "#103C5E", "大友氏": "#E88E4A", "伊達氏": "#20566B", "毛利氏": "#A8456A",
    "三好氏": "#7A6B4A", "長宗我部氏": "#8FAE2E", "織田氏": "#B07A18", "織田氏（残）": "#B07A18",
    "豊臣政権": "#E8CE72", "羽柴氏": "#E8CE72", "徳川氏": "#1B5E33", "本願寺": "#8E5C9E",
    "浅井氏": "#6E9440", "赤松氏": "#5A8A50",
    "平家": "#A83430", "源氏": "#45539E", "奥州藤原氏": "#8E5C9E", "鎌倉幕府": "#2F7346",
    "鎌倉幕府（残）": "#2F7346", "室町幕府": "#3F6EA0", "建武政権": "#8A7A34",
    "北朝（足利）": "#3F5F9E", "南朝（吉野）": "#B8363F", "元（征東行省）": "#7C7A92",
    "大和朝廷": "#7A5A2E", "大和朝廷（倭王）": "#7A5A2E", "大和朝廷（邪馬台）": "#7A5A2E",
    "朝廷（国司）": "#7A5A2E", "朝廷（院政）": "#7A5A2E", "国造諸国": "#B7A277", "諸国国造": "#B7A277",
    "吉備": "#2E8A6E", "出雲": "#40639E", "毛野": "#8C5AA0", "筑紫": "#C87950", "筑紫国造": "#C87950",
    "隼人": "#9E4453", "大日本帝国": "#2F5A78", "大日本帝国（廃藩置県）": "#2F5A78",
    "明治政府（府県）": "#7A6A52", "明治政府（府藩県三治）": "#7A6A52", "府県": "#7A6A52",
    "府県（三府七十二県）": "#7A6A52",
    "諸大名": "#C2B69C", "蝦夷": "#94999B", "松前蝦夷": "#94999B", "北海道庁": "#94999B",
    "開拓使": "#94999B", "開拓使（蝦夷地）": "#94999B", "琉球": "#74A8C0", "琉球藩": "#74A8C0",
    "沖縄県": "#74A8C0",
    "江戸幕府": "#1E4433", "旧幕府・天領": "#6E6A60", "御三家": "#4E9A5A", "前田加賀": "#C9707F",
    "越前松平": "#2B6B3E", "島津薩摩": "#103C5E", "毛利長州": "#A8456A", "浅野広島": "#6F8FB8",
    "細川熊本": "#2E5FA8", "黒田福岡": "#6B4298", "鍋島佐賀": "#D0752E", "池田鳥取": "#7A4530",
    "池田岡山": "#BF9A3A", "佐竹秋田": "#A8B23C", "南部盛岡": "#3E8296", "上杉米沢": "#6CBE6A",
    "蒲生会津": "#B85AA8", "藤堂津": "#3E9484", "蜂須賀徳島": "#6E5A30", "山内土佐": "#CBE3A6",
    "堀尾出雲": "#8578A8", "伊予諸藩": "#9C8C6E", "宗対馬": "#6A4A6E", "諸藩": "#CFC3AC",
    "諸藩・新政府": "#CFC3AC"
  };

  function darker(hex, k) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.round(((n >> 16) & 255) * k);
    var g = Math.round(((n >> 8) & 255) * k);
    var b = Math.round((n & 255) * k);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function apply() {
    var S = window.ATLAS_SNAPSHOTS || {};
    var snapHit = 0, hit = 0;
    Object.keys(S).forEach(function (k) {
      var s = S[k];
      if (!s || !s.polities) return;
      var uni = UNIFIED[k];
      s.polities.forEach(function (p) {
        if (uni) {
          if (p.tint === uni) return;
          p.tint = uni;
          p.stroke = darker(uni, 0.55);
          hit++; snapHit++;
          return;
        }
        var c = C[p.title];
        if (!c) return;
        p.tint = c;
        p.stroke = darker(c, 0.55);
        hit++; snapHit++;
      });
    });

    var M = window.ATLAS_MEIJI47 || {};
    Object.keys(M).forEach(function (k) {
      var s = M[k];
      if (!s || !s.p) return;
      s.p.forEach(function (p) {
        if (p.category === "prefecture") return;
        if (p.tint === MEIJI) return;
        p.tint = MEIJI;
        p.stroke = darker(MEIJI, 0.55);
        hit++;
      });
    });

    window.__NIHON_CLAN_PALETTE__ = hit;
    window.__NIHON_CLAN_PALETTE_SNAP__ = snapHit;
    window.__NIHON_CLAN_PALETTE__TABLE = C;
    window.__NIHON_CLAN_PALETTE__UNIFIED = UNIFIED;
    return snapHit;
  }

  function repaint() {
    try {
      var app = window.atlasApp;
      if (app && typeof app.render === "function") app.render();
      else window.dispatchEvent(new Event("atlas:frame"));
    } catch (e) {}
  }

  var n = 0;
  function tick() {
    n++;
    var got = apply();
    if (got) { repaint(); return true; }
    return false;
  }
  if (!tick()) {
    var iv = setInterval(function () {
      if (tick() || n > 80) clearInterval(iv);
    }, 250);
    setTimeout(function () { clearInterval(iv); }, 24000);
  }
  /* 切时代后数据可能重建，重跑一次即可（幂等，已同色则不计） */
  window.addEventListener("atlas:frame", function () {
    setTimeout(function () { if (apply()) repaint(); }, 60);
  });
})();
