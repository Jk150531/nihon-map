/* nihon_ports.js —— 「港口」图层：各时代重要港湾（v1 · pt1）
   把原「街道・関所／山川关隘」一栏改为港口。数据按年代区间显示，
   地理坐标取今日港湾位置（示意），名称随语言切换。
   不依赖 app.js 内部方法，只用公开的 atlasApp.year / atlasApp.projector。 */
(function () {
  "use strict";
  if (window.__NIHON_PORTS__) return;
  window.__NIHON_PORTS__ = true;

  /* [ja, zh, en, lng, lat, from, to, era(zh), note(zh)] */
  var P = [
    /* —— 古墳·弥生 —— */
    ["難波津", "难波津", "Naniwa-tsu", 135.44, 34.652, 300, 1185, "古坟—平安", "畿内门户，遣隋使、遣唐使发舶地"],
    ["住吉津", "住吉津", "Sumiyoshi-tsu", 135.43, 34.612, 300, 900, "古坟—平安", "住吉大社前，住吉津"],
    ["博多津", "博多津", "Hakata-tsu", 130.40, 33.595, 300, 1868, "古坟—江户", "西海要冲，遣唐使、日宋日明贸易"],
    ["伊都国港", "伊都国港", "Ito port", 130.21, 33.55, 100, 500, "弥生", "倭奴国王印所在，三世纪交易据点"],
    ["坊津", "坊津", "Bōnotsu", 130.34, 31.25, 500, 1600, "古坟—安土", "南海道良港，遣唐使寄泊、南蛮贸易"],
    ["敦賀津", "敦贺津", "Tsuruga-tsu", 136.07, 35.655, 600, 1868, "飞鸟—江户", "日本海侧门户，渤海使、北陆物产集散"],
    ["土崎湊", "土崎凑", "Tsuchizaki-minato", 140.07, 39.75, 700, 1868, "奈良—江户", "出羽国秋田郡的北前船寄港地"],
    ["塩竈港", "盐灶港", "Shiogama", 141.02, 38.33, 724, 1868, "奈良—江户", "陆奥国府多贺城的外港"],
    ["小浜", "小滨", "Obama", 135.75, 35.505, 700, 1868, "奈良—江户", "若狭国府，日本海侧转运港"],
    ["桑名", "桑名", "Kuwana", 136.68, 35.06, 700, 1600, "奈良—安土", "伊势湾头，东海道渡口"],
    /* —— 平安 —— */
    ["大輪田泊", "大轮田泊", "Ōwada-no-tomari", 135.17, 34.675, 1160, 1580, "平安—安土", "平清盛修筑，日宋贸易的人工港"],
    ["厳島", "严岛", "Itsukushima", 132.32, 34.30, 800, 1600, "平安—安土", "平氏海上交通与神社门前町"],
    ["尾道", "尾道", "Onomichi", 133.19, 34.41, 900, 1868, "平安—江户", "濑户内海西航路要津"],
    /* —— 鎌倉 —— */
    ["鎌倉（由比ヶ浜）", "镰仓（由比滨）", "Kamakura (Yuigahama)", 139.54, 35.305, 1185, 1333, "镰仓", "幕府外港，宋商船寄泊"],
    /* —— 南北朝·室町·戦国 —— */
    ["堺", "堺", "Sakai", 135.47, 34.58, 1360, 1868, "南北朝—江户", "自治都市，日明勘合贸易与铁炮贸易"],
    ["上関", "上关", "Kaminoseki", 132.02, 33.83, 1350, 1600, "南北朝—安土", "周防大内的濑户内海门阀港"],
    ["温泉津", "温泉津", "Yunotsu", 132.40, 35.10, 1400, 1868, "室町—江户", "石见银山银铜的输出港"],
    ["酒田", "酒田", "Sakata", 139.83, 38.92, 1450, 1868, "室町—江户", "最上川河口，北方贸易与北前船"],
    ["直江津", "直江津", "Naoetsu", 138.24, 37.17, 1400, 1868, "室町—江户", "越后国府与北陆海运转口"],
    ["平戸", "平户", "Hirado", 129.55, 33.36, 1550, 1641, "战国—江户", "葡萄牙、荷兰商馆，南蛮贸易"],
    ["長崎", "长崎", "Nagasaki", 129.87, 32.745, 1571, 1868, "战国—江户", "1571 开港，锁国期唯一对欧贸易港"],
    /* —— 安土桃山 —— */
    ["大坂", "大坂", "Osaka", 135.45, 34.66, 1583, 1868, "安土—江户", "秀吉筑城后成全国物资集散港"],
    ["松前", "松前", "Matsumae", 140.43, 41.87, 1600, 1868, "江户", "松前藩，虾夷地与北方贸易窗口"],
    /* —— 江户 —— */
    ["江戸（日本橋）", "江户（日本桥）", "Edo (Nihonbashi)", 139.78, 35.66, 1603, 1868, "江户", "河岸与日本桥，幕府物资集散"],
    ["厳原", "严原", "Izuhara", 129.29, 34.20, 1609, 1868, "江户", "对马藩，朝鲜通信使与日朝贸易"],
    ["三国湊", "三国凑", "Mikuni-minato", 136.20, 36.22, 1600, 1868, "江户", "越前三国，北前船与俄船来航地"],
    ["輪島", "轮岛", "Wajima", 136.90, 37.39, 1600, 1868, "江户", "能登轮岛，漆器与北前船寄港"],
    ["浦賀", "浦贺", "Uraga", 139.72, 35.24, 1720, 1868, "江户", "江户湾入口，1853 佩里来航"],
    ["下田", "下田", "Shimoda", 138.95, 34.67, 1854, 1868, "江户末", "1854 日美和亲条约开港"],
    ["箱館", "箱馆", "Hakodate", 140.75, 41.78, 1854, 1868, "江户末", "1854 开港，北海道南部门户"],
    ["横浜", "横滨", "Yokohama", 139.64, 35.44, 1859, 1945, "江户末—昭和", "1859 开港，生丝贸易第一大港"],
    /* —— 明治 —— */
    ["神戸", "神户", "Kobe", 135.19, 34.68, 1868, 1945, "明治—昭和", "1868 开港，兵库津改建的近代港"],
    ["新潟", "新潟", "Niigata", 139.04, 37.92, 1869, 1945, "明治—昭和", "1858 条约开港，1869 实际开港"],
    ["門司", "门司", "Moji", 130.94, 33.94, 1870, 1945, "明治—昭和", "九州门户，石炭输出港"],
    ["若松", "若松", "Wakamatsu", 130.80, 33.90, 1870, 1945, "明治—昭和", "洞海湾，筑丰煤田输出港"],
    ["小樽", "小樽", "Otaru", 141.00, 43.20, 1872, 1945, "明治—昭和", "北海道开拓使指定港，石炭与鲱鱼输出"],
    ["兵庫津", "兵库津", "Hyogo-tsu", 135.185, 34.683, 1580, 1867, "安土—江户", "大轮田泊的后身，江户期西国海运枢纽"],
    ["長崎港", "长崎港", "Nagasaki", 129.87, 32.745, 1868, 1945, "明治—昭和", "三菱长崎造船所，对华与对欧航线起点"],
    ["函館港", "函馆港", "Hakodate", 140.72, 41.775, 1868, 1945, "明治—昭和", "北海道南端，北洋渔业与对俄贸易"],
    ["大阪港", "大阪港", "Osaka", 135.44, 34.655, 1868, 1945, "明治—昭和", "安治川口，全国物产集散与纺织出口"],
    ["東京港", "东京港", "Tokyo", 139.78, 35.63, 1868, 1945, "明治—昭和", "芝浦、深川一线，首都物资与外贸"],
    ["博多港", "博多港", "Hakata", 130.40, 33.605, 1868, 1945, "明治—昭和", "九州北岸，对朝鲜与华北航线"],
    ["敦賀港", "敦贺港", "Tsuruga", 136.07, 35.66, 1868, 1945, "明治—昭和", "对俄、对满洲航线的日本海侧起点"],
    ["室蘭港", "室兰港", "Muroran", 140.97, 42.32, 1872, 1945, "明治—昭和", "胆振石炭与炼铁输出港"]
  ];

  var NS = "http://www.w3.org/2000/svg";
  var lastKey = "", group = null, wired = false;

  function app() { return window.atlasApp; }
  function el(id) { return document.getElementById(id); }
  function locale() { return document.documentElement.getAttribute("data-locale") || "ja"; }

  function nameOf(p) {
    var m = locale();
    return m === "zh" ? p[1] : m === "en" ? p[2] : p[0];
  }

  function ensureGroup() {
    var a = app();
    if (!a || !a.svg) return null;
    var g = document.getElementById("grp-ports");
    if (!g) {
      g = document.createElementNS(NS, "g");
      g.setAttribute("id", "grp-ports");
      g.setAttribute("class", "grp-ports");
      var svg = a.svg;
      var anchor = document.getElementById("grp-milestones");
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(g, anchor);
      else svg.appendChild(g);
    }
    return g;
  }

  function zoomKey(a) {
    try {
      var p1 = a.projector.toScreen(136, 35), p2 = a.projector.toScreen(137, 35);
      return Math.round(Math.abs(p2[0] - p1[0]) * 10);
    } catch (e) { return "x"; }
  }

  function draw(force) {
    var a = app();
    if (!a || !a.projector) return;
    var g = ensureGroup();
    if (!g) return;
    var y = Number(a.year || 0);
    var key = y + "|" + zoomKey(a) + "|" + locale();
    if (!force && key === lastKey) { sync(); return; }
    lastKey = key;

    var box = g.getBoundingClientRect ? g : null;
    while (g.firstChild) g.removeChild(g.firstChild);
    var vis = 0, placed = [];
    for (var i = 0; i < P.length; i++) {
      var p = P[i];
      if (y < p[5] || y > p[6]) continue;
      var xy;
      try { xy = a.projector.toScreen(p[3], p[4]); } catch (e) { continue; }
      if (!isFinite(xy[0]) || !isFinite(xy[1])) continue;
      var nod = document.createElementNS(NS, "g");
      nod.setAttribute("class", "port-node");
      nod.setAttribute("transform", "translate(" + xy[0].toFixed(1) + "," + xy[1].toFixed(1) + ")");
      nod.setAttribute("data-name", p[0]);
      /* 世界通用的海图锚形：环 + 锚杆 + 锚横杆 + 锚爪，线稿风格 */
      var AD = "M0,-6.2A1.1,1.1 0 1 0 0,-4A1.1,1.1 0 1 0 0,-6.2M0,-4V4.25M-2.95,-2.5H2.95M-3.95,2.25Q0,5.7 3.95,2.25M-3.95,2.25L-3.33,0.58M3.95,2.25L3.33,0.58";
      var halo = document.createElementNS(NS, "path");
      halo.setAttribute("class", "anchor-halo");
      halo.setAttribute("d", AD);
      nod.appendChild(halo);
      var anc = document.createElementNS(NS, "path");
      anc.setAttribute("class", "anchor");
      anc.setAttribute("d", AD);
      nod.appendChild(anc);
      var hit = document.createElementNS(NS, "circle");
      hit.setAttribute("class", "hit");
      hit.setAttribute("r", "5.2");
      nod.appendChild(hit);
      var t = document.createElementNS(NS, "text");
      t.setAttribute("class", "name");
      t.setAttribute("text-anchor", "middle");
      t.setAttribute("dy", "-8.9");
      t.textContent = nameOf(p);
      nod.appendChild(t);
      var tip = document.createElementNS(NS, "title");
      tip.textContent = p[0] + "（" + p[7] + "）· " + p[8];
      nod.appendChild(tip);
      g.appendChild(nod);
      placed.push({ x: xy[0], y: xy[1], t: t });
      vis++;
    }
    /* 标签防重叠：两港屏幕距离过近时只留圆点，鼠标悬停再显名 */
    for (var m = 0; m < placed.length; m++) {
      for (var n = m + 1; n < placed.length; n++) {
        var dx = placed[m].x - placed[n].x, dy = placed[m].y - placed[n].y;
        if (dx * dx + dy * dy < 1156) placed[n].t.classList.add("is-crowded");
      }
    }
    var cnt = el("txt-ports-count");
    if (cnt) cnt.textContent = vis ? "（" + vis + "）" : "";
    sync();
  }

  function sync() {
    var g = document.getElementById("grp-ports");
    var c = el("chk-corridors");
    if (!g) return;
    var show = c ? c.checked : true;
    g.classList.toggle("is-hidden", !show);
    if (c && c.parentElement) c.parentElement.classList.toggle("is-empty", !g.childNodes.length);
  }

  function wire() {
    if (wired) return;
    var c = el("chk-corridors");
    if (!c) return;
    wired = true;
    c.addEventListener("change", function () { draw(true); });
    var a = app();
    if (a) {
      var oj = a.jumpToYear;
      if (typeof oj === "function" && !a.__portsJump) {
        a.__portsJump = true;
        a.jumpToYear = function () {
          var r = oj.apply(a, arguments);
          setTimeout(function () { try { draw(true); } catch (e) {} }, 40);
          return r;
        };
      }
    }
  }

  /* 旧「街道・関所」层常年隐藏：
     改由 grp-ports 承担该开关，避免两个图层同时点着却什么都看不到。 */
  function hideOldCorridors() {
    var old = el("grp-corridors");
    if (old && old.style.display !== "none") old.style.display = "none";
    var chip = el("chk-corridors");
    if (chip && chip.parentElement) {
      var t = locale() === "zh" ? "各时代重要港口（点开看港湾与年代）"
        : locale() === "en" ? "Major ports by era" : "各時代の重要港湾（港湾と年代）";
      if (chip.parentElement.title !== t) chip.parentElement.title = t;
    }
  }

  function tick() {
    var a = app();
    if (a && a.projector) {
      wire();
      hideOldCorridors();
      try { draw(false); } catch (e) {}
    }
    setTimeout(tick, 700);
  }

  try {
    new MutationObserver(function () { setTimeout(function () { try { draw(true); } catch (e) {} }, 60); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["data-locale", "lang"] });
  } catch (e) {}

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(tick, 300); });
  else setTimeout(tick, 300);
})();
