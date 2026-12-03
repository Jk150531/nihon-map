/* 日本站 · 雅楽（笙・篳篥・龍笛・太鼓 实时合成，零外部音频、零版权素材）
   覆盖主站的古琴曲逻辑：点“雅乐”按钮 = 笙的和音铺底 + 篳篥旋律 + 笛音 + 鼓点。
   三“曲”对应三种调式：越天楽（律旋）／青海波（吕旋）／平調。 */
(function () {
  "use strict";
  if (window.__NIHON_GAGAKU__) return;
  window.__NIHON_GAGAKU__ = true;

  var TRACKS = [
    { zh: "笙 · 越天楽", en: "Sho · Etenraku", root: 440.0, mode: [0, 2, 5, 7, 9], tempo: 1.00 },
    { zh: "篳篥 · 青海波", en: "Hichiriki · Seigaiha", root: 392.0, mode: [0, 2, 5, 7, 10], tempo: 0.84 },
    { zh: "龍笛 · 平調", en: "Ryuteki · Hyojo", root: 466.2, mode: [0, 1, 5, 7, 8], tempo: 1.15 }
  ];

  var A = null, master = null, comp = null, playing = false, idx = 0;
  var timers = [], live = [], cur = TRACKS[0];

  function ctx() {
    if (A) return A;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    A = new AC();
    master = A.createGain();
    master.gain.value = 0.0;
    comp = A.createDynamicsCompressor();
    comp.threshold.value = -22; comp.knee.value = 18; comp.ratio.value = 2.4;
    master.connect(comp); comp.connect(A.destination);
    return A;
  }

  function tone(freq, type, gain, dur, opts) {
    opts = opts || {};
    var o = A.createOscillator(), g = A.createGain(), f = null;
    o.type = type || "sine";
    o.frequency.value = freq;
    if (opts.filter) {
      f = A.createBiquadFilter();
      f.type = opts.filter.type || "bandpass";
      f.frequency.value = opts.filter.freq || freq * 2;
      f.Q.value = opts.filter.q || 1.2;
      o.connect(f); f.connect(g);
    } else {
      o.connect(g);
    }
    g.connect(master);
    var t0 = A.currentTime + (opts.delay || 0);
    var atk = opts.atk || 0.5, rel = opts.rel || dur * 0.6;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + atk);
    g.gain.linearRampToValueAtTime(0.0001, t0 + dur + rel);
    if (opts.slideTo) {
      o.frequency.setValueAtTime(freq, t0);
      o.frequency.linearRampToValueAtTime(opts.slideTo, t0 + dur * 0.8);
    }
    o.start(t0);
    o.stop(t0 + dur + rel + 0.05);
    o.onended = function () { try { g.disconnect(); if (f) f.disconnect(); } catch (e) {} };
    return g;
  }

  /* 笙（shō）：五音合竹，持续音簇，缓慢呼吸 */
  function startSho() {
    var base = cur.root;
    var ratios = cur.mode.map(function (s) { return Math.pow(2, s / 12); });
    var drift = [1.0, 1.003, 0.997, 1.006, 0.994];
    ratios.forEach(function (r, i) {
      var o = A.createOscillator(), g = A.createGain(), lfo = A.createOscillator(), lg = A.createGain();
      o.type = i % 2 ? "triangle" : "sine";
      o.frequency.value = base * r * 2 * (drift[i] || 1);
      g.gain.value = 0.0001;
      g.connect(master); o.connect(g);
      lfo.frequency.value = 0.06 + i * 0.017;
      lg.gain.value = 0.028;
      lfo.connect(lg); lg.connect(g.gain);
      o.start(); lfo.start();
      live.push(function () { try { o.stop(); lfo.stop(); } catch (e) {} });
    });
    master.gain.cancelScheduledValues(A.currentTime);
    master.gain.setValueAtTime(master.gain.value, A.currentTime);
    master.gain.linearRampToValueAtTime(0.075, A.currentTime + 3.2);
  }

  /* 篳篥（hichiriki）：簧哨音色，长音带滑，主导旋律 */
  function phrase() {
    if (!playing || !A) return;
    var steps = 3 + Math.floor(Math.random() * 4);
    var delay = 0;
    for (var i = 0; i < steps; i++) {
      var semi = Math.floor(Math.random() * (cur.mode.length * 2));
      var base = cur.mode;
      var oct = Math.floor(semi / base.length);
      var f = cur.root * Math.pow(2, (base[semi % base.length] + 12 * oct) / 12) * 2;
      var dur = (0.9 + Math.random() * 1.1) * cur.tempo;
      var next = f * Math.pow(2, (Math.random() < 0.5 ? 1 : -1) / 12);
      tone(f, "sawtooth", 0.045, dur, {
        delay: delay, atk: 0.18, rel: dur * 0.5,
        filter: { type: "bandpass", freq: f * 2.2, q: 1.6 },
        slideTo: next
      });
      delay += dur * 0.92;
    }
    /* 龍笛：高八度点缀 */
    if (Math.random() < 0.6) {
      var g = cur.root * 4;
      tone(g, "sine", 0.03, 1.4, { delay: delay + 0.4, atk: 0.25, rel: 0.8, filter: { type: "lowpass", freq: 3200, q: 0.7 } });
    }
    /* 太鼓：低频脉动 */
    if (Math.random() < 0.75) {
      tone(cur.root / 8, "sine", 0.11, 0.35, { delay: delay + 0.9, atk: 0.02, rel: 0.4 });
    }
    var wait = (delay + 2.4) * 1000 / cur.tempo;
    timers.push(setTimeout(phrase, wait));
  }

  function start() {
    if (!ctx()) return;
    if (A.state === "suspended") A.resume();
    playing = true;
    startSho();
    timers.push(setTimeout(phrase, 1200));
  }

  function stop() {
    playing = false;
    timers.forEach(clearTimeout); timers = [];
    if (!A) return;
    try {
      master.gain.cancelScheduledValues(A.currentTime);
      master.gain.setValueAtTime(master.gain.value, A.currentTime);
      master.gain.linearRampToValueAtTime(0.0001, A.currentTime + 1.1);
    } catch (e) {}
    setTimeout(function () {
      live.forEach(function (fn) { fn(); }); live = [];
    }, 1400);
  }

  function ui(app) {
    var btn = document.getElementById("act-music");
    var lbl = document.getElementById("lbl-music");
    var nx = document.getElementById("act-music-next");
    if (!btn || !lbl) return;
    var en = app && app.locale === "en";
    btn.classList.toggle("is-active", playing);
    lbl.textContent = playing ? (en ? "Gagaku · " + cur.en : "雅楽 · " + cur.zh) : (en ? "Gagaku" : "雅楽");
    btn.title = en ? "Play / pause gagaku (shō, hichiriki, ryūteki)" : "播放 / 暂停雅楽（笙・篳篥・龍笛）";
    if (nx) {
      nx.classList.toggle("is-hidden", !playing);
      nx.title = en ? "Next mode" : "切换调式";
      nx.setAttribute("aria-label", en ? "Next mode" : "切换调式");
    }
    document.documentElement.classList.toggle("gagaku-playing", playing);
  }

  function patch(app) {
    app.toggleMusic = function () {
      if (playing) { stop(); } else { start(); }
      app.musicPlaying = playing;
      ui(app);
    };
    app.nextMusicTrack = function () {
      idx = (idx + 1) % TRACKS.length;
      cur = TRACKS[idx];
      if (playing) { stop(); setTimeout(function () { start(); ui(app); }, 1500); }
      ui(app);
    };
    app._updateMusicUi = function () { ui(app); };
    app.GUQIN_TRACKS = TRACKS;
    ui(app);
  }

  var tries = 0;
  var iv = setInterval(function () {
    if (window.atlasApp) { clearInterval(iv); patch(window.atlasApp); }
    else if (++tries > 80) clearInterval(iv);
  }, 250);
})();
