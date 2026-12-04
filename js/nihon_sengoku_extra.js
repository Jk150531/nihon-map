/* 戦国〜安土のフレームを細かくする。令制国ポリゴンは既存の prefectures を再利用するので
   追加データは「大名 → 令制国名リスト」だけ。 */
(function () {
  "use strict";
  var S = window.ATLAS_SNAPSHOTS || (window.ATLAS_SNAPSHOTS = {});
  var PRE = (S["s_nihon_1603"] || S["s_nihon_1700"] || {}).prefectures || [];
  if (!PRE.length) return;

  var IDX = {};
  PRE.forEach(function (p) { IDX[p.title] = p.shape; });

  var TI = {
    "細川氏": "#a68049", "山名氏": "#8a7a63", "大内氏": "#ca8849", "尼子氏": "#798cb2",
    "武田氏": "#728f58", "上杉氏": "#7fa060", "北条氏（後北条）": "#b49658",
    "朝倉氏": "#c9a245", "六角氏": "#cb9751", "畠山氏": "#8daf69", "斯波氏": "#a1876a",
    "土岐氏": "#b98f55", "島津氏": "#ad7373", "大友氏": "#d2a349", "伊達氏": "#768b65",
    "長宗我部氏": "#7c9f72", "毛利氏": "#ca8849", "織田氏": "#cb9751", "三好氏": "#9c8bb0",
    "浅井氏": "#c2a06b", "本願寺": "#b07a5a", "長尾氏（上杉）": "#7fa060",
    "諸大名": "#c49c66", "蝦夷": "#739191", "琉球": "#7c9f72"
  };

  function ringCenter(ring) {
    var minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
    for (var i = 0; i < ring.length; i++) {
      var p = ring[i];
      if (p[0] < minx) minx = p[0];
      if (p[0] > maxx) maxx = p[0];
      if (p[1] < miny) miny = p[1];
      if (p[1] > maxy) maxy = p[1];
    }
    return [(minx + maxx) / 2, (miny + maxy) / 2, (maxx - minx) * (maxy - miny)];
  }

  function anchorOf(names) {
    var best = null, bestA = -1;
    names.forEach(function (n) {
      var sh = IDX[n];
      if (!sh) return;
      var polys = sh.type === "Polygon" ? [sh.coordinates] : sh.coordinates;
      polys.forEach(function (poly) {
        var c = ringCenter(poly[0]);
        if (c[2] > bestA) { bestA = c[2]; best = c; }
      });
    });
    return best ? [best[0], best[1]] : [138, 36];
  }

  function merge(names) {
    var polys = [];
    names.forEach(function (n) {
      var sh = IDX[n];
      if (!sh) return;
      if (sh.type === "Polygon") polys.push(sh.coordinates);
      else if (sh.type === "MultiPolygon") polys = polys.concat(sh.coordinates);
    });
    return { type: "MultiPolygon", coordinates: polys };
  }

  var DEF = [
    /* ===== 戦国 ===== */
    {
      key: "s_sengoku_1467",
      c: "応仁 · 応仁の乱と守護領国化",
      n: "応仁元年细川胜元与山名宗全以将军继嗣之争开战，京都化为焦土。守护大名为备战乱纷纷归国领国化，幕府权威动摇，战国之世自此启幕。",
      p: [
        ["細川氏", ["摂津", "丹波", "讃岐", "阿波", "土佐"]],
        ["山名氏", ["但馬", "因幡", "伯耆", "石見", "備後", "播磨"]],
        ["大内氏", ["周防", "長門", "豊前", "筑前"]],
        ["尼子氏", ["出雲", "隠岐"]],
        ["六角氏", ["近江"]],
        ["土岐氏", ["美濃"]],
        ["斯波氏", ["尾張", "遠江"]],
        ["畠山氏", ["紀伊", "河内", "能登"]],
        ["上杉氏", ["上野", "武蔵", "相模"]],
        ["武田氏", ["甲斐"]],
        ["今川氏", ["駿河"]],
        ["朝倉氏", ["越前"]],
        ["島津氏", ["薩摩", "大隅", "日向"]],
        ["大友氏", ["豊後", "筑後"]],
        ["伊達氏", ["岩代"]]
      ]
    },
    {
      key: "s_sengoku_1493",
      c: "明応 · 明応の政変と北条早雲",
      n: "明応二年细川政元废将军义材、改立义澄，幕府沦为管领傀儡，下克上成风。北条早云取伊豆，尼子经久崛起于出云，战国乱世全面展开。",
      p: [
        ["細川氏", ["山城", "摂津", "丹波", "讃岐", "阿波", "土佐"]],
        ["大内氏", ["周防", "長門", "豊前", "筑前"]],
        ["尼子氏", ["出雲", "隠岐", "伯耆"]],
        ["北条氏（後北条）", ["伊豆"]],
        ["上杉氏", ["上野", "武蔵", "相模"]],
        ["武田氏", ["甲斐"]],
        ["今川氏", ["駿河"]],
        ["六角氏", ["近江"]],
        ["土岐氏", ["美濃"]],
        ["朝倉氏", ["越前"]],
        ["斯波氏", ["尾張", "遠江"]],
        ["畠山氏", ["紀伊", "河内"]],
        ["島津氏", ["薩摩", "大隅"]],
        ["大友氏", ["豊後"]],
        ["伊達氏", ["岩代"]]
      ]
    },
    {
      key: "s_sengoku_1520",
      c: "永正 · 大永の内訌",
      n: "永正・大永年间细川氏内讧，管领权威失坠；大内义兴入京拥立将军，尼子经久席卷山阴，北条氏纲并相模，武田信虎、今川氏亲各兴于东海。",
      p: [
        ["細川氏", ["山城", "摂津", "丹波", "讃岐", "阿波", "土佐"]],
        ["大内氏", ["周防", "長門", "豊前", "筑前", "石見"]],
        ["尼子氏", ["出雲", "隠岐", "伯耆", "因幡"]],
        ["北条氏（後北条）", ["伊豆", "相模"]],
        ["上杉氏", ["上野"]],
        ["武田氏", ["甲斐"]],
        ["今川氏", ["駿河", "遠江"]],
        ["六角氏", ["近江"]],
        ["土岐氏", ["美濃"]],
        ["斯波氏", ["尾張", "遠江"]],
        ["朝倉氏", ["越前"]],
        ["畠山氏", ["紀伊", "河内"]],
        ["島津氏", ["薩摩", "大隅"]],
        ["大友氏", ["豊後"]],
        ["伊達氏", ["岩代"]]
      ]
    },
    {
      key: "s_sengoku_1545",
      c: "天文 · 鉄炮伝来と下剋上",
      n: "天文十二年铁炮传入种子岛。三好长庆逐细川而据畿内，毛利元就并安艺，长尾景虎兴于越后，武田晴信略信浓，北条氏康扩于关东，下克上达于极点。",
      p: [
        ["三好氏", ["山城", "摂津", "阿波"]],
        ["細川氏", ["丹波", "讃岐"]],
        ["大内氏", ["周防", "長門", "豊前", "筑前", "石見"]],
        ["尼子氏", ["出雲", "隠岐", "伯耆", "因幡", "美作"]],
        ["毛利氏", ["安芸"]],
        ["北条氏（後北条）", ["伊豆", "相模", "武蔵"]],
        ["武田氏", ["甲斐", "信濃"]],
        ["今川氏", ["駿河", "遠江", "三河"]],
        ["長尾氏（上杉）", ["越後"]],
        ["朝倉氏", ["越前"]],
        ["六角氏", ["近江"]],
        ["島津氏", ["薩摩", "大隅"]],
        ["大友氏", ["豊後", "筑後", "肥後"]],
        ["長宗我部氏", ["土佐"]],
        ["伊達氏", ["岩代", "陸前"]]
      ]
    },
    {
      key: "s_sengoku_1568",
      c: "永禄十一年 · 信長入京",
      n: "永禄十一年织田信长拥足利义昭入京都，挟将军以号令天下。毛利灭尼子而据中国，武田并骏河，北条制关东，上杉守越后，群雄格局大成。",
      p: [
        ["織田氏", ["尾張", "美濃", "伊勢", "近江"]],
        ["三好氏", ["山城", "摂津", "阿波", "讃岐", "淡路"]],
        ["毛利氏", ["安芸", "周防", "長門", "石見", "出雲", "伯耆", "因幡", "備後", "備中"]],
        ["武田氏", ["甲斐", "信濃", "駿河", "上野"]],
        ["北条氏（後北条）", ["伊豆", "相模", "武蔵", "上総", "下総"]],
        ["上杉氏", ["越後", "佐渡"]],
        ["朝倉氏", ["越前", "若狭"]],
        ["島津氏", ["薩摩", "大隅", "日向"]],
        ["大友氏", ["豊後", "豊前", "筑後", "肥後", "肥前"]],
        ["長宗我部氏", ["土佐"]],
        ["伊達氏", ["岩代", "陸前"]],
        ["本願寺", ["加賀"]]
      ]
    },
    /* ===== 安土 ===== */
    {
      key: "s_azuchi_1575",
      c: "天正三年 · 長篠の戦い",
      n: "天正三年织田德川联军以铁炮队破武田胜赖于长篠，武田势力大损。织田领畿内及东海，毛利据中国，上杉守越后，北条制关东，大友、岛津争于九州。",
      p: [
        ["織田氏", ["山城", "摂津", "河内", "和泉", "大和", "尾張", "美濃", "伊勢", "近江", "丹波", "但馬", "若狭", "越前"]],
        ["武田氏", ["甲斐", "信濃"]],
        ["北条氏（後北条）", ["伊豆", "相模", "武蔵", "上総", "下総", "上野"]],
        ["上杉氏", ["越後", "佐渡"]],
        ["毛利氏", ["安芸", "周防", "長門", "石見", "出雲", "伯耆", "因幡", "備後", "備中", "美作"]],
        ["大友氏", ["豊後", "豊前", "筑後", "肥後", "肥前"]],
        ["島津氏", ["薩摩", "大隅", "日向"]],
        ["長宗我部氏", ["土佐", "阿波"]],
        ["伊達氏", ["岩代", "陸前"]],
        ["本願寺", ["加賀"]]
      ]
    }
  ];

  var EXTRA = ["蝦夷", "琉球"];
  var HOKKAIDO = ["石狩", "膽振", "後志", "渡島", "天塩", "北見", "日高", "十勝", "釧路", "根室", "千島"];

  DEF.forEach(function (f) {
    var used = {}, pol = [], order = 0;
    f.p.forEach(function (row) {
      var name = row[0], list = row[1].slice();
      list = list.filter(function (n) {
        if (!IDX[n]) { console.warn("[sengoku] unknown kuni:", n); return false; }
        if (used[n]) { console.warn("[sengoku] dup:", n, "in", f.key, "->", name); return false; }
        used[n] = 1; return true;
      });
      if (!list.length) return;
      pol.push({
        title: name, role: "main", tint: TI[name] || "#c49c66", stroke: "#4a4034",
        anchor: anchorOf(list), shape: merge(list), order: order++
      });
    });
    /* 未分配国 → 諸大名；北海道 → 蝦夷；琉球 → 琉球 */
    var rest = [], hok = [], ryukyu = [];
    PRE.forEach(function (p) {
      var n = p.title;
      if (used[n]) return;
      if (n === "琉球") ryukyu.push(n);
      else if (HOKKAIDO.indexOf(n) >= 0) hok.push(n);
      else rest.push(n);
    });
    if (rest.length) pol.push({ title: "諸大名", role: "main", tint: TI["諸大名"], stroke: "#4a4034", anchor: anchorOf(rest), shape: merge(rest), order: order++ });
    if (hok.length) pol.push({ title: "蝦夷", role: "main", tint: TI["蝦夷"], stroke: "#4a4034", anchor: anchorOf(hok), shape: merge(hok), order: order++ });
    if (ryukyu.length) pol.push({ title: "琉球", role: "main", tint: TI["琉球"], stroke: "#4a4034", anchor: anchorOf(ryukyu), shape: merge(ryukyu), order: order++ });

    S[f.key] = { caption: f.c, note: f.n, polities: pol, prefectures: [], regions: [] };
  });

  window.__NIHON_SENGOKU_EXTRA__ = DEF.length;
})();
