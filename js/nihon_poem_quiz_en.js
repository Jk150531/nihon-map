/* 日本站 v160 · 英文界面「俳句接龙」挑战卡不再整块中文（pq1 / v161 补门槛）
   js/atlas_poem_quiz.js 的文案只有 T(zh, ja) 两路，英文界面一律落到中文：
   卡片抬头「俳句接龙」、「第 N / 10 句」、「得分 N」、「上句（五・七）：」「选出末句（五音）」、
   判词「答对了——末句是 …」、「下一句 ›」「查看成绩 ›」、结算「答对 N / 10 句 · 得分 S」「封号「蕉门高足」」。
   这里不改原模块，按渲染结果在 en 下逐块换成英文；卡片由主包重绘，故用观察器 + 轮询双保险。
   同一张卡还有「舆图寻址」模式（第 N / 10 题、得分 N 由主包自己写英文），
   所以先看抬头的字，不是俳句模式就直接退出。中 / 日界面完全不动。 */
(function () {
  'use strict';
  if (window.__NIHON_PQ_EN__) return;
  window.__NIHON_PQ_EN__ = 1;

  function isEn() {
    return (document.documentElement.getAttribute('data-locale') || '').indexOf('en') === 0;
  }
  function cjk(s) {
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c >= 0x2e80 && c <= 0x9fff) return true;
    }
    return false;
  }
  function between(s, a, b) {
    var i = s.indexOf(a);
    if (i < 0) return '';
    i += a.length;
    var j = s.indexOf(b, i);
    if (j < 0) return '';
    return s.slice(i, j);
  }
  function setText(el, s) {
    if (el && el.textContent !== s) el.textContent = s;
  }
  function setHtml(el, s) {
    if (el && el.innerHTML !== s) el.innerHTML = s;
  }

  var Q = String.fromCharCode(34);
  function div(cls, html) {
    return '<div class=' + Q + cls + Q + '>' + html + '</div>';
  }

  var RANK = {
    '俳圣门人': 'Disciple of Basho',
    '蕉门高足': 'Senior of the Basho school',
    '初识俳谐': 'New to haikai',
    '且诵七部集': 'Still reading the Seven Collections'
  };

  function rankEn(zh) {
    if (RANK[zh]) return RANK[zh];
    return zh;
  }

  /* 计数类文本：第 3 / 10 句、得分 300 */
  function stepText(s) {
    if (s.indexOf('第 ') !== 0) return null;
    var rest = s.slice(2);
    var bar = rest.indexOf(' / ');
    if (bar < 0) return null;
    var tail = rest.slice(bar + 3);
    var sp = tail.indexOf(' ');
    if (sp < 0) return null;
    if (tail.slice(sp + 1) !== '句') return null;
    return 'Line ' + rest.slice(0, bar) + ' / ' + tail.slice(0, sp);
  }
  function scoreText(s) {
    if (s.indexOf('得分 ') !== 0) return null;
    return 'Score ' + s.slice(3);
  }

  function apply() {
    if (!isEn()) return 0;
    var card = document.getElementById('challenge-card');
    if (!card) return 0;
    var all = card.textContent || '';
    var n = 0;

    /* 同卡还有「舆图寻址」模式，不是在播俳句就直接退出，免得把它改错词 */
    var kicker = document.getElementById('txt-challenge-kicker');
    var kick = kicker ? (kicker.textContent || '') : '';
    if (kick !== '俳句接龙' && kick !== 'Haiku Renga') return 0;

    if (kicker && kick === '俳句接龙') { setText(kicker, 'Haiku Renga'); n++; }

    var step = document.getElementById('challenge-step');
    if (step) {
      var st = stepText(step.textContent || '');
      if (st) { setText(step, st); n++; }
    }

    var pts = document.getElementById('challenge-points');
    if (pts) {
      var sc = scoreText(pts.textContent || '');
      if (sc) { setText(pts, sc); n++; }
    }

    var q = document.getElementById('challenge-question');
    if (q) {
      var h = q.innerHTML || '';
      if (h.indexOf('答对 <b>') >= 0) {
        var right = between(h, '答对 <b>', '</b>');
        var total = between(h, '</b> / ', ' 句');
        var score = between(h, '得分 <b>', '</b>');
        var rank = between(h, '封号「', '」');
        var out = div('poem-ask', 'Correct <b>' + right + '</b> of ' + total
          + ' · Score <b>' + score + '</b>')
          + div('poem-hint', 'Rank: ' + rankEn(rank));
        if (h !== out) { setHtml(q, out); n++; }
      } else if (cjk(h)) {
        var h2 = h
          .split('上句（五・七）：').join('First line (5·7): ')
          .split('选出末句（五音）').join('Choose the closing line (5)');
        if (h2 !== h) { setHtml(q, h2); n++; }
      }
    }

    var vd = document.getElementById('challenge-verdict');
    if (vd) {
      var v = vd.innerHTML || '';
      if (cjk(v)) {
        var v2 = v
          .split('答对了——末句是 <b>').join('Correct — the closing line is <b>')
          .split('这一句是 <b>').join('The closing line is <b>')
          .split('可再来一局，或点右上角 × 回到舆图。').join('Play again, or use × at the top right to return to the map.');
        if (v2 !== v) { setHtml(vd, v2); n++; }
      }
    }

    var next = document.getElementById('act-next-round');
    if (next) {
      var t = next.textContent || '';
      if (t === '查看成绩 ›') { setText(next, 'See results ›'); n++; }
      else if (t === '下一句 ›') { setText(next, 'Next line ›'); n++; }
      else if (t === '再来一局') { setText(next, 'Play again'); n++; }
    }

    var btn = document.getElementById('act-poem-quiz');
    if (btn && btn.title && cjk(btn.title)) {
      btn.title = 'Haiku Renga: two opening lines are given (5·7); pick the closing line (5)';
      n++;
    }

    if (!n && all && cjk(all)) return 0;
    return n;
  }

  var card = null;
  function watch() {
    var el = document.getElementById('challenge-card');
    if (!el || el === card) return !!el;
    card = el;
    try {
      new MutationObserver(function () { apply(); })
        .observe(el, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
    apply();
    return true;
  }

  var tries = 0;
  var iv = setInterval(function () {
    tries++;
    watch();
    apply();
    if (tries > 2400) clearInterval(iv);
  }, 150);

  try {
    new MutationObserver(function () { watch(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-locale', 'lang'] });
  } catch (e) {}
  watch();
  window.__NIHON_PQ_EN_APPLY__ = apply;
})();
