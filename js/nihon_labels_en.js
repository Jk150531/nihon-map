/* 日本站 · 势力名/政体名三语映射
   数据里的 polity 名称是日文汉字（江戸幕府 / 前田加賀 …），app 的字典不走 polity.title，
   这里在渲染后按当前语言直接替换 caption 与图例文本，并让 labelcull 重算间距。
   EN 用罗马字，JA 保留原样，ZH 亦保留原样（地名通名同为汉字）。 */
(function () {
  "use strict";
  if (window.__NIHON_LABELS_I18N__) return;
  window.__NIHON_LABELS_I18N__ = true;

  var EN = {
    "\u6c5f\u6238\u5e55\u5e9c": "Edo Shogunate",
    "\u5fa1\u4e09\u5bb6": "Gosanke",
    "\u524d\u7530\u52a0\u8cc0": "Maeda Kaga",
    "\u8d8a\u524d\u677e\u5e73": "Echizen Matsudaira",
    "\u5cf6\u6d25\u85a9\u6469": "Shimazu Satsuma",
    "\u6bdb\u5229\u9577\u5dde": "Mori Choshu",
    "\u6d45\u91ce\u5e83\u5cf6": "Asano Hiroshima",
    "\u7d30\u5ddd\u718a\u672c": "Hosokawa Kumamoto",
    "\u9ed2\u7530\u798f\u5ca1": "Kuroda Fukuoka",
    "\u934b\u5cf6\u4f50\u8cc0": "Nabeshima Saga",
    "\u6c60\u7530\u9ce5\u53d6": "Ikeda Tottori",
    "\u6c60\u7530\u5ca1\u5c71": "Ikeda Okayama",
    "\u4f50\u7af9\u79cb\u7530": "Satake Akita",
    "\u4f0a\u9054\u4ed9\u53f0": "Date Sendai",
    "\u5357\u90e8\u76db\u5ca1": "Nanbu Morioka",
    "\u4e0a\u6749\u7c73\u6ca2": "Uesugi Yonezawa",
    "\u84b2\u751f\u4f1a\u6d25": "Gamo Aizu",
    "\u85e4\u5802\u6d25": "Todo Tsu",
    "\u8702\u9808\u8cc0\u5fb3\u5cf6": "Hachisuka Tokushima",
    "\u5c71\u5185\u571f\u4f50": "Yamauchi Tosa",
    "\u5800\u5c3e\u51fa\u96f2": "Horio Izumo",
    "\u4f0a\u4e88\u8af8\u85e9": "Iyo Domains",
    "\u677e\u524d\u8766\u5937": "Matsumae Ezo",
    "\u5b97\u5bfe\u99ac": "So Tsushima",
    "\u7409\u7403": "Ryukyu",
    "\u8af8\u85e9": "Minor Domains",
    "\u660e\u6cbb\u653f\u5e9c\uff08\u5e9c\u85e9\u770c\u4e09\u6cbb\uff09": "Meiji Gov. (Fu-Han-Ken)",
    "\u5927\u65e5\u672c\u5e1d\u56fd\uff08\u5ec3\u85e9\u7f6e\u770c\uff09": "Empire of Japan (Abolition of Han)",
    "\u5927\u65e5\u672c\u5e1d\u56fd": "Empire of Japan",
    "\u65e7\u5e55\u5e9c\u30fb\u5929\u9818": "Former Shogunate Domains",
    "\u8af8\u85e9\u30fb\u65b0\u653f\u5e9c": "Domains & New Government"
  };
  window.__NIHON_EN_MAP__ = EN;

  function lang() { return document.documentElement.lang || "zh-CN"; }

  function applyOne(node) {
    var key = node.getAttribute("data-zh-key");
    var cur = (node.textContent || "").trim();
    if (!key && EN[cur]) { key = cur; node.setAttribute("data-zh-key", key); }
    if (!key) return false;
    if (lang() === "en") {
      if (cur !== EN[key]) { node.textContent = EN[key]; return true; }
    } else if (cur !== key) { node.textContent = key; return true; }
    return false;
  }


  function swapTextNode(pairs) {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    var node, changed = false;
    while ((node = walker.nextNode())) {
      var v = node.nodeValue || "";
      var t = v.trim();
      for (var i = 0; i < pairs.length; i++) {
        if (t === pairs[i][0] && lang() === "en") { node.nodeValue = v.replace(t, pairs[i][1]); changed = true; break; }
        if (t === pairs[i][1] && lang() !== "en") { node.nodeValue = v.replace(t, pairs[i][0]); changed = true; break; }
      }
    }
    return changed;
  }

  function run() {
    swapTextNode([["俳句 · 接句", "Haiku · Renga"], ["图层", "Layers"]]);
    var changed = false;
    var caps = document.querySelectorAll("#grp-polities text.polity-caption");
    for (var i = 0; i < caps.length; i++) if (applyOne(caps[i])) changed = true;
    var leg = document.querySelectorAll("#map-key .key-entry, #map-key .key-label, #map-key .key-name");
    for (var j = 0; j < leg.length; j++) {
      var en = leg[j];
      if (!en.children || en.children.length) {
        var tn = null;
        for (var c = en.childNodes.length - 1; c >= 0; c--) {
          if (en.childNodes[c].nodeType === 3 && (en.childNodes[c].nodeValue || "").trim()) { tn = en.childNodes[c]; break; }
        }
        if (tn) {
          var k2 = (tn.nodeValue || "").trim();
          var key2 = EN[k2] ? k2 : (tn.__zhKey || null);
          if (key2) {
            tn.__zhKey = key2;
            if (lang() === "en") { if (k2 !== EN[key2]) { tn.nodeValue = EN[key2]; changed = true; } }
            else if (k2 !== key2) { tn.nodeValue = key2; changed = true; }
          }
        }
        continue;
      }
      if (applyOne(en)) changed = true;
    }
    if (changed) {
      try { if (window.__NIHON_LABELCULL_RESET__) window.__NIHON_LABELCULL_RESET__(); } catch (e) {}
    }
  }

  setInterval(run, 250);
  function observe(){
    try {
      var ob = new MutationObserver(function(){ run(); });
      ["#grp-polities", "#map-key"].forEach(function(id){
        var t = document.querySelector(id);
        if (t) ob.observe(t, {childList:true, subtree:true, characterData:true});
      });
    } catch (e) {}
  }
  document.addEventListener("DOMContentLoaded", observe);
  document.addEventListener("DOMContentLoaded", run);
})();
