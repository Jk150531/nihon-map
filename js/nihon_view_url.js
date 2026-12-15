/* 视图图层进地址栏（v229 / vu1）
 *
 * 问题：年份已经跟着地址栏走（拖动时间轴后 ?year= 会更新），但图层开关不在 URL 里。
 * 于是把当前图层组合发给别人、或者刷新一下，11 个开关全部回到出厂状态。
 *
 * 做法：把「与出厂不同」的图层写成 ?ly= 参数（仅列当前打开的图层），
 * 载入时按参数还原；不带参数时保持主包默认，不影响首屏。
 * 纯 URL 读写，不动 DOM 结构与绘制，零网络请求。
 */
(function () {
  'use strict';

  var PARAM = 'ly';
  var IDS = [
    'chk-corridors', 'chk-milestones', 'chk-neighbors', 'chk-polities',
    'chk-prefectures', 'chk-provinces', 'chk-prov-names', 'chk-railway',
    'chk-rivers', 'chk-settlements', 'chk-terrain'
  ];
  // 出厂状态：除「现代县名」外全部打开（与主包实际初始值一致）
  var DEFAULT_ON = {
    'chk-corridors': 1, 'chk-milestones': 1, 'chk-neighbors': 1, 'chk-polities': 1,
    'chk-prefectures': 1, 'chk-provinces': 1, 'chk-prov-names': 0, 'chk-railway': 1,
    'chk-rivers': 1, 'chk-settlements': 1, 'chk-terrain': 1
  };
  // 短名（URL 里可读，且比 element id 短）
  var SHORT = {
    'chk-corridors': 'ports', 'chk-milestones': 'events', 'chk-neighbors': 'nbr',
    'chk-polities': 'polity', 'chk-prefectures': 'pref', 'chk-provinces': 'prefnow',
    'chk-prov-names': 'prefname', 'chk-railway': 'rail', 'chk-rivers': 'river',
    'chk-settlements': 'place', 'chk-terrain': 'terrain'
  };

  var applying = false;
  var armed = false;

  function el(id) { return document.getElementById(id); }

  function search() {
    try { return location.search.replace(/^\?/, ''); } catch (e) { return ''; }
  }

  function readParam() {
    try {
      var v = new URLSearchParams(location.search).get(PARAM);
      return v == null ? null : v;
    } catch (e) { return null; }
  }

  function onSet() {
    var out = {};
    for (var i = 0; i < IDS.length; i++) {
      var cb = el(IDS[i]);
      if (cb) out[IDS[i]] = !!cb.checked;
    }
    return out;
  }

  function isDefault(state) {
    for (var k in DEFAULT_ON) {
      if (!Object.prototype.hasOwnProperty.call(DEFAULT_ON, k)) continue;
      if (state[k] !== undefined && !!state[k] !== !!DEFAULT_ON[k]) return false;
    }
    return true;
  }

  function writeUrl() {
    var state = onSet();
    var list = [];
    for (var i = 0; i < IDS.length; i++) {
      var id = IDS[i];
      if (state[id] === undefined) continue;
      if (state[id]) list.push(SHORT[id] || id);
    }
    var raw = search();
    var keep = [];
    if (raw) {
      var parts = raw.split('&');
      for (var j = 0; j < parts.length; j++) {
        if (!parts[j]) continue;
        var k = parts[j].split('=')[0];
        if (k === PARAM) continue;
        keep.push(parts[j]);
      }
    }
    var q = keep.join('&');
    if (!isDefault(state)) q = (q ? q + '&' : '') + PARAM + '=' + list.join(',');
    var u = location.pathname + (q ? '?' + q : '') + location.hash;
    if (u === location.pathname + location.search + location.hash) return;
    try { history.replaceState(history.state || null, '', u); } catch (e) {}
  }

  function applyFromUrl() {
    var v = readParam();
    if (v == null) return false;
    var want = {};
    var parts = v.split(',');
    for (var j = 0; j < parts.length; j++) {
      var s = (parts[j] || '').trim();
      if (s) want[s] = 1;
    }
    var changed = [];
    applying = true;
    for (var i = 0; i < IDS.length; i++) {
      var id = IDS[i], cb = el(id);
      if (!cb) continue;
      var on = !!want[SHORT[id] || id] || !!want[id];
      if (!!cb.checked !== on) { cb.checked = on; changed.push(cb); }
    }
    applying = false;
    // 交给主包自己的 change 处理去重绘（逐个派发，避免并发重排）
    for (var n = 0; n < changed.length; n++) {
      try { changed[n].dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {}
    }
    return changed.length > 0;
  }

  function bind() {
    if (armed) return;
    var any = false;
    for (var i = 0; i < IDS.length; i++) if (el(IDS[i])) { any = true; break; }
    if (!any) return;
    armed = true;
    for (var j = 0; j < IDS.length; j++) {
      var cb = el(IDS[j]);
      if (!cb) continue;
      cb.addEventListener('change', function () {
        if (applying) return;
        writeUrl();
      });
    }
  }

  function boot() {
    var tries = 0;
    (function step() {
      tries++;
      var ready = window.atlasApp && el('chk-terrain');
      if (!ready) {
        if (tries < 80) setTimeout(step, 250);
        return;
      }
      applyFromUrl();
      bind();
      // 语言/语言默认值几个模块会在启动早期重建 search，顺带把 ly 抹掉，这里补写回去
      writeUrl();
      // 主包偶尔在首帧后再刷一次图层状态，1.2s / 3.5s 各校一次（仅在有参数时）
      if (readParam() != null) {
        setTimeout(function () { applyFromUrl(); writeUrl(); }, 1200);
        setTimeout(function () { applyFromUrl(); writeUrl(); }, 3500);
      }
    })();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.__NI_VIEW_URL__ = { write: writeUrl, apply: applyFromUrl, onSet: onSet };
})();
