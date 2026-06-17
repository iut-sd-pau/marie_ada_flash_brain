/* ================================================================
   FLASH BRAIN — audio.js
   Système audio complet : musique générative + SFX par page
================================================================ */

const Audio = (() => {
  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let sfxGain = null;
  let currentBgNode = null;
  let currentBgStop = null;
  let _enabled = true;
  let _musicEnabled = true;
  let _musicVol = 0.35;
  let _sfxVol = 0.7;

  function init() {
    if (ctx) return;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      masterGain = ctx.createGain(); masterGain.gain.value = 1;
      musicGain  = ctx.createGain(); musicGain.gain.value  = _musicVol;
      sfxGain    = ctx.createGain(); sfxGain.gain.value    = _sfxVol;
      musicGain.connect(masterGain);
      sfxGain.connect(masterGain);
      masterGain.connect(ctx.destination);
    } catch {}

    // Charger les préférences
    const prefs = loadPrefs();
    _enabled      = prefs.sfxEnabled !== false;
    _musicEnabled = prefs.musicEnabled !== false;
    _musicVol     = prefs.musicVol ?? 0.35;
    _sfxVol       = prefs.sfxVol   ?? 0.7;
    if (musicGain) musicGain.gain.value = _musicEnabled ? _musicVol : 0;
    if (sfxGain)   sfxGain.gain.value   = _enabled ? _sfxVol : 0;
  }

  function resume() {
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }

  function loadPrefs() {
    try { return JSON.parse(localStorage.getItem('fb_prefs') || '{}'); } catch { return {}; }
  }

  /* ── BEEP DE BASE ───────────────────────────────────────────── */
  function beep({ freq=440, type='sine', dur=0.15, vol=0.3, delay=0, detune=0, attack=0.01, release=null }) {
    if (!ctx || !_enabled) return;
    resume();
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g   = ctx.createGain();
    osc.connect(g); g.connect(sfxGain);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (detune) osc.detune.setValueAtTime(detune, t);
    const rel = release ?? dur * 0.7;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.setValueAtTime(vol, t + dur - rel);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  /* ── BRUIT ─────────────────────────────────────────────────── */
  function noise(dur=0.1, vol=0.15, delay=0) {
    if (!ctx || !_enabled) return;
    resume();
    const bufSize = ctx.sampleRate * dur;
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i=0; i<bufSize; i++) data[i] = Math.random()*2-1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass'; filt.frequency.value = 800; filt.Q.value = 0.8;
    src.connect(filt); filt.connect(g); g.connect(sfxGain);
    const t = ctx.currentTime + delay;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.start(t); src.stop(t + dur + 0.05);
  }

  /* ── SFX CATALOGUE ─────────────────────────────────────────── */
  const SFX = {
    tick() {
      beep({ freq:1200, type:'square', dur:0.06, vol:0.18 });
    },
    tickDanger() {
      beep({ freq:1400, type:'square', dur:0.05, vol:0.22 });
      beep({ freq:700,  type:'square', dur:0.05, vol:0.12, delay:0.06 });
    },
    correct() {
      beep({ freq:523, type:'sine', dur:0.1,  vol:0.28, attack:0.005 });
      beep({ freq:659, type:'sine', dur:0.1,  vol:0.28, attack:0.005, delay:0.08 });
      beep({ freq:784, type:'sine', dur:0.18, vol:0.32, attack:0.005, delay:0.16 });
    },
    wrong() {
      beep({ freq:280, type:'sawtooth', dur:0.12, vol:0.28 });
      beep({ freq:220, type:'sawtooth', dur:0.18, vol:0.22, delay:0.1 });
      noise(0.15, 0.1, 0.05);
    },
    flash() {
      noise(0.04, 0.25);
      beep({ freq:1800, type:'square', dur:0.04, vol:0.2, delay:0.02 });
      beep({ freq:1400, type:'square', dur:0.05, vol:0.25, delay:0.05 });
      beep({ freq:2000, type:'square', dur:0.08, vol:0.18, delay:0.09 });
    },
    countdown() {
      beep({ freq:440, type:'square', dur:0.12, vol:0.25, attack:0.005 });
    },
    countdownFinal() {
      beep({ freq:880, type:'square', dur:0.05, vol:0.3, attack:0.003 });
      beep({ freq:1100, type:'square', dur:0.08, vol:0.35, attack:0.003, delay:0.06 });
    },
    go() {
      beep({ freq:523, type:'square', dur:0.06, vol:0.3,  delay:0 });
      beep({ freq:659, type:'square', dur:0.06, vol:0.3,  delay:0.07 });
      beep({ freq:784, type:'square', dur:0.06, vol:0.3,  delay:0.14 });
      beep({ freq:1047,type:'square', dur:0.18, vol:0.4,  delay:0.21 });
      noise(0.08, 0.12, 0.21);
    },
    levelup() {
      [0,0.1,0.2,0.32,0.46].forEach((d,i) => {
        beep({ freq: 440+i*110, type:'sine', dur:0.18, vol:0.28, delay:d });
      });
    },
    win() {
      [0,0.12,0.24,0.38,0.54,0.72].forEach((d,i) => {
        beep({ freq: 392+i*130, type:'sine', dur:0.2, vol:0.3, delay:d });
      });
      noise(0.08, 0.08, 0.5);
    },
    lose() {
      beep({ freq:350, type:'sawtooth', dur:0.15, vol:0.25 });
      beep({ freq:280, type:'sawtooth', dur:0.2,  vol:0.22, delay:0.12 });
      beep({ freq:200, type:'sawtooth', dur:0.3,  vol:0.18, delay:0.28 });
    },
    navigate() {
      beep({ freq:700, type:'sine', dur:0.08, vol:0.12, attack:0.003 });
    },
    select() {
      beep({ freq:880, type:'sine', dur:0.06, vol:0.14, attack:0.003 });
    },
    achieve() {
      [0,0.08,0.16,0.26,0.38,0.52].forEach((d,i) => {
        beep({ freq:500+i*110, type:'sine', dur:0.2, vol:0.25, delay:d });
      });
      noise(0.06, 0.08, 0.5);
    },
    streak() {
      noise(0.04, 0.12);
      beep({ freq:1046, type:'sine', dur:0.12, vol:0.28, delay:0.03 });
      beep({ freq:1318, type:'sine', dur:0.15, vol:0.3,  delay:0.12 });
    },
    typing() {
      beep({ freq:600+Math.random()*200, type:'square', dur:0.04, vol:0.08 });
    },
    hover() {
      beep({ freq:1000, type:'sine', dur:0.04, vol:0.06, attack:0.002 });
    },
    openModal() {
      beep({ freq:660, type:'sine', dur:0.1, vol:0.15 });
      beep({ freq:440, type:'sine', dur:0.1, vol:0.12, delay:0.08 });
    },
    closeModal() {
      beep({ freq:440, type:'sine', dur:0.08, vol:0.12 });
      beep({ freq:660, type:'sine', dur:0.08, vol:0.1, delay:0.07 });
    },
    copy() {
      beep({ freq:800,  type:'sine', dur:0.06, vol:0.15 });
      beep({ freq:1000, type:'sine', dur:0.06, vol:0.15, delay:0.07 });
    },
    error() {
      beep({ freq:200, type:'square', dur:0.08, vol:0.22 });
      beep({ freq:180, type:'square', dur:0.12, vol:0.2, delay:0.06 });
    },
    onboarding() {
      beep({ freq:330, type:'sine', dur:0.12, vol:0.2 });
      beep({ freq:440, type:'sine', dur:0.12, vol:0.2, delay:0.1 });
      beep({ freq:550, type:'sine', dur:0.2,  vol:0.25, delay:0.2 });
    },
    dailyUnlock() {
      noise(0.05, 0.15);
      [0,0.06,0.12,0.2,0.3].forEach((d,i) => {
        beep({ freq:400+i*150, type:'sine', dur:0.18, vol:0.22, delay:d });
      });
    },
  };

  /* ── MUSIQUE GÉNÉRATIVE ────────────────────────────────────── */

  function stopMusic() {
    if (currentBgStop) { try { currentBgStop(); } catch {} currentBgStop = null; }
    currentBgNode = null;
  }

  /* Musique Menu — atmosphérique, lente, mystérieuse */
  function playMenuMusic() {
    if (!ctx || !_musicEnabled) return;
    stopMusic();
    resume();

    let running = true;
    const NOTES = [130.81, 146.83, 164.81, 174.61, 195.99, 220, 246.94, 261.63];
    let step = 0;

    function playNote() {
      if (!running || !ctx) return;
      const freq = NOTES[step % NOTES.length];
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g   = ctx.createGain();
      const rev = ctx.createConvolver ? null : null; // reverb simplifié
      osc.connect(g); g.connect(musicGain);
      osc.type = step % 3 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.15, t + 0.4);
      g.gain.setValueAtTime(0.12, t + 1.2);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
      osc.start(t); osc.stop(t + 3);

      // Harmonique douce
      const osc2 = ctx.createOscillator();
      const g2   = ctx.createGain();
      osc2.connect(g2); g2.connect(musicGain);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2.01, t);
      g2.gain.setValueAtTime(0, t);
      g2.gain.linearRampToValueAtTime(0.05, t + 0.5);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + 2.5);
      osc2.start(t); osc2.stop(t + 2.8);

      step++;
      if (running) setTimeout(playNote, 1600 + Math.random() * 800);
    }

    // Pad de fond
    function playPad() {
      if (!running || !ctx) return;
      const freqs = [65.4, 98, 130.81];
      freqs.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g   = ctx.createGain();
        osc.connect(g); g.connect(musicGain);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, ctx.currentTime + i*0.1);
        osc.detune.setValueAtTime(Math.random()*4-2, ctx.currentTime);
        g.gain.setValueAtTime(0, ctx.currentTime);
        g.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 1.5);
        g.gain.setValueAtTime(0.04, ctx.currentTime + 5);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 8);
        osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 8.5);
      });
      if (running) setTimeout(playPad, 7000);
    }

    playNote();
    playPad();
    currentBgStop = () => { running = false; };
  }

  /* Musique Jeu — tension croissante, électronique */
  function playGameMusic() {
    if (!ctx || !_musicEnabled) return;
    stopMusic();
    resume();

    let running = true;
    let beat = 0;
    const BPM = 128;
    const interval = (60 / BPM) * 1000;

    // Basse rythmique
    function bassHit(freq, t) {
      const osc = ctx.createOscillator();
      const g   = ctx.createGain();
      osc.connect(g); g.connect(musicGain);
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.5, t + 0.08);
      g.gain.setValueAtTime(0.18, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      osc.start(t); osc.stop(t + 0.3);
    }

    // Hi-hat
    function hihat(t, vol=0.08) {
      noise(0.04, vol, t - ctx.currentTime);
    }

    // Arpège lead
    const ARPEGIO = [261.63, 329.63, 392, 523.25, 392, 329.63];
    let arp = 0;
    function arpNote(t) {
      const freq = ARPEGIO[arp % ARPEGIO.length];
      const osc = ctx.createOscillator();
      const g   = ctx.createGain();
      osc.connect(g); g.connect(musicGain);
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.06, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      osc.start(t); osc.stop(t + 0.15);
      arp++;
    }

    const BASS_PATTERN = [98, 0, 98, 0, 110, 0, 98, 0];

    function tick() {
      if (!running || !ctx) return;
      const t = ctx.currentTime + 0.02;
      const b = beat % 8;

      // Basse
      if (BASS_PATTERN[b]) bassHit(BASS_PATTERN[b], t);
      // Hi-hat sur tous les temps
      hihat(t, beat % 2 === 0 ? 0.1 : 0.05);
      // Arpège sur temps 0,2,4,6
      if (b % 2 === 0) arpNote(t + 0.01);

      beat++;
      if (running) setTimeout(tick, interval / 2);
    }

    tick();
    currentBgStop = () => { running = false; };
  }

  /* Musique Résultats — épique, montée */
  function playResultsMusic(win=true) {
    if (!ctx || !_musicEnabled) return;
    stopMusic();
    resume();

    let running = true;
    const CHORD_WIN  = [[261.63,329.63,392,523.25],[293.66,369.99,440,587.33],[349.23,440,523.25,698.46]];
    const CHORD_LOSE = [[220,261.63,311.13],[196,246.94,293.66],[174.61,220,261.63]];
    const chords = win ? CHORD_WIN : CHORD_LOSE;
    let ci = 0;

    function playChord() {
      if (!running || !ctx) return;
      const chord = chords[ci % chords.length];
      const t = ctx.currentTime;
      chord.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g   = ctx.createGain();
        osc.connect(g); g.connect(musicGain);
        osc.type = win ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, t + i * 0.05);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.12, t + 0.3);
        g.gain.setValueAtTime(0.1, t + 1.5);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 3);
        osc.start(t + i * 0.05); osc.stop(t + 3.5);
      });
      ci++;
      if (running) setTimeout(playChord, 2200);
    }
    playChord();
    currentBgStop = () => { running = false; };
  }

  /* Musique Onboarding — douce, inspirante */
  function playOnboardingMusic() {
    if (!ctx || !_musicEnabled) return;
    stopMusic();
    resume();

    let running = true;
    const MELODY = [261.63,293.66,329.63,349.23,392,349.23,329.63,293.66];
    let mi = 0;

    function note() {
      if (!running || !ctx) return;
      const f = MELODY[mi % MELODY.length];
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g   = ctx.createGain();
      osc.connect(g); g.connect(musicGain);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.12, t + 0.15);
      g.gain.setValueAtTime(0.1, t + 0.3);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      osc.start(t); osc.stop(t + 0.8);
      mi++;
      if (running) setTimeout(note, 400 + Math.random() * 100);
    }
    note();
    currentBgStop = () => { running = false; };
  }

  /* Musique Countdown — dramatique */
  function playCountdownMusic() {
    if (!ctx || !_musicEnabled) return;
    stopMusic();
    resume();

    let running = true;
    let pulses = 0;

    function pulse() {
      if (!running || !ctx || pulses >= 3) return;
      const t = ctx.currentTime;
      const freq = 110 + pulses * 55;
      const osc = ctx.createOscillator();
      const g   = ctx.createGain();
      osc.connect(g); g.connect(musicGain);
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.2, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      osc.start(t); osc.stop(t + 0.55);
      noise(0.06, 0.12, 0);
      pulses++;
      if (running) setTimeout(pulse, 900);
    }
    pulse();
    currentBgStop = () => { running = false; };
  }

  /* ── SETTINGS ───────────────────────────────────────────────── */
  function setSFXEnabled(v)    { _enabled = v; if(sfxGain) sfxGain.gain.value = v ? _sfxVol : 0; }
  function setMusicEnabled(v)  { _musicEnabled = v; if(musicGain) musicGain.gain.value = v ? _musicVol : 0; if(!v) stopMusic(); }
  function setMusicVol(v)      { _musicVol = v; if(musicGain && _musicEnabled) musicGain.gain.value = v; }
  function setSFXVol(v)        { _sfxVol = v; if(sfxGain && _enabled) sfxGain.gain.value = v; }

  // Unlock audio on first interaction
  document.addEventListener('click',      () => { init(); resume(); }, { once: false });
  document.addEventListener('touchstart', () => { init(); resume(); }, { once: false });

  return {
    init, resume, stopMusic,
    playMenuMusic, playGameMusic, playResultsMusic, playOnboardingMusic, playCountdownMusic,
    SFX,
    setSFXEnabled, setMusicEnabled, setMusicVol, setSFXVol,
    get enabled() { return _enabled; },
    get musicEnabled() { return _musicEnabled; },
    get musicVol() { return _musicVol; },
    get sfxVol() { return _sfxVol; },
  };
})();

// Alias globaux pour compatibilité avec le reste du code
const SFX = Audio.SFX;
