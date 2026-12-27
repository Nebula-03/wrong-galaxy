// Wrong Galaxy — Chapter II Real-Time Emotional Companion AI Engine
// Dual-mode:
//  1) Live Gemini API mode (optional BYO API key stored strictly in user's own localStorage — NEVER hardcoded!)
//  2) Smart Offline Reactive Companion Brain (100% free on GitHub Pages, zero repeats, tracks mood/memory/inventory!)

const GEMINI_KEY_STORE = 'wg_gemini_key_v1';

export function getStoredGeminiKey() {
  try { return localStorage.getItem(GEMINI_KEY_STORE) || ''; } catch (_) { return ''; }
}
export function setStoredGeminiKey(k) {
  try {
    const clean = String(k || '').trim();
    if (clean) localStorage.setItem(GEMINI_KEY_STORE, clean);
    else localStorage.removeItem(GEMINI_KEY_STORE);
  } catch (_) {}
}

function pickFresh(pool, used) {
  const avail = pool.filter(line => !used.has(line));
  const src = avail.length ? avail : pool;
  const pick = src[Math.floor(Math.random() * src.length)];
  used.add(pick);
  if (used.size > 40) used.clear();
  return pick;
}

export class CompanionAI {
  constructor() {
    this.used = new Set();
    this.history = []; // last 10 turns for real-time AI continuity
    this.state = {
      playerName: 'Kael',
      stage: 'outpost',
      act: 'Act I',
      choice: '',
      fear: 20,
      trust: 45,
      discoveries: new Set(),
      inventory: new Set(),
      flashlight: false,
      lastEvent: ''
    };
  }

  updateContext(patch = {}) {
    if (patch.discoveries instanceof Set) this.state.discoveries = new Set(patch.discoveries);
    if (patch.inventory instanceof Set) this.state.inventory = new Set(patch.inventory);
    for (const [k, v] of Object.entries(patch)) {
      if (k !== 'discoveries' && k !== 'inventory') this.state[k] = v;
    }
  }

  // Reactive action banter (never stiff monologues — short, warm, human, non-repetitive!)
  react(eventId) {
    const p = this.state.playerName || 'Kael';
    const fearHigh = this.state.fear >= 60 || this.state.stage === 'finale';
    const table = {
      flashlight_on: fearHigh ? [
        { speaker: 'MUQUE', mood: 'urgent', text: "Smart move — keep that beam sweeping ahead through the smoke!" },
        { speaker: 'KAEL', mood: 'scared', text: "Okay, lights on… can't see ten feet past this ash." }
      ] : [
        { speaker: 'MUQUE', mood: 'playful', text: "Look at you, finding the good gear before I even offered." },
        { speaker: 'KAEL', mood: 'curious', text: "Nice beam. Makes this place feel a lot less creepy." }
      ],
      flashlight_off: [
        { speaker: 'MUQUE', mood: 'calm', text: "Killing the beam? Good call if you want the stars to breathe." }
      ],
      crouch: [
        { speaker: 'MUQUE', mood: 'playful', text: "Ducking already? Relax — nothing's swinging at your head in here." },
        { speaker: 'KAEL', mood: 'calm', text: "Checking the floor seams… habit from tight maintenance ducts." }
      ],
      pickup_cell: [
        { speaker: 'MUQUE', mood: 'warm', text: `Nice find, ${p}. Bring that Aux Cell straight up to the Reactor — slot it in and she'll wake right up.` },
        { speaker: 'KAEL', mood: 'happy', text: "Got a live D-He³ cell! Feels heavy… time to wake up that core." }
      ],
      pickup_rifle: [
        { speaker: 'MUQUE', mood: 'serious', text: "Hold it steady — thumb safety's on the left. Outside, aim for glowing rocks if anything blocks the path." },
        { speaker: 'KAEL', mood: 'curious', text: "Lighter than I expected. I'll keep it pointed away from anything living." }
      ],
      pickup_patch: [
        { speaker: 'MUQUE', mood: 'warm', text: "Good eye grabbing that hull patch. Handy if the canopy glass starts spider-webbing." }
      ],
      reactor_no_cell: [
        { speaker: 'MUQUE', mood: 'warm', text: `Whoa — main core's drained dry. Pop open the rear airlock door, grab a glowing Aux Cell in Bay 02, and bring it back! Or hit Bypass if you're impatient.` }
      ],
      reactor_cell_slotted: [
        { speaker: 'MUQUE', mood: 'amazed', text: "Yes! Listen to that hum — there's the real heartbeat of MQ-01." }
      ],
      rifle_shot: fearHigh ? [
        { speaker: 'KAEL', mood: 'urgent', text: "Shot out — recoil kicked hard!" },
        { speaker: 'MUQUE', mood: 'urgent', text: "Nice shot! Keep moving — don't stop under the sky!" }
      ] : [
        { speaker: 'MUQUE', mood: 'playful', text: "Careful where you point that plasma, cowboy — I just buffed the hull." },
        { speaker: 'KAEL', mood: 'happy', text: "Whoa… that pulse bolt's crisp!" }
      ],
      boulder_shatter: [
        { speaker: 'MUQUE', mood: 'amazed', text: `Clean hit, ${p}! Path's clear — push forward!` },
        { speaker: 'KAEL', mood: 'happy', text: "Boom! Shattered right through it!" }
      ],
      discovery_rv04: [
        { speaker: 'MUQUE', mood: 'amazed', text: `Still gives me chills looking at your wreck, ${p}. That secret cyan cockpit shield is the only reason you're breathing.` },
        { speaker: 'KAEL', mood: 'warm', text: "Secret emergency mod from Hoag's Object. Worth every penny I never paid for it." }
      ],
      discovery_beacon: [
        { speaker: 'MUQUE', mood: 'weak', text: "Oh… that's my mentor's old relay mast. It went silent four years ago. He left me MQ-01 and just vanished chasing the signal." },
        { speaker: 'KAEL', mood: 'warm', text: "Hey… we're gonna find out where that signal leads. Together." }
      ],
      discovery_vent: [
        { speaker: 'MUQUE', mood: 'curious', text: "Feel that heat rising? Wait… that's fresh basalt melt, not weapon fire. The crust here is cracking under impacts!" },
        { speaker: 'KAEL', mood: 'amazed', text: "So maybe nobody's shooting at us… maybe it's a whole meteor shower slamming M64!" }
      ],
      bunk_during_alarm: [
        { speaker: 'MUQUE', mood: 'urgent', text: `${p}?! Seriously, the ship's literally on fire — GET UP!` }
      ],
      meteor_near: [
        { speaker: 'MUQUE', mood: 'urgent', text: "Watch your head — fiery one dropping close! Sprint!" },
        { speaker: 'KAEL', mood: 'scared', text: "Too close! That shook right through my boots!" }
      ],
      door_walk_out: [
        { speaker: 'MUQUE', mood: 'warm', text: `There she is, ${p}. Cold air, basalt dust… and MQ-01 waiting right ahead.` }
      ],
      ramp_board: [
        { speaker: 'MUQUE', mood: 'warm', text: "Watch your step on the ramp — welcome home, co-pilot." }
      ],
      seat_launch: [
        { speaker: 'MUQUE', mood: 'urgent', text: "You made it! Strap in right beside me — taking us off this rock!" }
      ]
    };

    const options = table[eventId];
    if (!options || !options.length) return null;
    const picked = pickFresh(options.map(o => `${o.speaker}|${o.mood}|${o.text}`), this.used);
    const [speaker, mood, text] = picked.split('|');
    return { speaker, mood, text };
  }

  // Real-time player-typed chat to Muque (uses Gemini API if BYO key saved, else smart local emotional AI!)
  async chat(userText) {
    const clean = String(userText || '').trim();
    if (!clean) return null;
    this.history.push({ role: 'user', text: clean });
    if (this.history.length > 10) this.history.shift();

    const apiKey = getStoredGeminiKey();
    if (apiKey) {
      try {
        const aiReply = await this._callGemini(apiKey, clean);
        if (aiReply) {
          this.history.push({ role: 'muque', text: aiReply.text });
          return aiReply;
        }
      } catch (_) {
        // Silent graceful fallback to offline emotional brain if key invalid/offline
      }
    }

    const local = this._localReply(clean);
    this.history.push({ role: 'muque', text: local.text });
    return local;
  }

  async _callGemini(apiKey, userText) {
    const s = this.state;
    const invList = [...s.inventory].join(', ') || 'none yet';
    const discList = [...s.discoveries].join(', ') || 'none yet';
    const sys = [
      `You are Muque, a witty, grounded, emotionally real young woman alien explorer inside the sci-fi adventure game "Wrong Galaxy — Chapter II: Two Skies".`,
      `You rescued ${s.playerName} from their crashed tug RV-04 on a scorched planet inside M64 (The Evil Eye), ~580 million light-years from their home Hoag's Object.`,
      `Current scene: ${s.stage} (${s.act}). Choice attitude: ${s.choice || 'undecided'}. Inventory player carries: ${invList}. Discoveries found: ${discList}. Flashlight on: ${s.flashlight}.`,
      `Respond naturally like a real human companion — contractions, emotion, short spoken rhythm (1–2 sentences max, under 32 words). No robotic lists, no narration, no asterisks.`,
      `Reply STRICTLY as JSON: {"mood":"warm|curious|amazed|scared|urgent|playful|serious|weak","text":"your spoken reply"}`
    ].join(' ');

    const recent = this.history.slice(-6).map(m => `${m.role === 'user' ? s.playerName : 'Muque'}: ${m.text}`).join('\n');
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: sys }] },
        contents: [{ parts: [{ text: `${recent}\nMuque:` }] }],
        generationConfig: { temperature: 0.9, maxOutputTokens: 120, responseMimeType: 'application/json' }
      })
    });
    if (!res.ok) return null;
    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.text) return null;
    const allowed = ['warm', 'curious', 'amazed', 'scared', 'urgent', 'playful', 'serious', 'weak'];
    return {
      speaker: 'MUQUE',
      mood: allowed.includes(parsed.mood) ? parsed.mood : 'warm',
      text: String(parsed.text).trim(),
      liveAI: true
    };
  }

  _localReply(input) {
    const q = input.toLowerCase();
    const p = this.state.playerName || 'Kael';
    const inv = this.state.inventory;
    const disc = this.state.discoveries;

    const match = (re) => re.test(q);
    if (match(/\b(hi|hello|hey|yo|sup|morning)\b/)) {
      return { speaker: 'MUQUE', mood: 'warm', text: pickFresh([
        `Hey, ${p}. Nice finally hearing another voice out here besides the static.`,
        `Hey! Feeling steady on your feet? Tell me whenever you want to talk or check something out.`
      ], this.used) };
    }
    if (match(/scared|afraid|fear|nervous|panic|terrified/)) {
      return { speaker: 'MUQUE', mood: 'warm', text: pickFresh([
        `Honestly? Yeah, my hands shake every time that signal hits. Being scared together beats being alone, though.`,
        `I won't lie to you — I'm scared too. Just stay close to me and watch each other's backs.`
      ], this.used) };
    }
    if (match(/mentor|who built|owner|before|previous|vanish|beacon/)) {
      const bonus = disc.has('beacon') ? " Since you found his broken relay out there, you already know how much I miss him." : " There's a broken relay mast out on the basalt ridge if you wanna see where he left me.";
      return { speaker: 'MUQUE', mood: 'weak', text: `My mentor raised me out here and built MQ-01. One night the prime signal came in and he just… didn't come back.${bonus}` };
    }
    if (match(/home|hoag|earth|miss|family|return/)) {
      return { speaker: 'MUQUE', mood: 'warm', text: `Five hundred eighty million light-years is a brutal road, ${p}. I can't promise tomorrow — but I promise we'll point back toward Hoag's Object the second we find who's calling.` };
    }
    if (match(/signal|prime|alien|who is calling|caller|mystery/)) {
      return { speaker: 'MUQUE', mood: 'curious', text: `Two, three, five, seven, eleven — same rhythm across galaxies. Nobody sends primes by accident. Somebody out there *wants* to be found.` };
    }
    if (match(/meteor|asteroid|blast|attack|fire|boom|explosion|smoke/)) {
      const know = disc.has('vent') ? " Just like you saw at that steaming fissure — it's real rocks hitting the crust, not alien cannons." : " At first I swore it was an attack — wait till you inspect the hot ground cracks outside.";
      return { speaker: 'MUQUE', mood: 'urgent', text: `That sky's coming down hard!${know} Keep your sprint ready and stay off the open flats.` };
    }
    if (match(/gun|rifle|weapon|shoot|ammo|boulder/)) {
      const has = inv.has('rifle');
      return { speaker: 'MUQUE', mood: has ? 'playful' : 'serious', text: has
        ? "You've got the scout rifle right on you! Click to fire plasma bolts — it shatters glowing asteroid rocks clean."
        : "Unlock the Gear Locker near the rear door if you want the plasma scout rifle. Comes in handy outside!" };
    }
    if (match(/cell|battery|reactor|power|bay|dark/)) {
      const has = inv.has('cell');
      return { speaker: 'MUQUE', mood: 'curious', text: has
        ? "You're carrying a live Aux Cell right now! Bring it straight to [1] Reactor up front and ignite her."
        : "Check behind the rear airlock in Bay 02 — grab a glowing cyan Aux Cell off the right rack to jumpstart the Reactor." };
    }
    if (match(/light|flash|see|lamp/)) {
      return { speaker: 'MUQUE', mood: 'playful', text: "Tap [L] anytime to toggle your helmet flashlight. Lifesaver inside Bay 02 and the Act V smoke!" };
    }
    if (match(/sleep|tired|bunk|bed|rest/)) {
      return { speaker: 'MUQUE', mood: 'warm', text: "Lower bunk inside Bay 02 is clean if you need a real minute off your feet. Just don't fall asleep during an alarm!" };
    }
    if (match(/thank|sorry|friend|trust|love|like you|awesome|cool/)) {
      return { speaker: 'MUQUE', mood: 'warm', text: pickFresh([
        `Seriously, ${p} — four silent years out here, and suddenly it feels like a crew again.`,
        `Right back at you. Glad my wrecking-ball rescue actually worked out.`
      ], this.used) };
    }
    if (match(/joke|funny|laugh|smile/)) {
      return { speaker: 'MUQUE', mood: 'playful', text: "You parked your tug inside a basalt crater with a glowing shield bubble — honestly, I've seen worse valet jobs." };
    }
    if (match(/what next|help|stuck|hint|where|how/)) {
      if (this.state.stage === 'outpost') return { speaker: 'MUQUE', mood: 'warm', text: "Just walk right up to the east airlock door and step outside — I'll meet you by MQ-01!" };
      if (this.state.stage === 'exterior') return { speaker: 'MUQUE', mood: 'warm', text: "Explore the wreck, beacon, and steaming vent if you want — then walk straight up MQ-01's front ramp to board!" };
      if (this.state.stage === 'bridge') return { speaker: 'MUQUE', mood: 'curious', text: inv.has('cell') ? "Slot that Aux Cell into [1] Reactor, then check all 5 stations across the glass." : "Grab an Aux Cell in Bay 02 (rear door) for [1] Reactor, or press 1–5 to inspect the bridge!" };
      if (this.state.stage === 'explore') return { speaker: 'MUQUE', mood: 'warm', text: "Check every corner you want — then hit [F] or click [3] Helm whenever you're ready for the 5 trial flights." };
      if (this.state.stage === 'finale') return { speaker: 'MUQUE', mood: 'urgent', text: "Dodge the falling meteors, shatter glowing rocks with your rifle, and sprint straight back up MQ-01's ramp!" };
    }
    if (match(/name|who are you/)) {
      return { speaker: 'MUQUE', mood: 'playful', text: `I'm Muque — sole resident, mechanic, and part-time terrible cook of this M64 rock. Nice meeting you properly, ${p}.` };
    }

    return { speaker: 'MUQUE', mood: 'curious', text: pickFresh([
      `Huh… honestly never thought about it like that, ${p}. Stay sharp out here, okay?`,
      `I hear you. Four years talking to dead stars makes real conversation feel pretty wild.`,
      `Fair point. Ask me anything about the ship, my mentor, or that signal — I'm right here.`
    ], this.used) };
  }
}
