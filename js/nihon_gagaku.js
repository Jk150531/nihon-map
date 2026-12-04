/* 日本站 · 和楽（实录版）
   用真实的日本传统乐器录音（箏曲・三味線唄）替代此前的振荡器合成音。
   音频全部 40kbps 单声道 MP3，单曲 150–360KB，按需加载：按下播放键才拉取当前一首，
   其余曲目不占带宽；切换曲目时才加载下一首。
   录音来源：Wikimedia Commons（箏曲「六段の調」「古今の月」、箏・三味線实录片段），
   CC BY-SA / 公有领域，署名见 index.html 内注释与本文件 TRACKS.credit。 */
(function () {
  "use strict";
  if (window.__NIHON_GAGAKU__) return;
  window.__NIHON_GAGAKU__ = true;

  var BASE = "assets/audio/";

  var TRACKS = [
    { zh: "箏 · 六段の調 初段", ja: "箏 · 六段の調（初段）", en: "Koto · Rokudan, pt.1", file: "m_koto_rokudan1.mp3", v: 0.55 },
    { zh: "箏 · 六段の調 二段", ja: "箏 · 六段の調（二段）", en: "Koto · Rokudan, pt.2", file: "m_koto_rokudan2.mp3", v: 0.55 },
    { zh: "箏 · 六段の調 終段", ja: "箏 · 六段の調（終段）", en: "Koto · Rokudan, final", file: "m_koto_rokudan3.mp3", v: 0.55 },
    { zh: "箏 · 古今の月",     ja: "箏 · 古今の月",         en: "Koto · Kokin no Tsuki", file: "koto_kokinotsuki.mp3", v: 0.55 },
    { zh: "箏 · 生演奏",       ja: "箏 · 演奏",             en: "Koto · Live take",     file: "koto_live.mp3",        v: 0.50 },
    { zh: "三味線 · 唄",       ja: "三味線 · 唄",           en: "Shamisen · Song",      file: "shamisen_vocal.mp3",   v: 0.50 }
  ];

  var CREDIT = "音源：Wikimedia Commons — 箏曲「六段の調」「古今の月」・箏/三味線実演（CC BY-SA / PD）";

  var AU = null, playing = false, idx = Math.floor(Math.random() * TRACKS.length), cur = TRACKS[idx];
  var fadeTimer = null, fadeRaf = null, emptyGuard = 0, started = false;

  function audio() {
    if (AU) return AU;
    try {
      AU = new Audio();
      AU.preload = "none";
      AU.loop = true;
      AU.volume = 0;
      AU.setAttribute("playsinline", "");
      AU.addEventListener("error", function () {
        /* 当前文件拉不到：静默换下一首，最多两次，避免死循环 */
        if (emptyGuard >= 2) { playing = false; ui(); return; }
        emptyGuard++;
        next(true);
      });
      AU.addEventListener("stalled", function () { /* 网络抖动，浏览器会自行续传 */ });
    } catch (e) { AU = null; }
    return AU;
  }

  function clearFade() {
    if (fadeTimer) { clearInterval(fadeTimer); fadeTimer = null; }
    if (fadeRaf) { cancelAnimationFrame(fadeRaf); fadeRaf = null; }
  }

  /* 用 setInterval 平滑改 volume —— HTML5 Audio 没有原生 gain 曲线 */
  function fadeTo(target, ms, done) {
    var a = audio();
    if (!a) { if (done) done(); return; }
    clearFade();
    var from = a.volume, t0 = Date.now(), span = Math.max(120, ms || 600);
    fadeTimer = setInterval(function () {
      var k = Math.min(1, (Date.now() - t0) / span);
      var e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;   /* easeInOutQuad */
      try { a.volume = Math.max(0, Math.min(1, from + (target - from) * e)); } catch (err) {}
      if (k >= 1) {
        clearFade();
        if (done) done();
      }
    }, 60);
  }

  var loadedIdx = -1;

  function load(i) {
    idx = i;
    cur = TRACKS[idx];
    var a = audio();
    if (!a) return false;
    try {
      a.pause();
      a.src = BASE + cur.file;
      a.load();
      loadedIdx = idx;
    } catch (e) { return false; }
    return true;
  }

  function play() {
    var a = audio();
    if (!a) return;
    playing = true;
    try {
      var p = a.play();
      if (p && p.catch) {
        p.catch(function () {
          playing = false;
          ui();
        });
      }
    } catch (e) { playing = false; }
    fadeTo(cur.v || 0.55, 1800);
    ui();
  }

  function start() {
    if (!audio()) return;
    /* 曲目在暂停状态下被切过（idx 变了但 src 没换），起播时必须重新加载 */
    if (!started || loadedIdx !== idx || !AU.src) {
      started = true;
      if (!load(idx)) return;
    }
    play();
  }

  function stop() {
    playing = false;
    var a = audio();
    if (!a) { ui(); return; }
    fadeTo(0, 900, function () { try { a.pause(); } catch (e) {} });
    ui();
  }

  /* 切下一首；keepPlaying=true 时错误兜底用，不闪 UI */
  function next(keepPlaying) {
    var n = TRACKS.length, r = idx;
    while (n > 1 && r === idx) r = Math.floor(Math.random() * n);
    var wasPlaying = keepPlaying === true ? true : playing;
    if (!wasPlaying) {
      idx = r; cur = TRACKS[idx]; ui();
      return;
    }
    fadeTo(0, 450, function () {
      if (!load(r)) { playing = false; ui(); return; }
      var a = audio();
      if (!a) return;
      playing = true;
      try {
        var p = a.play();
        if (p && p.catch) p.catch(function () { playing = false; ui(); });
      } catch (e) { playing = false; }
      fadeTo(cur.v || 0.55, 1200);
      ui();
    });
  }

  function lang() {
    return document.documentElement.getAttribute("data-locale") ||
           (document.documentElement.lang || "").slice(0, 2) || "ja";
  }

  function title() {
    var l = lang();
    if (l === "en") return cur.en;
    if (l === "zh") return cur.zh;
    return cur.ja || cur.zh;
  }

  function ui() {
    var btn = document.getElementById("act-music");
    var lbl = document.getElementById("lbl-music");
    var nx = document.getElementById("act-music-next");
    var l = lang();
    if (lbl) {
      if (playing) lbl.textContent = title();
      else lbl.textContent = l === "en" ? "Japanese music" : (l === "zh" ? "和楽" : "和楽");
    }
    if (btn) {
      btn.title = (l === "en" ? "Play Japanese traditional music (real recordings)"
                : l === "zh" ? "播放日本传统乐曲（箏・三味線 实录）"
                : "和楽を再生（箏・三味線の実演録音）") + " ｜ " + CREDIT;
      btn.setAttribute("aria-label", btn.title);
    }
    if (nx) {
      nx.classList.toggle("is-hidden", !playing);
      nx.title = l === "en" ? "Next piece" : l === "zh" ? "下一曲" : "次の曲";
      nx.setAttribute("aria-label", nx.title);
    }
    document.documentElement.classList.toggle("gagaku-playing", playing);
  }

  function patch(app) {
    app.toggleMusic = function () {
      if (playing) stop(); else start();
      app.musicPlaying = playing;
      ui();
    };
    app.nextMusicTrack = function () { next(); };
    app._updateMusicUi = function () { ui(); };
    app.GUQIN_TRACKS = TRACKS.map(function (t) { return { zh: t.zh, en: t.en, style: "recorded" }; });
    app.musicCredit = CREDIT;
    window.__NIHON_GAGAKU_CUR__ = function () { return { idx: idx, zh: cur.zh, ja: cur.ja, en: cur.en, src: BASE + cur.file }; };
    window.__NIHON_GAGAKU_AUDIO__ = function () { return audio(); };
    /* 页面隐藏时自动静音，回到页面再淡入，避免后台白耗电池 */
    document.addEventListener("visibilitychange", function () {
      if (!playing) return;
      if (document.hidden) { var a = audio(); if (a) fadeTo(0, 600, function () { try { a.pause(); } catch (e) {} }); }
      else { var b = audio(); if (b && b.src) { try { b.play(); } catch (e) {} fadeTo(cur.v || 0.55, 900); } }
    });
    ui();
  }

  var tries = 0;
  var iv = setInterval(function () {
    if (window.atlasApp) { clearInterval(iv); patch(window.atlasApp); }
    else if (++tries > 80) clearInterval(iv);
  }, 250);
})();

