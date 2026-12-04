/* 俳句接龙：上五已知，从四项中选出下一句（五七五三句）。独立模块，不改动定位挑战逻辑。 */
(function () {
  'use strict';

  var ROUND_SIZE = 10;
  var PAIRS = null;

  /* 日本語モード判定：nihon_ja.js は lang="ja" を立てる */
  function isJa() {
    return document.documentElement.lang === 'ja' || document.documentElement.getAttribute('data-locale') === 'ja';
  }
  function T(zh, ja) {
    return isJa() ? ja : zh;
  }

  function norm(s) {
    return String(s == null ? '' : s).replace(/\s+/g, '').trim();
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function splitClauses(text) {
    return norm(text)
      .split(/[，,。；;？！?、：:]/)
      .filter(function (s) {
        return !!s;
      });
  }

  function buildPairs() {
    if (PAIRS) return PAIRS;
    var bank = window.ATLAS_POEM_BANK || [];
    var seen = {};
    var out = [];
    for (var i = 0; i < bank.length; i++) {
      var it = bank[i];
      if (!it) continue;
      var src = norm(it.titleZh || '');
      var quote = norm(it.quote || it.subZh || '');
      if (!quote) continue;
      var parts = splitClauses(quote);
      for (var k = 0; k + 1 < parts.length; k++) {
        var up = parts[k];
        var down = parts[k + 1];
        if (up.length < 3 || down.length < 3) continue;
        if (up.length > 22 || down.length > 22) continue;
        if (/^(.)\1+$/.test(up) || /^(.)\1+$/.test(down)) continue;
        var key = up + '|' + down;
        if (seen[key]) continue;
        seen[key] = 1;
        out.push({ up: up, down: down, src: src });
      }
    }
    PAIRS = out;
    return out;
  }

  function pickRound() {
    var all = buildPairs();
    if (!all.length) return [];
    var pool = all.slice();
    var picked = [];
    var used = {};
    while (picked.length < ROUND_SIZE && pool.length) {
      var idx = Math.floor(Math.random() * pool.length);
      var p = pool.splice(idx, 1)[0];
      if (!p || used[p.up]) continue;
      used[p.up] = 1;
      picked.push(p);
    }
    return picked;
  }

  function buildChoices(pair) {
    var all = buildPairs();
    var target = pair.down.length;
    var cand = [];
    for (var i = 0; i < all.length; i++) {
      var d = all[i].down;
      if (!d || d === pair.down) continue;
      cand.push(d);
    }
    cand.sort(function (a, b) {
      return Math.abs(a.length - target) - Math.abs(b.length - target);
    });
    var bag = cand.slice(0, 60);
    var picks = [];
    while (picks.length < 3 && bag.length) {
      var i2 = Math.floor(Math.random() * bag.length);
      var v = bag.splice(i2, 1)[0];
      if (!v || picks.indexOf(v) >= 0 || v === pair.down) continue;
      picks.push(v);
    }
    var opts = picks.concat([pair.down]);
    for (var j = opts.length - 1; j > 0; j--) {
      var r = Math.floor(Math.random() * (j + 1));
      var t = opts[j];
      opts[j] = opts[r];
      opts[r] = t;
    }
    return opts;
  }

  function ensureStyle() {
    if (document.getElementById('poem-quiz-style')) return;
    var s = document.createElement('style');
    s.id = 'poem-quiz-style';
    s.textContent = [
      '.poem-ask{font-family:var(--serif-stack);font-size:16.5px;line-height:1.55}',
      '.poem-ask b{color:var(--vermilion);font-size:19px;letter-spacing:.5px}',
      '.poem-hint{margin-top:4px;font-size:12.4px;color:var(--text-muted)}',
      '.poem-choices{display:flex;flex-direction:column;gap:7px;margin-top:10px}',
      '.poem-choice{text-align:left;padding:9px 12px;border:1px solid rgba(43,38,34,.16);border-radius:9px;background:rgba(255,255,255,.72);font-family:var(--serif-stack);font-size:15px;line-height:1.45;color:var(--text-main);cursor:pointer;transition:background .15s,border-color .15s}',
      '.poem-choice:hover:not(:disabled){border-color:var(--vermilion);background:rgba(181,69,47,.06)}',
      '.poem-choice:disabled{cursor:default}',
      '.poem-choice.is-correct{border-color:#2f7a4f;background:rgba(47,122,79,.13);color:#22583a}',
      '.poem-choice.is-wrong{border-color:var(--vermilion);background:rgba(181,69,47,.13);color:var(--vermilion)}',
      '.poem-src{color:var(--text-muted);font-size:12px;margin-left:6px;font-weight:400}',
      '#challenge-card.is-poem-quiz{max-height:min(78vh,520px);overflow-y:auto}',
    ].join('\n');
    document.head.appendChild(s);
  }

  function ensureChoicesBox() {
    var box = document.getElementById('poem-choices');
    if (box) return box;
    var qEl = document.getElementById('challenge-question');
    if (!qEl || !qEl.parentNode) return null;
    box = document.createElement('div');
    box.id = 'poem-choices';
    box.className = 'poem-choices';
    qEl.parentNode.insertBefore(box, qEl.nextSibling);
    return box;
  }

  function renderRound(app) {
    var q = app.poemQuiz;
    if (!q) return;
    var pair = q.deck[q.index];
    if (!pair) return;
    q.current = pair;
    q.answered = false;

    var kicker = document.getElementById('txt-challenge-kicker');
    if (kicker) kicker.textContent = T('俳句接龙', '俳句つなぎ');
    var step = document.getElementById('challenge-step');
    if (step) step.textContent = T('第 ' + (q.index + 1) + ' / ' + q.deck.length + ' 句', '第 ' + (q.index + 1) + '／' + q.deck.length + ' 句');
    var pts = document.getElementById('challenge-points');
    if (pts) pts.textContent = T('得分 ' + q.score, '得点 ' + q.score);

    var qEl = document.getElementById('challenge-question');
    if (qEl) {
      qEl.innerHTML =
        '<div class="poem-ask">' + T('上句（五・七）：', '上の句（五・七）：') + '<b>' + esc(pair.up) + '</b></div>' +
        '<div class="poem-hint">' + T('选出末句（五音）', '下の句（五音）を選ぶ') + '</div>';
    }

    var box = ensureChoicesBox();
    if (box) {
      box.innerHTML = '';
      var opts = buildChoices(pair);
      for (var i = 0; i < opts.length; i++) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'poem-choice';
        btn.textContent = opts[i];
        btn.setAttribute('data-text', opts[i]);
        btn.addEventListener('click', function (ev) {
          answerClick(app, ev.currentTarget);
        });
        box.appendChild(btn);
      }
    }

    var res = document.getElementById('challenge-result');
    if (res) res.classList.add('is-hidden');
    var next = document.getElementById('act-next-round');
    if (next) {
      next.classList.add('is-hidden');
      next.onclick = null;
    }
  }

  function answerClick(app, btn) {
    var q = app.poemQuiz;
    if (!q || q.answered) return;
    var pair = q.current;
    if (!pair) return;
    q.answered = true;
    var picked = btn.getAttribute('data-text') || btn.textContent;
    var correct = picked === pair.down;
    if (correct) q.score += 100;

    var box = document.getElementById('poem-choices');
    if (box) {
      var kids = box.children;
      for (var i = 0; i < kids.length; i++) {
        var b = kids[i];
        b.disabled = true;
        if ((b.getAttribute('data-text') || '') === pair.down) b.classList.add('is-correct');
        else if (b === btn) b.classList.add('is-wrong');
      }
    }

    var verdict = document.getElementById('challenge-verdict');
    if (verdict) {
      var srcTag = pair.src ? '<span class="poem-src">· ' + esc(pair.src) + '</span>' : '';
      verdict.innerHTML = correct
        ? T('答对了——末句是 <b>', '正解 —— 下の句は <b>') + esc(pair.down) + '</b>' + srcTag
        : T('这一句是 <b>', '下の句は <b>') + esc(pair.down) + '</b>' + srcTag;
    }
    var res = document.getElementById('challenge-result');
    if (res) res.classList.remove('is-hidden');
    var pts = document.getElementById('challenge-points');
    if (pts) pts.textContent = T('得分 ' + q.score, '得点 ' + q.score);

    var next = document.getElementById('act-next-round');
    if (next) {
      next.classList.remove('is-hidden');
      next.textContent = q.index + 1 >= q.deck.length
        ? T('查看成绩 ›', '成績を見る ›')
        : T('下一句 ›', '次の一句 ›');
      next.onclick = function () {
        next.onclick = null;
        advance(app);
      };
    }
  }

  function advance(app) {
    var q = app.poemQuiz;
    if (!q) return;
    if (q.index + 1 >= q.deck.length) {
      finish(app);
      return;
    }
    q.index += 1;
    renderRound(app);
  }

  function finish(app) {
    var q = app.poemQuiz;
    if (!q) return;
    var total = q.deck.length;
    var right = Math.round(q.score / 100);
    var rank = isJa()
      ? q.score >= 900
        ? '俳聖の門人'
        : q.score >= 700
          ? '蕉門の高弟'
          : q.score >= 400
            ? '俳諧の初学'
            : '『七部集』を誦む'
      : q.score >= 900
        ? '俳圣门人'
        : q.score >= 700
          ? '蕉门高足'
          : q.score >= 400
            ? '初识俳谐'
            : '且诵七部集';
    var qEl = document.getElementById('challenge-question');
    if (qEl) {
      qEl.innerHTML =
        '<div class="poem-ask">' +
        T('答对 <b>', '正解 <b>') + right + '</b> / ' + total +
        T(' 句 · 得分 <b>', ' 句 · 得点 <b>') + q.score + '</b></div>' +
        '<div class="poem-hint">' + T('封号「', '称号「') + rank + '」</div>';
    }
    var box = document.getElementById('poem-choices');
    if (box) box.innerHTML = '';
    var verdict = document.getElementById('challenge-verdict');
    if (verdict) verdict.innerHTML = T('可再来一局，或点右上角 × 回到舆图。', 'もう一局できます。右上の × で地図に戻ります。');
    var res = document.getElementById('challenge-result');
    if (res) res.classList.remove('is-hidden');
    var next = document.getElementById('act-next-round');
    if (next) {
      next.classList.remove('is-hidden');
      next.textContent = T('再来一局', 'もう一局');
      next.onclick = function () {
        next.onclick = null;
        startPoemQuiz(app);
      };
    }
  }

  function endPoemQuiz(app) {
    if (!app.poemQuiz) return;
    app.poemQuiz = null;
    var vf = document.getElementById('viewport-frame');
    if (vf && app.__poemQuizFrameClass === 'own') vf.classList.remove('has-active-challenge');
    app.__poemQuizFrameClass = null;
    var box = document.getElementById('poem-choices');
    if (box) box.innerHTML = '';
    var kicker = document.getElementById('txt-challenge-kicker');
    if (kicker) kicker.textContent = T('舆图寻址', '地図当て');
    var res = document.getElementById('challenge-result');
    if (res) res.classList.add('is-hidden');
    var next = document.getElementById('act-next-round');
    if (next) {
      next.classList.add('is-hidden');
      next.onclick = null;
    }
    var qEl = document.getElementById('challenge-question');
    if (qEl) qEl.innerHTML = '';
    var card = document.getElementById('challenge-card');
    if (card) {
      card.classList.add('is-hidden');
      card.classList.remove('is-poem-quiz');
    }
    var step = document.getElementById('challenge-step');
    if (step) step.textContent = T('第 1 / 10 题', '第 1／10 問');
    var pts = document.getElementById('challenge-points');
    if (pts) pts.textContent = T('得分 0', '得点 0');
  }

  function startPoemQuiz(app) {
    var deck = pickRound();
    if (!deck.length) return false;
    if (typeof app.stopChallenge === 'function' && app.challenge) {
      app.stopChallenge(true);
    }
    /* 地图上的纪年气泡（milestone-balloon）与卡片同处左上，接句时收起，
       与古地名小试 startChallenge 的处理保持一致。 */
    if (typeof app.closeMilestoneBalloon === 'function') app.closeMilestoneBalloon();
    ensureStyle();
    var card = document.getElementById('challenge-card');
    if (card) {
      card.classList.remove('is-hidden');
      card.classList.add('is-poem-quiz');
    }
    /* 窄屏（<=900px）的单一浮层互斥规则靠 has-active-challenge 隐藏左上搜索框，
       不加这个类搜索框会压在卡片标题行上；若定位挑战已带该类则不重复接管。 */
    var vf = document.getElementById('viewport-frame');
    if (vf) {
      app.__poemQuizFrameClass = vf.classList.contains('has-active-challenge') ? 'shared' : 'own';
      if (app.__poemQuizFrameClass === 'own') vf.classList.add('has-active-challenge');
    }
    ensureChoicesBox();
    app.poemQuiz = { deck: deck, index: 0, score: 0, answered: false, current: null };
    renderRound(app);
    return true;
  }

  function bindClose(app) {
    var btn = document.getElementById('act-close-challenge');
    if (!btn || btn.__poemQuizCloseBound) return;
    btn.__poemQuizCloseBound = true;
    btn.addEventListener(
      'click',
      function (e) {
        if (!app.poemQuiz) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        endPoemQuiz(app);
      },
      true
    );
  }

  function patchLocateEntry(app) {
    if (app.__poemQuizLocatePatched) return;
    app.__poemQuizLocatePatched = true;
    var names = ['_openChallenge', 'startChallenge'];
    for (var i = 0; i < names.length; i++) {
      var name = names[i];
      var orig = app[name];
      if (typeof orig !== 'function') continue;
      (function (fn) {
        app[name] = function (opts) {
          if (app.poemQuiz) endPoemQuiz(app);
          return fn.call(app, opts);
        };
      })(orig);
    }
  }

  function addEntry(app) {
    if (document.getElementById('act-poem-quiz')) return;
    var strip = document.querySelector('.control-strip');
    if (!strip) return;
    var btn = document.createElement('button');
    btn.id = 'act-poem-quiz';
    btn.type = 'button';
    btn.className = 'action-btn subtle poem-quiz-btn';
    btn.title = T(
      '俳句接龙：我给上两句（五・七），你选第三句（五）',
      '俳句つなぎ：上の句（五・七）を示します。下の句（五）を選んでください'
    );
    btn.innerHTML = '<span id="lbl-poem-quiz">' + T('俳句 · 接句', '俳句つなぎ') + '</span>';
    btn.addEventListener('click', function () {
      if (app.poemQuiz) {
        endPoemQuiz(app);
        return;
      }
      startPoemQuiz(app);
    });
    var layers = document.getElementById('act-layers-menu');
    if (layers && layers.parentNode === strip) strip.insertBefore(btn, layers.nextSibling);
    else strip.insertBefore(btn, strip.firstChild);
  }

  function boot(app) {
    bindClose(app);
    patchLocateEntry(app);
    addEntry(app);
    app.startPoemQuiz = function () {
      return startPoemQuiz(app);
    };
    app.endPoemQuiz = function () {
      endPoemQuiz(app);
    };
    app.poemQuizPairCount = function () {
      return buildPairs().length;
    };
  }

  function waitApp() {
    var tries = 0;
    var timer = setInterval(function () {
      tries += 1;
      var app = window.atlasApp;
      if (app && app.camera) {
        clearInterval(timer);
        boot(app);
      } else if (tries > 300) {
        clearInterval(timer);
      }
    }, 200);
  }

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', waitApp);
  } else {
    waitApp();
  }
})();
