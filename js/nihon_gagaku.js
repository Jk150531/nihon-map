/* 日本站 · 和楽十二曲（笙・篳篥・龍笛・尺八・箏・三味線・太鼓 实时合成，零外部音频、零版权素材）
   覆盖主站的古琴曲逻辑：点「雅乐」按钮即起，切换曲目按钮换下一首。
   十二「曲」= 雅楽六（越天楽／青海波／平調／迦陵頻／蘭陵王／蘇合香）＋ 近世四（尺八・箏・三味線・神楽）＋ 近代二（軍楽行進曲／民謡追分）。 */
(function () {
  "use strict";
  if (window.__NIHON_GAGAKU__) return;
  window.__NIHON_GAGAKU__ = true;

  var TRACKS = [
    /* 雅楽（律旋・呂旋） */
    { zh: "笙 · 越天楽",   en: "Sho · Etenraku",        root: 440.0, mode: [0, 2, 5, 7, 9], tempo: 1.00, style: "gagaku" },
    { zh: "篳篥 · 青海波", en: "Hichiriki · Seigaiha",  root: 392.0, mode: [0, 2, 5, 7, 10], tempo: 0.84, style: "gagaku" },
    { zh: "龍笛 · 平調",   en: "Ryuteki · Hyojo",       root: 466.2, mode: [0, 1, 5, 7, 8], tempo: 1.15, style: "gagaku" },
    { zh: "迦陵頻 · 急",   en: "Karyobin · Allegro",    root: 523.3, mode: [0, 2, 4, 7, 9], tempo: 0.66, style: "gagaku" },
    { zh: "蘭陵王 · 破",   en: "Ranryo-o · Ha",         root: 349.2, mode: [0, 2, 5, 8, 10], tempo: 1.25, style: "gagaku" },
    { zh: "蘇合香 · 序",   en: "Sokko · Prelude",       root: 311.1, mode: [0, 3, 5, 7, 10], tempo: 1.45, style: "gagaku" },
    /* 近世（尺八・箏・三味線・神楽） */
    { zh: "尺八 · 虚鈴",       en: "Shakuhachi · Kyorei",     root: 293.7, mode: [0, 2, 5, 7, 10], tempo: 1.60, style: "shakuhachi" },
    { zh: "箏 · 六段の調",     en: "Koto · Rokudan",          root: 440.0, mode: [0, 2, 4, 7, 9], tempo: 0.55, style: "koto" },
    { zh: "三味線 · 長唄囃子", en: "Shamisen · Nagauta",       root: 392.0, mode: [0, 2, 4, 7, 9], tempo: 0.48, style: "shamisen" },
    { zh: "神楽 · 太鼓と篠笛", en: "Kagura · Drum & Fue",      root: 587.3, mode: [0, 2, 5, 7, 10], tempo: 0.72, style: "kagura" },
    /* 近代（明治） */
    { zh: "軍楽 · 行進曲", en: "Meiji March",                root: 329.6, mode: [0, 2, 4, 7, 9], tempo: 0.62, style: "march" },
    { zh: "民謡 · 江差追分", en: "Minyo · Esashi Oiwake",     root: 261.6, mode: [0, 2, 5, 7, 9], tempo: 1.70, style: "minyo" }
  ];

  /* —— 音量 / 曲目 / 开关记忆（localStorage，键名带 v1 便于日后改结构） —— */
  var VOL_KEY = "nihon_gagaku_vol_v1", TRK_KEY = "nihon_gagaku_track_v1", ON_KEY = "nihon_gagaku_on_v1";
  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }

  var vol = (function () {
    var v = parseFloat(lsGet(VOL_KEY));
    return isFinite(v) && v >= 0 && v <= 100 ? v / 100 : 1.0;
  })();
  var idx = (function () {
    var i = parseInt(lsGet(TRK_KEY), 10);
    return isFinite(i) && i >= 0 && i < TRACKS.length ? i : 0;
  })();

  var A = null, master = null, comp = null, playing = false, lastLevel = 0.075;
  var timers = [], live = [], cur = TRACKS[idx];

  function setVolume(pct, silent) {
    pct = Math.max(0, Math.min(100, pct));
    vol = pct / 100;
    if (!silent) lsSet(VOL_KEY, String(Math.round(pct)));
    if (A && master && playing) {
      try {
        var now = A.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(master.gain.value, now);
        master.gain.linearRampToValueAtTime(Math.max(0.0001, lastLevel * vol), now + 0.3);
      } catch (e) {}
    }
    syncVolUi();
  }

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
    ramp(0.075, 3.2);
  }

  /* 单音长铺底（尺八/民謡）：一条很弱的长音，避免静场 */
  function startDrone(level) {
    var o = A.createOscillator(), g = A.createGain(), lfo = A.createOscillator(), lg = A.createGain();
    o.type = "sine";
    o.frequency.value = cur.root / 2;
    g.gain.value = 0.0001;
    g.connect(master); o.connect(g);
    lfo.frequency.value = 0.08; lg.gain.value = 0.02;
    lfo.connect(lg); lg.connect(g.gain);
    o.start(); lfo.start();
    live.push(function () { try { o.stop(); lfo.stop(); } catch (e) {} });
    ramp(level || 0.03, 2.4);
  }

  function ramp(level, sec) {
    lastLevel = level;
    var target = Math.max(0.0001, level * vol);
    master.gain.cancelScheduledValues(A.currentTime);
    master.gain.setValueAtTime(master.gain.value, A.currentTime);
    master.gain.linearRampToValueAtTime(target, A.currentTime + sec);
  }

  function note(i) {
    var base = cur.mode;
    var oct = Math.floor(i / base.length);
    return cur.root * Math.pow(2, (base[i % base.length] + 12 * oct) / 12) * 2;
  }

  /* 各乐种乐句 */
  function phraseGagaku() {
    var steps = 3 + Math.floor(Math.random() * 4);
    var delay = 0;
    for (var i = 0; i < steps; i++) {
      var semi = Math.floor(Math.random() * (cur.mode.length * 2));
      var f = note(semi);
      var dur = (0.9 + Math.random() * 1.1) * cur.tempo;
      var next = f * Math.pow(2, (Math.random() < 0.5 ? 1 : -1) / 12);
      tone(f, "sawtooth", 0.045, dur, {
        delay: delay, atk: 0.18, rel: dur * 0.5,
        filter: { type: "bandpass", freq: f * 2.2, q: 1.6 }, slideTo: next
      });
      delay += dur * 0.92;
    }
    if (Math.random() < 0.6) {
      tone(cur.root * 4, "sine", 0.03, 1.4, { delay: delay + 0.4, atk: 0.25, rel: 0.8, filter: { type: "lowpass", freq: 3200, q: 0.7 } });
    }
    if (Math.random() < 0.75) {
      tone(cur.root / 8, "sine", 0.11, 0.35, { delay: delay + 0.9, atk: 0.02, rel: 0.4 });
    }
    timers.push(setTimeout(phraseGagaku, (delay + 2.4) * 1000 / cur.tempo));
  }

  function phraseShakuhachi() {
    var steps = 2 + Math.floor(Math.random() * 2), delay = 0;
    for (var i = 0; i < steps; i++) {
      var f = note(Math.floor(Math.random() * cur.mode.length));
      var dur = (2.2 + Math.random() * 1.8) * cur.tempo;
      tone(f, "sine", 0.05, dur, {
        delay: delay, atk: 0.5, rel: dur * 0.6,
        filter: { type: "lowpass", freq: 1400, q: 0.8 },
        slideTo: f * Math.pow(2, (Math.random() < 0.5 ? 1 : -1) / 24)
      });
      delay += dur * 0.95;
    }
    if (Math.random() < 0.35) tone(cur.root / 12, "sine", 0.05, 0.9, { delay: delay + 1.2, atk: 0.05, rel: 0.8 });
    timers.push(setTimeout(phraseShakuhachi, (delay + 2.0) * 1000 / cur.tempo));
  }

  function phrasePluck(kind) {
    var n = kind === "shamisen" ? 7 + Math.floor(Math.random() * 5) : 4 + Math.floor(Math.random() * 3);
    var gap = (kind === "shamisen" ? 0.16 : 0.32) * cur.tempo;
    for (var i = 0; i < n; i++) {
      var f = note(Math.floor(Math.random() * cur.mode.length) + (Math.random() < 0.3 ? cur.mode.length : 0));
      var gain = kind === "shamisen" ? 0.05 : 0.045;
      tone(f, kind === "shamisen" ? "triangle" : "sine", gain, 0.12, {
        delay: i * gap, atk: 0.008, rel: kind === "shamisen" ? 0.35 : 0.22,
        filter: { type: "lowpass", freq: kind === "shamisen" ? 2600 : 1800, q: 0.9 }
      });
    }
    if (kind === "shamisen" && Math.random() < 0.7) {
      tone(cur.root / 10, "sine", 0.06, 0.18, { delay: gap * n + 0.1, atk: 0.01, rel: 0.3 });
    }
    timers.push(setTimeout(function () { phrasePluck(kind); }, (n * gap + 1.3) * 1000 / cur.tempo));
  }

  function phraseKagura() {
    var delay = 0, beats = 4 + Math.floor(Math.random() * 4);
    for (var i = 0; i < beats; i++) {
      tone(cur.root / 9, "sine", 0.09, 0.22, { delay: i * 0.42, atk: 0.02, rel: 0.35 });
    }
    delay = beats * 0.42;
    var f = note(Math.floor(Math.random() * cur.mode.length));
    tone(f, "sine", 0.04, 1.6, { delay: delay, atk: 0.3, rel: 0.9, filter: { type: "lowpass", freq: 2000, q: 0.7 } });
    timers.push(setTimeout(phraseKagura, (delay + 1.8) * 1000 / cur.tempo));
  }

  function phraseMarch() {
    var pat = [0, 0, 1, 2, 2, 3, 4, 4], delay = 0, unit = 0.34 * cur.tempo;
    for (var i = 0; i < pat.length; i++) {
      var f = note(pat[i]);
      tone(f, "square", 0.035, unit * 0.75, { delay: delay, atk: 0.03, rel: unit * 0.4, filter: { type: "lowpass", freq: 1800, q: 0.6 } });
      if (i % 2 === 0) tone(cur.root / 8, "sine", 0.07, 0.12, { delay: delay, atk: 0.01, rel: 0.2 });
      delay += unit;
    }
    timers.push(setTimeout(phraseMarch, (delay + 0.5) * 1000 / cur.tempo));
  }

  function phraseMinyo() {
    var steps = 2 + Math.floor(Math.random() * 2), delay = 0;
    for (var i = 0; i < steps; i++) {
      var f = note(Math.floor(Math.random() * cur.mode.length));
      var dur = (1.6 + Math.random() * 1.4) * cur.tempo;
      tone(f, "sine", 0.055, dur, {
        delay: delay, atk: 0.35, rel: dur * 0.7,
        filter: { type: "lowpass", freq: 1600, q: 0.7 },
        slideTo: f * Math.pow(2, (Math.random() < 0.6 ? 1 : -1) / 18)
      });
      delay += dur * 0.9;
    }
    timers.push(setTimeout(phraseMinyo, (delay + 1.4) * 1000 / cur.tempo));
  }

  function nextPhrase() {
    if (!playing || !A) return;
    switch (cur.style) {
      case "shakuhachi": return phraseShakuhachi();
      case "koto": return phrasePluck("koto");
      case "shamisen": return phrasePluck("shamisen");
      case "kagura": return phraseKagura();
      case "march": return phraseMarch();
      case "minyo": return phraseMinyo();
      default: return phraseGagaku();
    }
  }

  function start() {
    if (!ctx()) return;
    if (A.state === "suspended") A.resume();
    playing = true;
    lsSet(ON_KEY, "1");
    if (cur.style === "gagaku" || cur.style === "kagura") startSho();
    else startDrone(cur.style === "koto" || cur.style === "shamisen" ? 0.02 : 0.035);
    timers.push(setTimeout(nextPhrase, 1200));
  }

  function stop() {
    playing = false;
    lsSet(ON_KEY, "0");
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

  /* 滑杆样式自带，不依赖 style.css，避免与主站样式表版本绑死 */
  function ensureVolStyle() {
    if (document.getElementById("gagaku-vol-style")) return;
    var st = document.createElement("style");
    st.id = "gagaku-vol-style";
    st.textContent =
      ".gagaku-vol-wrap{display:inline-flex;align-items:center;padding:0 10px 0 9px;border-left:1px solid rgba(0,0,0,.12)}" +
      ".gagaku-vol-wrap.is-hidden{display:none}" +
      ".gagaku-vol{width:64px;height:14px;margin:0;padding:0;background:transparent;accent-color:#c0392b;cursor:pointer}" +
      "@media(max-width:768px){.gagaku-vol{width:48px}}";
    (document.head || document.documentElement).appendChild(st);
  }

  function ensureVolUi(btn) {
    ensureVolStyle();
    var wrap = document.getElementById("gagaku-vol-wrap");
    if (wrap) return wrap;
    wrap = document.createElement("div");
    wrap.id = "gagaku-vol-wrap";
    wrap.className = "gagaku-vol-wrap is-hidden";
    var s = document.createElement("input");
    s.type = "range"; s.min = "0"; s.max = "100"; s.step = "5";
    s.id = "gagaku-vol";
    s.className = "gagaku-vol";
    s.setAttribute("aria-label", "和楽 音量 / Gagaku volume");
    s.value = String(Math.round(vol * 100));
    s.addEventListener("input", function () { setVolume(parseFloat(s.value)); });
    wrap.appendChild(s);
    var host = btn.parentNode;
    if (host) host.insertBefore(wrap, btn.nextSibling);
    return wrap;
  }

  function syncVolUi() {
    var s = document.getElementById("gagaku-vol");
    var wrap = document.getElementById("gagaku-vol-wrap");
    if (s) s.value = String(Math.round(vol * 100));
    if (wrap) wrap.classList.toggle("is-hidden", !playing);
  }

  function ui(app) {
    var btn = document.getElementById("act-music");
    var lbl = document.getElementById("lbl-music");
    var nx = document.getElementById("act-music-next");
    if (!btn || !lbl) return;
    var lang = (document.documentElement.lang || "").slice(0, 2);
    var playingTxt = lang === "en" ? "Gagaku · " + cur.en : lang === "ja" ? "和楽 · " + cur.zh.split(" · ")[0] : "和楽 · " + cur.zh;
    var idleTxt = lang === "en" ? "Gagaku" : "和楽";
    lbl.textContent = playing ? playingTxt : idleTxt;
    btn.title = lang === "en" ? "Play / pause Japanese court & folk music (12 pieces)" : lang === "ja" ? "和楽を再生／停止（十二曲）" : "播放 / 暂停和楽（雅楽・尺八・箏・三味線・軍楽，共十二曲）";
    if (nx) {
      nx.classList.toggle("is-hidden", !playing);
      nx.title = lang === "en" ? "Next piece" : lang === "ja" ? "次の曲" : "下一曲";
      nx.setAttribute("aria-label", nx.title);
    }
    document.documentElement.classList.toggle("gagaku-playing", playing);
    ensureVolUi(btn);
    syncVolUi();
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
      lsSet(TRK_KEY, String(idx));
      if (playing) { stop(); setTimeout(function () { start(); ui(app); }, 1500); }
      ui(app);
    };
    app._updateMusicUi = function () { ui(app); };
    app.GUQIN_TRACKS = TRACKS;
    app.setMusicVolume = function (pct) { setVolume(parseFloat(pct)); };
    app.getMusicVolume = function () { return Math.round(vol * 100); };
    app.getMusicTrack = function () { return idx; };
    ui(app);
    /* 上次开着就记住了：等用户第一次点页面（满足浏览器手势要求）再自动接上 */
    if (lsGet(ON_KEY) === "1") {
      var once = function () {
        document.removeEventListener("pointerdown", once, true);
        document.removeEventListener("keydown", once, true);
        if (!playing) { start(); ui(app); }
      };
      document.addEventListener("pointerdown", once, true);
      document.addEventListener("keydown", once, true);
    }
  }

  var tries = 0;
  var iv = setInterval(function () {
    if (window.atlasApp) { clearInterval(iv); patch(window.atlasApp); }
    else if (++tries > 80) clearInterval(iv);
  }, 250);
})();
