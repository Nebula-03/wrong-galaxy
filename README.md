# Wrong Galaxy — Chapters I & II (Playable Build)

A grounded, solitary deep-space survival mystery set inside **Hoag's Object (~600 million ly from Earth)**. Built with modular ES modules and bundled Three.js r128—runs completely offline with zero build step.

## What's Inside Chapter I
- **Pilot Pre-Flight Briefing & Trial (`Guide [H]`):** In-world 2×2 operations sheet before launching, plus a live Act I checklist (`[1] BUS → [4] COM → [W] Throttle → [F] Buoy-07`) that ticks off automatically. `[F]` prompts stay hidden until `[1:BUS]` is powered on.
- **15 s Quiet Start & Kael (P1) Monologue:** Opens in eerie silence before Kael breaks in with short, casual, emotionally voiced thoughts (husky male alien voice + mood-colored log cards).
- **Distress `beep-beep` & P2 Radio (`T:SOS`):** Once `BUS` and `COM` are on, a repeating double `beep-beep` distress call plays. Press **`T`** (or click the **physical 3D `T:SOS` button**) anytime to open the radio—it never skips you into the storm.
- **Voice Filter Decoder:** Click **`▶ FILTER & REPLAY VOICE`** **2–3 times** over gritty distorted radio static to clear P2's voice cleanly (*"Who are you? Who am I talking to? Are you an alien? I am on a mission, and maybe you can help me."*), then hit **`✓ Msg Received · Continue →`** (or `✕`/`Close`/`Esc`).
- **Storm Inside Hoag's Object (`3500 m` → Calm `200 m` → Slow Storm `400 m` → Strong Steady Storm `4100–4350 m` → Final Big Rock Crash `4400 m`):** Fly **`3500 m`** straight into the big **Hoag's Object** ring galaxy. **`3500 → 3700 m`**: slow, calm celestial clouds, drifting space objects, and occasional slow asteroids. **`3700 → 4100 m`**: slow rising storm to steer with `←`/`→`. **`4100 → 4350 m`**: strong steady storm (no wild spinning). **`4350 → 4400 m`**: one last massive boulder slams the windshield, crashing onto **P2's scorched rocky planet** under **M64 (*The Evil Eye*)** with subtle corner canopy cracks, **realistic feathered eye-blink POV**, an amber flare, rising smoke, **P2** rushing straight up to your windshield (*"Oh god, is that you? Kael? Hold on, hold on, I am coming for you!"*), and **soft, sad, dramatic space music** as Kael's eyes close.
- **Black Ring Twist (`Moat Anomaly`):** Not a story objective—steer past it! If you get pulled into its core (`< 34 m`) before reaching Hoag's Object, you **never meet P2**: all sound cuts out silently over a shaky, blinking, burning cracked cockpit screen and ends with **`YOU LOST` / `Play Again`**.
- **Windshield HUD Bracket & `[F]` Progress Bar:** Diegetic glass reticle (`◇ TAG · dist m`), off-screen edge chevrons, and widened `68–70 m` **`[F]`** sync/download interaction with animated progress bars and green **`✓`** confirmations.
- **Auto-Scaling `RDF` Radar & Off-Vector Warnings:** Dynamic range scaling, highlighted target blip with a dashed teal bearing line (`B07 → WRK → P12 → HOAG`), and **`⚠ OFF VECTOR`** radar alerts if you drift away from the heading.
- **Real 3D Interactive Cockpit (`RV-04` Survey Tug):** Animated 3D flight stick & throttle lever, 6 **clickable physical 3D breaker switches** (`1:BUS`, `2:COOL`, `3:DRV`, `4:COM`, `5:LGT`, `6:SHNT`), **3D purple `T:SOS` button**, warning dome lights (normal → red emergency → amber blackout), and **2 live canvas-rendered CRT MFDs** (`SYS` telemetry + `RDF` polar radar scope).
- **Photoreal Interactive Galaxies (`solar-system-4d` GLSL quality):** Custom star shader (hot cores + soft halos), volumetric emission nebulae, dark dust lanes, **Hoag's Object's real hidden background ring galaxy**, and a full **Interactive Galaxy Chart (`G`)** to orbit, zoom deep, and inspect landmarks (HUD elements hide cleanly while open).
- **No Waypoints / No Glowing Rings:** True 6DOF-style free flight with drift, manual RDF radio static→harmonic tuning, salvageable logs (`Buoy-07`, `Freighter Wreck`, `Probe-12`), and coolant leak & gyro drift emergencies.
- **Chapter I Arc (5 Acts):** Cold Start → Into the Empty Moat → Systems Failure → The Horizon Tear (Nebula, Meteor Shower & Storm) → Cold Silence (first contact with **P2** under the counter-rotating sky of **M64 · The Evil Eye**, setting up **Chapter II** together).

## What's Inside Chapter II: *Two Skies*
*(Locked until you clear Chapter I — survives the storm and lands on Muque's planet under M64, setting `localStorage.wg_ch1_cleared`.)*
- **Act I — Outpost & Violet Vial:** Wakes after Chapter I's blackout with a slow feathered blink inside **Muque's** dim listening outpost looking out at your smoking wrecked `RV-04` and **M64 (*The Evil Eye*)**. Drink the glowing **violet vial** (`[F]` / click) to recover and follow her outside.
- **Act II — Muque's Big Ship (`MQ-01`) & 180° Bridge Tour:** Dramatic **3D front exterior reveal** (orbit & zoom around `MQ-01` dwarfing `RV-04`), then board the spacious **180° look-around bridge** (drag, `A/D` / `←/→`, or `◀ Left · Center · Right ▶`) for a 5-station guided tour: **`[1] REACTOR`**, **`[2] SHIELDS`**, **`[3] HELM`** (live artificial-horizon CRT + animated yoke), **`[4] STAR MAP`**, and **`[5] DEEP ARRAY`**.
- **Act III — Twin Signals & Decision:** Side-by-side **`Buoy-07` vs. `M64`** prime-number signal comparator showing the **580M ly** gap from Hoag's Object and matching both waveforms (`2 · 3 · 5 · 7 · 11`) toward an unnamed distant galaxy — followed by Kael and Muque's mission decision.
- **Act IV — 5-Level Co-Pilot Flight Trials:** Guided practice flights inside `MQ-01` (`1 Lift-Off & Burn`, `2 Yaw & Pitch Trim` with center `⊕` crosshair & key hints, `3 Retro-Brake Stop`, `4 Debris Slalom`, `5 Shear Vector Lock`).
- **5-Hit Asteroid Limit, Crash & Live 3-Step Repair:** Crossing **5 hits** in Level 4 triggers a crash where **3D Muque walks over**, checks if Kael is alright, and performs **3 animated `3.2 s` repairs** on the live 3D bridge (welding sparks + fading cracks, cyan shield dome pulse, core vent/reboot) before resuming right where Kael left off.
- **Dramatic Procedural Score:** Loud, clear Web Audio soundtrack (`Dm7 → B♭maj7 → Gm → A` organ/synth chords, driving arpeggio, heartbeat war-drum pulse, soaring bell melody, compressor, gentle voice ducking) plus distinct **Muque** (female) and **Kael** (husky male) voices.
- **Interactive 3D Star Map (`[4] STAR MAP`):** Opens a dedicated 3D galaxy map linking **`Hoag's Object`** → **`M64 · Here`** → **`Unknown Spiral Galaxy`** with drag-orbit, scroll-zoom, and quick-jump buttons.
- **Visible Level 4 Asteroid Slalom:** Dedicated sunlit key + cool rim lighting, brighter rock albedo with amber proximity halos, window-eye-level lanes, and tight accurate `A/D` (`←/→`) dodging.

## Accounts, Cloud Saves & Shared Settings
- **Firebase Auth & Private Cloud Progress (`src/auth.js`, `src/firebase_config.js`, `firestore.rules`):** Email/Password, Google Sign-In, Forgot Password reset, **animated robotic eye + cyan torchlight password reveal**, **Log Out**, **Delete Account**, and **Play as Guest** fallback.
- **Dynamic Player Callsign:** Signed-in players' own usernames replace `Kael` dynamically across dialogue, speaker badges, Star Map notes, Decision cards, and ending screens (defaults to `Kael` for Guests).
- **Strict Per-User Privacy:** Firestore Security Rules restrict every player to their own `users/{uid}` save document (`request.auth.uid == userId`).
- **Shared Audio Mixer & Remappable Controls (`src/settings.js`):** Click **`Settings`** in either chapter for live **Master / Music / SFX / Voice** sliders and **14 remappable key controls** (saved locally & synced to Firebase when signed in).

## Controls
- **Flight:** `W/S` Throttle · `A/D` & `←/→` Yaw / Dodge · `↑/↓` Pitch · `Q/E` Roll · `Shift` Burn · `Space` Retro-brake · Mouse drag to steer/orbit.
- **Cockpit:** **Click 3D switches** directly on the dashboard or press **`1–6`** (`BUS`, `COOL`, `DRV`, `COM`, `LGT`, `SHNT`); click the **3D `T:SOS` button** or press **`T`**.
- **Actions:** `F` Download Log / Interact / Drink Vial · `R` Bypass Coolant Leak / Vent Heat · `T` SOS Radio (Muque) · `G` Interactive Galaxy Chart · `C` Cockpit / Exterior Tug view · `H` Pilot Guide · `Esc` Close modal · `M` Mute Audio / Music.

## Run It
Serve `c:\solar-game\wrong-galaxy` (`python -m http.server 8770`) and open http://127.0.0.1:8770/index.html (Chapter II unlocks automatically after clearing Chapter I, or via `chapter2.html`).
Live build: https://nebula-03.github.io/wrong-galaxy/
