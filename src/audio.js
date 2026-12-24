// Grounded, atmospheric Web Audio engine for "Wrong Galaxy — Chapter I: The Dead Band".
// Zero external files: cabin hum, hull creaks, clicky physical switches, turbine spool-up,
// live RDF radio static morphing into the ghost harmonic pulse, coolant hiss, alarms,
// gravitational shear rumble, and multi-layered hull impacts.

export class DeadBandAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.voiceEnabled = true;
    this.master = null;
    this.noiseBuf = null;
    this.humGain = null;
    this.driveGain = null;
    this.driveOsc = null;
    this.staticGain = null;
    this.staticFilt = null;
    this.sigGain = null;
    this.sigOsc = null;
    this.leakGain = null;
    this.anomalyGain = null;
    this.creakTimer = null;
    this.voices = [];
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const lv = () => { this.voices = window.speechSynthesis.getVoices() || []; };
      lv(); window.speechSynthesis.onvoiceschanged = lv;
    }
  }

  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;

    this.master = ctx.createGain();
    this.master.gain.value = 0.0;
    this.master.connect(ctx.destination);

    // Subtle metallic cabin reverb
    const revLen = Math.floor(ctx.sampleRate * 2.2);
    const revBuf = ctx.createBuffer(2, revLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = revBuf.getChannelData(ch);
      for (let i = 0; i < revLen; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / revLen, 2.4) * 0.34;
    }
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = revBuf;
    const rg = ctx.createGain(); rg.gain.value = 0.38;
    this.reverb.connect(rg); rg.connect(this.master);

    // Reusable noise buffer
    const nLen = ctx.sampleRate * 2;
    this.noiseBuf = ctx.createBuffer(1, nLen, ctx.sampleRate);
    const nd = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < nLen; i++) nd[i] = Math.random() * 2 - 1;

    // 1. Quiet reactor / cabin ventilation hum (rises when MAIN BUS turns on)
    this.humGain = ctx.createGain(); this.humGain.gain.value = 0.0;
    const hOsc = ctx.createOscillator(); hOsc.type = 'triangle'; hOsc.frequency.value = 54;
    const hOsc2 = ctx.createOscillator(); hOsc2.type = 'sine'; hOsc2.frequency.value = 108.4;
    const hLp = ctx.createBiquadFilter(); hLp.type = 'lowpass'; hLp.frequency.value = 165;
    hOsc.connect(hLp); hOsc2.connect(hLp); hLp.connect(this.humGain); this.humGain.connect(this.master);
    hOsc.start(); hOsc2.start();

    // 2. Main thruster / drive spool
    this.driveGain = ctx.createGain(); this.driveGain.gain.value = 0.0;
    this.driveOsc = ctx.createOscillator(); this.driveOsc.type = 'sawtooth'; this.driveOsc.frequency.value = 46;
    const dLp = ctx.createBiquadFilter(); dLp.type = 'lowpass'; dLp.frequency.value = 210;
    this.driveOsc.connect(dLp); dLp.connect(this.driveGain); this.driveGain.connect(this.master);
    this.driveOsc.start();

    // 3. Live Radio Static (softens when nose aligns toward signal!)
    const sSrc = ctx.createBufferSource(); sSrc.buffer = this.noiseBuf; sSrc.loop = true;
    this.staticFilt = ctx.createBiquadFilter(); this.staticFilt.type = 'bandpass'; this.staticFilt.frequency.value = 1450; this.staticFilt.Q.value = 1.6;
    this.staticGain = ctx.createGain(); this.staticGain.gain.value = 0.0;
    sSrc.connect(this.staticFilt); this.staticFilt.connect(this.staticGain); this.staticGain.connect(this.master);
    sSrc.start();

    // 4. Haunting deep-space prime-pattern harmonic pulse (locked via RDF!)
    this.sigGain = ctx.createGain(); this.sigGain.gain.value = 0.0;
    this.sigOsc = ctx.createOscillator(); this.sigOsc.type = 'sine'; this.sigOsc.frequency.value = 220;
    const sg2 = ctx.createOscillator(); sg2.type = 'sine'; sg2.frequency.value = 330.3;
    const sg2g = ctx.createGain(); sg2g.gain.value = 0.35;
    this.sigOsc.connect(this.sigGain); sg2.connect(sg2g); sg2g.connect(this.sigGain);
    this.sigGain.connect(this.reverb);
    this.sigOsc.start(); sg2.start();

    // 5. Coolant leak hiss
    const lSrc = ctx.createBufferSource(); lSrc.buffer = this.noiseBuf; lSrc.loop = true;
    const lHp = ctx.createBiquadFilter(); lHp.type = 'highpass'; lHp.frequency.value = 2600;
    this.leakGain = ctx.createGain(); this.leakGain.gain.value = 0.0;
    lSrc.connect(lHp); lHp.connect(this.leakGain); this.leakGain.connect(this.master);
    lSrc.start();

    // 6. Gravitational anomaly low shear rumble
    const aSrc = ctx.createBufferSource(); aSrc.buffer = this.noiseBuf; aSrc.loop = true;
    const aLp = ctx.createBiquadFilter(); aLp.type = 'lowpass'; aLp.frequency.value = 135;
    this.anomalyGain = ctx.createGain(); this.anomalyGain.gain.value = 0.0;
    aSrc.connect(aLp); aLp.connect(this.anomalyGain); this.anomalyGain.connect(this.master);
    aSrc.start();
  }

  toggle(force) {
    this.init();
    if (!this.ctx) return false;
    this.enabled = typeof force === 'boolean' ? force : !this.enabled;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.master.gain.setTargetAtTime(this.enabled ? 0.62 : 0.0, this.ctx.currentTime, 0.18);
    if (this.enabled) this.scheduleCreak();
    else { clearTimeout(this.creakTimer); this.stopSpeech(); }
    return this.enabled;
  }

  toggleVoice(force) {
    this.voiceEnabled = typeof force === 'boolean' ? force : !this.voiceEnabled;
    if (!this.voiceEnabled) this.stopSpeech();
    return this.voiceEnabled;
  }

  stopSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
  }

  // Cute, husky, slightly funny alien vocal warble right as Kael starts talking!
  alienChirp(mood = 'calm') {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, now = ctx.currentTime;
    const base = {
      calm: 185, amazed: 225, happy: 255, confused: 155, scared: 270, panic: 315
    }[mood] || 185;
    // Two soft breathy pitch-bending syllables with playful vibrato
    [0, 0.085].forEach((off, idx) => {
      const t = now + off;
      const o = ctx.createOscillator(), lfo = ctx.createOscillator(), lfoG = ctx.createGain();
      const filt = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = 'sawtooth';
      const f0 = idx === 0 ? base * 0.9 : base * 1.12;
      const f1 = idx === 0 ? base * 1.24 : base * (mood === 'confused' ? 0.78 : mood === 'happy' ? 1.38 : 0.96);
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f1, t + 0.075);
      lfo.frequency.value = 18; lfoG.gain.value = 14;
      lfo.connect(lfoG); lfoG.connect(o.frequency);
      filt.type = 'bandpass'; filt.frequency.value = base * 2.4; filt.Q.value = 2.6; // warm husky formant!
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.055, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);
      o.connect(filt); filt.connect(g); g.connect(this.reverb || this.master);
      o.start(t); lfo.start(t); o.stop(t + 0.11); lfo.stop(t + 0.11);
    });
  }

  speak(speaker, text, mood = 'calm') {
    if (!this.enabled || !this.voiceEnabled) return;
    if (speaker === 'KAEL') this.alienChirp(mood);
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const s = window.speechSynthesis;
      s.cancel();
      const u = new SpeechSynthesisUtterance(String(text).replace(/[—–]/g, ', '));
      const en = this.voices.filter(v => /^en/i.test(v.lang));
      const maleRe = /david|mark|guy|george|daniel|ryan|eric|andrew|christopher|james|male/i;
      const maleVoices = en.filter(v => maleRe.test(v.name));
      const otherVoices = en.filter(v => !maleRe.test(v.name));

      if (speaker === 'P2') {
        u.pitch = 0.86; u.rate = 0.96;
        if (otherVoices.length) u.voice = otherVoices[0];
        else if (en.length >= 2) u.voice = en[1];
      } else if (speaker === 'COMMS' || speaker === 'TRAFFIC') {
        u.pitch = 0.84; u.rate = 1.05;
        if (en.length >= 2) u.voice = en[1];
      } else if (speaker === 'LOG' || speaker === 'PROBE-12') {
        u.pitch = 0.70; u.rate = 0.88;
        if (en.length >= 2) u.voice = en[en.length - 1];
      } else if (speaker === 'RV-04') {
        u.pitch = 1.30; u.rate = 1.12;
        if (otherVoices.length) u.voice = otherVoices[0];
      } else {
        // Kael (P1): cute, husky, funny alien man voice (warm lower-mid pitch + bouncy emotional cadence!)
        const m = {
          calm:     [0.78, 0.94],
          amazed:   [0.88, 0.90],
          happy:    [0.92, 1.08],
          confused: [0.70, 0.82],
          scared:   [0.98, 1.12],
          panic:    [1.08, 1.24]
        }[mood] || [0.78, 0.94];
        u.pitch = m[0]; u.rate = m[1];
        if (maleVoices.length) u.voice = maleVoices[0];
        else if (en.length) u.voice = en[0];
      }
      u.volume = 0.88;
      s.speak(u);
    } catch (_) {}
  }

  // Distress SOS radio ping sound!
  sosPing() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    [740, 1040, 740].forEach((f, i) => {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      const t = now + i * 0.16;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.08, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
      o.connect(g); g.connect(this.reverb || this.master);
      o.start(t); o.stop(t + 0.35);
    });
  }

  updateContinuous({ busOn, driveOn, commsOn, throttle, signalAlign, leaking, anomalyPull, now }) {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    this.humGain.gain.setTargetAtTime(busOn ? 0.10 : 0.018, t, 0.25);
    const thr = driveOn ? Math.min(1, Math.abs(throttle)) : 0;
    this.driveGain.gain.setTargetAtTime(driveOn ? 0.035 + thr * 0.11 : 0.0, t, 0.12);
    this.driveOsc.frequency.setTargetAtTime(42 + thr * 68, t, 0.12);

    // Radio static drops as alignment sharpens; haunting prime pulse rises!
    if (commsOn) {
      const pulse = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(now * 0.0042), 3);
      const staticLvl = 0.012 + (1 - signalAlign) * 0.042;
      this.staticGain.gain.setTargetAtTime(staticLvl + anomalyPull * 0.09, t, 0.1);
      this.staticFilt.frequency.setTargetAtTime(900 + signalAlign * 1100 + Math.sin(now * 0.003) * 180, t, 0.1);
      this.sigGain.gain.setTargetAtTime(signalAlign * signalAlign * 0.095 * pulse, t, 0.08);
      this.sigOsc.frequency.setTargetAtTime(anomalyPull > 0.2 ? 196 + anomalyPull * 42 : 220, t, 0.25);
    } else {
      this.staticGain.gain.setTargetAtTime(0.0, t, 0.15);
      this.sigGain.gain.setTargetAtTime(0.0, t, 0.15);
    }
    this.leakGain.gain.setTargetAtTime(leaking ? 0.075 : 0.0, t, 0.2);
    this.anomalyGain.gain.setTargetAtTime(anomalyPull * 0.34, t, 0.15);
  }

  // Tactile physical switch click
  switchClick(on = true) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(on ? 420 : 280, now);
    o.frequency.exponentialRampToValueAtTime(on ? 190 : 120, now + 0.045);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    o.connect(g); g.connect(this.master);
    o.start(now); o.stop(now + 0.06);
  }

  // Heavy relay / reactor ignition spool-up
  engineBoot() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(38, now);
    o.frequency.exponentialRampToValueAtTime(165, now + 1.15);
    o.frequency.exponentialRampToValueAtTime(72, now + 1.9);
    const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(180, now);
    f.frequency.exponentialRampToValueAtTime(840, now + 0.9);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.12, now + 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);
    o.connect(f); f.connect(g); g.connect(this.master);
    o.start(now); o.stop(now + 2.1);
  }

  // Subtle muted submarine-style warning klaxon
  alarm(beeps = 2, urgent = false) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < beeps; i++) {
      const t = now + i * (urgent ? 0.24 : 0.36);
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(urgent ? 720 : 480, t);
      o.frequency.linearRampToValueAtTime(urgent ? 510 : 390, t + 0.16);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.connect(g); g.connect(this.reverb || this.master);
      o.start(t); o.stop(t + 0.22);
    }
  }

  // Multi-layered hull collision / rock scrape
  impact(strength = 1) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime, s = Math.min(strength, 1.4);
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(115 * s, now);
    o.frequency.exponentialRampToValueAtTime(24, now + 0.42);
    g.gain.setValueAtTime(0.42 * s, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);
    o.connect(g); g.connect(this.master); o.start(now); o.stop(now + 0.48);

    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(640, now);
    bp.frequency.exponentialRampToValueAtTime(140, now + 0.32); bp.Q.value = 1.1;
    const ng = this.ctx.createGain(); ng.gain.setValueAtTime(0.3 * s, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
    src.connect(bp); bp.connect(ng); ng.connect(this.master); src.start(now); src.stop(now + 0.38);
  }

  logChime() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    [520, 690].forEach((f, i) => {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      const t = now + i * 0.08;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.055, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      o.connect(g); g.connect(this.reverb || this.master);
      o.start(t); o.stop(t + 0.45);
    });
  }

  shuntBlast() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(48, now);
    o.frequency.exponentialRampToValueAtTime(290, now + 0.85);
    o.frequency.exponentialRampToValueAtTime(32, now + 2.4);
    const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.26, now + 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);
    o.connect(lp); lp.connect(g); g.connect(this.master); o.start(now); o.stop(now + 2.6);
  }

  // Random eerie hull groan / thermal ping inside deep space
  scheduleCreak() {
    clearTimeout(this.creakTimer);
    if (!this.enabled || !this.ctx) return;
    this.creakTimer = setTimeout(() => {
      if (this.enabled && this.ctx.state === 'running') {
        const now = this.ctx.currentTime;
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = 'triangle';
        const f = 92 + Math.random() * 88;
        o.frequency.setValueAtTime(f, now);
        o.frequency.exponentialRampToValueAtTime(f * (0.68 + Math.random() * 0.18), now + 1.4);
        const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 240;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.032, now + 0.32);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);
        o.connect(lp); lp.connect(g); g.connect(this.reverb || this.master);
        o.start(now); o.stop(now + 1.75);
      }
      this.scheduleCreak();
    }, 6500 + Math.random() * 7500);
  }
}
