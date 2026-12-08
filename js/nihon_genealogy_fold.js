/* nihon_genealogy_fold.js — 沿革卡：同一结果的十个纪元折成一行
 *
 * 点在开阔海面或境外时，沿革卡会把十个纪元逐行列出，每行都是同一句
 * "(Outside realm / Unrecorded)"，一张卡十行废话，把地图挡掉一大块。
 * 值全部相同的纪元本来就没有逐行展示的意义，这里折成一行：
 *
 *   10 × (Outside realm / Unrecorded)              展开 ▾
 *
 * 点「展开」才露出原来的纪元列表，再点收起。凡是有实质差异（陆上地名）时，
 * 原列表照常显示，本补丁不介入。
 * 纯 DOM 与样式，无网络请求；主包重写列表时每 500ms 复核一次。
 */
(function () {
  'use strict';
  if (window.__NI_GEN_FOLD__) return;
  window.__NI_GEN_FOLD__ = 1;

  var CARD = 'genealogy-card';
  var OL = 'genealogy-timeline';

  var TR = {
    zh: { show: '展开 ▾', hide: '收起 ▴', all: '各纪元结果相同' },
    ja: { show: '展開 ▾', hide: '畳む ▴', all: '各時代とも同じ結果' },
    en: { show: 'Show ▾', hide: 'Hide ▴', all: 'Same result in every era' }
  };

  function lang() {
    var d = document.documentElement.getAttribute('data-locale');
    if (d === 'zh' || d === 'hant') return 'zh';
    if (d === 'en') return 'en';
    if (d === 'ja') return 'ja';
    try {
      var a = window.atlasApp;
      if (a && a.locale) {
        if (a.locale === 'en') return 'en';
        if (a.locale === 'zh' || a.locale === 'hant') return 'zh';
        return 'ja';
      }
    } catch (e) {}
    return 'ja';
  }

  function css() {
    if (document.getElementById('ni-gen-fold-css')) return;
    var s = document.createElement('style');
    s.id = 'ni-gen-fold-css';
    s.textContent =
      '#ni-gen-fold{display:flex;align-items:center;gap:8px;margin:2px 0 4px;' +
        'font-size:11px;line-height:1.35;color:rgba(52,44,34,.72)}' +
      '#ni-gen-fold .ni-gf-s{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;' +
        'white-space:nowrap}' +
      '#ni-gen-fold .ni-gf-n{font-variant-numeric:tabular-nums;font-weight:600;' +
        'color:rgba(52,44,34,.86);margin-right:2px}' +
      '#ni-gen-fold .ni-gf-b{flex:0 0 auto;border:0;background:transparent;padding:1px 2px;' +
        'font:inherit;color:rgba(120,72,48,.92);cursor:pointer;text-decoration:underline;' +
        'text-underline-offset:2px}';
    (document.head || document.documentElement).appendChild(s);
  }

  function unfold() {
    var box = document.getElementById('ni-gen-fold');
    if (box) box.parentNode.removeChild(box);
    var ol = document.getElementById(OL);
    if (ol) ol.style.display = '';
  }

  function apply() {
    var card = document.getElementById(CARD);
    var ol = document.getElementById(OL);
    if (!card || !ol || card.classList.contains('is-hidden')) { unfold(); return; }
    css();

    var lis = ol.querySelectorAll('li');
    if (lis.length < 5) { unfold(); return; }
    var first = '';
    var same = true;
    for (var i = 0; i < lis.length; i++) {
      var v = lis[i].querySelector('.t-val');
      var t = v ? v.textContent.replace(/\s+/g, ' ').trim() : '';
      if (i === 0) first = t;
      else if (t !== first) { same = false; break; }
    }
    if (!same || !first) { unfold(); return; }

    var box = document.getElementById('ni-gen-fold');
    var fresh = false;
    if (!box) {
      box = document.createElement('div');
      box.id = 'ni-gen-fold';
      box.setAttribute('role', 'note');
      ol.parentNode.insertBefore(box, ol.nextSibling);
      fresh = true;
    }
    var open = box.getAttribute('data-open') === '1';
    ol.style.display = open ? '' : 'none';

    var key = lis.length + '|' + first + '|' + (open ? 1 : 0) + '|' + lang();
    if (!fresh && box.getAttribute('data-key') === key) return;
    box.setAttribute('data-key', key);

    var tr = TR[lang()];
    var n = document.createElement('span');
    n.className = 'ni-gf-n';
    n.textContent = String(lis.length);
    var s = document.createElement('span');
    s.className = 'ni-gf-s';
    s.textContent = (lang() === 'en' ? '× ' : '× ') + first;
    s.title = tr.all;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ni-gf-b';
    b.textContent = open ? tr.hide : tr.show;
    b.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      box.setAttribute('data-open', open ? '0' : '1');
      apply();
    });

    box.textContent = '';
    box.appendChild(n);
    box.appendChild(s);
    box.appendChild(b);
  }

  function boot() {
    apply();
    setInterval(apply, 500);
    window.addEventListener('resize', function () { setTimeout(apply, 120); });
    window.addEventListener('pageshow', function () { setTimeout(apply, 200); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
