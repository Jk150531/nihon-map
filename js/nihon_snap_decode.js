/* nihon_snap_decode.js — 解包日本断代快照（环形表 + 引用）
   配合 nihon_snap_data.js（window.__NI_SNAP__）使用：
   · 环按需解码、全局共用同一份点数组（跨帧同一条边界只占一份内存）
   · shape.coordinates 首次读取时才生成，之后固化为普通属性
*/
(function () {
  "use strict";
  var D = window.__NI_SNAP__;
  if (!D || window.__NI_SNAP_READY__) return;
  window.__NI_SNAP_READY__ = true;

  var ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-";
  var LOOK = new Uint8Array(128);
  for (var i = 0; i < 64; i++) LOOK[ALPHA.charCodeAt(i)] = i;

  var RINGS = new Array(D.r.length);
  var DONE = new Uint8Array(D.r.length);

  function ring(idx) {
    if (DONE[idx]) return RINGS[idx];
    var s = D.r[idx], len = s.length, p = 0, x = 0, y = 0, out = [];
    while (p < len) {
      for (var k = 0; k < 2; k++) {
        var v = 0, sh = 0, b;
        do { b = LOOK[s.charCodeAt(p++)]; v += (b & 31) * Math.pow(2, sh); sh += 5; } while (b >= 32);
        var d = (v & 1) ? -((v + 1) >> 1) : (v >> 1);
        if (k === 0) x += d; else y += d;
      }
      out.push([x / 10000, y / 10000]);
    }
    RINGS[idx] = out;
    DONE[idx] = 1;
    return out;
  }

  function ringsOf(ids) {
    var a = new Array(ids.length);
    for (var i = 0; i < ids.length; i++) a[i] = ring(ids[i]);
    return a;
  }

  function shape(type, ids) {
    var o = { type: type === "P" ? "Polygon" : "MultiPolygon" };
    var cache = null;
    Object.defineProperty(o, "coordinates", {
      enumerable: true,
      configurable: true,
      get: function () {
        if (cache) return cache;
        cache = type === "P" ? ringsOf(ids[0] || []) : ids.map(ringsOf);
        Object.defineProperty(o, "coordinates", { value: cache, writable: true, enumerable: true, configurable: true });
        return cache;
      }
    });
    return o;
  }

  function build(entry) {
    var o = {}, src = entry[0] || {};
    for (var k in src) if (Object.prototype.hasOwnProperty.call(src, k)) o[k] = src[k];
    var sp = entry[1];
    if (sp && sp[0]) o.shape = shape(sp[0], sp[1] || []);
    return o;
  }

  function buildList(list) {
    var a = new Array(list.length);
    for (var i = 0; i < list.length; i++) a[i] = build(list[i]);
    return a;
  }

  var S = window.ATLAS_SNAPSHOTS || (window.ATLAS_SNAPSHOTS = {});
  for (var key in D.s) {
    if (!Object.prototype.hasOwnProperty.call(D.s, key)) continue;
    var rec = D.s[key];
    var snap = S[key] || (S[key] = {});
    snap.caption = rec.c != null ? rec.c : (snap.caption || "");
    snap.note = rec.n != null ? rec.n : (snap.note || "");
    if (rec.p) snap.polities = buildList(rec.p);
    if (rec.f) snap.prefectures = buildList(rec.f);
    if (rec.g) snap.regions = buildList(rec.g);
    else if (!snap.regions) snap.regions = [];
  }
  window.__NI_SNAP_STAT__ = { rings: D.r.length };
})();
