/* 史事注：给右栏每条史志挂一枚「释」小标，点开就地展开该条注释。
   nt4：小标改为绝对定位在行尾——内联时短标题的标正好落在行中部，
   手机点条目正中会命中它只展开注释、不定位到地点。
   数据源：atlasApp.dynasties[di].milestones[i].note（全部条目都有文案，此前从未露出）。
   与 nihon_focus.js 的点击定位共存：capture 阶段拦下标签与注文区的点击。 */
(function () {
  'use strict';
  var TAG = { zh: '释', 'zh-tw': '釋', ja: '註', en: 'note' };
  var HEAD = { zh: '史事注', 'zh-tw': '史事註', ja: '史註', en: 'Note' };

  function locale() {
    var d = document.documentElement.getAttribute('data-locale') || '';
    if (d === 'zh-tw') return 'zh-tw';
    if (d.indexOf('en') === 0) return 'en';
    if (d.indexOf('ja') === 0) return 'ja';
    if (d.indexOf('zh') === 0) return 'zh';
    var l = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    if (l.indexOf('ja') === 0) return 'ja';
    if (l.indexOf('en') === 0) return 'en';
    return 'zh';
  }

  function atlas() {
    var a = window.atlasApp;
    return a && a.dynasties && a.dynasties.length ? a : null;
  }

  function noteOf(li) {
    var a = atlas();
    if (!a) return '';
    var list = li.parentNode;
    var idx = -1;
    for (var i = 0; i < list.children.length; i++) {
      if (list.children[i] === li) { idx = i; break; }
    }
    if (idx < 0) return '';
    var d = a.dynasties[a.dynastyIdx] || a.dynasties[0];
    var m = d && d.milestones && d.milestones[idx];
    if (!m) return '';
    // 序号对不上（列表被过滤/排序过）时退回按标题匹配
    var head = String((li.textContent || '')).replace(/\s+/g, '');
    if (head.indexOf(String(m.headline || '').replace(/\s+/g, '')) < 0) {
      for (var k = 0; k < d.milestones.length; k++) {
        var h = String(d.milestones[k].headline || '').replace(/\s+/g, '');
        if (h && head.indexOf(h) >= 0) { m = d.milestones[k]; break; }
      }
    }
    return String(m.note || '').trim();
  }

  var CSS = ''
    + '.ni-note-host{position:relative;padding-right:28px}'
    + '.ni-note-host .ni-note-tag{position:absolute;right:0;top:2px;margin-left:0}'
    + '.ni-note-tag{display:inline-block;margin-left:5px;padding:0 3px;font-size:9.5px;line-height:15px;'
    + 'letter-spacing:.02em;color:#b5452f;border:1px solid rgba(181,69,47,.38);border-radius:2px;'
    + 'vertical-align:1px;cursor:pointer;user-select:none;background:rgba(255,255,255,.5);'
    + 'font-family:inherit;transition:background .15s,border-color .15s,color .15s}'
    + '.ni-note-tag:hover{background:rgba(181,69,47,.1);border-color:rgba(181,69,47,.7)}'
    + '.ni-note-tag.is-open{background:#b5452f;border-color:#b5452f;color:#fdf8ef}'
    + '.ni-note-box{grid-column:1/-1;margin:3px 0 1px;padding:5px 0 2px 8px;'
    + 'border-left:2px solid rgba(181,69,47,.45);font-size:11.5px;line-height:1.62;color:#5f5750;'
    + 'text-align:left;letter-spacing:.01em;cursor:default}'
    + '.ni-note-box .ni-note-head{display:block;font-size:9.5px;letter-spacing:.16em;'
    + 'color:rgba(181,69,47,.85);margin-bottom:2px}'
    + '.ni-note-box[hidden]{display:none}';

  function injectCSS() {
    if (document.getElementById('ni-note-css')) return;
    var st = document.createElement('style');
    st.id = 'ni-note-css';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function decorate(li) {
    if (!li || li.nodeType !== 1) return;
    if (li.querySelector('.ni-note-tag')) return;
    var box = noteOf(li);
    if (!box) return;
    // 标题节点：li 里除 .ev-yr 之外的第一个 span
    var head = null;
    for (var i = 0; i < li.children.length; i++) {
      var k = li.children[i];
      if (k.classList && k.classList.contains('ev-yr')) continue;
      if (k.tagName === 'SPAN') { head = k; break; }
    }
    if (!head) return;

    var tag = document.createElement('span');
    tag.className = 'ni-note-tag';
    tag.setAttribute('role', 'button');
    tag.setAttribute('tabindex', '0');
    tag.setAttribute('aria-expanded', 'false');
    tag.setAttribute('data-ni-note', '1');
    tag.textContent = TAG[locale()];

    var panel = document.createElement('div');
    panel.className = 'ni-note-box';
    panel.hidden = true;
    var hd = document.createElement('span');
    hd.className = 'ni-note-head';
    hd.textContent = HEAD[locale()];
    panel.appendChild(hd);
    var body = box;
    try {
      if (locale() === 'zh-tw' && window.ZH_HANT_CONV && typeof window.ZH_HANT_CONV.toHant === 'function') {
        body = window.ZH_HANT_CONV.toHant(box);
      }
    } catch (eC) {}
    panel.setAttribute('data-ni-raw', box);
    panel.appendChild(document.createTextNode(body));

    head.classList.add('ni-note-host');
    head.appendChild(tag);
    li.appendChild(panel);
  }

  function scan() {
    injectCSS();
    var list = document.getElementById('milestone-list');
    if (!list) return;
    var kids = list.children;
    for (var i = 0; i < kids.length; i++) decorate(kids[i]);
  }

  function toggle(tag) {
    var li = tag.closest('li');
    var panel = li && li.querySelector('.ni-note-box');
    if (!panel) return;
    var open = tag.classList.toggle('is-open');
    panel.hidden = !open;
    tag.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) panel.scrollIntoView({ block: 'nearest' });
  }

  function relabel() {
    var ld = locale();
    var tags = document.querySelectorAll('.ni-note-tag');
    for (var i = 0; i < tags.length; i++) tags[i].textContent = TAG[ld];
    var heads = document.querySelectorAll('.ni-note-box .ni-note-head');
    for (var j = 0; j < heads.length; j++) heads[j].textContent = HEAD[ld];
    /* 注文本身也要跟着语言重排：存了原文（简体），切繁时现算。 */
    var boxes = document.querySelectorAll('.ni-note-box');
    for (var k = 0; k < boxes.length; k++) {
      var b = boxes[k];
      var raw = b.getAttribute('data-ni-raw');
      if (!raw) continue;
      var out = raw;
      try {
        if (ld === 'zh-tw' && window.ZH_HANT_CONV && typeof window.ZH_HANT_CONV.toHant === 'function') {
          out = window.ZH_HANT_CONV.toHant(raw);
        }
      } catch (eR) {}
      for (var m = b.childNodes.length - 1; m >= 0; m--) {
        if (b.childNodes[m].nodeType === 3) b.removeChild(b.childNodes[m]);
      }
      b.appendChild(document.createTextNode(out));
    }
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('.ni-note-tag')) {
      e.preventDefault(); e.stopPropagation();
      toggle(t.closest('.ni-note-tag'));
      return;
    }
    if (t && t.closest && t.closest('.ni-note-box')) { e.stopPropagation(); }
  }, true);

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var t = e.target;
    if (t && t.closest && t.closest('.ni-note-tag')) {
      e.preventDefault(); e.stopPropagation();
      toggle(t.closest('.ni-note-tag'));
    }
  }, true);

  function boot() {
    scan();
    var list = document.getElementById('milestone-list');
    if (list && !list.__niNoteObs) {
      list.__niNoteObs = new MutationObserver(function () { scan(); });
      list.__niNoteObs.observe(list, { childList: true });
    }
    var root = document.body;
    if (!window.__niNoteBodyObs) {
      window.__niNoteBodyObs = new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) {
          if (muts[i].addedNodes && muts[i].addedNodes.length) { scan(); return; }
        }
      });
      window.__niNoteBodyObs.observe(root, { childList: true, subtree: true });
    }
    if (!window.__niNoteLocaleObs) {
      window.__niNoteLocaleObs = new MutationObserver(relabel);
      window.__niNoteLocaleObs.observe(document.documentElement, {
        attributes: true, attributeFilter: ['data-locale', 'lang']
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else { boot(); }
  setTimeout(boot, 1200);
  setTimeout(boot, 3000);
})();
