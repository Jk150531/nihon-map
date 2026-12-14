/* 日本站 · 名所・関隘（v141 / ps1）
   主站内核原生支持 STRATEGIC_PASSES（地图上的关隘节点 + 铭牌 + hover 冠名 + 搜索索引 +「较上一帧」差分），
   本站在 nihon_people.js 里把它清空成了 []。这里填回日本自己的关隘：
   三関（逢坂・不破・鈴鹿，天武朝设） + 白河の関（奥州口） + 江户两関所（箱根・碓氷）。
   字段与内核一致：key / ancientZh,ancientEn / modernZh,modernEn / rangeZh,rangeEn /
   chokepointZh,chokepointEn / appear / focusYear / coord / align / aliases。
   align 控制铭牌方位（l 左 / r 右 / t 上 / b 下），按各关周边留白手排。 */
(function () {
  "use strict";
  if (window.__NIHON_PASSES__) return;
  window.__NIHON_PASSES__ = true;

  var PASSES = [
    {key:"osaka",     ancientZh:"逢坂关", ancientEn:"Ōsaka Barrier",   modernZh:"逢坂山（大津）", modernEn:"Ōsaka Pass, Ōtsu",
     rangeZh:"近江・山城", rangeEn:"Ōmi / Yamashiro",
     chokepointZh:"东海道咽喉，京都东面的第一道门", chokepointEn:"Chokepoint of the Tōkaidō — the eastern gate of Kyoto",
     appear:672, focusYear:672, coord:[135.8550,34.9925], align:"l", aliases:["逢坂","逢坂山","あふさかのせき"]},
    {key:"fuwa",      ancientZh:"不破关", ancientEn:"Fuwa Barrier",    modernZh:"关原（不破郡）", modernEn:"Sekigahara, Fuwa",
     rangeZh:"美浓・近江", rangeEn:"Mino / Ōmi",
     chokepointZh:"东山道门户，壬申之乱与关原之战都在这条口子上打", chokepointEn:"Gate of the Tōsandō; Jinshin War and Sekigahara both fought at this mouth",
     appear:672, focusYear:672, coord:[136.4597,35.3636], align:"b", aliases:["不破","不破の関","関ヶ原"]},
    {key:"suzuka",    ancientZh:"铃鹿关", ancientEn:"Suzuka Barrier",  modernZh:"关町（龟山）", modernEn:"Sekichō, Kameyama",
     rangeZh:"伊势・近江", rangeEn:"Ise / Ōmi",
     chokepointZh:"东海道南线的收口，伊势湾一侧的陆上锁钥", chokepointEn:"Landward key on the southern Tōkaidō, inland of Ise Bay",
     appear:672, focusYear:672, coord:[136.3927,34.8563], align:"b", aliases:["鈴鹿","鈴鹿の関","すずかのせき"]},
    {key:"shirakawa", ancientZh:"白河关", ancientEn:"Shirakawa Barrier", modernZh:"白河（旗宿）", modernEn:"Shirakawa, Hatajuku",
     rangeZh:"陆奥入口", rangeEn:"Gateway to Mutsu",
     chokepointZh:"东海道北端关隘，往奥州的第一道门槛", chokepointEn:"Northern terminal barrier of the Tōkaidō, first threshold into Ōshū",
     appear:650, focusYear:800, coord:[140.2006,37.0153], align:"r", aliases:["白河の関","しらかわのせき","奥州"]},
    {key:"hakone",    ancientZh:"箱根关", ancientEn:"Hakone Barrier",  modernZh:"箱根（芦之湖）", modernEn:"Hakone, Lake Ashi",
     rangeZh:"相模・伊豆", rangeEn:"Sagami / Izu",
     chokepointZh:"东海道江户段的关口，入江户前最后一道查验", chokepointEn:"Barrier on the Edo stretch of the Tōkaidō, last check before Edo",
     appear:1600, focusYear:1600, coord:[139.0203,35.1925], align:"l", aliases:["箱根関所","箱根の関"]},
    {key:"usui",      ancientZh:"碓冰关", ancientEn:"Usui Barrier",    modernZh:"松井田（横川）", modernEn:"Matsuida, Yokokawa",
     rangeZh:"上野・信浓", rangeEn:"Kōzuke / Shinano",
     chokepointZh:"中山道最难的一段山口的关卡，越过后即入信浓", chokepointEn:"Barrier at the hardest pass of the Nakasendō; beyond it lies Shinano",
     appear:1600, focusYear:1600, coord:[138.6963,36.3423], align:"r", aliases:["碓氷関所","碓氷峠"]}
  ];

  /* 日语界面的关名：内核 _passName 认的是 this.locale，日语界面下它常残留成 'en'，
     关隘铭牌会直接显示英文。这里按 data-locale 改写成日文汉字表记，并同步 dataset。 */
  var JA_NAME = {osaka:"逢坂関", fuwa:"不破関", suzuka:"鈴鹿関", shirakawa:"白河関", hakone:"箱根関所", usui:"碓氷関所"};
  /* 日语位的副名与冠名（内核只备 en / zh 两套，这里补日文） */
  var JA_META = {
    osaka:     {modern:"逢坂山（大津）",   remark:"近江・山城", note:"東海道の咽喉、京の東の入口"},
    fuwa:      {modern:"関ヶ原（不破郡）", remark:"美濃・近江", note:"東山道の入口、壬申の乱と関ヶ原の戦場"},
    suzuka:    {modern:"関町（亀山）",     remark:"伊勢・近江", note:"東海道南筋の関、伊勢湾側の陸の要"},
    shirakawa: {modern:"白河（旗宿）",     remark:"陸奥の入口", note:"東海道北端の関、奥州への第一の関門"},
    hakone:    {modern:"箱根（芦ノ湖）",   remark:"相模・伊豆", note:"東海道江戸筋の関所、江戸入り前の最後の改め"},
    usui:      {modern:"松井田（横川）",   remark:"上野・信濃", note:"中山道随一の難所の関所、越えれば信濃"}
  };

  function jaFix() {
    try {
      if (document.documentElement.getAttribute("data-locale") !== "ja") return;
      var g = document.querySelectorAll(".settlement-node.is-pass");
      for (var i = 0; i < g.length; i++) {
        var nm = JA_NAME[g[i].dataset.passKey];
        if (!nm) continue;
        var mt = JA_META[g[i].dataset.passKey];
        var t = g[i].querySelector("text.pass-name");
        if (t && t.textContent !== nm) t.textContent = nm;
        if (g[i].dataset.ancient !== nm) g[i].dataset.ancient = nm;
        if (mt) {
          if (g[i].dataset.modern !== mt.modern) g[i].dataset.modern = mt.modern;
          if (g[i].dataset.remark !== mt.remark) g[i].dataset.remark = mt.remark;
          if (g[i].dataset.chokepoint !== mt.note) g[i].dataset.chokepoint = mt.note;
        }
      }
    } catch (e) {}
  }

  /* 帧一切换，内核会重建整组节点；用 observer 跟着补，比纯轮询少闪一下 */
  function watch() {
    try {
      var A = window.atlasApp;
      var grp = A && A.grpSettlements;
      if (!grp) return false;
      if (grp.__niPsWatch) return true;
      grp.__niPsWatch = true;
      new MutationObserver(function () { jaFix(); }).observe(grp, {childList:true});
      jaFix();
      return true;
    } catch (e) { return false; }
  }

  function redraw() {
    try {
      var A = window.atlasApp;
      if (!A || !A.dynasties) return;
      var d = A.dynasties[A.dynastyIdx];
      if (d && typeof A._renderSettlements === "function") A._renderSettlements(d);
    } catch (e) {}
  }

  function apply() {
    var D = window.ATLAS_LORE_DATA;
    if (!D) return false;
    /* people.js 会把这张表清成 []，等它跑完再写；已就位则不重复写、不重复重绘 */
    if (!window.__NIHON_PEOPLE_STATS) return false;
    if (Array.isArray(D.STRATEGIC_PASSES) && D.STRATEGIC_PASSES.length === PASSES.length) return true;
    D.STRATEGIC_PASSES = PASSES;
    redraw();
    return true;
  }

  var n = 0;
  var iv = setInterval(function () {
    n++;
    var ok = apply();
    var w = watch();
    var D = window.ATLAS_LORE_DATA;
    var alive = !!(D && Array.isArray(D.STRATEGIC_PASSES) && D.STRATEGIC_PASSES.length === PASSES.length && D.STRATEGIC_PASSES[0] && D.STRATEGIC_PASSES[0].key === "osaka");
    if (ok && alive && w) {
      clearInterval(iv);
    } else if (n > 40) {
      clearInterval(iv);
    }
  }, 250);

  setInterval(jaFix, 1200);
})();
