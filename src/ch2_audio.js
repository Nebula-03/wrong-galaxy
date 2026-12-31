// Chapter II Procedural Suspense Audio Engine (100% offline Web Audio — character voices muted for cinematic subtitles)
// Plays continuous atmospheric suspense music across ALL of Chapter II:
//  - Deep evolving D-minor-9th sub-drone pad
//  - Slow muffled heartbeat / tension pulse
//  - Sparse eerie glassy harmonic swells
//  - SFX: violet vial recovery chime, airlock hatch hiss, console locks, prime-number signal pulses
//  (Optional future hook: plug real recorded / Gemini TTS .mp3 files into assets/voice/!)

// Music mix levels (balanced below dialogue & SFX while staying warm and audible)
const MUSIC_LEVEL = 0.80;
const MUSIC_DUCK  = 0.48;
const MUSIC_WET   = 0.64;
const MUSIC_WET_DUCK = 0.38;

export class Chapter2Audio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.voiceEnabled = false;
    this.master = null;
    this.musicGain = null;
    this.reverb = null;
    this.noiseBuf = null;
    this.droneFilter = null;
    this.pulseTimer = null;
    this.swellTimer = null;
    this.voices = [];
    this.duckTimer = null;
    this.blastBuf = null;
    this.blastLoading = false;
    this.fireBuf = null;
    this.fireLoading = false;
    this.fireSrc = null;
    this.fireGain = null;
    this.fireLevel = 0.55;
    this.fireEl = null;
    this.alarmBuf = null;
    this.alarmLoading = false;
    this.alarmSrc = null;
    this.alarmGain = null;
    this.alarmEl = null;
    this.tremorOsc = null;
    this.tremorNoise = null;
    this.tremorGain = null;
    this.tension = 0.45; // 0.35 calm -> 0.9 high suspense
    this.volumes = { master: 1.0, music: 0.85, sfx: 0.9, voice: 0.0 };
  }

  // ---------- Act IV: The Mimic Signal Spatial Audio & FX ----------
  mimicPing(prox = 0.25) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const p = Math.max(0, Math.min(1, prox));
    // Twin eerie harmonic ping (prime fifth echoing softly across the basalt fog!)
    const f0 = 260 + p * 340;
    [f0, f0 * 1.498].forEach((f, i) => {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = i === 0 ? 'sine' : 'triangle';
      const t = now + i * (0.14 - p * 0.05);
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * (i === 0 ? 0.96 : 1.02), t + 0.32);
      const peak = (0.045 + p * 0.075) * (i === 0 ? 1 : 0.65);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
      o.connect(g); g.connect(this.reverb || this.sfxGain || this.master);
      o.start(t); o.stop(t + 0.42);
    });
  }

  mimicEcho() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Distorted radio carrier sweep simulating Kael's RV-04 signal echoing right outside MQ-01!
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.Q.value = 3.2;
    bp.frequency.setValueAtTime(620, now);
    bp.frequency.exponentialRampToValueAtTime(1680, now + 0.9);
    bp.frequency.exponentialRampToValueAtTime(420, now + 2.1);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.0001, now);
    ng.gain.linearRampToValueAtTime(0.14, now + 0.18);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
    src.connect(bp); bp.connect(ng); ng.connect(this.reverb || this.sfxGain || this.master);
    src.start(now); src.stop(now + 2.25);

    [329.63, 440, 293.66].forEach((f, i) => {
      const o = this.ctx.createOscillator(), og = this.ctx.createGain();
      o.type = 'sawtooth';
      const t = now + 0.25 + i * 0.42;
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 0.88, t + 0.34);
      const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100;
      og.gain.setValueAtTime(0.0001, t);
      og.gain.linearRampToValueAtTime(0.048, t + 0.03);
      og.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
      o.connect(lp); lp.connect(og); og.connect(bp);
      o.start(t); o.stop(t + 0.38);
    });
  }

  pylonSync(idx = 1) {
    if (!this.enabled || !this.ctx) return;
    const base = idx === 1 ? 392.0 : 493.88;
    [base, base * 1.25, base * 1.5, base * 2.0].forEach((f, i) => {
      setTimeout(() => this.chime(f, 0.55), i * 110);
    });
  }

  shieldShatter() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    // 1. Massive sub-bass sky drop
    const sub = this.ctx.createOscillator(), sg = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(24, now + 2.4);
    sg.gain.setValueAtTime(0.0001, now);
    sg.gain.linearRampToValueAtTime(0.42, now + 0.04);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);
    sub.connect(sg); sg.connect(this.comp || this.master);
    sub.start(now); sub.stop(now + 2.7);
    // 2. Crystalline shattering hexagonal dome harmonics
    [1318, 1760, 2093, 2489, 2959, 987, 1480].forEach((f, i) => {
      const t = now + i * 0.075 + Math.random() * 0.04;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * (0.45 + Math.random() * 0.25), t + 0.9);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.08, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.05);
      o.connect(g); g.connect(this.reverb || this.sfxGain || this.master);
      o.start(t); o.stop(t + 1.1);
    });
    // 3. Sweeping skyward fracture crackle
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const hp = this.ctx.createBiquadFilter(); hp.type = 'highpass';
    hp.frequency.setValueAtTime(900, now);
    hp.frequency.exponentialRampToValueAtTime(2800, now + 0.6);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.0001, now);
    ng.gain.linearRampToValueAtTime(0.24, now + 0.05);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
    src.connect(hp); hp.connect(ng); ng.connect(this.reverb || this.sfxGain || this.master);
    src.start(now); src.stop(now + 1.9);
  }

  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;

    // Master DynamicsCompressor so the dramatic score sounds HUGE, loud & clean with zero clipping!
    this.comp = ctx.createDynamicsCompressor();
    this.comp.threshold.value = -14;
    this.comp.knee.value = 18;
    this.comp.ratio.value = 4;
    this.comp.attack.value = 0.01;
    this.comp.release.value = 0.25;

    this.master = ctx.createGain();
    this.master.gain.value = 0.0;
    this.master.connect(this.comp);
    this.comp.connect(ctx.destination);

    // Spacious cathedral/hull reverb
    const revLen = Math.floor(ctx.sampleRate * 2.8);
    const revBuf = ctx.createBuffer(2, revLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = revBuf.getChannelData(ch);
      for (let i = 0; i < revLen; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / revLen, 2.0) * 0.5;
    }
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = revBuf;
    const rg = ctx.createGain(); rg.gain.value = 0.62;
    this.reverb.connect(rg); rg.connect(this.master);

    // Noise buffer for hatch hiss / ambient air
    this.noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

    // Continuous dramatic music bus (balanced slightly lower so dialogue & SFX stay clear)
    this.musicGain = ctx.createGain();
    this.musicGain.gain.value = MUSIC_LEVEL * this.volumes.music;
    this.musicGain.connect(this.master);

    // Separate music-only reverb send so arpeggio/bell tails drop with the music bus & ducking
    this.musicWet = ctx.createGain();
    this.musicWet.gain.value = MUSIC_WET * this.volumes.music;
    this.musicWet.connect(this.reverb);

    // Separate SFX bus so Ship/SFX volume slider controls chimes, hatch hiss, sparks, hits cleanly!
    this.sfxGain = ctx.createGain();
    this.sfxGain.gain.value = this.volumes.sfx;
    this.sfxGain.connect(this.master);

    this.droneFilter = ctx.createBiquadFilter();
    this.droneFilter.type = 'lowpass';
    this.droneFilter.frequency.value = 820; // clear warm midrange (not buried sub-bass!)
    this.droneFilter.Q.value = 1.2;
    this.droneFilter.connect(this.musicGain);

    // Slow breathing filter sweep for living cinematic swells
    const lfo = ctx.createOscillator(), lfoG = ctx.createGain();
    lfo.frequency.value = 0.09; lfoG.gain.value = 260;
    lfo.connect(lfoG); lfoG.connect(this.droneFilter.frequency);
    lfo.start();

    // Rich Interstellar-style organ/synth chord pad (clearly audible across D2–F4!)
    const freqs = [
      { f: 73.42,  type: 'sawtooth', g: 0.14, det: -5 },
      { f: 110.00, type: 'sawtooth', g: 0.13, det:  4 },
      { f: 146.83, type: 'triangle', g: 0.16, det: -3 },
      { f: 220.00, type: 'sawtooth', g: 0.08, det:  5 },
      { f: 261.63, type: 'sine',     g: 0.09, det:  2 },
      { f: 349.23, type: 'triangle', g: 0.06, det: -2 }
    ];
    this.padOscs = [];
    for (const def of freqs) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = def.type; o.frequency.value = def.f; o.detune.value = def.det;
      g.gain.value = def.g;
      o.connect(g); g.connect(this.droneFilter);
      o.start();
      this.padOscs.push({ o, base: def.f });
    }

    // Subtle atmospheric cabin air bed
    const airSrc = ctx.createBufferSource(); airSrc.buffer = this.noiseBuf; airSrc.loop = true;
    const airBp = ctx.createBiquadFilter(); airBp.type = 'bandpass'; airBp.frequency.value = 380; airBp.Q.value = 1.2;
    const airG = ctx.createGain(); airG.gain.value = 0.032;
    airSrc.connect(airBp); airBp.connect(airG); airG.connect(this.musicGain);
    airSrc.start();

    // Preload real cinematic Act V MP3 samples (blast, crackling fire, fire alarm!)
    this.loadBlastSample();
  }

  async _loadSample(url, bufKey, loadingKey) {
    if (!this.ctx || this[bufKey] || this[loadingKey]) return;
    this[loadingKey] = true;
    try {
      const res = await fetch(url);
      if (!res.ok) return;
      const arr = await res.arrayBuffer();
      this[bufKey] = await this.ctx.decodeAudioData(arr);
    } catch (_) {
      this[bufKey] = null;
    } finally {
      this[loadingKey] = false;
    }
  }

  async loadBlastSample() {
    this._loadSample('./assets/blast.mp3', 'blastBuf', 'blastLoading');
    this._loadSample('./assets/fire.mp3', 'fireBuf', 'fireLoading');
    this._loadSample('./assets/fire_alarm.mp3', 'alarmBuf', 'alarmLoading');
  }

  applyVolumes(vols = {}) {
    this.volumes = { ...this.volumes, ...vols };
    if (this.ctx) {
      if (this.master && this.enabled) this.master.gain.setTargetAtTime(this.volumes.master, this.ctx.currentTime, 0.08);
      if (this.musicGain) this.musicGain.gain.setTargetAtTime(MUSIC_LEVEL * this.volumes.music, this.ctx.currentTime, 0.08);
      if (this.musicWet) this.musicWet.gain.setTargetAtTime(MUSIC_WET * this.volumes.music, this.ctx.currentTime, 0.08);
      if (this.sfxGain) this.sfxGain.gain.setTargetAtTime(this.volumes.sfx, this.ctx.currentTime, 0.08);
      if (this.fireGain) this.fireGain.gain.setTargetAtTime(this.fireLevel * this.volumes.sfx * this.volumes.master, this.ctx.currentTime, 0.12);
      if (this.alarmGain) this.alarmGain.gain.setTargetAtTime(0.46 * this.volumes.sfx * this.volumes.master, this.ctx.currentTime, 0.12);
    }
    if (this.fireEl) this.fireEl.volume = Math.max(0, Math.min(1, this.fireLevel * this.volumes.sfx * this.volumes.master));
    if (this.alarmEl) this.alarmEl.volume = Math.max(0, Math.min(1, 0.46 * this.volumes.sfx * this.volumes.master));
  }

  toggle(force) {
    this.init();
    if (!this.ctx) return false;
    this.enabled = typeof force === 'boolean' ? force : !this.enabled;
    if (this.enabled) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      this.master.gain.setTargetAtTime(this.volumes.master, this.ctx.currentTime, 0.35);
      this.startSuspenseLoops();
    } else {
      this.master.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.12);
      this.stopSpeech();
      this.stopAlarm();
      this.stopFire();
      this.stopTremor();
      clearTimeout(this.pulseTimer);
      clearTimeout(this.swellTimer);
      clearTimeout(this.arpTimer);
    }
    return this.enabled;
  }

  setTension(val) {
    this.tension = Math.max(0.25, Math.min(1.0, val));
    if (this.ctx && this.droneFilter) {
      this.droneFilter.frequency.setTargetAtTime(620 + this.tension * 520, this.ctx.currentTime, 0.8);
    }
  }

  duck(ms = 2400) {
    if (!this.ctx || !this.musicGain) return;
    clearTimeout(this.duckTimer);
    this.musicGain.gain.setTargetAtTime(MUSIC_DUCK * this.volumes.music, this.ctx.currentTime, 0.18);
    if (this.musicWet) this.musicWet.gain.setTargetAtTime(MUSIC_WET_DUCK * this.volumes.music, this.ctx.currentTime, 0.18);
    this.duckTimer = setTimeout(() => {
      if (this.ctx && this.musicGain) this.musicGain.gain.setTargetAtTime(MUSIC_LEVEL * this.volumes.music, this.ctx.currentTime, 0.7);
      if (this.ctx && this.musicWet) this.musicWet.gain.setTargetAtTime(MUSIC_WET * this.volumes.music, this.ctx.currentTime, 0.7);
    }, ms);
  }

  startSuspenseLoops() {
    clearTimeout(this.pulseTimer);
    clearTimeout(this.swellTimer);
    clearTimeout(this.arpTimer);
    // 1. Audible dramatic chord progression (Dm -> Bb -> Gm -> A) + soaring Interstellar organ feel!
    const chords = [
      [73.42, 110.00, 146.83, 220.00, 261.63, 349.23], // Dm7
      [58.27, 116.54, 146.83, 233.08, 293.66, 349.23], // Bbmaj7
      [49.00,  98.00, 146.83, 196.00, 233.08, 293.66], // Gm
      [55.00, 110.00, 164.81, 220.00, 277.18, 329.63]  // A (dramatic lift!)
    ];
    let chordIdx = 0;

    // 2. Dramatic driving arpeggio ostinato (clearly audible right through laptop speakers!)
    const arpPatterns = [
      [293.66, 440.00, 349.23, 523.25], // Dm
      [293.66, 466.16, 349.23, 587.33], // Bb
      [293.66, 392.00, 466.16, 392.00], // Gm
      [277.18, 329.63, 440.00, 554.37]  // A
    ];
    let arpStep = 0;
    const tickArp = () => {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const pat = arpPatterns[chordIdx % arpPatterns.length];
      const f = pat[arpStep % pat.length];
      arpStep++;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.value = f;
      const amp = 0.09 + this.tension * 0.075;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(amp, now + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);
      o.connect(g); g.connect(this.musicGain); g.connect(this.musicWet || this.reverb);
      o.start(now); o.stop(now + 0.66);
      const stepMs = Math.max(300, 540 - this.tension * 190);
      this.arpTimer = setTimeout(tickArp, stepMs);
    };

    // 3. Punchy dramatic low-mid pulse / cinematic war drum heartbeat!
    const tickPulse = () => {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      [0, 0.28].forEach((offset, idx) => {
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(idx === 0 ? 110 : 88, now + offset);
        o.frequency.exponentialRampToValueAtTime(40, now + offset + 0.22);
        const amp = (idx === 0 ? 0.28 : 0.16) * (0.7 + this.tension * 0.45);
        g.gain.setValueAtTime(0.0001, now + offset);
        g.gain.exponentialRampToValueAtTime(amp, now + offset + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.28);
        o.connect(g); g.connect(this.musicGain);
        o.start(now + offset); o.stop(now + offset + 0.3);
      });
      const interval = Math.max(1050, 2100 - this.tension * 750);
      this.pulseTimer = setTimeout(tickPulse, interval);
    };

    // 4. Slow soaring chord shift & dramatic high bell melody
    const tickSwell = () => {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      chordIdx = (chordIdx + 1) % chords.length;
      if (this.padOscs) {
        const ch = chords[chordIdx];
        this.padOscs.forEach((p, i) => {
          p.o.frequency.setTargetAtTime(ch[i], now, 1.1);
        });
      }
      const notes = [587.33, 659.25, 698.46, 880.00, 523.25];
      const f = notes[chordIdx % notes.length];
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, now);
      const amp = 0.11 + this.tension * 0.06;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(amp, now + 0.9);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);
      o.connect(g); g.connect(this.musicWet || this.reverb);
      o.start(now); o.stop(now + 4.6);
      this.swellTimer = setTimeout(tickSwell, 5600);
    };
    tickArp();
    tickPulse();
    this.swellTimer = setTimeout(tickSwell, 3400);
  }

  toggleVoice() {
    this.voiceEnabled = false;
    return false;
  }

  isSpeaking() {
    return false;
  }

  stopSpeech() {
    this._speaking = false;
    clearTimeout(this._speakFallback);
  }

  // Character TTS voices removed — cinematic movie subtitles only (zero robotic SpeechSynthesis!)
  speak(_speaker, _text, _mood = 'calm', onDone = null) {
    if (onDone) onDone();
  }

  chime(freq = 520, dur = 0.45) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.06, now + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.connect(g); g.connect(this.sfxGain || this.master);
    o.start(now); o.stop(now + dur + 0.04);
  }

  drinkPotion() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    // 1. Glass vial uncork / tiny clink
    const clink = this.ctx.createOscillator(), cg = this.ctx.createGain();
    clink.type = 'sine'; clink.frequency.setValueAtTime(1920, now); clink.frequency.exponentialRampToValueAtTime(1480, now + 0.09);
    cg.gain.setValueAtTime(0.0001, now); cg.gain.linearRampToValueAtTime(0.075, now + 0.008); cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    clink.connect(cg); cg.connect(this.sfxGain || this.master);
    clink.start(now); clink.stop(now + 0.16);

    // 2. Three realistic soft gulping/swallowing liquid sips!
    [0.24, 0.72, 1.18].forEach((offset, idx) => {
      const t = now + offset;
      const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 3.2;
      bp.frequency.setValueAtTime(520 - idx * 45, t);
      bp.frequency.exponentialRampToValueAtTime(190, t + 0.18);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.035);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
      src.connect(bp); bp.connect(g); g.connect(this.sfxGain || this.master);
      src.start(t); src.stop(t + 0.26);

      // Soft throat gulp thump
      const th = this.ctx.createOscillator(), tg = this.ctx.createGain();
      th.type = 'sine'; th.frequency.setValueAtTime(145 - idx * 10, t + 0.04); th.frequency.exponentialRampToValueAtTime(62, t + 0.18);
      tg.gain.setValueAtTime(0.0001, t + 0.04); tg.gain.linearRampToValueAtTime(0.12, t + 0.07); tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      th.connect(tg); tg.connect(this.sfxGain || this.master);
      th.start(t + 0.04); th.stop(t + 0.22);
    });

    // 3. Soft glowing violet shimmer ascending as Kael recovers!
    [349.23, 440, 523.25, 659.25, 783.99].forEach((f, i) => {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      const t = now + 0.95 + i * 0.17;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.068, t + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
      o.connect(g); g.connect(this.reverb);
      o.start(t); o.stop(t + 1.2);
    });
  }

  // Tactile boot footstep (distinct timbre on metal ship deck vs basalt outpost floor)
  footstep(surface = 'metal') {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const isMetal = surface === 'metal';
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(isMetal ? 118 + Math.random() * 18 : 88 + Math.random() * 14, now);
    o.frequency.exponentialRampToValueAtTime(34, now + 0.11);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(isMetal ? 0.15 : 0.12, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    o.connect(g); g.connect(this.sfxGain || this.master);
    o.start(now); o.stop(now + 0.16);

    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass';
    bp.frequency.value = isMetal ? 980 + Math.random() * 240 : 420 + Math.random() * 180;
    bp.Q.value = isMetal ? 2.8 : 1.4;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.0001, now);
    ng.gain.linearRampToValueAtTime(isMetal ? 0.065 : 0.055, now + 0.005);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    src.connect(bp); bp.connect(ng); ng.connect(this.sfxGain || this.master);
    src.start(now); src.stop(now + 0.11);
  }

  // Heavy hydraulic airlock door seal clunk + pneumatic hiss + servo slide
  doorOpen(closing = false) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Mechanical bolt clunk
    const clk = this.ctx.createOscillator(), cg = this.ctx.createGain();
    clk.type = 'triangle';
    clk.frequency.setValueAtTime(closing ? 92 : 128, now);
    clk.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    cg.gain.setValueAtTime(0.0001, now); cg.gain.linearRampToValueAtTime(0.24, now + 0.01); cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    clk.connect(cg); cg.connect(this.sfxGain || this.master);
    clk.start(now); clk.stop(now + 0.2);

    // Pneumatic hiss & sliding servo rail
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass';
    bp.frequency.setValueAtTime(closing ? 520 : 1450, now + 0.06);
    bp.frequency.exponentialRampToValueAtTime(closing ? 1320 : 340, now + 1.05);
    const hg = this.ctx.createGain();
    hg.gain.setValueAtTime(0.0001, now + 0.06); hg.gain.linearRampToValueAtTime(0.16, now + 0.14); hg.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
    src.connect(bp); bp.connect(hg); hg.connect(this.sfxGain || this.master);
    src.start(now + 0.06); src.stop(now + 1.2);
  }

  // Realistic Heavy Interlocking Blast Gate OPENING (bolt release -> pneumatic vent -> dual-leaf rail servo -> stop thud)
  gateOpen() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    // 1. Heavy deadbolt release clang
    const bolt = this.ctx.createOscillator(), bg = this.ctx.createGain();
    bolt.type = 'triangle'; bolt.frequency.setValueAtTime(160, now); bolt.frequency.exponentialRampToValueAtTime(46, now + 0.18);
    bg.gain.setValueAtTime(0.0001, now); bg.gain.linearRampToValueAtTime(0.32, now + 0.01); bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    bolt.connect(bg); bg.connect(this.sfxGain || this.master); bolt.start(now); bolt.stop(now + 0.24);
    // 2. Deep pneumatic pressure hiss
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2;
    bp.frequency.setValueAtTime(1750, now + 0.10); bp.frequency.exponentialRampToValueAtTime(280, now + 1.35);
    const hg = this.ctx.createGain();
    hg.gain.setValueAtTime(0.0001, now + 0.10); hg.gain.linearRampToValueAtTime(0.20, now + 0.20); hg.gain.exponentialRampToValueAtTime(0.0001, now + 1.42);
    src.connect(bp); bp.connect(hg); hg.connect(this.sfxGain || this.master); src.start(now + 0.10); src.stop(now + 1.48);
    // 3. Electric dual-leaf hydraulic rail hum
    const srv = this.ctx.createOscillator(), sg = this.ctx.createGain();
    srv.type = 'sawtooth';
    const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380;
    srv.frequency.setValueAtTime(72, now + 0.16); srv.frequency.linearRampToValueAtTime(124, now + 0.55); srv.frequency.linearRampToValueAtTime(84, now + 1.22);
    sg.gain.setValueAtTime(0.0001, now + 0.16); sg.gain.linearRampToValueAtTime(0.11, now + 0.30); sg.gain.exponentialRampToValueAtTime(0.0001, now + 1.28);
    srv.connect(lp); lp.connect(sg); sg.connect(this.sfxGain || this.master); srv.start(now + 0.16); srv.stop(now + 1.32);
    // 4. Heavy leaf-stop thud
    const stop = this.ctx.createOscillator(), stg = this.ctx.createGain();
    stop.type = 'sine'; stop.frequency.setValueAtTime(92, now + 1.26); stop.frequency.exponentialRampToValueAtTime(28, now + 1.52);
    stg.gain.setValueAtTime(0.0001, now + 1.26); stg.gain.linearRampToValueAtTime(0.26, now + 1.28); stg.gain.exponentialRampToValueAtTime(0.0001, now + 1.56);
    stop.connect(stg); stg.connect(this.sfxGain || this.master); stop.start(now + 1.26); stop.stop(now + 1.60);
  }

  // Realistic Heavy Interlocking Blast Gate CLOSING (warning double-beep -> servo close -> seal hiss -> deadbolt lock!)
  gateClose() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 0.14].forEach(d => {
      const b = this.ctx.createOscillator(), bg = this.ctx.createGain();
      b.type = 'sine'; b.frequency.value = 620;
      bg.gain.setValueAtTime(0.0001, now + d); bg.gain.linearRampToValueAtTime(0.09, now + d + 0.01); bg.gain.exponentialRampToValueAtTime(0.0001, now + d + 0.10);
      b.connect(bg); bg.connect(this.sfxGain || this.master); b.start(now + d); b.stop(now + d + 0.11);
    });
    const srv = this.ctx.createOscillator(), sg = this.ctx.createGain();
    srv.type = 'sawtooth';
    const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 340;
    srv.frequency.setValueAtTime(118, now + 0.24); srv.frequency.linearRampToValueAtTime(64, now + 1.18);
    sg.gain.setValueAtTime(0.0001, now + 0.24); sg.gain.linearRampToValueAtTime(0.11, now + 0.36); sg.gain.exponentialRampToValueAtTime(0.0001, now + 1.24);
    srv.connect(lp); lp.connect(sg); sg.connect(this.sfxGain || this.master); srv.start(now + 0.24); srv.stop(now + 1.28);
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.6;
    bp.frequency.setValueAtTime(380, now + 1.05); bp.frequency.exponentialRampToValueAtTime(1400, now + 1.48);
    const hg = this.ctx.createGain();
    hg.gain.setValueAtTime(0.0001, now + 1.05); hg.gain.linearRampToValueAtTime(0.16, now + 1.14); hg.gain.exponentialRampToValueAtTime(0.0001, now + 1.54);
    src.connect(bp); bp.connect(hg); hg.connect(this.sfxGain || this.master); src.start(now + 1.05); src.stop(now + 1.58);
    const lock = this.ctx.createOscillator(), lg = this.ctx.createGain();
    lock.type = 'triangle'; lock.frequency.setValueAtTime(140, now + 1.20); lock.frequency.exponentialRampToValueAtTime(34, now + 1.42);
    lg.gain.setValueAtTime(0.0001, now + 1.20); lg.gain.linearRampToValueAtTime(0.34, now + 1.21); lg.gain.exponentialRampToValueAtTime(0.0001, now + 1.46);
    lock.connect(lg); lg.connect(this.sfxGain || this.master); lock.start(now + 1.20); lock.stop(now + 1.50);
  }

  keypadBeep(freq = 860) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(0.075, now + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    o.connect(g); g.connect(this.sfxGain || this.master); o.start(now); o.stop(now + 0.08);
  }

  passkeyAccepted() {
    if (!this.enabled || !this.ctx) return;
    [660, 880, 1174].forEach((f, i) => setTimeout(() => this.keypadBeep(f), i * 85));
  }

  passkeyDenied() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 0.16].forEach(d => {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'sawtooth'; o.frequency.value = 185;
      const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520;
      g.gain.setValueAtTime(0.0001, now + d); g.gain.linearRampToValueAtTime(0.11, now + d + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, now + d + 0.12);
      o.connect(lp); lp.connect(g); g.connect(this.sfxGain || this.master); o.start(now + d); o.stop(now + d + 0.13);
    });
  }

  // Crisp tactile switch/button click for every console & UI action
  consoleClick(freq = 720) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'square'; o.frequency.setValueAtTime(freq, now); o.frequency.exponentialRampToValueAtTime(freq * 0.55, now + 0.032);
    g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(0.055, now + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);
    o.connect(g); g.connect(this.sfxGain || this.master);
    o.start(now); o.stop(now + 0.048);
  }

  // Metallic gear locker latch snap + rattle
  lockerOpen(opening = true) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 0.11, 0.24].forEach((off, i) => {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(opening ? 340 + i * 110 : 520 - i * 95, now + off);
      o.frequency.exponentialRampToValueAtTime(120, now + off + 0.08);
      g.gain.setValueAtTime(0.0001, now + off); g.gain.linearRampToValueAtTime(0.11, now + off + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.09);
      o.connect(g); g.connect(this.sfxGain || this.master);
      o.start(now + off); o.stop(now + off + 0.11);
    });
  }

  hatchHiss() {
    this.doorOpen(false);
  }

  // Soft hydraulic motor glide when swiveling the armored co-pilot chair
  seatSwivel() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'sawtooth';
    const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 340;
    o.frequency.setValueAtTime(110, now); o.frequency.linearRampToValueAtTime(148, now + 0.35); o.frequency.linearRampToValueAtTime(95, now + 0.65);
    g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(0.055, now + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
    o.connect(lp); lp.connect(g); g.connect(this.sfxGain || this.master);
    o.start(now); o.stop(now + 0.75);
  }

  // Overhead life-support louver fan ramp on / off
  airFlow(on = true) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.6;
    bp.frequency.setValueAtTime(on ? 240 : 1200, now);
    bp.frequency.exponentialRampToValueAtTime(on ? 1280 : 180, now + 0.75);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(0.11, now + 0.14); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    src.connect(bp); bp.connect(g); g.connect(this.sfxGain || this.master);
    src.start(now); src.stop(now + 0.95);
  }

  // Scout rifle plasma-cell snap & short capacitor whine
  cellLoad() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.consoleClick(380);
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(280, now + 0.08); o.frequency.exponentialRampToValueAtTime(980, now + 0.36);
    g.gain.setValueAtTime(0.0001, now + 0.08); g.gain.linearRampToValueAtTime(0.08, now + 0.14); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    o.connect(g); g.connect(this.sfxGain || this.master);
    o.start(now + 0.08); o.stop(now + 0.44);
  }

  // Crisp low-volume sci-fi plasma pulse test shot
  plasmaShot() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'sawtooth';
    const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(2600, now); lp.frequency.exponentialRampToValueAtTime(220, now + 0.18);
    o.frequency.setValueAtTime(840, now); o.frequency.exponentialRampToValueAtTime(92, now + 0.16);
    g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(0.16, now + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
    o.connect(lp); lp.connect(g); g.connect(this.sfxGain || this.master);
    o.start(now); o.stop(now + 0.22);
  }

  // Massive cinematic asteroid-impact blast using your uploaded blast.mp3 (full punch + ducked music!)
  explosion(power = 1.0) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const p = Math.max(0.75, Math.min(1.6, power));
    // Duck music briefly so the blast slams through cleanly!
    this.duck(3200);
    const outGainVal = 1.35 * p * this.volumes.master * this.volumes.sfx;

    if (this.blastBuf) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.blastBuf;
      src.playbackRate.value = power > 1.25 ? 0.92 : (power < 0.95 ? 1.05 : 1.0);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(Math.min(2.2, outGainVal), now);
      src.connect(g);
      g.connect(this.comp || this.ctx.destination);
      src.start(now);
    } else {
      // Direct HTMLAudio fallback if buffer is still decoding on the first blast
      try {
        const a = new Audio('./assets/blast.mp3');
        a.volume = Math.max(0, Math.min(1, this.volumes.master * this.volumes.sfx));
        a.play().catch(() => {});
      } catch (_) {}
      this.loadBlastSample();
    }

    // Extra deep chest-thump sub-bass punch underneath the MP3!
    const o = this.ctx.createOscillator(), og = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(98, now);
    o.frequency.exponentialRampToValueAtTime(22, now + 1.15 * p);
    og.gain.setValueAtTime(0.0001, now);
    og.gain.linearRampToValueAtTime(0.55 * p, now + 0.02);
    og.gain.exponentialRampToValueAtTime(0.0001, now + 1.35 * p);
    o.connect(og); og.connect(this.sfxGain || this.master);
    o.start(now); o.stop(now + 1.45 * p);
  }

  // Deep dramatic lift-off thruster roar for Chapter II escape finale
  thrusterRoar() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'sawtooth';
    const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(160, now); lp.frequency.exponentialRampToValueAtTime(680, now + 3.2);
    o.frequency.setValueAtTime(42, now); o.frequency.exponentialRampToValueAtTime(128, now + 3.4);
    g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(0.24, now + 0.6); g.gain.exponentialRampToValueAtTime(0.0001, now + 4.2);
    o.connect(lp); lp.connect(g); g.connect(this.sfxGain || this.master);
    o.start(now); o.stop(now + 4.4);
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
    const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.8; bp.frequency.setValueAtTime(220, now); bp.frequency.exponentialRampToValueAtTime(920, now + 3.2);
    const ng = this.ctx.createGain(); ng.gain.setValueAtTime(0.0001, now); ng.gain.linearRampToValueAtTime(0.22, now + 0.8); ng.gain.exponentialRampToValueAtTime(0.0001, now + 4.2);
    src.connect(bp); bp.connect(ng); ng.connect(this.sfxGain || this.master);
    src.start(now); src.stop(now + 4.4);
  }

  // Real looping fire crackling ambience (plays after Blast #1 starts & swells around burning MQ-01!)
  startFire(level = 0.55) {
    this.fireLevel = Math.max(0.15, Math.min(1.0, level));
    if (!this.enabled || !this.ctx) return;
    if (this.fireSrc || this.fireEl) { this.setFireLevel(this.fireLevel); return; }
    const vol = Math.max(0, Math.min(1.2, this.fireLevel * this.volumes.sfx * this.volumes.master));
    if (this.fireBuf) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.fireBuf;
      src.loop = true;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      g.gain.linearRampToValueAtTime(vol, this.ctx.currentTime + 1.2);
      src.connect(g);
      g.connect(this.comp || this.ctx.destination);
      src.start();
      this.fireSrc = src;
      this.fireGain = g;
    } else {
      try {
        const a = new Audio('./assets/fire.mp3');
        a.loop = true;
        a.volume = Math.max(0, Math.min(1, vol));
        a.play().catch(() => {});
        this.fireEl = a;
      } catch (_) {}
      this._loadSample('./assets/fire.mp3', 'fireBuf', 'fireLoading');
    }
  }

  setFireLevel(level = 0.55) {
    this.fireLevel = Math.max(0.0, Math.min(1.0, level));
    const vol = Math.max(0, Math.min(1.2, this.fireLevel * this.volumes.sfx * this.volumes.master));
    if (this.ctx && this.fireGain) this.fireGain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.35);
    if (this.fireEl) this.fireEl.volume = Math.max(0, Math.min(1, vol));
  }

  stopFire() {
    if (this.fireSrc) { try { this.fireSrc.stop(); } catch (_) {} this.fireSrc = null; this.fireGain = null; }
    if (this.fireEl) { try { this.fireEl.pause(); this.fireEl.currentTime = 0; } catch (_) {} this.fireEl = null; }
  }

  // Low-frequency seismic ground tremor rumble during Act V asteroid impacts!
  startTremor(level = 0.42) {
    if (!this.enabled || !this.ctx) return;
    if (this.tremorGain) {
      this.tremorGain.gain.setTargetAtTime(level * 0.24 * this.volumes.sfx * this.volumes.master, this.ctx.currentTime, 0.35);
      return;
    }
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    g.gain.linearRampToValueAtTime(level * 0.24 * this.volumes.sfx * this.volumes.master, this.ctx.currentTime + 0.6);
    const o = this.ctx.createOscillator();
    o.type = 'sine'; o.frequency.value = 38;
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
    const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 95;
    o.connect(g); src.connect(lp); lp.connect(g); g.connect(this.comp || this.ctx.destination);
    o.start(); src.start();
    this.tremorOsc = o; this.tremorNoise = src; this.tremorGain = g;
  }

  stopTremor() {
    if (this.tremorOsc) { try { this.tremorOsc.stop(); } catch (_) {} this.tremorOsc = null; }
    if (this.tremorNoise) { try { this.tremorNoise.stop(); } catch (_) {} this.tremorNoise = null; }
    this.tremorGain = null;
  }

  // Crisp tactile flashlight click & pickup chime for inventory tools!
  flashlightClick(on = true) {
    if (!this.enabled || !this.ctx) return;
    this.consoleClick(on ? 1120 : 680);
  }

  pickupItem() {
    if (!this.enabled || !this.ctx) return;
    this.chime(587.33, 0.16);
    setTimeout(() => this.chime(880, 0.28), 90);
  }

  // Fiery meteor shriek + basalt boulder shatter crunch!
  boulderShatter() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(640, now); bp.frequency.exponentialRampToValueAtTime(140, now + 0.42);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(0.32, now + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
    src.connect(bp); bp.connect(g); g.connect(this.sfxGain || this.master);
    src.start(now); src.stop(now + 0.52);
  }

  // Alternating ship emergency klaxon -> replaced by real uploaded fire_alarm.mp3!
  startAlarm() {
    if (this._alarmOn || !this.enabled || !this.ctx) return;
    this._alarmOn = true;
    const vol = Math.max(0, Math.min(1.0, 0.46 * this.volumes.sfx * this.volumes.master));
    if (this.alarmBuf) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.alarmBuf;
      src.loop = true;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      g.gain.linearRampToValueAtTime(vol, this.ctx.currentTime + 0.35);
      src.connect(g);
      g.connect(this.comp || this.ctx.destination);
      src.start();
      this.alarmSrc = src;
      this.alarmGain = g;
      return;
    }
    try {
      const a = new Audio('./assets/fire_alarm.mp3');
      a.loop = true;
      a.volume = Math.max(0, Math.min(1, vol));
      a.play().catch(() => {});
      this.alarmEl = a;
      this._loadSample('./assets/fire_alarm.mp3', 'alarmBuf', 'alarmLoading');
      return;
    } catch (_) {}
    // Synth fallback if audio element fails
    const tick = () => {
      if (!this.enabled || !this.ctx || !this._alarmOn) { this.alarmTimer = null; return; }
      const now = this.ctx.currentTime;
      [[640, 0.0], [465, 0.24]].forEach(([f, off]) => {
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400;
        o.type = 'sawtooth'; o.frequency.setValueAtTime(f, now + off);
        g.gain.setValueAtTime(0.0001, now + off);
        g.gain.linearRampToValueAtTime(0.085, now + off + 0.02);
        g.gain.linearRampToValueAtTime(0.065, now + off + 0.16);
        g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.22);
        o.connect(lp); lp.connect(g); g.connect(this.sfxGain || this.master);
        o.start(now + off); o.stop(now + off + 0.24);
      });
      this.alarmTimer = setTimeout(tick, 1080);
    };
    tick();
  }

  stopAlarm() {
    this._alarmOn = false;
    clearTimeout(this.alarmTimer);
    this.alarmTimer = null;
    if (this.alarmSrc) { try { this.alarmSrc.stop(); } catch (_) {} this.alarmSrc = null; this.alarmGain = null; }
    if (this.alarmEl) { try { this.alarmEl.pause(); this.alarmEl.currentTime = 0; } catch (_) {} this.alarmEl = null; }
  }

  stationLock(idx = 0) {
    if (!this.enabled || !this.ctx) return;
    const base = 360 + idx * 95;
    this.chime(base, 0.28);
    setTimeout(() => this.chime(base * 1.25, 0.42), 95);
  }

  // Plays the signature prime-number pulse (2 · 3 · 5 · 7 · 11!)
  playPrimeSequence(mode = 'both') {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const primes = [2, 3, 5, 7, 11];
    let t = now + 0.05;
    for (const p of primes) {
      if (mode === 'buoy' || mode === 'both') {
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = 'sine'; o.frequency.value = 523.25; // C5 — Buoy-07
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.075, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09 + p * 0.015);
        o.connect(g); g.connect(this.reverb);
        o.start(t); o.stop(t + 0.14 + p * 0.015);
      }
      if (mode === 'm64' || mode === 'both') {
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = 'triangle'; o.frequency.value = mode === 'both' ? 659.25 : 587.33; // E5 locked harmony!
        const off = mode === 'both' ? 0 : 0;
        g.gain.setValueAtTime(0.0001, t + off);
        g.gain.exponentialRampToValueAtTime(0.068, t + off + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + off + 0.10 + p * 0.015);
        o.connect(g); g.connect(this.reverb);
        o.start(t + off); o.stop(t + off + 0.15 + p * 0.015);
      }
      t += 0.24 + p * 0.032;
    }
  }

  // Act IV Flight Trial SFX & subtle thruster hum
  levelPass() {
    if (!this.enabled || !this.ctx) return;
    [440, 554.37, 659.25, 880].forEach((f, i) => {
      setTimeout(() => this.chime(f, 0.45), i * 85);
    });
  }

  rockHit() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(115, now); o.frequency.exponentialRampToValueAtTime(28, now + 0.35);
    g.gain.setValueAtTime(0.32, now); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
    o.connect(g); g.connect(this.master); o.start(now); o.stop(now + 0.4);
  }

  ventCool() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2200, now); bp.frequency.exponentialRampToValueAtTime(600, now + 0.65);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(0.11, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
    src.connect(bp); bp.connect(g); g.connect(this.sfxGain || this.master);
    src.start(now); src.stop(now + 0.72);
  }

  ensureEngine() {
    if (!this.ctx || this.engOsc) return;
    this.engOsc = this.ctx.createOscillator();
    this.engOsc.type = 'triangle';
    this.engOsc.frequency.value = 46;
    const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 160;
    this.engGain = this.ctx.createGain(); this.engGain.gain.value = 0;
    this.engOsc.connect(lp); lp.connect(this.engGain); this.engGain.connect(this.sfxGain || this.master);
    this.engOsc.start();
  }

  updateEngine(speedRatio = 0) {
    if (!this.enabled || !this.ctx) return;
    this.ensureEngine();
    const t = this.ctx.currentTime;
    const s = Math.max(0, Math.min(1, speedRatio));
    this.engGain.gain.setTargetAtTime(s * 0.14, t, 0.12);
    this.engOsc.frequency.setTargetAtTime(42 + s * 62, t, 0.12);
  }

  // Live 3-step repair audio cues (step 1: weld sparks, step 2: shield charge, step 3: vent + spool)
  repairWork(step = 1) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    if (step === 1) {
      for (let i = 0; i < 8; i++) {
        const t = now + i * 0.28 + Math.random() * 0.08;
        const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
        const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800 + Math.random() * 2200; bp.Q.value = 3.0;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.10, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        src.connect(bp); bp.connect(g); g.connect(this.master);
        src.start(t); src.stop(t + 0.2);
      }
    } else if (step === 2) {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(180, now); o.frequency.exponentialRampToValueAtTime(640, now + 2.4);
      g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(0.09, now + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, now + 2.7);
      o.connect(g); g.connect(this.reverb || this.master);
      o.start(now); o.stop(now + 2.8);
    } else {
      this.ventCool();
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(55, now + 0.5); o.frequency.exponentialRampToValueAtTime(165, now + 2.6);
      g.gain.setValueAtTime(0.0001, now + 0.5); g.gain.linearRampToValueAtTime(0.09, now + 1.0); g.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
      o.connect(g); g.connect(this.master);
      o.start(now + 0.5); o.stop(now + 2.9);
    }
  }
}
