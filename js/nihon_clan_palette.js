/* ⚠ 已废弃（2026-12-20）：本文件从未被 index.html / nihon_load.js / n29_glue.js 引用，
   属于死代码。配色逻辑（v3，江户四帧单色 / 明治主政权单色 / 幕末·战国·南北朝按势力）
   已并入会被加载的 js/nihon_heian_phase_fix.js。改配色请改那边，别再改这里；
   下次需要动 index.html 时可整文件删除。 */
/* 日本站 · 势力配色 v3（家紋主色系统 + 时代口径）
   设计依据：
   1) 每家的填色 = 该家家紋的「主色」——赤（武田菱・大内菱・丸十）、紺藍（細川九曜・島津丸十）、
      紫（六角目結・土岐桔梗・下がり藤）、緑（上杉竹雀・三つ葉葵・仙台笹）、青磁（畠山亀甲）、
      金茶（織田木瓜・朝倉木瓜）、黒（後北条三つ鱗）……
   2) 同一帧里并存的每一家，Lab ΔE2000 ≥ 18（相邻領国 ≥ 24）；同色系靠明度阶梯拉开
      （例：幕府 22% 明度 → 御三家 32% → 上杉 44% → 山内 58%）。
   3) 只在运行时改 snapshot.polities[].tint / stroke，不动 snapg_*.js 三个大数据文件。
   4) 描边强制取填色的 0.55 暗调，避免数据层残留描边把色相吃掉。
   5) v3 时代口径：统一王朝单色，割据期才分势力 ——
      江户四帧（1603/1700/1780/1840）整帧幕府单色；幕末 1868 才按藩分色；
      明治三帧（ATLAS_MEIJI47）一个统一国家，主政权单色，县界在 prefectures 独立图层不染；
      战国按大名领、南北朝按势力，沿用 v2 的家紋色表。 */
(function () {
  "use strict";
  if (window.__NIHON_CLAN_PALETTE_V3__) return;
  window.__NIHON_CLAN_PALETTE_V3__ = true;

  /* 统一王朝：整帧单色（幕府色） */
  var EDO_SHOGUN = "#1E4433";
  var UNIFIED = {
    "s_nihon_1603": EDO_SHOGUN,
    "s_nihon_1700": EDO_SHOGUN,
    "s_nihon_1780": EDO_SHOGUN,
    "s_nihon_1840": EDO_SHOGUN
  };
  /* 明治：统一国家单色 */
  var MEIJI = "#2F5A78";

  var C = {
    /* ══ 戦国 · 守護大名／戦国大名 ══ */
    "細川氏": "#2E5FA8",        /* 細川九曜 · 濃紺 */
    "山名氏": "#6E6478",        /* 二つ引両 · 灰紫 */
    "大内氏": "#C94F26",        /* 大内菱 · 朱 */
    "尼子氏": "#1A7F8C",        /* 平四つ目結 · 青緑 */
    "六角氏": "#6B3FA0",        /* 目結 · 紫 */
    "土岐氏": "#B0528F",        /* 桔梗 · 紅紫 */
    "斯波氏": "#8A6A3C",        /* 二つ引両 · 錆茶 */
    "斯波・畠山": "#8A6A3C",
    "畠山氏": "#16886F",        /* 三つ盛亀甲 · 青磁 */
    "上杉氏": "#4A9A46",        /* 竹に飛雀 · 松葉 */
    "長尾氏（上杉）": "#4A9A46",
    "武田氏": "#8C1631",        /* 武田菱 · 臙脂 */
    "今川氏": "#8D93D2",        /* 二つ引両 · 藤 */
    "北条氏（後北条）": "#33322F", /* 三つ鱗 · 墨 */
    "朝倉氏": "#D3B33C",        /* 三つ盛木瓜 · 山吹 */
    "朝倉氏（残）": "#D3B33C",
    "島津氏": "#103C5E",        /* 丸に十文字 · 濃藍 */
    "大友氏": "#E88E4A",        /* 杏葉 · 柑子 */
    "伊達氏": "#20566B",        /* 竹に雀 · 錆青 */
    "毛利氏": "#A8456A",        /* 一文字三星 · 紅 */
    "三好氏": "#7A6B4A",        /* 釘抜 · 利休茶 */
    "長宗我部氏": "#8FAE2E",    /* 七つ片喰 · 萌黄 */
    "織田氏": "#B07A18",        /* 木瓜 · 金茶 */
    "織田氏（残）": "#B07A18",
    "豊臣政権": "#E8CE72",      /* 五七桐 · 桐金 */
    "羽柴氏": "#E8CE72",
    "徳川氏": "#1B5E33",        /* 三つ葉葵 · 葵緑 */
    "本願寺": "#8E5C9E",        /* 下がり藤 · 藤紫 */
    "浅井氏": "#6E9440",        /* 三つ盛亀甲 · 若竹 */
    "赤松氏": "#5A8A50",        /* 二つ引両 · 常磐 */

    /* ══ 中世 ══ */
    "平家": "#A83430",          /* 揚羽蝶 · 紅 */
    "源氏": "#45539E",          /* 笹竜胆 · 藍 */
    "奥州藤原氏": "#8E5C9E",    /* 下がり藤 · 藤紫 */
    "鎌倉幕府": "#2F7346",      /* 幕府 · 深緑 */
    "鎌倉幕府（残）": "#2F7346",
    "室町幕府": "#3F6EA0",      /* 幕府 · 藍 */
    "建武政権": "#8A7A34",      /* 建武 · 黄土 */
    "北朝（足利）": "#3F5F9E",
    "南朝（吉野）": "#B8363F",
    "元（征東行省）": "#7C7A92",

    /* ══ 古代〜明治 政権 ══ */
    "大和朝廷": "#7A5A2E",
    "大和朝廷（倭王）": "#7A5A2E",
    "大和朝廷（邪馬台）": "#7A5A2E",
    "朝廷（国司）": "#7A5A2E",
    "朝廷（院政）": "#7A5A2E",
    "国造諸国": "#B7A277",
    "諸国国造": "#B7A277",
    "吉備": "#2E8A6E",
    "出雲": "#40639E",
    "毛野": "#8C5AA0",
    "筑紫": "#C87950",
    "筑紫国造": "#C87950",
    "隼人": "#9E4453",
    "大日本帝国": "#2F5A78",
    "大日本帝国（廃藩置県）": "#2F5A78",
    "明治政府（府県）": "#7A6A52",
    "明治政府（府藩県三治）": "#7A6A52",
    "府県": "#7A6A52",
    "府県（三府七十二県）": "#7A6A52",

    /* ══ 地域・無主（低彩度で「勢力外」を示す） ══ */
    "諸大名": "#C2B69C",
    "蝦夷": "#94999B",
    "松前蝦夷": "#94999B",
    "北海道庁": "#94999B",
    "開拓使": "#94999B",
    "開拓使（蝦夷地）": "#94999B",
    "琉球": "#74A8C0",
    "琉球藩": "#74A8C0",
    "沖縄県": "#74A8C0",

    /* ══ 江戸幕藩 ══ */
    "江戸幕府": "#1E4433",
    "旧幕府・天領": "#6E6A60",
    "御三家": "#4E9A5A",
    "前田加賀": "#C9707F",      /* 梅鉢 · 桃 */
    "越前松平": "#2B6B3E",
    "島津薩摩": "#103C5E",
    "毛利長州": "#A8456A",
    "浅野広島": "#6F8FB8",      /* 鷹の羽 · 灰青 */
    "細川熊本": "#2E5FA8",
    "黒田福岡": "#6B4298",      /* 藤巴 · 藤 */
    "鍋島佐賀": "#D0752E",      /* 杏葉 · 橙 */
    "池田鳥取": "#7A4530",
    "池田岡山": "#BF9A3A",
    "佐竹秋田": "#A8B23C",      /* 五本骨扇 · 若苗 */
    "南部盛岡": "#3E8296",
    "上杉米沢": "#6CBE6A",
    "蒲生会津": "#B85AA8",
    "藤堂津": "#3E9484",        /* 蔦 · 青緑 */
    "蜂須賀徳島": "#6E5A30",
    "山内土佐": "#CBE3A6",
    "堀尾出雲": "#8578A8",
    "伊予諸藩": "#9C8C6E",
    "宗対馬": "#6A4A6E",
    "諸藩": "#CFC3AC",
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
    var hit = 0;
    Object.keys(S).forEach(function (k) {
      var s = S[k];
      if (!s || !s.polities) return;
      var uni = UNIFIED[k];
      s.polities.forEach(function (p) {
        if (uni) {                       /* 统一王朝：整帧单色 */
          p.tint = uni;
          p.stroke = darker(uni, 0.55);
          hit++;
          return;
        }
        var c = C[p.title];
        if (!c) return;
        p.tint = c;
        p.stroke = darker(c, 0.55);   /* 强制覆盖数据层描边，色相不被吃掉 */
        hit++;
      });
    });

    /* 明治三帧：统一国家主政权单色；prefecture 条目属县界图层，不染 */
    var M = window.ATLAS_MEIJI47 || {};
    Object.keys(M).forEach(function (k) {
      var s = M[k];
      if (!s || !s.p) return;
      s.p.forEach(function (p) {
        if (p.category === "prefecture") return;
        if (p.role === "main" || !p.category) {
          p.tint = MEIJI;
          p.stroke = darker(MEIJI, 0.55);
          hit++;
        }
      });
    });

    window.__NIHON_CLAN_PALETTE__ = hit;
    window.__NIHON_CLAN_PALETTE__TABLE = C;
    window.__NIHON_CLAN_PALETTE__UNIFIED = UNIFIED;
    return hit;
  }

  /* 日本帧才提不透明度：中国帧保持原样，避免把江山时序的配色压沉 */
  function markFrame() {
    var svg = document.getElementById("atlas-svg");
    if (!svg) return;
    var ps = document.querySelectorAll("#grp-polities path.polity-shape");
    if (!ps.length) return;
    var jp = 0;
    for (var i = 0; i < ps.length; i++) {
      var t = (ps[i].dataset && ps[i].dataset.polityTitle) || "";
      if (C[t]) jp++;
    }
    svg.classList.toggle("is-nihon-clan", jp >= Math.max(2, ps.length * 0.5));
  }

  function injectCss() {
    if (document.getElementById("nihon-clan-palette-css")) return;
    var st = document.createElement("style");
    st.id = "nihon-clan-palette-css";
    st.textContent =
      "#atlas-svg.is-nihon-clan.terrain-active #grp-polities .polity-shape{fill-opacity:.70 !important}" +
      "#atlas-svg.is-nihon-clan.terrain-active #grp-polities .polity-shape.rival{fill-opacity:.64 !important}" +
      "#atlas-svg.is-nihon-clan.terrain-active #grp-polities .polity-shape.protectorate{fill-opacity:.52 !important}" +
      "#atlas-svg.is-nihon-clan #grp-polities .polity-shape{fill-opacity:.56 !important}" +
      "#atlas-svg.is-nihon-clan #grp-polities .polity-shape.is-dimmed{fill-opacity:.26 !important}";
    (document.head || document.documentElement).appendChild(st);
  }

  var hit = apply();
  injectCss();
  /* 数据晚到时再补一次 */
  if (!hit) {
    var n = 0;
    var iv = setInterval(function () {
      n++;
      if (apply() || n > 40) clearInterval(iv);
    }, 250);
  }

  var mo = new MutationObserver(function () {
    markFrame();
  });
  var attach = setInterval(function () {
    var g = document.getElementById("grp-polities");
    if (!g) return;
    clearInterval(attach);
    mo.observe(g, { childList: true, subtree: false });
    markFrame();
  }, 300);
  window.addEventListener("atlas:frame", markFrame);
  setInterval(markFrame, 1500);
})();
