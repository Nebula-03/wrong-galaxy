# Wrong Galaxy — Chapter I: *The Dead Band* (Playable Vertical Slice)

A grounded, solitary deep-space survival mystery set inside **Hoag's Object (~600 million ly from Earth)**. Built with modular ES modules and bundled Three.js r128—runs completely offline with zero build step.

## What's Inside Chapter I
- **Pilot Pre-Flight Briefing & Trial (`Guide [H]`):** In-world 2×2 operations sheet before launching, plus a live Act I checklist (`[1] BUS → [4] COM → [W] Throttle → [F] Buoy-07`) that ticks off automatically.
- **Emotional Internal Monologue & P2 Distress Radio (`T:SOS` button):** Kael (P1) talks casually to himself with a cute, husky alien voice and mood-colored log cards. Click the **physical 3D `T:SOS` button** inside the cockpit (or press **`T`**) to transmit—after a **random 2–4 tries** and **2–4.5 s of suspenseful beeping**, a distorted alien voice (**P2**) breaks through!
- **Interactive Alien Signal Decoder:** Tune **FREQUENCY** and **PHASE** on the live oscilloscope until P2's scrambled transmission locks cleanly to **100%** and warns you of a **Space Storm 200 m ahead**.
- **Off-Vector Radar Warnings, Space Storm & Crash Landing:** Flying the wrong way triggers **`⚠ OFF VECTOR`** radar warnings. Pushing `200 m` along the vector unleashes howling winds, lightning thunder cracks, heavy shake, and red hull flashes—ending in a **cracked-canopy crash onto P2's planet** where you meet P2 face-to-face to close Chapter I!
- **Live `[F]` Progress Bar & Confirmation Signs:** Approach any beacon/wreck/probe (`< 68–70 m`), press **`F`** (or click the prompt), and watch the animated download/patch/shunt bar fill to a green **`✓`** confirmation.
- **Auto-Scaling `RDF` Radar & Live Turn Cues:** Dynamic range scaling, highlighted target blip with a dashed teal bearing line, and live `TURN LEFT/RIGHT · PITCH UP/DOWN · distance` readouts inside the top HUD.
- **Real 3D Interactive Cockpit (`RV-04` Survey Tug):** Animated 3D flight stick & throttle lever, 6 **clickable physical 3D breaker switches** (`1:BUS`, `2:COOL`, `3:DRV`, `4:COM`, `5:LGT`, `6:SHNT`), warning dome lights (normal → red emergency → amber blackout), and **2 live canvas-rendered CRT MFDs** (`SYS` telemetry + `RDF` polar radar scope).
- **Photoreal Interactive Galaxies (`solar-system-4d` GLSL quality):** Custom star shader (hot cores + soft halos), volumetric emission nebulae, dark dust lanes, **Hoag's Object's real hidden background ring galaxy**, and a full **Interactive Galaxy Chart (`G`)** to orbit, zoom deep, and inspect landmarks.
- **No Waypoints / No Glowing Rings:** True 6DOF-style free flight with drift, manual RDF radio static→harmonic tuning, salvageable logs (`Buoy-07`, `Freighter Wreck`, `Probe-12`), coolant leak & gyro drift emergencies, and a **real gravitational-lensing shear anomaly**.
- **Chapter I Arc (5 Acts):** Cold Start → Into the Empty Moat → Systems Failure → The Horizon Tear → Cold Silence (stranded under the unfamiliar counter-rotating sky of **M64 · The Evil Eye**, setting up Chapter II solo survival and Chapter III first contact with P2).

## Controls
- **Flight:** `W/S` Throttle · `A/D` Yaw · `↑/↓` Pitch · `Q/E` Roll · `Shift` Burn · `Space` Retro-brake · Mouse drag to steer/orbit.
- **Cockpit:** **Click 3D switches** directly on the dashboard or press **`1–6`** (`BUS`, `COOL`, `DRV`, `COM`, `LGT`, `SHNT`).
- **Actions:** `F` Download Log / Emergency Shunt · `R` Bypass Coolant Leak · `G` Interactive Galaxy Chart · `C` Cockpit / Exterior Tug view · `H` Pilot Guide · `M` Mute Audio.

## Run It
Serve `c:\solar-game\wrong-galaxy` (`python -m http.server 8770`) and open http://127.0.0.1:8770/index.html.
