/* 日本站 · 史事勘误与补缺（v130 / eg4）
   ① 补 3 条战国史事：1549 沙勿略抵鹿儿岛、1570 姊川之战、1574 长岛一向一揆平定
   ② 校正 7 条既有史事的战场地名与坐标（旧值匹配才覆盖，避免与后续数据修正打架）
   仅一次数组遍历 + 一次排序，无新增网络请求。 */
(function () {
  "use strict";
  if (window.__NI_EVENTS_GAP__) return;   /* 已执行过（静态引入 + SW 注入双通道），幂等 */

  var ADD = {
    sengoku: [
      {
        year: 1549,
        headline: "沙勿略抵鹿儿岛",
        note: "方济各·沙勿略携同伴自马六甲抵萨摩鹿儿岛，逗留约一年，得岛津贵久许可传教，为天主教入日本之始。南蛮贸易、铁炮与活字印刷随之东来。",
        site: "鹿児島",
        siteCoords: [[130.56, 31.6]]
      },
      {
        year: 1570,
        headline: "姊川之战",
        note: "织田、德川联军与浅井、朝仓两家战于近江姊川，联军获胜，浅井长政退守小谷城。此役稳住信长北近江一线，东海道方向归德川经营。",
        site: "姉川",
        siteCoords: [[136.29, 35.42]]
      }
    ],
    azuchi: [
      {
        year: 1574,
        headline: "长岛一向一揆平定",
        note: "织田信长水陆围攻伊势长岛愿证寺，一向一揆据城死守数月，城破，死者数万。长岛平定后，畿内一向宗的反抗被大幅压制。",
        site: "長島",
        siteCoords: [[136.7, 35.1]]
      }
    ]
  };

  /* [帧key, 年份, 标题, 旧site, 旧坐标(可为null), 新site, 新坐标] */
  var FIX = [
    ["sengoku", 1555, "严岛之战", "安芸国府", null, "厳島", [[132.32, 34.3]]],
    ["sengoku", 1560, "桶狭间之战", "尾張国府", null, "桶狭間", [[137.02, 35.05]]],
    ["sengoku", 1572, "三方原之战", "三方原", null, "三方原", [[137.72, 34.78]]],
    ["azuchi", 1575, "长篠之战", "遠江国府", null, "長篠", [[137.56, 34.92]]],
    ["azuchi", 1583, "贱岳之战", "安土城", null, "賤ヶ岳", [[136.28, 35.42]]],
    ["azuchi", 1592, "文禄之役", "名護屋城", null, "名護屋城", [[129.75, 33.54]]],
    ["azuchi", 1600, "关原之战", "美濃国府", null, "関ヶ原", [[136.46, 35.36]]]
  ];

  function byKey(map, k) {
    for (var i = 0; i < map.length; i++) if (map[i].key === k) return map[i];
    return null;
  }

  function merge() {
    var D = window.DYNASTY_DATA;
    if (!D) return false;
    var list = Array.isArray(D) ? D : Object.keys(D).map(function (k) { return D[k]; });
    if (!list.length) return false;

    var added = 0, fixed = 0;

    list.forEach(function (d) {
      var ex = ADD[d.key];
      if (ex && ex.length) {
        d.milestones = d.milestones || [];
        ex.forEach(function (m) {
          var dup = d.milestones.some(function (o) {
            return o.year === m.year && (o.headline === m.headline || o.site === m.site);
          });
          if (!dup) { d.milestones.push(m); added++; }
        });
        d.milestones.sort(function (a, b) { return a.year - b.year; });
      }
    });

    FIX.forEach(function (f) {
      var d = byKey(list, f[0]);
      if (!d || !d.milestones) return;
      d.milestones.forEach(function (m) {
        /* 标题随语言变：首访（SW 还没接管）数据包是日文标题，SW 注入后才变中文，
           故只用「年份 + 旧地名」两把锁，标题仅作注释参考，不参与匹配。 */
        if (m.year !== f[1] || m.site !== f[3]) return;   // 旧值已变，说明被别处修正过，不再动
        m.site = f[5];
        m.siteCoords = f[6];
        m._gapFixed = 1;
        fixed++;
      });
    });

    window.__NI_EVENTS_GAP__ = { added: added, fixed: fixed };
    return added + fixed > 0 || window.__NI_EVENTS_GAP__;
  }

  /* 首访时本脚本在数据包解压前就已就位，轮询等到 DYNASTY_DATA 再校正（慢网也能赶上） */
  if (!merge()) {
    var iv = setInterval(function () { if (merge()) clearInterval(iv); }, 120);
    setTimeout(function () { clearInterval(iv); }, 25000);
  }
  window.__NI_EVENTS_GAP__ = window.__NI_EVENTS_GAP__ || { added: 0, fixed: 0 };
})();
