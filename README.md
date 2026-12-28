# Wrong Galaxy — Chapter I: *The Dead Band*

A grounded, solitary deep-space survival mystery set inside **Hoag's Object (~600 million ly from Earth)**. Built with zero-build offline ES modules, bundled Three.js r128, custom post-processing (`postfx.js`), procedural PBR normal/roughness maps, Web Audio, and `SpeechSynthesis`.

## Chapter I Highlights
- **Pitch-Black Space & Blinking Starfield:** True `#000000` outer-space background (`spaceScene`, `galScene`, `--bg`) paired with **2,400 circular pinpoint distant stars** (`buildDeepBlinkingStars`) where ~42% gently blink from afar — zero navy/blue sky wash.
- **Post-Processing (`postfx.js`):** Offline `EffectComposer`, `RenderPass`, `UnrealBloomPass`, ACES filmic tone mapping, soft shadows, and a procedural sci-fi PMREM environment map.
- **Sculpted PBR Cockpit (`RV-04`):** Chamfered bevel panels with normal/roughness maps, exposed braided conduit pipes, grated deck plates, switch guards, **gloved 3D pilot hands** gripping the flight stick & throttle lever (reacting live to pitch/yaw/roll and `W/S`), 6 clickable physical breaker switches (`1:BUS`–`6:SHNT`), purple 3D `T:SOS` button, **2 live canvas CRT MFDs** (`SYS` telemetry + auto-scaling `RDF` radar), and `Exterior [C]` tug camera.
- **`[F]` Gating & Upgraded PBR Landmarks:** `[F]` prompts remain hidden until `[1:BUS]` is powered on. Sculpted multi-layered **`Buoy-07` (`70 m`)**, **`Freighter Wreck` (`278 m`)**, and **`Probe-12` (`493 m`)** feature lathed parabolic dishes, solar array trusses, gold foil thermal rings, conduit pipes, PBR normal/roughness maps, and blinking nav strobes.
- **Planet Loader (`Orrin-4` + `.glb` Support):** Upgraded procedural `1024×512` `Orrin-4` (indigo oceans, turquoise reefs, ridged violet-slate continents, snowcaps, independent rotating volumetric cloud sphere, cyan Fresnel rim). Self-contained offline binary glTF 2.0 loader (`src/gltf_loader.js`) checks `assets/models.json` — drop a finished `.glb` planet model into `assets/` and configure it there with zero 404 console errors when absent.
- **Silent P1 (`KAEL`) & P2/Muque Distress Radio:** P1 stays completely silent in Chapter I. A repeating double `beep-beep` distress call plays once `BUS` + `COM` are on; press **`T`** anytime to open the 2–3 click Voice Filter Decoder (*"Who are you? Who am I talking to? Are you an alien? I am on a mission, and maybe you can help me."*). Does not skip into the storm.
- **Hubble-Accurate Hoag's Object (`34,000` stars) & Storm Flow:** Tight ancient yellow core, wide dark gap with hidden faint clusters, crisp young blue ring with 16 H-II starburst nurseries, broad faint `HI` envelope, and the **1 o'clock photobombing ring galaxy**.
  - **`3500 → 3700 m`:** Calm glide (`200 m`) with parallax 3D H-II star-nursery clusters, passing ring-star streams, drifting debris & slow asteroids.
  - **`3700 → 4100 m`:** Slow rising storm (`400 m`) with easy **4-way arrow steering (`← → ↑ ↓`)**.
  - **`4100 → 4350 m`:** Strong steady storm with **volumetric lightning flashes** illuminating the dark `NEB_DOME_FRAG` cloud walls.
  - **`4350 → 4400 m`:** Final massive asteroid (`bigRock`) slams straight into the windshield at **`4400 m`**.
- **Two Separate Endings:**
  - **M64 Crash Finale (Muque / P2):** Canonical sculpted 3D **Muque** (silver-white bob hair, 5-cross electric-blue gothic crown, starry midnight cosmic coat & lathed crimson-lined bell skirt, gold buttons, worried anime face with right-eye cross mark) sprints to a dramatic skid stop right at `z = -9.8` with torchlight & worried head tracking, calling out the player's callsign (*"Oh god, is that you? Kael? Hold on, hold on, I am coming for you!"*), backed by soft sad dramatic space music (`Am9 → Fmaj7 → Dm9 → Em7 → Am`), realistic feathered eye-blink POV that softly parts open behind `WELCOME TO THE WRONG GALAXY`, and the **`Continue to Chapter II →`** unlock button.
  - **Black Ring Death Twist (`760 m`, off-route):** Not a radar target. Pulls `< 165 m`, warns `< 108 m`, kills `< 34 m` → **dead silence**, heavy cracked burning glass, flickering fire, shaky blinking POV → **`YOU LOST` / `Play Again`**.
- **Interactive Galaxy Chart (`[G]`):** 9 inspection stops (`Full Ring`, `Golden Core`, `Deep Core`, `Empty Moat`, `Tidal Debris`, `Starburst Knots`, `Hidden Ring`, `Buoy-07`, `Black Ring`), deep scroll-zoom (`min R = 2.2`), cleanly hides all flight HUD overlays.

## Controls
- **Flight:** `W/S` Throttle · `A/D` Yaw · `← → ↑ ↓` 4-way storm steering / pitch & yaw · `Q/E` Roll · `Shift` Burn · `Space` Retro-brake · Mouse drag · DualSense Gamepad.
- **Cockpit:** Click 3D switches or press **`1–6`** (`BUS`, `COOL`, `DRV`, `COM`, `LGT`, `SHNT`); click **`T:SOS`** or press **`T`**.
- **Actions:** `F` Sync / Download · `R` Bypass Coolant Leak · `G` Galaxy Chart · `C` Cockpit / Exterior Tug · `H` Pilot Guide · `Esc` Close modal · `M` Mute Audio.

## Run It
Serve `c:\solar-game\wrong-galaxy` (e.g. `python -m http.server 8770`) and open http://127.0.0.1:8770/index.html.
Live Pages: https://nebula-03.github.io/wrong-galaxy/
