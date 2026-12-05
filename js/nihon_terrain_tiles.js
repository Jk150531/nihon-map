/* 局部高清地形贴片：富士山、日本阿尔卑斯、阿苏（SRTM 1″ 30m 实测算绘） */
(function () {
  var B = { west: 120.94, east: 149.06, south: 22.02, north: 46.98 };
  var X0 = 180.12, Y0 = 0.04, W = 639.76, H = 698.92, V = '?v=ja26';
  function merc(lat) { return Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)); }
  var mN = merc(B.north), mS = merc(B.south);
  function px(lon) { return X0 + (lon - B.west) / (B.east - B.west) * W; }
  function py(lat) { return Y0 + (mN - merc(lat)) / (mN - mS) * H; }
  var TILES = [
    [138.44, 35.14, 138.98, 35.65, 'terrain_fuji'],
    [137.30, 35.50, 138.30, 36.86, 'terrain_alps'],
    [130.88, 32.78, 131.38, 33.26, 'terrain_aso']
  ];
  function mount() {
    var g = document.getElementById('grp-terrain-tiles');
    if (!g || g.getAttribute('data-tiles') === '1') return;
    g.setAttribute('data-tiles', '1');
    TILES.forEach(function (t) {
      var wl = t[0], sl = t[1], el = t[2], nl = t[3], name = t[4];
      var im = document.createElementNS('http://www.w3.org/2000/svg', 'image');
      im.setAttribute('href', 'assets/terrain/' + name + '.webp' + V);
      im.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', 'assets/terrain/' + name + '.webp' + V);
      im.setAttribute('x', px(wl).toFixed(2));
      im.setAttribute('y', py(nl).toFixed(2));
      im.setAttribute('width', (px(el) - px(wl)).toFixed(2));
      im.setAttribute('height', (py(sl) - py(nl)).toFixed(2));
      im.setAttribute('preserveAspectRatio', 'none');
      im.setAttribute('class', 'terrain-tile');
      g.appendChild(im);
      im.style.opacity = '1';
    });
  }
  function chinaPatch() {
    var ci = document.getElementById('terrain-china-img');
    if (!ci) return;
    var src = ci.getAttribute('data-src');
    if (src && !ci.getAttribute('href')) ci.setAttribute('href', src);
  }
  function shown() {
    var g = document.getElementById('grp-terrain');
    if (!g) return false;
    if (g.hidden || g.getAttribute('display') === 'none' || g.style.display === 'none') return false;
    return g.getClientRects().length > 0;
  }
  function tick() {
    if (shown()) { chinaPatch(); mount(); return true; }
    return false;
  }
  function boot() {
    if (tick()) return;
    var n = 0, iv = setInterval(function () {
      n++;
      if (tick() || n > 90) clearInterval(iv);
    }, 1000);
  }
  function idle(cb){
    if (window.requestIdleCallback) requestIdleCallback(cb, { timeout: 2500 });
    else setTimeout(cb, 800);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { idle(boot); });
  } else {
    idle(boot);
  }
})();





