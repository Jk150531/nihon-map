/* nihon_pass_ja.js —— 日文界面「名所・関隘」的搜索条目补日文表记（v224 / pj1）
   问题：主包把日文界面当成 locale="en" 渲染（真实语言只在 <html data-locale> 上），
   而 STRATEGIC_PASSES 这张表只有 ancientZh/ancientEn 两套名字，没有日文栏。
   于是日文界面搜索「関ヶ原」搜得到，结果行却写着「Fuwa Barrier / Sekigahara, Fuwa · Mino / Ōmi」——
   一整条英文，和上下文别的行（「関ヶ原の戦い 1600年 · 関ヶ原」）不搭。
   地图上的关隘铭牌已由 nihon_passes.js 改写成日文，这里只补「搜索索引」那一层：
   索引条目形如 {kind:"pass", passKey, titleZh, titleEn, subZh, subEn}，日文界面取的是 En 位，
   所以把 En 位换成日文表记即可，不动内核、不改数据表结构。 */
(function () {
  "use strict";
  if (window.__NI_PASS_JA__) return;
  window.__NI_PASS_JA__ = 1;

  var JA = {
    osaka: { name: "逢坂関", modern: "逢坂山（大津）", range: "近江・山城" },
    fuwa: { name: "不破関", modern: "関ヶ原（不破郡）", range: "美濃・近江" },
    suzuka: { name: "鈴鹿関", modern: "関町（亀山）", range: "伊勢・近江" },
    shirakawa: { name: "白河関", modern: "白河（旗宿）", range: "陸奥の入口" },
    hakone: { name: "箱根関所", modern: "箱根（芦ノ湖）", range: "相模・伊豆" },
    usui: { name: "碓氷関所", modern: "松井田（横川）", range: "上野・信濃" }
  };

  function isJa() {
    return (document.documentElement.getAttribute("data-locale") || "") === "ja";
  }

  function patch(arr) {
    if (!arr || !arr.length) return 0;
    var n = 0;
    for (var i = 0; i < arr.length; i++) {
      var e = arr[i];
      if (!e || e.kind !== "pass" || !e.passKey) continue;
      var j = JA[e.passKey];
      if (!j) continue;
      if (e.titleEn !== j.name) { e.titleEn = j.name; n++; }
      var sub = "今" + j.modern + " · " + j.range;
      if (e.subEn !== sub) { e.subEn = sub; n++; }
      /* 让「逢坂関」「箱根関所」这类日文写法直接可搜 */
      if (e.aliases && e.aliases.indexOf(j.name) < 0) {
        e.aliases.push(j.name);
        if (e.keywords) e.keywords += " " + j.name;
        n++;
      }
    }
    return n;
  }

  /* 索引会被主包重建（搜索数据懒加载时先置 null 再重建），单拍补写会被整批覆盖。
     这里直接接管 searchIndex 的赋值：谁写进来，就在写的那一刻把 pass 条目改成日文。 */
  function install() {
    var a = window.atlasApp;
    if (!a || a.__niPj1) return !!a;
    var cur = a.searchIndex;
    try {
      Object.defineProperty(a, "searchIndex", {
        configurable: true,
        enumerable: true,
        get: function () { return cur; },
        set: function (v) { cur = v; try { if (isJa()) patch(v); } catch (e) {} }
      });
    } catch (e) { return false; }
    a.__niPj1 = 1;
    if (isJa()) patch(cur);
    return true;
  }

  var rebuilt = 0;
  function ensure() {
    if (!isJa()) return 0;
    install();
    var a = window.atlasApp;
    var ix = a && a.searchIndex;
    /* 关隘表是后填进 ATLAS_LORE_DATA 的：索引有可能在建它的那一刻还没有 pass 条目，
       结果是日文界面搜「関ヶ原」只剩史事、没有关隘那一行。这里发现缺了就作废索引让主包重建一次
       （每次页面只做一次，重建后条目就带着日文表记了）。 */
    if (ix && ix.length && !rebuilt) {
      var hasPass = false;
      for (var i = 0; i < ix.length; i++) if (ix[i] && ix[i].kind === "pass") { hasPass = true; break; }
      if (!hasPass) {
        var D = window.ATLAS_LORE_DATA;
        if (D && Array.isArray(D.STRATEGIC_PASSES) && D.STRATEGIC_PASSES.length) {
          rebuilt = 1;
          try { a.searchIndex = null; } catch (e) {}
          return 0;
        }
      }
    }
    return patch(ix);
  }

  /* 索引是按需构建/切语言重建的，输入前先补一拍，保证渲染时已经是日文 */
  document.addEventListener("input", function (ev) {
    var t = ev.target;
    if (t && t.id === "inp-map-search") ensure();
  }, true);
  document.addEventListener("focusin", function (ev) {
    var t = ev.target;
    if (t && t.id === "inp-map-search") ensure();
  }, true);

  /* 切语言时索引可能重建成英文/中文条目，跟着补 */
  var SEQ = [120, 600, 1500, 3000];
  try {
    new MutationObserver(function () {
      for (var i = 0; i < SEQ.length; i++) setTimeout(ensure, SEQ[i]);
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-locale", "lang"] });
  } catch (e) {}

  /* 首屏：atlasApp 与索引都可能晚到，前 20 秒每 500ms 装一次钩子 */
  var k = 0;
  var iv = setInterval(function () {
    ensure();
    if (window.atlasApp && window.atlasApp.__niPj1) { clearInterval(iv); return; }
    if (++k > 40) clearInterval(iv);
  }, 500);

  window.__NI_PASS_JA__ = { JA: JA, ensure: ensure, patch: patch };
})();
