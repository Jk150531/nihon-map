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
