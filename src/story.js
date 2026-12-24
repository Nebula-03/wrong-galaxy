// Character definitions, custom SVG alien portraits, chapter cutscene beats, and comms queue.
// Story: "The Song Below Silence" — 10-chapter mission from Hoag's Object to Earth.

export const SPEAKERS = {
  narrator: {
    name: 'Chronicle',
    role: 'Mission Log',
    color: '#a8d4ff',
    glyph: '★',
    blipFreq: 260,
    svg: `<svg viewBox="0 0 48 48" width="44" height="44"><circle cx="24" cy="24" r="19" fill="none" stroke="#63d8ff" stroke-width="2.5"/><circle cx="24" cy="24" r="6" fill="#ffd280"/></svg>`
  },
  pip: {
    name: 'Pip',
    role: 'P1 · Acoustic Tinkerer from Orrin-4',
    color: '#63d8ff',
    glyph: 'P1',
    blipFreq: 520,
    svg: `<svg viewBox="0 0 48 48" width="44" height="44">
      <line x1="16" y1="12" x2="12" y2="5" stroke="#63d8ff" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="32" y1="12" x2="36" y2="5" stroke="#63d8ff" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="12" cy="5" r="2.2" fill="#a8f5ff"/><circle cx="36" cy="5" r="2.2" fill="#a8f5ff"/>
      <ellipse cx="24" cy="25" rx="14" ry="15" fill="#1e5f85" stroke="#63d8ff" stroke-width="1.8"/>
      <ellipse cx="18.5" cy="23" rx="4.2" ry="5" fill="#061420"/>
      <ellipse cx="29.5" cy="23" rx="4.2" ry="5" fill="#061420"/>
      <circle cx="19.8" cy="21.5" r="1.7" fill="#b8fbff"/><circle cx="30.8" cy="21.5" r="1.7" fill="#b8fbff"/>
      <path d="M19 32 Q24 36 29 32" fill="none" stroke="#9beeff" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  },
  korra: {
    name: 'Korra',
    role: 'P2 · Veteran Scout from M64',
    color: '#ffb469',
    glyph: 'P2',
    blipFreq: 310,
    svg: `<svg viewBox="0 0 48 48" width="44" height="44">
      <path d="M11 22 L15 11 L24 9 L33 11 L37 22 L34 36 L24 41 L14 36 Z" fill="#7d4a26" stroke="#ffb469" stroke-width="1.8"/>
      <path d="M12 20 L36 20 L34 27 L14 27 Z" fill="#1b120c" stroke="#ffd28a" stroke-width="1.5"/>
      <line x1="15" y1="23.5" x2="22" y2="23.5" stroke="#ffb469" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="26" y1="23.5" x2="33" y2="23.5" stroke="#ffb469" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M20 33 L28 33" fill="none" stroke="#ffd6a3" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  },
  vesh: {
    name: 'Vesh',
    role: 'Archivist · NGC 474 Shells',
    color: '#9ee6cf',
    glyph: 'V',
    blipFreq: 215,
    svg: `<svg viewBox="0 0 48 48" width="44" height="44">
      <circle cx="24" cy="24" r="15" fill="#1d3c44" stroke="#9ee6cf" stroke-width="1.8"/>
      <circle cx="24" cy="19" r="5" fill="#091518" stroke="#9ee6cf" stroke-width="1.4"/>
      <circle cx="24" cy="19" r="2" fill="#c8fff0"/>
      <circle cx="17" cy="28" r="2.2" fill="#82e6cc"/>
      <circle cx="31" cy="28" r="2.2" fill="#82e6cc"/>
      <path d="M15 35 Q24 38 33 35" fill="none" stroke="#9ee6cf" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`
  },
  ship: {
    name: 'Skiff OS',
    role: 'Ship Alert',
    color: '#ff6b81',
    glyph: 'OS',
    blipFreq: 740,
    svg: `<svg viewBox="0 0 48 48" width="44" height="44">
      <polygon points="24,7 41,37 7,37" fill="#3a1220" stroke="#ff6b81" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="24" y1="18" x2="24" y2="28" stroke="#ff99aa" stroke-width="3" stroke-linecap="round"/>
      <circle cx="24" cy="33" r="1.9" fill="#ff99aa"/>
    </svg>`
  }
};

// Cold-open cutscene opening Chapter 1 ("The Quiet Tide") over Orrin-4
export const INTRO_BEATS = [
  {
    speaker: 'narrator',
    title: 'CHAPTER 1 · 600 MILLION LIGHT-YEARS FROM EARTH',
    text: "Inside the impossible blue ring of Hoag's Object sits Orrin-4 — a quiet ocean world staring out across a pitch-black gap called the Empty Moat."
  },
  {
    speaker: 'pip',
    title: 'ORRIN-4 ORBIT · 02:14 LOCAL',
    text: "For three generations our oceans have hummed the same strange chord every night. Elders call it tide-noise. I recorded it — it counts in prime numbers."
  },
  {
    speaker: 'ship',
    title: 'LAUNCH SEQUENCE',
    text: "Advisory: Unauthorized departure detected. Cousin's skiff borrowed without permit. Flight manual status: UNREAD."
  },
  {
    speaker: 'pip',
    title: 'INTO THE RIM',
    text: "Three calibration rings, one quick listen past the Empty Moat, and I'm back before sunrise. Punching thrusters!"
  }
];

// Closing orbital cutscene in Chapter 10 ("The Blue Marble") over Earth
export const EARTH_BEATS = [
  {
    speaker: 'narrator',
    title: 'CHAPTER 10 · SOL SYSTEM · THIRD PLANET',
    text: "After crossing half a billion light-years of ring galaxies, dust storms, and black-hole echoes... the loud mysterious signal narrows to one fragile blue world."
  },
  {
    speaker: 'korra',
    title: 'ORBITAL APPROACH · EARTH',
    text: "No Dyson spheres. No giant fortress. Just oceans, thin clouds, and tiny radios shouting songs into the dark... hoping someone hears them."
  },
  {
    speaker: 'pip',
    title: 'THE SONG BELOW SILENCE',
    text: "Twelve years you chased it, Korra. And it sounds just like Orrin-4's tide at night. So... do we answer them?"
  }
];

export class CommsQueue {
  constructor(onShow, onClear, audio) {
    this.onShow = onShow;
    this.onClear = onClear;
    this.audio = audio;
    this.queue = [];
    this.active = null;
    this.timer = 0;
  }

  say(speaker, text, duration = 4.2, priority = false) {
    const entry = { speaker, text, duration };
    if (priority) {
      this.queue.unshift(entry);
      this.active = null;
      this.timer = 0;
    } else {
      this.queue.push(entry);
    }
  }

  clear() {
    this.queue.length = 0;
    this.active = null;
    this.timer = 0;
    if (this.audio && this.audio.stopSpeech) this.audio.stopSpeech();
    this.onClear();
  }

  update(dt) {
    if (this.active) {
      this.timer -= dt;
      if (this.timer <= 0) {
        this.active = null;
        if (!this.queue.length) this.onClear();
      }
    }
    if (!this.active && this.queue.length) {
      this.active = this.queue.shift();
      this.timer = this.active.duration;
      const sp = SPEAKERS[this.active.speaker] || SPEAKERS.ship;
      this.onShow(sp, this.active.text);
      if (this.audio) {
        if (this.audio.speakLine) this.audio.speakLine(this.active.speaker, this.active.text);
        else this.audio.voiceBlip(sp.blipFreq);
      }
    }
  }
}
