/* 和风海面：神奈川沖浪裏风格的浪头 + 青海波地纹
   海面遮罩由 DEM 生成（陆地为黑），只有真正的海面才上浪，岸线处渐入。
   图层插在 #grp-terrain 之后、地方/令制国之前，随相机一起缩放平移。 */
(function () {
  "use strict";
  if (window.__NIHON_WAVES__) return;
  window.__NIHON_WAVES__ = true;

  var NS = "http://www.w3.org/2000/svg";
  var MERGE = { lonW: 120.94, lonE: 149.06, latS: 22.02, latN: 46.98, x: 180.12, y: 0.04, w: 639.76, h: 698.92 };

  function merc(lat) { return Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)); }
  function px(lon, lat) {
    return [
      MERGE.x + ((lon - MERGE.lonW) / (MERGE.lonE - MERGE.lonW)) * MERGE.w,
      MERGE.y + ((merc(MERGE.latN) - merc(lat)) / (merc(MERGE.latN) - merc(MERGE.latS))) * MERGE.h
    ];
  }

  /* 海波紋：横向细波线，取自日本古绘图（行基図）的海面画法 */
  function seigaihaPattern() {
    var W = 160, H = 16, d = [], y0 = H / 2;
    for (var band = 0; band < 2; band++) {
      var y = y0 + band * (H / 2);
      var x0 = band ? -20 : 0;
      var p = "M" + x0 + " " + y;
      for (var k = 0; k < 5; k++) {
        p += " q20 -4.2 40 0 t40 0";
      }
      d.push('<path d="' + p + '" fill="none" stroke="#2c4f6d" stroke-opacity="0.26" stroke-width="0.66"/>');
    }
    return '<pattern id="nihon-seigaiha" width="' + W + '" height="' + H +
      '" patternUnits="userSpaceOnUse">' + d.join("") + "</pattern>";
  }

  /* 浪头落位：都在默认视野内的开阔海面，w 为地图单位 */
  var CRESTS = [
    { lon: 124.8, lat: 27.4, w: 205, rot: -8, flip: 0, op: 0.52 },
    { lon: 138.4, lat: 30.0, w: 210, rot: 3, flip: 1, op: 0.50 },
    { lon: 132.2, lat: 41.6, w: 168, rot: 8, flip: 1, op: 0.42 },
    { lon: 145.6, lat: 44.4, w: 140, rot: 4, flip: 0, op: 0.40 }
  ];

  function build(svg) {
    var rig = svg.querySelector("#camera-rig") || svg;
    var terrain = svg.querySelector("#grp-terrain");
    if (!terrain) return false;

    var defs = svg.querySelector("defs") || svg.insertBefore(document.createElementNS(NS, "defs"), svg.firstChild);

    var holder = document.createElementNS(NS, "defs");
    holder.innerHTML =
      seigaihaPattern() +
      '<radialGradient id="nihon-deep" gradientUnits="userSpaceOnUse" cx="520" cy="310" r="470">' +
      '<stop offset="0" stop-color="#23445f" stop-opacity="0"/>' +
      '<stop offset="0.45" stop-color="#20405b" stop-opacity="0.05"/>' +
      '<stop offset="1" stop-color="#1a344b" stop-opacity="0.26"/>' +
      "</radialGradient>" +
      '<mask id="nihon-sea-mask" maskUnits="userSpaceOnUse" x="-400" y="-400" width="2000" height="1600">' +
      '<image href="assets/nihon_sea_mask.png?v=w1" x="' + MERGE.x + '" y="' + MERGE.y +
      '" width="' + MERGE.w + '" height="' + MERGE.h + '" preserveAspectRatio="none"/>' +
      "</mask>" +
      '<mask id="nihon-foam-mask" maskUnits="userSpaceOnUse" x="-400" y="-400" width="2000" height="1600">' +
      '<image href="assets/nihon_sea_foam.png?v=w1" x="' + MERGE.x + '" y="' + MERGE.y +
      '" width="' + MERGE.w + '" height="' + MERGE.h + '" preserveAspectRatio="none"/>' +
      "</mask>";
    defs.appendChild(holder);

    var layer = document.createElementNS(NS, "g");
    layer.setAttribute("id", "grp-waves");
    layer.setAttribute("pointer-events", "none");

    /* 沿岸碎浪 */
    var foam = document.createElementNS(NS, "rect");
    foam.setAttribute("x", "-400");
    foam.setAttribute("y", "-400");
    foam.setAttribute("width", "2000");
    foam.setAttribute("height", "1600");
    foam.setAttribute("fill", "#f7f2e6");
    foam.setAttribute("opacity", "0.30");
    foam.setAttribute("mask", "url(#nihon-foam-mask)");
    layer.appendChild(foam);

    var seaMasked = document.createElementNS(NS, "g");
    seaMasked.setAttribute("mask", "url(#nihon-sea-mask)");
    layer.appendChild(seaMasked);

    /* 远洋靛蓝：离本州越远越沉，模仿木版画的深海靛 */
    var deep = document.createElementNS(NS, "rect");
    deep.setAttribute("x", "-400");
    deep.setAttribute("y", "-400");
    deep.setAttribute("width", "2000");
    deep.setAttribute("height", "1600");
    deep.setAttribute("fill", "url(#nihon-deep)");
    seaMasked.appendChild(deep);

    var base = document.createElementNS(NS, "rect");
    base.setAttribute("x", "-400");
    base.setAttribute("y", "-400");
    base.setAttribute("width", "2000");
    base.setAttribute("height", "1600");
    base.setAttribute("fill", "url(#nihon-seigaiha)");
    base.setAttribute("opacity", "0.55");
    seaMasked.appendChild(base);

    var crest = document.createElementNS(NS, "g");
    crest.setAttribute("opacity", "0.92");
    for (var i = 0; i < CRESTS.length; i++) {
      var c = CRESTS[i], p = px(c.lon, c.lat);
      var img = document.createElementNS(NS, "image");
      img.setAttribute("href", "assets/nihon_wave_crest.png?v=w1");
      img.setAttribute("x", p[0] - c.w / 2);
      img.setAttribute("y", p[1] - (c.w * 0.906) / 2);
      img.setAttribute("width", c.w);
      img.setAttribute("height", c.w * 0.906);
      img.setAttribute("opacity", c.op);
      img.setAttribute("preserveAspectRatio", "xMidYMid meet");
      img.setAttribute("style", "mix-blend-mode:multiply");
      var tf = "rotate(" + c.rot + " " + p[0] + " " + p[1] + ")";
      if (c.flip) tf = "translate(" + p[0] * 2 + " 0) scale(-1 1) " + tf;
      img.setAttribute("transform", tf);
      crest.appendChild(img);
    }
    seaMasked.appendChild(crest);

    terrain.parentNode.insertBefore(layer, terrain.nextSibling);
    return true;
  }

  var tries = 0;
  (function boot() {
    var svg = document.getElementById("atlas-svg");
    if (svg && svg.querySelector("#grp-terrain")) {
      if (build(svg)) return;
    }
    if (tries++ < 120) setTimeout(boot, 250);
  })();
})();
