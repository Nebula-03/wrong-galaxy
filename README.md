# Wrong Galaxy — Chapter I: *The Dead Band* (Playable Vertical Slice)

A grounded, solitary deep-space survival mystery set inside **Hoag's Object (~600 million ly from Earth)**. Built with modular ES modules and bundled Three.js r128—runs completely offline with zero build step.

## What's Inside Chapter I
- **Pilot Pre-Flight Briefing & Trial (`Guide [H]`):** In-world 2×2 operations sheet before launching, plus a live Act I checklist (`[1] BUS → [4] COM → [W] Throttle → [F] Buoy-07`) that ticks off automatically. `[F]` prompts stay hidden until `[1:BUS]` is powered on.
- **15 s Quiet Start & Kael (P1) Monologue:** Opens in eerie silence before Kael breaks in with short, casual, emotionally voiced thoughts (husky male alien voice + mood-colored log cards).
- **Distress `beep-beep` & P2 Radio (`T:SOS`):** Once `BUS` and `COM` are on, a repeating double `beep-beep` distress call plays. Press **`T`** (or click the **physical 3D `T:SOS` button**) anytime to open the radio—it never skips you into the storm.
- **Voice Filter Decoder:** Click **`▶ FILTER & REPLAY VOICE`** **2–3 times** over gritty distorted radio static to clear P2's voice cleanly (*"Who are you? Who am I talking to? Are you an alien? I am on a mission, and maybe you can help me."*), then hit **`✓ Msg Received · Continue →`** (or `✕`/`Close`/`Esc`).
- **Storm Inside Hoag's Object (`2000 m` → `+200 m` → Crash):** Fly **`2000 m`** straight into the big **Hoag's Object** ring galaxy to enter the glowing celestial clouds, **44 fast diagonal meteor streaks**, **26 dodgeable asteroids** (`←`/`→`), and building storm. **`200 m` inside**, the storm peaks (howling wind, lightning, thunder cracks, heavy shake, red hull flashes)—crashing onto **P2's scorched rocky planet** under **M64 (*The Evil Eye*)** with subtle corner canopy cracks, **realistic feathered eye-blink POV**, an amber flare, rising smoke, and **P2** rushing toward your tug before Kael blacks out.
- **Ambient Black Hole (`Moat Anomaly`):** Visible in space as an environmental tremor—passing close shakes the ship lightly, without pulling you in or diverting your path.
- **Windshield HUD Bracket & `[F]` Progress Bar:** Diegetic glass reticle (`◇ TAG · dist m`), off-screen edge chevrons, and widened `68–70 m` **`[F]`** sync/download interaction with animated progress bars and green **`✓`** confirmations.
- **Auto-Scaling `RDF` Radar & Off-Vector Warnings:** Dynamic range scaling, highlighted target blip with a dashed teal bearing line (`B07 → WRK → P12 → HOAG`), and **`⚠ OFF VECTOR`** radar alerts if you drift away from the heading.
- **Real 3D Interactive Cockpit (`RV-04` Survey Tug):** Animated 3D flight stick & throttle lever, 6 **clickable physical 3D breaker switches** (`1:BUS`, `2:COOL`, `3:DRV`, `4:COM`, `5:LGT`, `6:SHNT`), **3D purple `T:SOS` button**, warning dome lights (normal → red emergency → amber blackout), and **2 live canvas-rendered CRT MFDs** (`SYS` telemetry + `RDF` polar radar scope).
- **Photoreal Interactive Galaxies (`solar-system-4d` GLSL quality):** Custom star shader (hot cores + soft halos), volumetric emission nebulae, dark dust lanes, **Hoag's Object's real hidden background ring galaxy**, and a full **Interactive Galaxy Chart (`G`)** to orbit, zoom deep, and inspect landmarks (HUD elements hide cleanly while open).
- **No Waypoints / No Glowing Rings:** True 6DOF-style free flight with drift, manual RDF radio static→harmonic tuning, salvageable logs (`Buoy-07`, `Freighter Wreck`, `Probe-12`), and coolant leak & gyro drift emergencies.
- **Chapter I Arc (5 Acts):** Cold Start → Into the Empty Moat → Systems Failure → The Horizon Tear (Nebula, Meteor Shower & Storm) → Cold Silence (first contact with **P2** under the counter-rotating sky of **M64 · The Evil Eye**, setting up **Chapter II** together).

## Controls
- **Flight:** `W/S` Throttle · `A/D` & `←/→` Yaw / Dodge · `↑/↓` Pitch · `Q/E` Roll · `Shift` Burn · `Space` Retro-brake · Mouse drag to steer/orbit.
- **Cockpit:** **Click 3D switches** directly on the dashboard or press **`1–6`** (`BUS`, `COOL`, `DRV`, `COM`, `LGT`, `SHNT`); click the **3D `T:SOS` button** or press **`T`**.
- **Actions:** `F` Download Log / Emergency Shunt · `R` Bypass Coolant Leak · `T` SOS Radio (P2) · `G` Interactive Galaxy Chart · `C` Cockpit / Exterior Tug view · `H` Pilot Guide · `Esc` Close modal · `M` Mute Audio.

## Run It
Serve `c:\solar-game\wrong-galaxy` (`python -m http.server 8770`) and open http://127.0.0.1:8770/index.html.
Live build: https://nebula-03.github.io/wrong-galaxy/
