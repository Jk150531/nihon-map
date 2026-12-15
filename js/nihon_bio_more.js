/* 日本站 · 「人物 · 略传」被截断（v199 / bm1）
   侧栏人物栏每帧只渲染前 22 位，其后是一行纯文本「另 N 人未列」——点不动，
   全站 1122 位人物里有 902 位在任何语言下都读不到（nihon 249 位只露 22 位）。
   这里把那一行换成按钮：点一次接 30 位，接完自动收起；条目样式、点击跳年、
   地点平移、键盘操作全部照主包原逻辑重建，不改数据、不加请求。
   英文界面暂不放开：那 902 条事件在 nihon_bio_en.js 里没有译文（实测覆盖 0/902），
   放开会把整屏中文塞进英文界面，等译文补齐再开。 */
(function () {
  'use strict';
  if (window.__NI_BIO_MORE__) return;
  window.__NI_BIO_MORE__ = 1;

  var STEP = 30;

  function locale() {
    var l = document.documentElement.getAttribute('data-locale') || '';
    if (!l) l = (document.documentElement.lang || '').slice(0, 2);
    return l;
  }
  function isEn() { return locale().indexOf('en') === 0; }
  function isJa() { return locale().indexOf('ja') === 0; }
  function isHant() {
    var l = locale();
    return l === 'zh-tw' || l === 'zh-hk' || l === 'zh-mo' || l === 'zh-hant';
  }

  function dyns() {
    var D = window.DYNASTY_DATA;
    if (!D) return [];
    return Array.isArray(D) ? D : Object.keys(D).map(function (k) { return D[k]; });
  }
  function curDyn(app) {
    var list = dyns().filter(function (x) { return x && Array.isArray(x.milestones); });
    return list[app.dynastyIdx];
  }
  function stripName(headline, name) {
    if (!headline || !name) return headline || '';
    var h = headline;
    if (h.indexOf(name) === 0) h = h.slice(name.length).replace(/^[，,、：:\s]+/, '');
    return h;
  }
  function yearTxt(app, y) {
    /* 日文界面主包的 formatYear 已经是「1573年」，但主包自己画的那 22 行用的是中文「公元 1573 年」，
       见下方 fixYears()；这里两边口径统一成年号无前缀的西历年。 */
    if (isJa()) return y + '年';
    /* 繁体正文行主包用的是「西元 1573 年」，展开行若走 formatYear 会出来「公元」——同一列两种写法 */
    if (isHant()) return '西元 ' + y + ' 年';
    try { if (app && typeof app.formatYear === 'function') return app.formatYear(y); } catch (e) {}
    return y + '年';
  }

  /* 人物略传前 22 行由主包渲染，日文界面里年份是「公元 1573 年」——中文写法混进日文列表。
     只改 #bio-list 里的 .ev-yr，遇到中文界面原样放行。 */
  function fixYears() {
    if (!isJa()) return 0;
    var n = 0;
    var ys = document.querySelectorAll('#bio-list .ev-yr');
    for (var i = 0; i < ys.length; i++) {
      var t = (ys[i].textContent || '').trim();
      var m = /^公元\s*(-?\d+)\s*年$/.exec(t);
      if (!m) continue;
      var want = m[1] + '年';
      if (ys[i].textContent !== want) { ys[i].textContent = want; n++; }
    }
    return n;
  }

  function buildItem(app, m) {
    var y = Number(m.year);
    var loc = locale();
    var li = document.createElement('li');
    li.setAttribute('role', 'button');
    li.tabIndex = 0;

    var yr = document.createElement('span');
    yr.className = 'ev-yr';
    yr.textContent = yearTxt(app, y);

    var body = document.createElement('span');
    var nm = document.createElement('span');
    nm.className = 'bio-name';
    var name = loc.indexOf('en') === 0 ? (m.personEn || m.personZh || '') : (m.personZh || m.personEn || '');
    nm.textContent = name;
    var ev = document.createElement('span');
    ev.textContent = stripName(m.headline || m.note || '', name);
    body.appendChild(nm);
    body.appendChild(ev);
    li.appendChild(yr);
    li.appendChild(body);

    var go = function () {
      try { app.stopAutoplay && app.stopAutoplay(); } catch (e) {}
      try { app.jumpToYear(y); } catch (e) {}
      var c = Array.isArray(m.siteCoords) ? m.siteCoords[0] : null;
      if (c && c.length === 2 && typeof app._panToward === 'function') {
        try { app._panToward(c[0], c[1]); } catch (e) {}
      }
    };
    li.addEventListener('click', go);
    li.addEventListener('keydown', function (e2) {
      if (e2.key === 'Enter' || e2.key === ' ') { e2.preventDefault(); go(); }
    });
    li.title = (m.personZh || '') + (m.note ? '｜' + m.note : '');
    return li;
  }

  function label(left, total) {
    if (isJa()) return '残り ' + left + ' 名を表示';
    return '展开其余 ' + left + ' 人';
  }
  function doneLabel(total) {
    if (isJa()) return '全 ' + total + ' 名を表示済み';
    return '共 ' + total + ' 人，已全部列出';
  }

  function injectCss() {
    if (document.getElementById('ni-bio-more-css')) return;
    var st = document.createElement('style');
    st.id = 'ni-bio-more-css';
    st.textContent = [
      '#bio-section .bio-more-btn{all:unset;display:inline-flex;align-items:center;gap:6px;',
      'padding:8px 10px;margin-top:2px;font-size:11.5px;letter-spacing:.06em;color:#a8442c;',
      'cursor:pointer;border-radius:8px;transition:background .16s ease}',
      '#bio-section .bio-more-btn:hover{background:rgba(168,68,44,.08)}',
      '#bio-section .bio-more-btn:focus-visible{outline:2px solid rgba(168,68,44,.45);outline-offset:2px}',
      '#bio-section .bio-more-btn::after{content:"\\25BE"}',
      '#bio-section .bio-more-btn[data-done="1"]{color:#8a8178;cursor:default}',
      '#bio-section .bio-more-btn[data-done="1"]::after{content:"\\2713"}',
      '@media(max-width:720px){#bio-section .bio-more-btn{padding:11px 12px;font-size:12px}}',
      '#bio-section .bio-more-live{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}'
    ].join('');
    (document.head || document.documentElement).appendChild(st);
  }

  /* 切语言后按钮文案要跟着换（创建时 locale 可能还没落定） */
  function relabel() {
    if (isEn()) {
      var b0 = document.querySelector('#bio-section .bio-more-btn');
      if (b0) { toStatic(); return; }
      /* 英文界面首帧可能先按日文画出那行静态说明，这里改回英文 */
      var st0 = document.querySelector('#bio-section .bio-more');
      var a0 = window.atlasApp;
      var d0 = a0 && curDyn(a0);
      if (st0 && d0 && Array.isArray(d0.bioMilestones)) {
        var left0 = d0.bioMilestones.length - 22;
        if (left0 > 0) st0.textContent = staticLabel(left0);
      }
      return;
    }
    var btn = document.querySelector('#bio-section .bio-more-btn');
    if (!btn || btn.getAttribute('data-done') === '1') return;
    var ul = document.getElementById('bio-list');
    var app = window.atlasApp;
    if (!ul || !app) return;
    var d = curDyn(app);
    if (!d || !Array.isArray(d.bioMilestones)) return;
    var left = d.bioMilestones.length - ul.getElementsByTagName('li').length;
    if (left > 0 && btn.__niTxt) btn.__niTxt.nodeValue = label(left, d.bioMilestones.length);
  }

  function staticLabel(left) {
    if (isJa()) return '他に ' + left + ' 名';
    if (isEn()) return '+ ' + left + ' more figures';
    return '另 ' + left + ' 人未列';
  }

  /* 界面对英文时：把按钮退回主包那行静态说明，并把多列的人收回去 */
  function toStatic() {
    var sec = document.getElementById('bio-section');
    var ul = document.getElementById('bio-list');
    var btn = sec && sec.querySelector('.bio-more-btn');
    if (!sec || !ul || !btn) return;
    var app = window.atlasApp;
    var d = app && curDyn(app);
    if (!d || !Array.isArray(d.bioMilestones)) return;
    var lis = ul.getElementsByTagName('li');
    while (lis.length > 22) ul.removeChild(lis[lis.length - 1]);
    var div = document.createElement('div');
    div.className = 'bio-more';
    div.textContent = staticLabel(d.bioMilestones.length - 22);
    btn.parentNode.replaceChild(div, btn);
    ul.removeAttribute('data-ni-more');
  }

  function enhance() {
    var loc0 = document.documentElement.getAttribute('data-locale');
    if (!loc0) return false;
    if (isEn()) return false;
    var app = window.atlasApp;
    var sec = document.getElementById('bio-section');
    var ul = document.getElementById('bio-list');
    if (!app || !sec || !ul || ul.getAttribute('data-ni-more') === '1') return false;
    if (ul.getAttribute('data-ni-more') === '2') return false;
    var d = curDyn(app);
    if (!d || !Array.isArray(d.bioMilestones)) return false;
    var all = d.bioMilestones;
    var shown = ul.getElementsByTagName('li').length;
    if (all.length <= shown) return false;

    injectCss();
    var more = sec.querySelector('.bio-more');
    if (!more) return false;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bio-more bio-more-btn';
    btn.setAttribute('aria-expanded', 'false');
    var live = document.createElement('span');
    live.className = 'bio-more-live';
    live.setAttribute('aria-live', 'polite');

    var txt = document.createTextNode('');
    btn.__niTxt = txt;

    var reveal = function () {
      var cur = ul.getElementsByTagName('li').length;
      var end = Math.min(cur + STEP, all.length);
      for (var i = cur; i < end; i++) ul.appendChild(buildItem(app, all[i]));
      var left = all.length - end;
      btn.setAttribute('aria-expanded', left ? 'true' : 'false');
      if (left > 0) {
        txt.nodeValue = label(left, all.length);
        live.textContent = label(left, all.length);
      } else {
        btn.setAttribute('data-done', '1');
        txt.nodeValue = doneLabel(all.length);
        live.textContent = doneLabel(all.length);
      }
      try {
        var li = ul.getElementsByTagName('li')[end - 1];
        if (li && li.getBoundingClientRect) li.focus({ preventScroll: true });
      } catch (e) {}
    };

    txt.nodeValue = label(all.length - shown, all.length);
    btn.appendChild(txt);
    btn.appendChild(live);
    btn.addEventListener('click', function () {
      if (btn.getAttribute('data-done') === '1') return;
      reveal();
    });

    more.parentNode.replaceChild(btn, more);
    ul.setAttribute('data-ni-more', '1');
    fixYears();
    return true;
  }

  /* 便于线上排查（也可手动补挂一次） */
  window.__NI_BIO_MORE_API__ = { enhance: enhance, relabel: relabel, toStatic: toStatic, fixYears: fixYears };

  var pending = 0;
  function schedule() {
    if (pending) return;
    pending = setTimeout(function () { pending = 0; enhance(); }, 120);
  }

  var tries = 0;
  function boot() {
    if (isEn()) { relabel(); return; }
    if (enhance()) { fixYears(); return; }
    if (++tries > 200) return;
    setTimeout(boot, 150);
  }
  boot();

  try {
    var pane = document.getElementById('chronicle-pane');
    if (pane) new MutationObserver(schedule).observe(pane, { childList: true, subtree: true });
  } catch (e) {}
  /* 换年/换语言时主包会重画这 22 行，跟着把年份写法补正 */
  try {
    var bl = document.getElementById('bio-list');
    if (bl) new MutationObserver(function () { fixYears(); }).observe(bl, { childList: true, subtree: true });
  } catch (e) {}
  try {
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) {
        if (ms[i].attributeName === 'data-locale') {
          setTimeout(function () { enhance(); relabel(); fixYears(); }, 200);
          return;
        }
      }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-locale'] });
  } catch (e) {}
})();
