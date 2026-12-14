/* 英文年表标题的自愈补丁（msg1）
   起因：英文界面里偶发某一条始终停在中文（截图抓到过 1549「沙勿略、鹿児島に至る」）。
   me1（nihon_milestone_en.js）是把 headlineEn 写回数据再让应用重绘，重绘与补丁有时序竞态，
   行一旦在那之前被画出来，就可能一直留着中文，直到下一次重绘。
   这里不改数据、也不重绘（重绘会动镜头），只对着 DOM：某行的标题若还是中文，
   就拿它回数据里认领对应条目，命中 headlineEn 就把文本节点换掉；注小标等子元素原样保留。
   数据没改、没有 headlineEn、不是英文界面时一律不动。 */
(function () {
  'use strict';
  if (window.__NI_MS_GUARD__) return;
  window.__NI_MS_GUARD__ = 1;

  function isEn() {
    var l = document.documentElement.getAttribute('data-locale') || '';
    if (l.indexOf('en') === 0) return true;
    return false;
  }

  function norm(s) {
    var x = String(s || ''), t = '';
    for (var i = 0; i < x.length; i++) {
      var c = x.charCodeAt(i);
      if (c === 32 || c === 9 || c === 10 || c === 13 || c === 12288) continue;
      t += x.charAt(i);
    }
    return t;
  }

  function hasCJK(s) {
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if ((c >= 0x4e00 && c <= 0x9fff) || (c >= 0x3040 && c <= 0x30ff)) return true;
    }
    return false;
  }

  /* 行标题：li 里除年份格（.ev-yr）之外的第一个 span；
     它可能挂着注小标（.ni-note-tag），取文本时要把它摘掉。 */
  function titleNode(li) {
    for (var i = 0; i < li.children.length; i++) {
      var k = li.children[i];
      if (k.classList && k.classList.contains('ev-yr')) continue;
      if (k.tagName === 'SPAN') return k;
    }
    return null;
  }

  function titleOf(head) {
    var t = '';
    for (var i = 0; i < head.childNodes.length; i++) {
      var n = head.childNodes[i];
      if (n.nodeType === 3) { t += n.nodeValue; continue; }
      if (n.nodeType !== 1) continue;
      if (n.classList && n.classList.contains('ni-note-tag')) continue;
      t += n.textContent || '';
    }
    return t;
  }

  function put(head, en) {
    for (var i = 0; i < head.childNodes.length; i++) {
      var n = head.childNodes[i];
      if (n.nodeType === 3) { n.nodeValue = en; return true; }
    }
    head.insertBefore(document.createTextNode(en), head.firstChild);
    return true;
  }

  function milestones() {
    var a = window.atlasApp;
    var d = a && a.dynasties && a.dynasties[a.dynastyIdx];
    return (d && d.milestones) || null;
  }

  function tick() {
    if (!isEn()) return 0;
    var ms = milestones();
    if (!ms || !ms.length) return 0;
    var list = document.getElementById('milestone-list');
    if (!list) return 0;
    var fixed = 0, kids = list.children;
    for (var i = 0; i < kids.length; i++) {
      var head = titleNode(kids[i]);
      if (!head) continue;
      var cur = titleOf(head);
      if (!hasCJK(cur)) continue;
      var key = norm(cur);
      for (var j = 0; j < ms.length; j++) {
        var m = ms[j];
        if (!m || !m.headlineEn) continue;
        if (norm(m.headline) !== key) continue;
        put(head, m.headlineEn);
        fixed++;
        break;
      }
    }
    return fixed;
  }

  function boot() {
    tick();
    setTimeout(tick, 600);
    setTimeout(tick, 1800);
    setTimeout(tick, 3600);
    setTimeout(tick, 7000);
    var list = document.getElementById('milestone-list');
    if (list && !list.__niMsgObs) {
      list.__niMsgObs = new MutationObserver(function () { tick(); });
      list.__niMsgObs.observe(list, { childList: true, subtree: true, characterData: true });
    }
    if (!window.__niMsgLocaleObs) {
      window.__niMsgLocaleObs = new MutationObserver(function () { tick(); });
      window.__niMsgLocaleObs.observe(document.documentElement, {
        attributes: true, attributeFilter: ['data-locale', 'lang']
      });
    }
    var a = window.atlasApp;
    if (a && !a.__niMsgHooked && typeof a.jumpToYear === 'function') {
      a.__niMsgHooked = 1;
      var orig = a.jumpToYear.bind(a);
      a.jumpToYear = function () {
        var r = orig.apply(null, arguments);
        setTimeout(tick, 80);
        setTimeout(tick, 400);
        setTimeout(tick, 1200);
        return r;
      };
    }
  }

  var tries = 0;
  var iv = setInterval(function () {
    tries++;
    boot();
    if (document.getElementById('milestone-list') && window.atlasApp) {
      if (tries > 40) clearInterval(iv);
    } else if (tries > 90) clearInterval(iv);
  }, 500);
})();
