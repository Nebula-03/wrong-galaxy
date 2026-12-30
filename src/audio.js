// Grounded, scary & emotional Web Audio engine for "Wrong Galaxy — Chapter I: The Dead Band".
// - Kael (P1): casual, cute, husky, funny alien man voice + playful vocal chirp
// - P2: mysterious alien voice (distorted/garbled before decoding -> clear resonant once tuned!)
// - Real SOS transmit beeps (random wait tension), radio static->harmonic tuning,
//   howling space storm + thunder cracks, coolant hiss, alarms, and heavy crash boom!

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
    this.stormWindGain = null;
    this.stormWindFilt = null;
    this.sosBuffer = null;
    this.sosActiveNodes = [];
    this.sosStopTimer = null;
    this.sosLoading = false;
    this.creakTimer = null;
    this.volumes = { master: 1.0, music: 0.85, sfx: 0.9, voice: 0.95 };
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

    // Metallic cabin reverb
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

    // 1. Quiet reactor / cabin ventilation hum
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

    // 3. Live Radio Static
    const sSrc = ctx.createBufferSource(); sSrc.buffer = this.noiseBuf; sSrc.loop = true;
    this.staticFilt = ctx.createBiquadFilter(); this.staticFilt.type = 'bandpass'; this.staticFilt.frequency.value = 1450; this.staticFilt.Q.value = 1.6;
    this.staticGain = ctx.createGain(); this.staticGain.gain.value = 0.0;
    sSrc.connect(this.staticFilt); this.staticFilt.connect(this.staticGain); this.staticGain.connect(this.master);
    sSrc.start();

    // 4. Haunting prime-pattern pulse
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

    // 7. Howling Space Storm wind / debris roar!
    const wSrc = ctx.createBufferSource(); wSrc.buffer = this.noiseBuf; wSrc.loop = true;
    this.stormWindFilt = ctx.createBiquadFilter(); this.stormWindFilt.type = 'bandpass'; this.stormWindFilt.frequency.value = 340; this.stormWindFilt.Q.value = 2.4;
    this.stormWindGain = ctx.createGain(); this.stormWindGain.gain.value = 0.0;
    wSrc.connect(this.stormWindFilt); this.stormWindFilt.connect(this.stormWindGain); this.stormWindGain.connect(this.master);
    wSrc.start();
  }

  applyVolumes(vols = {}) {
    this.volumes = { ...this.volumes, ...vols };
    if (this.ctx && this.master && this.enabled) {
      this.master.gain.setTargetAtTime(0.75 * this.volumes.master * this.volumes.sfx, this.ctx.currentTime, 0.08);
    }
  }

  toggle(force) {
    this.init();
    if (!this.ctx) return false;
    this.enabled = typeof force === 'boolean' ? force : !this.enabled;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.master.gain.setTargetAtTime(this.enabled ? 0.75 * this.volumes.master * this.volumes.sfx : 0.0, this.ctx.currentTime, 0.18);
    if (this.enabled) this.scheduleCreak();
    else { clearTimeout(this.creakTimer); this.stopSpeech(); this.stopSosSignal(); }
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

  // Load optional custom SOS audio file (e.g. assets/sos_signal.mp3) once AudioContext exists
  async loadSosAudio(url) {
    if (!url || this.sosLoading) return false;
    this.init();
    if (!this.ctx) return false;
    this.sosLoading = true;
    try {
      const res = await fetch(url);
      if (!res.ok) return false;
      const arr = await res.arrayBuffer();
      this.sosBuffer = await this.ctx.decodeAudioData(arr);
      return true;
    } catch (_) {
      return false;
    } finally {
      this.sosLoading = false;
    }
  }

  // Immediately stop any active looping SOS radio transmission bed
  stopSosSignal() {
    clearTimeout(this.sosStopTimer);
    this.sosStopTimer = null;
    if (this.sosActiveNodes && this.sosActiveNodes.length) {
      for (const n of this.sosActiveNodes) {
        try { if (n.stop) n.stop(); if (n.disconnect) n.disconnect(); } catch (_) {}
      }
      this.sosActiveNodes = [];
    }
  }

  // Play the uploaded SOS radio sound (or faithful rapid alien-chatter pulse fallback)
  // routed through a distant deep-space radio bandpass + static + reverb chain!
  playSosSignal(duration = 6.0, clarity = 0.28) {
    if (!this.enabled || !this.ctx) return;
    this.stopSosSignal();
    const ctx = this.ctx, now = ctx.currentTime;
    const nodes = [];

    // Shared distant-radio bus: bandpass -> soft lowpass -> subtle carrier fade LFO -> cabin reverb + master
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1020 + clarity * 420, now);
    bp.Q.value = Math.max(0.8, 1.95 - clarity * 0.9);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2100 + clarity * 1600, now);

    const outG = ctx.createGain();
    const targetVol = (0.14 + (1 - clarity) * 0.09) * this.volumes.master * this.volumes.sfx;
    outG.gain.setValueAtTime(0.0001, now);
    outG.gain.linearRampToValueAtTime(targetVol, now + 0.14);
    outG.gain.setValueAtTime(targetVol * 0.85, Math.max(now + 0.2, now + duration - 0.55));
    outG.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    // Slow far-away fading wobble (AM deep-space carrier drift)
    const driftLfo = ctx.createOscillator();
    const driftGain = ctx.createGain();
    driftLfo.frequency.value = 0.9 + (1 - clarity) * 1.4;
    driftGain.gain.value = targetVol * (0.28 * (1 - clarity * 0.6));
    driftLfo.connect(driftGain);
    driftGain.connect(outG.gain);
    driftLfo.start(now); driftLfo.stop(now + duration + 0.08);
    nodes.push(driftLfo);

    bp.connect(lp); lp.connect(outG);
    outG.connect(this.master);
    if (this.reverb) outG.connect(this.reverb);

    if (this.sosBuffer) {
      // Exact user-supplied SOS audio file looped underneath P2's voice!
      const src = ctx.createBufferSource();
      src.buffer = this.sosBuffer;
      src.loop = true;
      src.connect(bp);
      src.start(now);
      src.stop(now + duration + 0.08);
      nodes.push(src);
    } else {
      // Procedural rapid chattering metallic alien telemetry pulse fallback (matches uploaded clip rhythm!)
      let cursor = 0;
      let idx = 0;
      const pattern = [1080, 1460, 1210, 1780, 1340, 1620, 1020, 1890, 1410, 1280];
      while (cursor < duration - 0.08) {
        const isGap = (idx % 14 === 13);
        const stepDur = isGap ? 0.14 : (0.046 + (idx % 3) * 0.011);
        if (!isGap) {
          const t0 = now + cursor;
          const o = ctx.createOscillator();
          const og = ctx.createGain();
          const baseF = pattern[idx % pattern.length] * (0.94 + Math.sin(idx * 1.7) * 0.08);
          o.type = idx % 4 === 0 ? 'square' : 'sawtooth';
          o.frequency.setValueAtTime(baseF, t0);
          o.frequency.exponentialRampToValueAtTime(baseF * (idx % 2 === 0 ? 1.12 : 0.88), t0 + stepDur * 0.82);
          og.gain.setValueAtTime(0.0001, t0);
          og.gain.linearRampToValueAtTime(0.26, t0 + 0.006);
          og.gain.exponentialRampToValueAtTime(0.0001, t0 + stepDur * 0.9);
          o.connect(og); og.connect(bp);
          o.start(t0); o.stop(t0 + stepDur + 0.01);
          nodes.push(o);
        }
        cursor += stepDur + 0.012;
        idx++;
      }
    }

    // Distant cosmic static hiss bed layered subtly underneath
    if (this.noiseBuf) {
      const sSrc = ctx.createBufferSource();
      sSrc.buffer = this.noiseBuf;
      sSrc.loop = true;
      const sBp = ctx.createBiquadFilter();
      sBp.type = 'bandpass';
      sBp.frequency.value = 1480;
      sBp.Q.value = 1.8;
      const sg = ctx.createGain();
      const sVol = Math.max(0.008, (1 - clarity) * 0.085) * this.volumes.master * this.volumes.sfx;
      sg.gain.setValueAtTime(0.0001, now);
      sg.gain.linearRampToValueAtTime(sVol, now + 0.12);
      sg.gain.setValueAtTime(sVol * 0.8, Math.max(now + 0.2, now + duration - 0.45));
      sg.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      sSrc.connect(sBp); sBp.connect(sg); sg.connect(this.master);
      sSrc.start(now); sSrc.stop(now + duration + 0.08);
      nodes.push(sSrc);
    }

    this.sosActiveNodes = nodes;
    this.sosStopTimer = setTimeout(() => { this.sosActiveNodes = []; this.sosStopTimer = null; }, (duration + 0.15) * 1000);
  }

  // Cute, husky, funny alien vocal chirp before Kael speaks
  alienChirp(mood = 'calm') {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, now = ctx.currentTime;
    const base = { calm: 190, curious: 222, amazed: 240, happy: 270, confused: 155, scared: 288, panic: 332 }[mood] || 190;
    [0, 0.08].forEach((off, idx) => {
      const t = now + off;
      const o = ctx.createOscillator(), lfo = ctx.createOscillator(), lfoG = ctx.createGain();
      const filt = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(idx === 0 ? base * 0.88 : base * 1.14, t);
      o.frequency.exponentialRampToValueAtTime(idx === 0 ? base * 1.28 : base * (mood === 'confused' ? 0.74 : 1.02), t + 0.072);
      lfo.frequency.value = 19; lfoG.gain.value = 15;
      lfo.connect(lfoG); lfoG.connect(o.frequency);
      filt.type = 'bandpass'; filt.frequency.value = base * 2.3; filt.Q.value = 2.6;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.052, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      o.connect(filt); filt.connect(g); g.connect(this.reverb || this.master);
      o.start(t); lfo.start(t); o.stop(t + 0.1); lfo.stop(t + 0.1);
    });
  }

  // Strange echoing alien shimmer for P2 (distorted when scrambled, warm & eerie when decoded!)
  // Continuous gritty distorted radio bed while decoding P2's voice!
  playRadioBurst(clarity = 0.25, duration = 2.6) {
    if (!this.enabled || !this.ctx || !this.noiseBuf) return;
    const ctx = this.ctx, now = ctx.currentTime;
    const src = ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass';
    bp.frequency.setValueAtTime(650 + clarity * 1400, now);
    bp.Q.value = 1.4 + clarity * 1.8;
    const ng = ctx.createGain();
    const vol = Math.max(0.012, (1 - clarity) * 0.22);
    ng.gain.setValueAtTime(0.0001, now);
    ng.gain.linearRampToValueAtTime(vol, now + 0.08);
    ng.gain.setValueAtTime(vol * 0.85, now + duration - 0.25);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(bp); bp.connect(ng); ng.connect(this.master);
    src.start(now); src.stop(now + duration + 0.05);

    // Subtle alien harmonic crackle pops when still distorted
    if (clarity < 0.9) {
      const pops = Math.max(1, Math.round((1 - clarity) * 5));
      for (let i = 0; i < pops; i++) {
        const pt = now + 0.15 + Math.random() * (duration - 0.4);
        const o = ctx.createOscillator(), og = ctx.createGain();
        o.type = 'square'; o.frequency.value = 280 + Math.random() * 980;
        og.gain.setValueAtTime(0.025 * (1 - clarity), pt);
        og.gain.exponentialRampToValueAtTime(0.0001, pt + 0.055);
        o.connect(og); og.connect(this.master);
        o.start(pt); o.stop(pt + 0.06);
      }
    }
  }

  p2AlienTone(garbled = false) {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, now = ctx.currentTime;
    const freqs = garbled ? [168, 251, 319, 134] : [146, 220];
    freqs.forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = garbled ? 'square' : 'triangle';
      const t = now + i * (garbled ? 0.07 : 0.09);
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * (garbled ? 0.62 + Math.random() * 0.8 : 1.08), t + 0.12);
      const lp = ctx.createBiquadFilter(); lp.type = 'bandpass'; lp.frequency.value = garbled ? 880 : 420;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(garbled ? 0.055 : 0.045, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o.connect(lp); lp.connect(g); g.connect(this.reverb || this.master);
      o.start(t); o.stop(t + 0.18);
    });
  }

  speak(speaker, text, mood = 'calm') {
    if (!this.enabled || !this.voiceEnabled) return;
    if (speaker === 'KAEL') this.alienChirp(mood);
    else if (speaker === 'P2') this.p2AlienTone(mood === 'garbled');
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const s = window.speechSynthesis;
      s.cancel();
      const u = new SpeechSynthesisUtterance(String(text).replace(/[—–]/g, ', ').replace(/[▓▒░▚▀█▟]/g, ''));
      const en = this.voices.filter(v => /^en/i.test(v.lang));
      const maleRe = /david|mark|guy|george|daniel|ryan|eric|andrew|christopher|james|male/i;
      const femRe = /zira|samantha|victoria|karen|aria|jenny|sonia|libby|emma|ava|maya|hazel|susan|female/i;
      const maleVoices = en.filter(v => maleRe.test(v.name));
      const femVoices = en.filter(v => femRe.test(v.name));
      const otherVoices = en.filter(v => !maleRe.test(v.name));

      if (speaker === 'MUQUE' || speaker === 'P2') {
        if (mood === 'garbled') { u.pitch = 0.62; u.rate = 0.78; }
        else if (mood === 'distant') { u.pitch = 0.76; u.rate = 0.85; }
        else if (mood === 'shocked') { u.pitch = 1.08; u.rate = 1.14; }
        else if (mood === 'warm') { u.pitch = 1.04; u.rate = 0.94; }
        else if (mood === 'serious') { u.pitch = 0.96; u.rate = 0.90; }
        else { u.pitch = 1.02; u.rate = 0.94; }
        if (femVoices.length) u.voice = femVoices[0];
        else if (otherVoices.length) u.voice = otherVoices[0];
        else if (en.length >= 2) u.voice = en[1];
      } else if (speaker === 'COMMS' || speaker === 'TRAFFIC') {
        u.pitch = 0.88; u.rate = 1.06;
        if (en.length >= 2) u.voice = en[1];
      } else if (speaker === 'LOG' || speaker === 'PROBE-12') {
        u.pitch = 0.68; u.rate = 0.88;
        if (en.length >= 2) u.voice = en[en.length - 1];
      } else if (speaker === 'RV-04') {
        u.pitch = 1.32; u.rate = 1.12;
      } else {
        // Kael (P1): casual, warm, husky, funny alien man — including weak shaky injured voice!
        const m = {
          calm:     [0.80, 0.96],
          curious:  [0.92, 0.92],
          amazed:   [0.98, 0.94],
          happy:    [1.02, 1.12],
          confused: [0.72, 0.86],
          scared:   [1.08, 1.18],
          panic:    [1.18, 1.32],
          shaky:    [0.84, 0.62]
        }[mood] || [0.80, 0.96];
        u.pitch = m[0]; u.rate = m[1];
        if (maleVoices.length) u.voice = maleVoices[0];
        else if (en.length) u.voice = en[0];
      }
      const voiceScale = mood === 'shaky' ? 0.68 : (mood === 'garbled' ? 0.56 : (mood === 'distant' ? 0.72 : 0.92));
      u.volume = Math.max(0, Math.min(1, voiceScale * this.volumes.master * this.volumes.voice));
      s.speak(u);
      // Add faint trembling breath undertone for shaky injured Kael line!
      if (mood === 'shaky' && this.ctx) {
        const now = this.ctx.currentTime;
        const bSrc = this.ctx.createBufferSource(); bSrc.buffer = this.noiseBuf;
        const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 540; bp.Q.value = 3.2;
        const lfo = this.ctx.createOscillator(), lfoG = this.ctx.createGain(), bg = this.ctx.createGain();
        lfo.frequency.value = 8.5; lfoG.gain.value = 0.032; bg.gain.value = 0.04;
        lfo.connect(lfoG); lfoG.connect(bg.gain);
        bSrc.connect(bp); bp.connect(bg); bg.connect(this.master);
        bSrc.start(now); lfo.start(now); bSrc.stop(now + 1.8); lfo.stop(now + 1.8);
      }
    } catch (_) {}
  }

  // Waiting SOS transmit beep — uses uploaded audio clip when loaded, else crisp alien chatter pulse!
  sosBeep() {
    if (!this.enabled || !this.ctx) return;
    if (this.sosBuffer) {
      this.playSosSignal(1.5, 0.32);
      return;
    }
    const now = this.ctx.currentTime;
    [1180, 1480, 1290].forEach((f, i) => {
      const t = now + i * 0.058;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = i % 2 === 0 ? 'square' : 'sawtooth'; o.frequency.value = f;
      const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1350; bp.Q.value = 1.8;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.062, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      o.connect(bp); bp.connect(g); g.connect(this.reverb || this.master);
      o.start(t); o.stop(t + 0.058);
    });
  }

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

  offVectorBeep() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(420, now); o.frequency.setValueAtTime(340, now + 0.09);
    g.gain.setValueAtTime(0.055, now); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    o.connect(g); g.connect(this.master); o.start(now); o.stop(now + 0.24);
  }

  thunderCrack() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const lp = ctxOrLp(this.ctx, now);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.45, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
    src.connect(lp); lp.connect(ng); ng.connect(this.master);
    src.start(now); src.stop(now + 1.2);
  }

  updateContinuous({ busOn, driveOn, commsOn, throttle, signalAlign, leaking, anomalyPull, stormLevel, now }) {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    this.humGain.gain.setTargetAtTime(busOn ? 0.10 : 0.018, t, 0.25);
    const thr = driveOn ? Math.min(1, Math.abs(throttle)) : 0;
    this.driveGain.gain.setTargetAtTime(driveOn ? 0.035 + thr * 0.11 : 0.0, t, 0.12);
    this.driveOsc.frequency.setTargetAtTime(42 + thr * 68, t, 0.12);

    if (commsOn) {
      const pulse = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(now * 0.0042), 3);
      const staticLvl = 0.012 + (1 - signalAlign) * 0.042;
      this.staticGain.gain.setTargetAtTime(staticLvl + anomalyPull * 0.09 + (stormLevel || 0) * 0.08, t, 0.1);
      this.staticFilt.frequency.setTargetAtTime(900 + signalAlign * 1100 + Math.sin(now * 0.003) * 180, t, 0.1);
      this.sigGain.gain.setTargetAtTime(signalAlign * signalAlign * 0.095 * pulse, t, 0.08);
      this.sigOsc.frequency.setTargetAtTime(anomalyPull > 0.2 ? 196 + anomalyPull * 42 : 220, t, 0.25);
    } else {
      this.staticGain.gain.setTargetAtTime(0.0, t, 0.15);
      this.sigGain.gain.setTargetAtTime(0.0, t, 0.15);
    }
    this.leakGain.gain.setTargetAtTime(leaking ? 0.075 : 0.0, t, 0.2);
    this.anomalyGain.gain.setTargetAtTime(anomalyPull * 0.34, t, 0.15);
    const st = stormLevel || 0;
    this.stormWindGain.gain.setTargetAtTime(st * 0.28, t, 0.18);
    this.stormWindFilt.frequency.setTargetAtTime(240 + st * 380 + Math.sin(now * 0.0028) * 160, t, 0.14);
  }

  switchClick(on = true) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(on ? 420 : 280, now);
    o.frequency.exponentialRampToValueAtTime(on ? 190 : 120, now + 0.045);
    g.gain.setValueAtTime(0.18, now); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    o.connect(g); g.connect(this.master); o.start(now); o.stop(now + 0.06);
  }

  engineBoot() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(38, now);
    o.frequency.exponentialRampToValueAtTime(165, now + 1.15); o.frequency.exponentialRampToValueAtTime(72, now + 1.9);
    const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(180, now); f.frequency.exponentialRampToValueAtTime(840, now + 0.9);
    g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(0.12, now + 0.55); g.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);
    o.connect(f); f.connect(g); g.connect(this.master); o.start(now); o.stop(now + 2.1);
  }

  alarm(beeps = 2, urgent = false) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < beeps; i++) {
      const t = now + i * (urgent ? 0.24 : 0.36);
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(urgent ? 720 : 480, t); o.frequency.linearRampToValueAtTime(urgent ? 510 : 390, t + 0.16);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.09, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.connect(g); g.connect(this.reverb || this.master); o.start(t); o.stop(t + 0.22);
    }
  }

  impact(strength = 1) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime, s = Math.min(strength, 1.5);
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(120 * s, now); o.frequency.exponentialRampToValueAtTime(22, now + 0.45);
    g.gain.setValueAtTime(0.45 * s, now); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
    o.connect(g); g.connect(this.master); o.start(now); o.stop(now + 0.5);

    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(720, now);
    bp.frequency.exponentialRampToValueAtTime(130, now + 0.36); bp.Q.value = 1.0;
    const ng = this.ctx.createGain(); ng.gain.setValueAtTime(0.36 * s, now); ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
    src.connect(bp); bp.connect(ng); ng.connect(this.master); src.start(now); src.stop(now + 0.4);
  }

  logChime() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    [520, 690].forEach((f, i) => {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      const t = now + i * 0.08;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.055, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      o.connect(g); g.connect(this.reverb || this.master); o.start(t); o.stop(t + 0.45);
    });
  }

  shuntBlast() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(48, now);
    o.frequency.exponentialRampToValueAtTime(290, now + 0.85); o.frequency.exponentialRampToValueAtTime(32, now + 2.4);
    const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600;
    g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(0.26, now + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);
    o.connect(lp); lp.connect(g); g.connect(this.master); o.start(now); o.stop(now + 2.6);
  }

  // Soft, sad, dramatic space score played as Kael's eyes close into the Chapter I ending!
  playEndingMusic() {
    this.stopEndingMusic();
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, now = ctx.currentTime;
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.linearRampToValueAtTime(0.62, now + 2.4);
    bus.connect(this.reverb || this.master);
    bus.connect(this.master);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(380, now);
    lp.frequency.exponentialRampToValueAtTime(1150, now + 8.5);
    lp.frequency.exponentialRampToValueAtTime(520, now + 22.0);
    lp.connect(bus);
    this._endNodes = [bus];
    this._endTimers = [];

    // Slow, aching, sad space chord progression: Am9 -> Fmaj7 -> Dm9 -> Em7 -> Am (loud, soft & deeply dramatic!)
    const chords = [
      { t: 0.0,  dur: 5.8, notes: [55.00, 110.00, 164.81, 196.00, 246.94] },
      { t: 4.8,  dur: 5.8, notes: [43.65, 130.81, 164.81, 220.00, 261.63] },
      { t: 9.6,  dur: 5.6, notes: [73.42, 110.00, 174.61, 220.00, 261.63] },
      { t: 14.4, dur: 5.2, notes: [41.20, 123.47, 164.81, 196.00, 246.94] },
      { t: 18.8, dur: 8.5, notes: [55.00, 110.00, 164.81, 220.00] }
    ];
    for (const ch of chords) {
      for (let i = 0; i < ch.notes.length; i++) {
        const osc = ctx.createOscillator(), g = ctx.createGain();
        // Rich pure sine bass + warm soft triangle strings (loud & full without harsh buzz!)
        osc.type = i === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(ch.notes[i], now + ch.t);
        osc.detune.setValueAtTime((i % 2 === 0 ? -4 : 4), now + ch.t);
        const peak = i === 0 ? 0.145 : 0.068;
        g.gain.setValueAtTime(0.0001, now + ch.t);
        g.gain.linearRampToValueAtTime(peak, now + ch.t + 1.8);
        g.gain.exponentialRampToValueAtTime(0.0001, now + ch.t + ch.dur);
        osc.connect(g); g.connect(lp);
        osc.start(now + ch.t); osc.stop(now + ch.t + ch.dur + 0.15);
        this._endNodes.push(osc);
      }
    }

    // Loud, soft, echoing sad felt-piano / star melody notes drifting slowly as eyes close
    const notes = [
      [0.8, 523.25], [3.2, 493.88], [5.8, 440.00], [8.6, 392.00],
      [11.0, 440.00], [13.6, 523.25], [16.2, 493.88], [19.2, 440.00], [22.0, 329.63]
    ];
    for (const [offset, freq] of notes) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      const nlp = ctx.createBiquadFilter(); nlp.type = 'lowpass'; nlp.frequency.value = 1500;
      o.type = 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, now + offset);
      g.gain.linearRampToValueAtTime(0.095, now + offset + 0.10);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 4.4);
      o.connect(nlp); nlp.connect(g); g.connect(this.reverb || this.master);
      o.start(now + offset); o.stop(now + offset + 4.6);
      this._endNodes.push(o);
    }
  }

  stopEndingMusic() {
    if (this._endTimers) { this._endTimers.forEach(clearTimeout); this._endTimers = []; }
    if (this._endNodes) {
      for (const n of this._endNodes) {
        try { if (n.stop) n.stop(); if (n.disconnect) n.disconnect(); } catch {}
      }
      this._endNodes = [];
    }
  }

  scheduleCreak() {
    clearTimeout(this.creakTimer);
    if (!this.enabled || !this.ctx) return;
    this.creakTimer = setTimeout(() => {
      if (this.enabled && this.ctx.state === 'running') {
        const now = this.ctx.currentTime;
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = 'triangle';
        const f = 92 + Math.random() * 88;
        o.frequency.setValueAtTime(f, now); o.frequency.exponentialRampToValueAtTime(f * (0.68 + Math.random() * 0.18), now + 1.4);
        const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 240;
        g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(0.032, now + 0.32); g.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);
        o.connect(lp); lp.connect(g); g.connect(this.reverb || this.master);
        o.start(now); o.stop(now + 1.75);
      }
      this.scheduleCreak();
    }, 6500 + Math.random() * 7500);
  }
}

function ctxOrLp(ctx, now) {
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(1600, now);
  lp.frequency.exponentialRampToValueAtTime(110, now + 0.9);
  return lp;
}
