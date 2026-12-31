// Wrong Galaxy — Chapter II: "TWO SKIES"
// Exact 3-Act story:
//  - Act I: Slow waking blink inside Muque's dim outpost (wrecked RV-04 & M64 outside),
//           Muque offers a glowing violet vial -> drink [F] -> Kael recovers & follows her out.
//  - Act II: Dramatic 3D front reveal of Muque's BIG ship (MQ-01), then step inside its spacious
//            180° look-around bridge for a guided 5-step briefing & learn about the unknown life signal.
//  - Act III: Impossible reality (nowhere near Hoag's Object), side-by-side Buoy-07 vs M64
//             prime-number signal comparison, and deciding together to go find who's calling!
// Continuous procedural suspense music plays all over Chapter II.

import { Chapter2Audio } from './ch2_audio.js?v=17';
import { loadSettings, saveSettings, mountSettingsUI, DEFAULT_P1_CUSTOM } from './settings.js?v=6';
import { mountAuthUI, saveCloudProgress, getPlayerName, hasCh1Access } from './auth.js?v=6';
import { buildRealM64, buildRealHoagObject } from './galaxies.js';
import { buildOutpostScene, buildBigShipExteriorScene, buildBigBridgeScene, buildFlightTrialCourse } from './ch2_scenes.js?v=42';
import { EffectComposer, RenderPass, UnrealBloomPass, buildSciFiEnvMap, enableSoftShadows } from './postfx.js?v=2';
import { buildViewmodelRig } from './viewmodel.js?v=4';
import { createP2Inspector } from './p2_inspector.js?v=2';
import { buildP1Character, SUIT_LOADOUTS } from './p1_character.js?v=12';
import { createP1Inspector } from './p1_inspector.js?v=12';

// ---------- DOM ----------
const canvas = document.getElementById('game');
const eyelids = document.getElementById('eyelids');
const missionCard = document.getElementById('ch2-mission');
const topBar = document.getElementById('top-bar');
const actLabel = document.getElementById('act-label');
const objLine = document.getElementById('obj-line');
const logBox = document.getElementById('log-box');
const logSpeaker = document.getElementById('log-speaker');
const logTime = document.getElementById('log-time');
const logText = document.getElementById('log-text');
const ctxPrompt = document.getElementById('ctx-prompt');
const ctxLabel = document.getElementById('ctx-label');
const switchTip = document.getElementById('switch-tip');
const stepsBox = document.getElementById('ch2-steps');
const lookBar = document.getElementById('look-bar');
const ctrlHint = document.getElementById('ctrl-hint');
const cmpModal = document.getElementById('compare-modal');
const cmpBadge = document.getElementById('cmp-badge');
const cmpStatus = document.getElementById('cmp-status');
const cmpNext = document.getElementById('cmp-next');
const wfBuoy = document.getElementById('wf-buoy').getContext('2d');
const wfM64 = document.getElementById('wf-m64').getContext('2d');
const decModal = document.getElementById('decision-modal');
const endCard = document.getElementById('ch2-end');
const endLine = document.getElementById('ch2-end-line');
const smModal = document.getElementById('starmap-modal');
const smCanvas = document.getElementById('sm-canvas');
const smName = document.getElementById('sm-name');
const smDist = document.getElementById('sm-dist');
const smFact = document.getElementById('sm-fact');
const rxModal = document.getElementById('reactor-modal');
const rxCanvas = document.getElementById('rx-canvas');
const rxCtx = rxCanvas.getContext('2d');
const rxBadge = document.getElementById('rx-badge');
const rxTip = document.getElementById('rx-tip');
const rxMw = document.getElementById('rx-mw');
const rxTemp = document.getElementById('rx-temp');
const rxMag = document.getElementById('rx-mag');
const rxCool = document.getElementById('rx-cool');
const rxPower = document.getElementById('rx-power');
const rxPwrVal = document.getElementById('rx-pwr-val');
// ---------- Interactive Scout Rifle Locker & Training Range ----------
const armModal = document.getElementById('armory-modal');
const armCanvas = document.getElementById('arm-canvas');
const armCtx = armCanvas.getContext('2d');
const armBadge = document.getElementById('arm-badge');
const armTip = document.getElementById('arm-tip');
const armAmmoEl = document.getElementById('arm-ammo');
const armSafeEl = document.getElementById('arm-safe');
const armHitsEl = document.getElementById('arm-hits');
const armStateEl = document.getElementById('arm-state');
const fpsReticle = document.getElementById('fps-reticle');
const fpsRetCue = document.getElementById('fps-ret-cue');
const aimPointEl = document.getElementById('aim-point');
const invBar = document.getElementById('inv-bar');
const invCellEl = document.getElementById('inv-cell');
const invRifleEl = document.getElementById('inv-rifle');
const invLightEl = document.getElementById('inv-light');
const invPatchEl = document.getElementById('inv-patch');
const discBadge = document.getElementById('disc-badge');
const muzzleFlashEl = document.getElementById('muzzle-flash');
const btnMouseLook = document.getElementById('btn-mouselook');
const mimicHud = document.getElementById('mimic-hud');
const mimicDistEl = document.getElementById('mimic-dist');
const mimicWave = document.getElementById('mimic-wave');
const mimicWaveCtx = mimicWave ? mimicWave.getContext('2d') : null;
const mimicArrow = document.getElementById('mimic-arrow');
const mimicStrength = document.getElementById('mimic-strength');
const ms1El = document.getElementById('ms-1');
const ms2El = document.getElementById('ms-2');
const ms3El = document.getElementById('ms-3');
let armOpen = false;
const arm = { unlocked: false, loaded: false, safetyOff: false, ammo: 0, hits: 0, passed: false, ax: 210, ay: 110, tx: 210, ty: 110, flash: 0, hitMsg: '' };
function syncArmUI() {
  document.getElementById('arm-unlock').classList.toggle('on', arm.unlocked);
  if (arm.unlocked && !inventory.has('rifle')) {
    inventory.add('rifle');
    audio.pickupItem();
    syncInvUI();
  }
  document.getElementById('arm-unlock-st').textContent = arm.unlocked ? 'RELEASED' : 'LOCKED';
  const loadBtn = document.getElementById('arm-load');
  loadBtn.disabled = !arm.unlocked;
  loadBtn.classList.toggle('on', arm.loaded);
  document.getElementById('arm-load-st').textContent = arm.loaded ? `${arm.ammo}/8 LOADED` : 'EMPTY';
  const safeBtn = document.getElementById('arm-safety');
  safeBtn.disabled = !arm.loaded;
  safeBtn.classList.toggle('on', arm.safetyOff);
  safeBtn.classList.toggle('rx-ign', arm.safetyOff);
  document.getElementById('arm-safety-st').textContent = arm.safetyOff ? 'ARMED' : 'SAFE';
  document.getElementById('arm-reload').disabled = !arm.unlocked;
  armAmmoEl.textContent = `${arm.ammo} / 8`;
  armSafeEl.textContent = arm.safetyOff ? 'OFF' : 'ON';
  armHitsEl.textContent = `${Math.min(arm.hits, 3)} / 3`;
  armStateEl.textContent = arm.passed ? 'QUALIFIED' : (arm.safetyOff ? 'LIVE FIRE' : (arm.unlocked ? 'READY' : 'STOWED'));
  armBadge.textContent = arm.passed ? 'QUALIFIED' : (arm.safetyOff ? 'ARMED' : (arm.unlocked ? 'UNLOCKED' : 'LOCKED'));
  armBadge.style.color = arm.passed ? '#62f5c8' : (arm.safetyOff ? '#ffb469' : '#9cf5da');
  armBadge.style.borderColor = arm.passed ? '#62f5c8' : (arm.safetyOff ? '#ffb469' : 'rgba(98,245,200,0.4)');
}
function clearTooltip() {
  hoveredItem = null;
  if (switchTip) switchTip.classList.add('hidden');
  if (canvas) canvas.style.cursor = 'grab';
}
function openArmoryPanel() {
  clearTooltip();
  armOpen = true;
  armModal.classList.remove('hidden');
  syncArmUI();
  audio.consoleClick(640);
}
function closeArmoryPanel() {
  armOpen = false;
  armModal.classList.add('hidden');
  audio.consoleClick(580);
}
document.getElementById('arm-close').addEventListener('click', closeArmoryPanel);
document.getElementById('arm-unlock').addEventListener('click', () => {
  arm.unlocked = !arm.unlocked;
  if (!arm.unlocked) { arm.safetyOff = false; arm.loaded = false; arm.ammo = 0; }
  bridge.setLockerOpen(arm.unlocked);
  audio.lockerOpen(arm.unlocked);
  armTip.textContent = arm.unlocked ? 'Clamp released! Step 2: Click LOAD PLASMA CELL.' : 'Rifle clamped & stowed safely.';
  syncArmUI();
});
document.getElementById('arm-load').addEventListener('click', () => {
  if (!arm.unlocked) return;
  arm.loaded = true; arm.ammo = 8;
  audio.cellLoad();
  armTip.textContent = 'Plasma cell snapped in (8 charges). Step 3: Click SAFETY SWITCH to arm!';
  syncArmUI();
});
document.getElementById('arm-reload').addEventListener('click', () => {
  if (!arm.unlocked) return;
  arm.loaded = true; arm.ammo = 8;
  audio.cellLoad();
  armTip.textContent = 'Fresh capacitor cell loaded (8 / 8).';
  syncArmUI();
});
document.getElementById('arm-safety').addEventListener('click', () => {
  if (!arm.loaded) return;
  arm.safetyOff = !arm.safetyOff;
  audio.consoleClick(arm.safetyOff ? 860 : 460);
  armTip.textContent = arm.safetyOff ? 'Safety OFF! Aim at the moving holographic ring & click to fire 3 shots.' : 'Safety engaged — weapon safe.';
  syncArmUI();
});
armCanvas.addEventListener('pointermove', e => {
  const r = armCanvas.getBoundingClientRect();
  arm.ax = (e.clientX - r.left) * (armCanvas.width / r.width);
  arm.ay = (e.clientY - r.top) * (armCanvas.height / r.height);
});
armCanvas.addEventListener('pointerdown', () => {
  if (!arm.safetyOff) { armTip.textContent = !arm.unlocked ? 'Unlock Step 1 first!' : (!arm.loaded ? 'Load Plasma Cell (Step 2) first!' : 'Switch Safety OFF (Step 3) before firing!'); audio.consoleClick(320); return; }
  if (arm.ammo <= 0) { armTip.textContent = 'Cell empty! Click RELOAD to snap in a fresh cell.'; audio.consoleClick(300); return; }
  arm.ammo--;
  arm.flash = 1.0;
  audio.plasmaShot();
  const dist = Math.hypot(arm.ax - arm.tx, arm.ay - arm.ty);
  if (dist < 32) {
    arm.hits++;
    arm.hitMsg = 'DIRECT HIT!';
    audio.chime(980, 0.22);
    if (arm.hits === 3 && !arm.passed) {
      arm.passed = true;
      audio.levelPass();
      armTip.textContent = 'QUALIFIED 3/3! Click SAFETY SWITCH to stow safe when ready.';
    } else if (!arm.passed) {
      armTip.textContent = `Hit! ${arm.hits} / 3 — keep tracking the holo-target.`;
    }
  } else {
    arm.hitMsg = 'MISS';
    armTip.textContent = 'Missed the ring — lead your crosshair slightly and fire again!';
  }
  syncArmUI();
});
function drawArmoryRange(dt, t) {
  if (!armOpen) return;
  arm.flash = Math.max(0, arm.flash - dt * 5.2);
  arm.tx = 210 + Math.sin(t * 1.15) * 118;
  arm.ty = 110 + Math.sin(t * 2.05) * 44;
  const c = armCtx, W = 420, H = 220;
  c.fillStyle = arm.flash > 0.2 ? '#0e242a' : '#040910';
  c.fillRect(0, 0, W, H);
  // Subtle holo-range grid
  c.strokeStyle = 'rgba(72,226,198,0.12)'; c.lineWidth = 1;
  for (let x = 0; x < W; x += 35) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  for (let y = 0; y < H; y += 35) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  // Moving holographic range target ring
  c.strokeStyle = arm.safetyOff ? '#ffb469' : '#3a6672'; c.lineWidth = 2.6;
  c.beginPath(); c.arc(arm.tx, arm.ty, 30, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.arc(arm.tx, arm.ty, 16, 0, Math.PI * 2); c.stroke();
  c.fillStyle = arm.safetyOff ? '#ff6f58' : '#2a4a54';
  c.beginPath(); c.arc(arm.tx, arm.ty, 5.5, 0, Math.PI * 2); c.fill();
  // Crosshair reticle
  c.strokeStyle = arm.safetyOff ? '#62f5c8' : 'rgba(180,200,215,0.45)'; c.lineWidth = 1.8;
  c.beginPath(); c.arc(arm.ax, arm.ay, 12, 0, Math.PI * 2);
  c.moveTo(arm.ax - 19, arm.ay); c.lineTo(arm.ax - 6, arm.ay);
  c.moveTo(arm.ax + 6, arm.ay); c.lineTo(arm.ax + 19, arm.ay);
  c.moveTo(arm.ax, arm.ay - 19); c.lineTo(arm.ax, arm.ay - 6);
  c.moveTo(arm.ax, arm.ay + 6); c.lineTo(arm.ax, arm.ay + 19); c.stroke();
  if (arm.flash > 0.15) {
    c.fillStyle = arm.hitMsg === 'DIRECT HIT!' ? '#62f5c8' : '#ff846b';
    c.font = 'bold 13px monospace'; c.textAlign = 'center';
    c.fillText(arm.hitMsg, 210, 26); c.textAlign = 'left';
  }
  c.fillStyle = 'rgba(180,210,226,0.72)'; c.font = '10px monospace';
  c.fillText(arm.safetyOff ? 'HOLO RANGE · ACTIVE' : 'RANGE LOCKED — COMPLETE STEPS 1–3', 12, H - 10);
}
let rxOpen = false;
const rx = { fuel: false, field: false, pump: false, online: false, targetPwr: 65, temp: 290, mw: 0, phase: 0 };
function syncRxUI() {
  document.getElementById('rx-fuel').classList.toggle('on', rx.fuel);
  document.getElementById('rx-fuel-st').textContent = rx.fuel ? 'OPEN' : 'CLOSED';
  document.getElementById('rx-field').classList.toggle('on', rx.field);
  document.getElementById('rx-field-st').textContent = rx.field ? 'LOCKED' : 'OFFLINE';
  document.getElementById('rx-pump').classList.toggle('on', rx.pump);
  document.getElementById('rx-pump-st').textContent = rx.pump ? 'FLOWING' : 'IDLE';
  document.getElementById('rx-ignite').classList.toggle('on', rx.online);
  document.getElementById('rx-ign-st').textContent = rx.online ? 'ONLINE · SCRAM' : 'IGNITE';
  rxMag.textContent = rx.field ? 'LOCKED' : 'OFF';
  rxCool.textContent = rx.pump ? 'FLOW' : 'IDLE';
  rxPwrVal.textContent = `${rx.targetPwr}%`;
  const overheat = rx.temp > 1050;
  rxBadge.textContent = rx.online ? (overheat ? 'OVERHEAT' : 'ONLINE') : 'COLD';
  rxBadge.style.color = overheat ? '#ff6b6b' : (rx.online ? '#62f5c8' : '#ffb469');
  rxBadge.style.borderColor = overheat ? '#ff6b6b' : (rx.online ? '#62f5c8' : 'rgba(255,180,105,0.4)');
}
function openReactorPanel() {
  clearTooltip();
  rxOpen = true;
  rxModal.classList.remove('hidden');
  syncRxUI();
  audio.consoleClick(640);
}
function closeReactorPanel() {
  rxOpen = false;
  rxModal.classList.add('hidden');
  audio.consoleClick(580);
}
document.getElementById('rx-close').addEventListener('click', closeReactorPanel);
document.getElementById('rx-fuel').addEventListener('click', () => {
  rx.fuel = !rx.fuel;
  if (!rx.fuel && rx.online) { rx.online = false; bridge.setPowerLevel(false); }
  audio.consoleClick(rx.fuel ? 720 : 480);
  rxTip.textContent = rx.fuel ? 'D-He³ fuel valve open. Next: Lock Magnetic Containment (Step 2).' : 'Fuel valve closed — reactor cannot ignite without fuel.';
  syncRxUI();
});
document.getElementById('rx-field').addEventListener('click', () => {
  rx.field = !rx.field;
  if (!rx.field && rx.online) { rx.online = false; bridge.setPowerLevel(false); rxTip.textContent = 'Containment dropped — emergency SCRAM engaged to protect hull!'; }
  else rxTip.textContent = rx.field ? 'Magnetic torus locked! Next: Start Coolant Pump (Step 3).' : 'Magnetic field offline.';
  audio.stationLock(rx.field ? 1 : 0);
  syncRxUI();
});
document.getElementById('rx-pump').addEventListener('click', () => {
  rx.pump = !rx.pump;
  audio.airFlow(rx.pump);
  rxTip.textContent = rx.pump ? 'Coolant pumps flowing! Core heat stays controlled.' : 'Warning: Coolant off — core temperature will climb while online!';
  syncRxUI();
});
document.getElementById('rx-ignite').addEventListener('click', () => {
  if (rx.online) {
    rx.online = false;
    bridge.setPowerLevel(false);
    audio.doorOpen(true);
    rxTip.textContent = 'Reactor SCRAMMED cleanly — MQ-01 dropped to dim battery backup.';
  } else if (!rx.fuel || !rx.field) {
    audio.rockHit();
    rxTip.textContent = !rx.fuel ? 'Cannot ignite: Open Step 1 (FUEL VALVE) first!' : 'Cannot ignite: Engage Step 2 (MAG CONTAINMENT) first!';
  } else {
    rx.online = true;
    bridge.setPowerLevel(true);
    audio.stationLock(2);
    if (!cellSlotted) {
      cellSlotted = true;
      syncInvUI();
    }
    rxTip.textContent = rx.pump ? 'Reactor ONLINE! Adjust output throttle anytime — keep Temp below 1050 K.' : 'Reactor ONLINE without coolant! Turn on Step 3 (COOLANT PUMP) fast!';
    if (!doneStations.has('reactor')) {
      doneStations.add('reactor');
      bridge.markDone('reactor');
      updateStepUI();
      objLine.textContent = STATION_INFO.reactor.act;
    }
  }
  syncRxUI();
});
rxPower.addEventListener('input', () => {
  rx.targetPwr = parseInt(rxPower.value, 10) || 65;
  syncRxUI();
});
document.getElementById('rx-vent').addEventListener('click', () => {
  rx.temp = Math.max(290, rx.temp - 280);
  audio.ventCool();
  rxTip.textContent = 'Emergency heat vented! Core temperature dropping.';
  syncRxUI();
});
function drawReactorSchematic(dt, t) {
  rx.phase += dt * (rx.field ? (rx.online ? 2.4 + rx.targetPwr * 0.03 : 1.1) : 0.15);
  const targetMw = rx.online ? rx.targetPwr * 1.2 : 0;
  rx.mw += (targetMw - rx.mw) * Math.min(1, dt * 3);
  const heatTarget = rx.online ? (rx.pump ? 440 + rx.targetPwr * 4.4 : 1380) : 290;
  rx.temp += (heatTarget - rx.temp) * Math.min(1, dt * (rx.online && !rx.pump ? 0.35 : 0.6));
  if (rxOpen) {
    rxMw.textContent = Math.round(rx.mw);
    rxTemp.textContent = Math.round(rx.temp);
    rxTemp.style.color = rx.temp > 1050 ? '#ff6b6b' : (rx.temp > 820 ? '#ffb469' : '#62f5c8');
    const c = rxCtx, W = 420, H = 220;
    c.fillStyle = '#040910'; c.fillRect(0, 0, W, H);
    // Coolant loop pipe (left/bottom -> core -> right)
    c.strokeStyle = rx.pump ? '#4cc8ff' : '#24303e';
    c.lineWidth = 5;
    c.strokeRect(36, 46, 348, 128);
    if (rx.pump) {
      c.strokeStyle = '#a8e8ff'; c.lineWidth = 2; c.setLineDash([12, 16]); c.lineDashOffset = -t * 58;
      c.strokeRect(36, 46, 348, 128); c.setLineDash([]);
    }
    // 3 Output Bus Lines on right edge
    ['LIFE', 'SHLD', 'THRS'].forEach((lbl, i) => {
      const y = 68 + i * 42;
      c.strokeStyle = rx.online ? '#62f5c8' : '#263240'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(272, 110); c.lineTo(355, y); c.stroke();
      c.fillStyle = rx.online ? '#9effe0' : '#6a7f94'; c.font = 'bold 10px monospace'; c.fillText(lbl, 358, y + 4);
    });
    // Fuel feed pipe on left
    c.strokeStyle = rx.fuel ? '#ffb469' : '#2a3340'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(20, 110); c.lineTo(148, 110); c.stroke();
    c.fillStyle = rx.fuel ? '#ffd28a' : '#6a7f94'; c.font = 'bold 10px monospace'; c.fillText('FUEL', 44, 102);
    // Magnetic Containment Torus Ring
    const hot = rx.temp > 1050;
    c.save(); c.translate(210, 110);
    c.strokeStyle = rx.field ? (hot ? '#ff5f5f' : '#62d8ff') : '#2c3a48';
    c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 56, 0, Math.PI * 2); c.stroke();
    if (rx.field) {
      c.strokeStyle = hot ? '#ffb4a0' : '#b8f0ff'; c.lineWidth = 2.5;
      c.setLineDash([16, 14]); c.rotate(rx.phase);
      c.beginPath(); c.arc(0, 0, 56, 0, Math.PI * 2); c.stroke();
      c.setLineDash([]);
    }
    // Plasma Core glow
    const rad = rx.online ? 30 + Math.sin(t * 9) * 3 : (rx.fuel ? 14 : 6);
    const pg = c.createRadialGradient(0, 0, 2, 0, 0, rad + 12);
    if (rx.online) {
      pg.addColorStop(0, '#ffffff');
      pg.addColorStop(0.45, hot ? '#ff6248' : '#7efce8');
      pg.addColorStop(1, 'rgba(0,0,0,0)');
    } else if (rx.fuel) {
      pg.addColorStop(0, '#ffb469'); pg.addColorStop(1, 'rgba(0,0,0,0)');
    } else {
      pg.addColorStop(0, '#2a3444'); pg.addColorStop(1, 'rgba(0,0,0,0)');
    }
    c.fillStyle = pg; c.beginPath(); c.arc(0, 0, rad + 12, 0, Math.PI * 2); c.fill();
    c.restore();
    c.fillStyle = '#d4e4f4'; c.font = 'bold 11px monospace';
    c.fillText('COOLANT LOOP', 48, 36);
    c.fillText(rx.online ? (hot ? '⚠ OVERHEAT — VENT OR COOL!' : 'FUSION STABLE') : 'CORE STANDBY', 142, 200);
  }
}
const trialHud = document.getElementById('trial-hud');
const flightBar = document.getElementById('flight-bar');
const aimReticle = document.getElementById('aim-reticle');
const flightTarget = document.getElementById('flight-target');
const ftMark = document.getElementById('ft-mark');
const ftTxt = document.getElementById('ft-txt');
const fbSpd = document.getElementById('fb-spd');
const fbShd = document.getElementById('fb-shd');
const fbHeat = document.getElementById('fb-heat');
const fbHitsWrap = document.getElementById('fb-hits-wrap');
const fbHits = document.getElementById('fb-hits');
const fbLvl = document.getElementById('fb-lvl');
const fbGoal = document.getElementById('fb-goal');
const fbProg = document.getElementById('fb-prog');
const hurtEl = document.getElementById('hurt-vignette');
const crackEl = document.getElementById('crack-overlay');
const repairModal = document.getElementById('repair-modal');
const repBadge = document.getElementById('rep-badge');
const repHint = document.getElementById('rep-hint');
const repResume = document.getElementById('rep-resume');

// ---------- Renderer & Scenes (Performance-tuned EffectComposer + half-res Bloom + lightweight shadows!) ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
enableSoftShadows(renderer);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x03050b);
const sciFiEnv = buildSciFiEnvMap(renderer, 1.0);
if (sciFiEnv) scene.environment = sciFiEnv;

const camera = new THREE.PerspectiveCamera(64, 1, 0.05, 3200);
camera.rotation.order = 'YXZ';

// First-person foreground viewmodel rig (Scout Rifle, Violet Vial, Aux Cell, Hull Patch!)
const viewmodel = buildViewmodelRig();
camera.add(viewmodel.root);

// EffectComposer + RenderPass + tuned 3-mip UnrealBloomPass (3x faster, crisp CRT & thruster glow!)
const ch2Composer = new EffectComposer(renderer);
ch2Composer.setPixelRatio(1);
ch2Composer.addPass(new RenderPass(scene, camera));
const ch2Bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.34, 0.40, 0.78);
ch2Bloom.exposure = 1.06;
ch2Composer.addPass(ch2Bloom);
window.__wgPostfx = { bloom: ch2Bloom, composer: ch2Composer, shadows: renderer.shadowMap.enabled };

let vmLookDX = 0, vmLookDY = 0, camDipY = 0, vmDrinkT = 0;
let fpsAccum = 0, fpsFrames = 0, lowFpsAccum = 0, mimicHudTick = 0, aimCheckTick = 0;
function applySoftShadowsToGroup(grp, isExterior = false) {
  let keySet = false;
  grp.traverse(o => {
    if (o.isMesh && o.material && o.material.isMeshStandardMaterial && !o.material.transparent) {
      // Skip shadow-casting on massive/distant exterior meshes & tiny greebles for huge FPS gains!
      o.castShadow = !isExterior && Boolean(o.geometry?.boundingSphere?.radius >= 0.75 && o.geometry.boundingSphere.radius <= 12);
      o.receiveShadow = !isExterior;
    } else if (!keySet && (o.isDirectionalLight || o.isPointLight) && o.intensity >= 0.6) {
      enableSoftShadows(renderer, [o]);
      keySet = true;
    }
  });
}
// Real 3D Helmet Flashlight attached to camera (toggle anytime with [L]!)
const flashlight = new THREE.SpotLight(0xeef6ff, 0, 38, Math.PI / 5.4, 0.45, 1.3);
flashlight.position.set(0.18, -0.14, 0);
const flTarget = new THREE.Object3D();
flTarget.position.set(0, -0.04, -10);
camera.add(flashlight, flTarget);
flashlight.target = flTarget;
scene.add(camera);

// ---------- Phase 1-3 Adventure State: Inventory, Discoveries & Choice Mods ----------
const inventory = new Set();     // 'cell' | 'rifle' | 'patch'
const discoveries = new Set();   // 'rv04' | 'beacon' | 'vent'
let cellSlotted = false, rifleEquipped = false, isAiming = false, flashlightOn = false, isCrouching = false, crouchY = 0;
let ptrLocked = false, chosenMod = '', rifleCooldown = 0, muzzleT = 0;

function syncInvUI() {
  if (!invBar) return;
  invCellEl.className = 'inv-slot' + (cellSlotted ? ' on' : (inventory.has('cell') ? ' has' : ''));
  invCellEl.textContent = cellSlotted ? '⚡ Slotted' : (inventory.has('cell') ? '⚡ Cell' : '⚡ —');
  invRifleEl.className = 'inv-slot' + (rifleEquipped ? ' armed' : (inventory.has('rifle') ? ' has' : ''));
  invRifleEl.textContent = rifleEquipped ? '⌖ Armed' : (inventory.has('rifle') ? '⌖ Rifle' : '⌖ —');
  invLightEl.className = 'inv-slot' + (flashlightOn ? ' on' : ' has');
  invPatchEl.className = 'inv-slot' + (inventory.has('patch') ? ' has' : '');
  invPatchEl.textContent = inventory.has('patch') ? '✚ Patch' : '✚ —';
  discBadge.textContent = `Logs ${discoveries.size}/3${chosenMod ? ' · ' + chosenMod : ''}`;
}

function toggleFlashlight() {
  flashlightOn = !flashlightOn;
  flashlight.intensity = flashlightOn ? 3.2 : 0;
  audio.flashlightClick(flashlightOn);
  syncInvUI();
}

function toggleAim(force = null) {
  if (!rifleEquipped || !inventory.has('rifle') || !shipExt.grp.visible) {
    isAiming = false;
    aimPointEl?.classList.add('hidden');
    return false;
  }
  const next = typeof force === 'boolean' ? force : !isAiming;
  isAiming = next;
  aimPointEl?.classList.toggle('hidden', !isAiming);
  fpsReticle?.classList.toggle('hidden', isAiming);
  audio.consoleClick(isAiming ? 980 : 540);
  return isAiming;
}

function toggleRifleEquip() {
  if (!inventory.has('rifle')) {
    objLine.textContent = 'Unlock the Gear Locker near the rear door to grab a scout rifle.';
    return;
  }
  rifleEquipped = !rifleEquipped;
  if (!rifleEquipped) toggleAim(false);
  fpsReticle?.classList.toggle('rifle', rifleEquipped);
  audio.consoleClick(rifleEquipped ? 880 : 440);
  syncInvUI();
}

function fireEquippedRifle() {
  if (!rifleEquipped || !inventory.has('rifle') || rifleCooldown > 0) return false;
  rifleCooldown = 0.24;
  muzzleT = 0.075;
  if (muzzleFlashEl) muzzleFlashEl.classList.remove('hidden');
  audio.plasmaShot();
  viewmodel.triggerRecoil(isAiming ? 0.65 : 1.0);
  camDipY = Math.min(camDipY, isAiming ? -0.015 : -0.025);
  bridgePitch += isAiming ? 0.014 : 0.024; extPitch += isAiming ? 0.014 : 0.024;
  // Center raycast hits shatterable boulders AND incoming falling asteroids!
  ndc.set(0, 0);
  raycaster.setFromCamera(ndc, camera);
  if (shipExt.grp.visible) {
    const dir = raycaster.ray.direction.clone().normalize();
    const boltOrig = camera.position.clone().addScaledVector(dir, 0.55);
    boltOrig.y -= isAiming ? 0.08 : 0.14;
    shipExt.spawnPlayerBolt?.(boltOrig, dir);
    if (shipExt.hazardRocks) {
      const hits = raycaster.intersectObjects(shipExt.hazardRocks.filter(r => r.visible), false);
      if (hits.length) {
        shipExt.shatterRock(hits[0].object);
        audio.boulderShatter();
        finaleShake = Math.max(finaleShake, 0.28);
        return true;
      }
    }
    if (shipExt.shootAsteroid?.(raycaster)) {
      audio.boulderShatter();
      finaleShake = Math.max(finaleShake, 0.35);
      return true;
    }
  }
  return true;
}

btnMouseLook?.addEventListener('click', () => {
  if (document.pointerLockElement === canvas) document.exitPointerLock();
  else canvas.requestPointerLock?.();
});
document.addEventListener('pointerlockchange', () => {
  ptrLocked = document.pointerLockElement === canvas;
  btnMouseLook?.classList.toggle('on', ptrLocked);
  if (btnMouseLook) btnMouseLook.textContent = ptrLocked ? 'FPS Lock ON' : 'Mouse Look';
});
invLightEl?.addEventListener('click', toggleFlashlight);
invRifleEl?.addEventListener('click', toggleRifleEquip);
invCellEl?.addEventListener('click', () => {
  if (inventory.has('cell')) objLine.textContent = 'Carrying Aux Energy Cell — slot into [1] Reactor Core.';
  else if (cellSlotted) objLine.textContent = 'Aux Energy Cell locked into Reactor Core.';
  else objLine.textContent = 'Aux Energy Cell sits behind the rear door in Bay 02.';
});
invPatchEl?.addEventListener('click', () => {
  if (inventory.has('patch')) objLine.textContent = 'Hull Patch Kit stowed for canopy repairs.';
  else objLine.textContent = 'Spare Hull Patch Kit sits on the Bay 02 supply crate.';
});

// ---------- Dedicated Interactive 3D Star Map Scene ([4] STAR MAP) ----------
const smRenderer = new THREE.WebGLRenderer({ canvas: smCanvas, antialias: false, powerPreference: 'high-performance' });
smRenderer.setPixelRatio(1);
smRenderer.outputEncoding = THREE.sRGBEncoding;
smRenderer.toneMapping = THREE.ACESFilmicToneMapping;
smRenderer.toneMappingExposure = 1.1;

const smScene = new THREE.Scene();
smScene.background = new THREE.Color(0x02040a);
const smCam = new THREE.PerspectiveCamera(48, 1, 0.1, 500);
const smHoag = buildRealHoagObject(10000);
smHoag.grp.scale.setScalar(0.55);
smHoag.grp.position.set(-22, 0, 0);
smHoag.grp.rotation.set(0.55, 0.2, 0);
const smM64 = buildRealM64(9000);
smM64.grp.scale.setScalar(0.45);
smM64.grp.position.set(0, 1.5, -2);
smM64.grp.rotation.set(0.6, -0.25, 0.1);
// Faint unnamed distant spiral (Milky Way — unknown to Kael & Muque!)
const smUnk = buildRealM64(6000);
smUnk.grp.scale.setScalar(0.32);
smUnk.grp.position.set(22, 4, -8);
smUnk.grp.rotation.set(0.85, 0.4, -0.2);

// Glowing vector line linking Hoag's Object -> M64 -> Unknown Signal
const smLineGeo = new THREE.BufferGeometry().setFromPoints([
  new THREE.Vector3(-22, 0, 0),
  new THREE.Vector3(0, 1.5, -2),
  new THREE.Vector3(22, 4, -8)
]);
const smLine = new THREE.Line(smLineGeo, new THREE.LineDashedMaterial({ color: 0xc79eff, dashSize: 0.9, gapSize: 0.55, transparent: true, opacity: 0.85 }));
smLine.computeLineDistances();

// Subtle starfield dust inside the Star Map
const smStarArr = new Float32Array(900 * 3);
for (let i = 0; i < 900; i++) {
  smStarArr[3 * i] = (Math.random() - 0.5) * 180;
  smStarArr[3 * i + 1] = (Math.random() - 0.5) * 90;
  smStarArr[3 * i + 2] = (Math.random() - 0.5) * 180;
}
const smStarGeo = new THREE.BufferGeometry();
smStarGeo.setAttribute('position', new THREE.BufferAttribute(smStarArr, 3));
smScene.add(
  smHoag.grp, smM64.grp, smUnk.grp, smLine,
  new THREE.Points(smStarGeo, new THREE.PointsMaterial({ color: 0xaec8e8, size: 0.32, transparent: true, opacity: 0.65 }))
);

let smOpen = false, smTheta = 0.08, smPhi = 1.18, smR = 54, smRGoal = 54, smDrag = false, smLx = 0, smLy = 0;
const smFocus = new THREE.Vector3(0, 1.5, -3);
const smFocusGoal = new THREE.Vector3(0, 1.5, -3);
const SM_TARGETS = {
  route: { pos: [0, 1.5, -3], r: 56, name: 'Full Signal Route', dist: "Hoag's Object → M64 → Unknown Galaxy", fact: "Hoag's Object sits ~580 million light-years behind you. Ahead of M64 lies a faint unnamed spiral pulsing with the exact same prime-number signal." },
  hoag:  { pos: [-22, 0, 0],  r: 20, name: "Hoag's Object", dist: "~600M ly · Kael's Home Galaxy", fact: "Dense golden core encircled by a detached blue ring and the Empty Moat. Where Buoy-07 first recorded the prime pulse." },
  m64:   { pos: [0, 1.5, -2], r: 17, name: 'M64 · The Evil Eye', dist: '~17M ly · You Are Here', fact: "Counter-rotating gas disks collide violently around the center. Muque's outpost and MQ-01 are stationed on its scorched basalt rim." },
  unk:   { pos: [22, 4, -8],  r: 15, name: 'Unknown Spiral Galaxy', dist: '??? ly · Deep-Space Signal Source', fact: "Neither Kael nor Muque know this galaxy's name. Its faint beacon repeats the exact same prime-number pattern." }
};

function openStarMap() {
  clearTooltip();
  smOpen = true;
  smModal.classList.remove('hidden');
  resize();
  audio.chime(580, 0.35);
}
function closeStarMap() {
  smOpen = false;
  smModal.classList.add('hidden');
}
document.getElementById('sm-close').addEventListener('click', () => { audio.consoleClick(600); closeStarMap(); });
document.querySelectorAll('#sm-jumps button').forEach(b => {
  b.addEventListener('click', () => {
    const t = SM_TARGETS[b.dataset.sm];
    if (!t) return;
    smFocusGoal.set(...t.pos); smRGoal = t.r;
    smName.textContent = t.name; smDist.textContent = t.dist; smFact.textContent = t.fact;
    document.querySelectorAll('#sm-jumps button').forEach(x => x.classList.toggle('active', x === b));
  });
});
smCanvas.addEventListener('pointerdown', e => { smDrag = true; smLx = e.clientX; smLy = e.clientY; smCanvas.style.cursor = 'grabbing'; });
window.addEventListener('pointermove', e => {
  if (!smDrag || !smOpen) return;
  smTheta -= (e.clientX - smLx) * 0.006;
  smPhi = Math.max(0.25, Math.min(Math.PI - 0.25, smPhi - (e.clientY - smLy) * 0.006));
  smLx = e.clientX; smLy = e.clientY;
});
window.addEventListener('pointerup', () => { smDrag = false; smCanvas.style.cursor = 'grab'; });
smCanvas.addEventListener('wheel', e => {
  e.preventDefault();
  smRGoal = Math.max(10, Math.min(95, smRGoal * Math.exp(e.deltaY * 0.0012)));
}, { passive: false });

function resize() {
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  ch2Composer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  smRenderer.setSize(window.innerWidth, window.innerHeight, false);
  smCam.aspect = window.innerWidth / window.innerHeight;
  smCam.updateProjectionMatrix();
}
window.addEventListener('resize', resize); resize();

// Giant M64 (The Evil Eye) dominating the sky in every Chapter II scene (12k stars = crisp & 2x faster!)
const m64Sky = buildRealM64(12000);
m64Sky.grp.scale.setScalar(26);
m64Sky.grp.position.set(0, 210, -980);
m64Sky.grp.rotation.set(0.62, -0.18, 0.08);
scene.add(m64Sky.grp);

const settings = loadSettings();
let curCharQ = settings.characterQuality || 'high';
const outpost = buildOutpostScene(curCharQ);
const shipExt = buildBigShipExteriorScene(curCharQ);
const bridge = buildBigBridgeScene(curCharQ);
const trialCourse = buildFlightTrialCourse();
shipExt.grp.visible = false;
bridge.grp.visible = false;
trialCourse.grp.visible = false;
applySoftShadowsToGroup(outpost.grp, false);
applySoftShadowsToGroup(shipExt.grp, true);
applySoftShadowsToGroup(bridge.grp, false);
scene.add(outpost.grp, shipExt.grp, bridge.grp, trialCourse.grp);

function applyCharQuality(q) {
  const next = ['high', 'medium', 'low'].includes(q) ? q : 'high';
  if (next === curCharQ) return;
  curCharQ = next;
  settings.characterQuality = next;
  outpost.setCharQuality?.(next);
  shipExt.setCharQuality?.(next);
  bridge.setCharQuality?.(next);
  rebuildP1(next);
  applySoftShadowsToGroup(outpost.grp, false);
  applySoftShadowsToGroup(shipExt.grp, true);
  applySoftShadowsToGroup(bridge.grp, false);
  p1Inspector.syncQuality(next);
  p2Inspector.syncQuality(next);
}

// ---------- Shared P1 Mechanic Rig (1P & 3P Single Rig!) ----------
if (!settings.p1Custom) settings.p1Custom = { ...DEFAULT_P1_CUSTOM };
let p1 = buildP1Character(curCharQ, settings.p1Custom);
scene.add(p1.root);
let camMode = 'fp';       // 'fp' | 'tp'
let camBlend = 0;         // 0 = pure 1P, 1 = pure 3P (smooth transition!)
let p1DrinkSeqT = -1;     // -1 = inactive, >=0 active grab->sip->release timeline
let p1DrinkAttached = false;
const p1HeldVial = (() => {
  const g = new THREE.Group();
  const gl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.042, 0.135, 16),
    new THREE.MeshStandardMaterial({ color: 0xd9b8ff, transparent: true, opacity: 0.48, roughness: 0.1, metalness: 0.2 })
  );
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.035, 0.095, 14), new THREE.MeshBasicMaterial({ color: 0xb15eff }));
  liq.position.y = -0.012;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.026, 12), new THREE.MeshStandardMaterial({ color: 0x3b2c4c, roughness: 0.4, metalness: 0.7 }));
  cap.position.y = 0.08;
  const light = new THREE.PointLight(0xb258ff, 0.9, 2.2);
  g.add(gl, liq, cap, light);
  g.userData.liq = liq;
  return g;
})();

function rebuildP1(q) {
  const pos = p1.root.position.clone(), ry = p1.root.rotation.y, vis = p1.root.visible;
  p1.releaseDrink();
  scene.remove(p1.root);
  p1.dispose();
  p1 = buildP1Character(q, settings.p1Custom);
  p1.setCameraMode(camMode);
  p1.root.position.copy(pos); p1.root.rotation.y = ry; p1.root.visible = vis;
  if (p1DrinkAttached) p1.attachDrink(p1HeldVial);
  scene.add(p1.root);
}

// ---------- Exterior Blast Gate Passkey System (code given by Muque after training!) ----------
const GATE_PASSKEY = '7409';
let gatePasskeyGiven = false, gateUnlocked = false, passkeyOpen = false, passkeyInput = '';
const pkModal = document.getElementById('passkey-modal');
const pkSheet = pkModal?.querySelector('.pk-sheet');
const pkLcd = document.getElementById('pk-lcd');
const pkDigits = document.getElementById('pk-digits');
const pkStatus = document.getElementById('pk-status');
const pkHintBadge = document.getElementById('pk-hint-badge');

function renderPasskeyUI() {
  if (!pkDigits) return;
  const shown = [0, 1, 2, 3].map(i => passkeyInput[i] || '_').join(' ');
  pkDigits.textContent = shown;
  pkHintBadge?.classList.toggle('hidden', !gatePasskeyGiven);
}
function openPasskeyModal() {
  if (!pkModal) return;
  if (document.pointerLockElement === canvas) document.exitPointerLock();
  passkeyOpen = true;
  passkeyInput = '';
  pkLcd?.classList.remove('err', 'ok');
  if (pkStatus) {
    pkStatus.textContent = gatePasskeyGiven
      ? 'LOCKED — ENTER P2 PASSKEY'
      : 'LOCKED — COMPLETE ACT III TO RECEIVE PASSKEY';
  }
  renderPasskeyUI();
  pkModal.classList.remove('hidden');
}
function closePasskeyModal() {
  passkeyOpen = false;
  pkModal?.classList.add('hidden');
}
function submitPasskey() {
  if (gatePasskeyGiven && passkeyInput === GATE_PASSKEY) {
    gateUnlocked = true;
    pkLcd?.classList.remove('err'); pkLcd?.classList.add('ok');
    if (pkStatus) pkStatus.textContent = 'ACCESS GRANTED · OPENING BLAST GATE';
    audio.passkeyAccepted();
    bridge.setAirlockUnlocked(true);
    setTimeout(() => {
      if (!gateUnlocked) return;
      closePasskeyModal();
      bridge.setAirlockOpen(true);
      audio.gateOpen();
      if (stage === 'finale' && (finaleStep === 'arm' || finaleStep === 'blast1')) {
        objLine.textContent = 'Blast gate OPEN — walk through Bay 02 to go outside!';
      }
    }, 620);
  } else {
    audio.passkeyDenied();
    pkLcd?.classList.add('err');
    pkSheet?.classList.remove('shake'); void pkSheet?.offsetWidth; pkSheet?.classList.add('shake');
    if (pkStatus) pkStatus.textContent = gatePasskeyGiven ? 'ACCESS DENIED — CHECK CODE 7409' : 'ACCESS DENIED — FINISH ACT III FIRST';
    passkeyInput = '';
    setTimeout(() => { pkLcd?.classList.remove('err'); renderPasskeyUI(); }, 480);
  }
}
function handlePasskeyKey(k) {
  if (k === 'clr') { passkeyInput = ''; audio.keypadBeep(520); renderPasskeyUI(); return; }
  if (k === 'ok') { submitPasskey(); return; }
  if (passkeyInput.length < 4 && /^[0-9]$/.test(k)) {
    passkeyInput += k;
    audio.keypadBeep(740 + passkeyInput.length * 70);
    renderPasskeyUI();
    if (passkeyInput.length === 4) setTimeout(() => { if (passkeyOpen && passkeyInput.length === 4) submitPasskey(); }, 120);
  }
}
document.getElementById('pk-close')?.addEventListener('click', closePasskeyModal);
pkModal?.querySelectorAll('[data-pk]').forEach(btn => {
  btn.addEventListener('click', () => handlePasskeyKey(btn.dataset.pk));
});

function interactBlastGate() {
  if (!gateUnlocked) {
    openPasskeyModal();
    return;
  }
  const open = bridge.toggleExitGate();
  if (open) audio.gateOpen();
  else audio.gateClose();
  if (open && stage === 'finale' && (finaleStep === 'arm' || finaleStep === 'blast1')) {
    objLine.textContent = 'Exterior Blast Gate OPEN — walk through Bay 02 to go outside!';
  }
}

// ---------- Suit Special Power FX & Cooldown ([R] outside Trials!) ----------
let suitPwrCD = 0, fieldPatchBonus = 0, pwrRingT = 0;
const pwrRing = new THREE.Mesh(
  new THREE.RingGeometry(0.45, 0.72, 48),
  new THREE.MeshBasicMaterial({ color: 0x52f2d8, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
);
pwrRing.rotation.x = -Math.PI / 2; pwrRing.visible = false;
scene.add(pwrRing);

const invPowerEl = document.getElementById('inv-power');
function syncPowerPill() {
  if (!invPowerEl) return;
  const st = settings.p1Custom?.suitStyle || 'mechanic';
  const lo = SUIT_LOADOUTS[st] || SUIT_LOADOUTS.mechanic;
  invPowerEl.textContent = suitPwrCD > 0 ? `[R] ${Math.ceil(suitPwrCD)}s` : `[R] ${lo.power}`;
  invPowerEl.style.borderColor = suitPwrCD > 0 ? 'rgba(145,185,210,0.2)' : lo.color;
  invPowerEl.style.color = suitPwrCD > 0 ? 'rgba(195,210,224,0.45)' : lo.color;
  invPowerEl.title = `${lo.weapon} · ${lo.powerDesc}`;
}
function triggerSuitPower() {
  if (stage === 'trials' || stage === 'mission' || isRestingOnBunk || suitPwrCD > 0) return;
  const st = settings.p1Custom?.suitStyle || 'mechanic';
  const lo = SUIT_LOADOUTS[st] || SUIT_LOADOUTS.mechanic;
  suitPwrCD = lo.cooldown;
  pwrRingT = 0.85;
  pwrRing.material.color.set(lo.color);
  pwrRing.position.set(p1.root.position.x, 0.08, p1.root.position.z);
  pwrRing.scale.setScalar(1);
  pwrRing.visible = true;
  p1.triggerPowerFX?.();
  if (st === 'mechanic') {
    fieldPatchBonus = Math.min(25, fieldPatchBonus + 25);
    audio.consoleClick(980);
    objLine.textContent = `Field Patch active (+${fieldPatchBonus}% shield integrity queued)`;
  } else if (st === 'scout') {
    audio.flashlightClick(true);
    const isExt = stage === 'exterior' || (stage === 'finale' && shipExt.grp.visible);
    const yaw = isExt ? extYaw : (stage === 'outpost' ? outYaw : bridgeYaw);
    if (isExt) { extVX -= Math.sin(yaw) * 16; extVZ -= Math.cos(yaw) * 16; }
    else { walkVX -= Math.sin(yaw) * 8.5; walkVZ -= Math.cos(yaw) * 8.5; }
    camDipY = -0.04;
  } else {
    audio.boulderShatter();
    camDipY = -0.14;
    if (shipExt.grp.visible && shipExt.hazardRocks) {
      shipExt.hazardRocks.forEach(rk => {
        if (rk.visible && Math.hypot(rk.position.x - p1.root.position.x, rk.position.z - p1.root.position.z) < 16) {
          shipExt.shatterRock(rk);
        }
      });
    }
  }
  syncPowerPill();
}
invPowerEl?.addEventListener('click', triggerSuitPower);

const btnCamMode = document.getElementById('btn-cam-mode');
function toggleCameraMode(force = null) {
  camMode = force ? (force === 'tp' ? 'tp' : 'fp') : (camMode === 'fp' ? 'tp' : 'fp');
  p1.setCameraMode(camMode);
  if (btnCamMode) {
    btnCamMode.textContent = camMode === 'tp' ? '3P View' : '1P View';
    btnCamMode.classList.toggle('on', camMode === 'tp');
  }
}
btnCamMode?.addEventListener('click', () => toggleCameraMode());

// Smooth third-person camera collision clamping (never clips through Outpost/Bridge walls!)
function resolveTPCameraPos(px, py, pz, yaw, pitch, dist = 2.65, shoulder = 0.46) {
  const backX = Math.sin(yaw) * Math.cos(pitch);
  const backZ = Math.cos(yaw) * Math.cos(pitch);
  const rightX = Math.cos(yaw);
  const rightZ = -Math.sin(yaw);
  const insideOk = (x, z) => {
    if (stage === 'outpost' || stage === 'mission') {
      return x > -4.05 && x < 4.05 && z > -4.15 && z < 2.75;
    }
    if (stage === 'bridge' || stage === 'explore' || stage === 'compare' || stage === 'decision' || (stage === 'finale' && finaleStep !== 'search' && finaleStep !== 'searching' && finaleStep !== 'blast2' && finaleStep !== 'check' && finaleStep !== 'blast3')) {
      return (Math.hypot(x, z) <= 3.72 && z <= 2.65) || (bridge.isAirlockOpen() && Math.abs(x) <= 0.88 && z > 2.25 && z <= 8.20);
    }
    return true;
  };
  let best = 0;
  const steps = 12;
  for (let i = 1; i <= steps; i++) {
    const f = i / steps;
    const tx = px + (backX * dist + rightX * shoulder) * f;
    const tz = pz + (backZ * dist + rightZ * shoulder) * f;
    if (insideOk(tx, tz)) best = f;
    else break;
  }
  const safeF = Math.max(0.18, best);
  return {
    x: px + (backX * dist + rightX * shoulder) * safeF,
    y: Math.max(0.65, Math.min(3.05, py + 0.16 + Math.sin(-pitch) * dist * safeF)),
    z: pz + (backZ * dist + rightZ * shoulder) * safeF
  };
}

// ---------- Audio, Shared Settings & Narrative Logs ----------
const audio = new Chapter2Audio();
audio.applyVolumes(settings.volumes);
const p1Inspector = createP1Inspector({
  getQuality: () => settings.characterQuality || 'high',
  getCustom: () => settings.p1Custom || { ...DEFAULT_P1_CUSTOM },
  onQualityChange: q => {
    applyCharQuality(q);
    saveSettings(settings);
    settingsUI.sync();
    saveCloudProgress({ settings });
  },
  onCustomChange: next => {
    settings.p1Custom = { ...DEFAULT_P1_CUSTOM, ...next };
    saveSettings(settings);
    rebuildP1(curCharQ);
    syncPowerPill();
    saveCloudProgress({ settings });
  },
  onResetCustom: () => {
    settings.p1Custom = { ...DEFAULT_P1_CUSTOM };
    saveSettings(settings);
    rebuildP1(curCharQ);
    syncPowerPill();
    saveCloudProgress({ settings });
  }
});
const p1UnlockPopup = document.getElementById('p1-unlock-popup');
document.getElementById('p1-unlock-x')?.addEventListener('click', () => p1UnlockPopup?.classList.add('hidden'));
document.getElementById('p1-unlock-open')?.addEventListener('click', () => {
  p1UnlockPopup?.classList.add('hidden');
  p1Inspector.open('tq', true);
});
if (new URLSearchParams(location.search).get('customize') === '1') {
  if (hasCh1Access()) {
    setTimeout(() => p1Inspector.open('tq', true), 120);
  }
}
const p2Inspector = createP2Inspector({
  getQuality: () => settings.characterQuality || 'high',
  onQualityChange: q => {
    applyCharQuality(q);
    saveSettings(settings);
    settingsUI.sync();
    saveCloudProgress({ settings });
  }
});
const settingsUI = mountSettingsUI(settings, {
  hasMusic: true,
  onChange: s => {
    audio.applyVolumes(s.volumes);
    applyCharQuality(s.characterQuality);
    saveCloudProgress({ settings: s });
  }
});
let ch1Unlocked = false;
function applyCh2LockState(unlocked) {
  ch1Unlocked = unlocked;
  const eb = document.getElementById('ch2-eyebrow');
  const tl = document.getElementById('ch2-tagline');
  const bg = document.getElementById('ch2-begin');
  if (!unlocked) {
    if (eb) { eb.textContent = 'Wrong Galaxy · Chapter II · Locked'; eb.style.color = '#ff846b'; }
    if (tl) tl.innerHTML = "Clear <b>Chapter I: The Dead Band</b> and survive the storm inside Hoag's Object to unlock <b>Chapter II: Two Skies</b>.";
    if (bg) { bg.textContent = 'Play Chapter I First →'; bg.onclick = () => { location.href = 'index.html'; }; }
  } else {
    if (eb) { eb.textContent = 'Wrong Galaxy · Chapter II · New Mission'; eb.style.color = '#c79eff'; }
    if (tl) tl.innerHTML = `Stranded on a scorched basalt world inside <b>M64 · The Evil Eye</b>, ${getPlayerName()} wakes up in the listening outpost of <b>Muque</b> — far from Hoag's Object, beside a signal neither of them understands.`;
    if (bg) { bg.textContent = 'BEGIN CHAPTER II'; bg.onclick = () => startChapter2(); }
  }
}
function syncPlayerNameUi() {
  const raw = getPlayerName();
  const p = (typeof raw === 'string' && raw.trim()) ? raw.trim() : 'Kael';
  const pUp = p.toUpperCase();
  document.querySelectorAll('.choice-btn b').forEach(b => {
    b.textContent = b.textContent.replace(/^KAEL/, pUp);
  });
  const smH = SM_TARGETS.hoag;
  if (smH) smH.dist = `~600M ly · ${p}'s Home Galaxy`;
  const smU = SM_TARGETS.unk;
  if (smU) smU.fact = `Neither ${p} nor Muque know this galaxy's name. Its faint beacon repeats the exact same prime-number pattern.`;
}
const authUI = mountAuthUI({
  onProgress: ({ profile }) => {
    if (profile?.settings) {
      settings.volumes = { ...settings.volumes, ...(profile.settings.volumes || {}) };
      settings.keys = { ...settings.keys, ...(profile.settings.keys || {}) };
      if (profile.settings.p1Custom) {
        settings.p1Custom = { ...DEFAULT_P1_CUSTOM, ...profile.settings.p1Custom };
        rebuildP1(curCharQ);
      }
      if (profile.settings.characterQuality) applyCharQuality(profile.settings.characterQuality);
      saveSettings(settings);
      audio.applyVolumes(settings.volumes);
      settingsUI.sync();
    }
    syncPlayerNameUi();
    applyCh2LockState(Boolean(profile?.completed?.ch1 || hasCh1Access()));
  }
});
document.getElementById('btn-set')?.addEventListener('click', () => settingsUI.open());
document.getElementById('btn-p1-inspect')?.addEventListener('click', () => p1Inspector.open('tq'));
document.getElementById('btn-p2-inspect')?.addEventListener('click', () => p2Inspector.open('tq'));
const logQueue = [];
let logTimer = 0;
let breathPause = 0;
function log(speaker, text, dur = 4.2, priority = false, mood = 'calm') {
  const readDur = Math.max(2.6, Math.min(dur, String(text).length * 0.055 + 1.4));
  const entry = { speaker, text, dur: readDur, mood };
  if (priority === 'hard') { logQueue.length = 0; logTimer = 0; breathPause = 0; }
  else if (priority && logQueue.length > 2) { logQueue.splice(0, logQueue.length - 1); }
  logQueue.push(entry);
}
function updateLogs(dt) {
  if (logTimer > 0) logTimer -= dt;
  if (breathPause > 0) breathPause -= dt;
  if (logTimer <= 0) {
    if (logQueue.length && breathPause <= 0) {
      const e = logQueue.shift();
      logTimer = e.dur;
      breathPause = 0.25;
      const rawName = getPlayerName();
      const safeName = (typeof rawName === 'string' && rawName.trim()) ? rawName.trim() : 'Kael';
      logSpeaker.textContent = e.speaker === 'MUQUE' ? 'Muque' : safeName;
      logTime.textContent = '';
      logText.textContent = e.text;
      logBox.className = e.speaker === 'MUQUE' ? 'mood-muque' : `mood-${e.mood || 'calm'}`;
    } else if (!logQueue.length && breathPause <= 0) {
      logBox.classList.add('hidden');
    }
  }
}

// ---------- State ----------
let stage = 'mission'; // mission | outpost | exterior | bridge | compare | decision | end
let act1Step = 'wake'; // wake -> offer -> drinking -> recovered -> readyLeave
let timers = [];
function clearTimers() { while (timers.length) clearTimeout(timers.pop()); }

let extTheta = 0.24, extPhi = 0.16, extDist = 30;
let bridgeYaw = 0, bridgeYawGoal = 0, bridgePitch = -0.04;
let walkX = 0, walkZ = 0.6, walkVX = 0, walkVZ = 0, walkStepAccum = 0, outYaw = 0, outYawGoal = 0;
let extWalkX = 2.0, extWalkZ = 34.0, extVX = 0, extVZ = 0, extYaw = 0.06, extYawGoal = 0.06, extPitch = 0.04;
let hoveredItem = null; // tracks whatever 3D object cursor is hovering over -> press [H] to interact!
let isRestingOnBunk = false, bunkProg = 0, preRestX = -0.35, preRestZ = 6.7;
let interactCooldown = 0;
let dragging = false, lastX = 0, lastY = 0;

const STATION_ORDER = ['reactor', 'shields', 'helm', 'starmap', 'array'];
const STATION_INFO = {
  reactor: {
    el: 'st-reactor', angle: 1.04,
    line: "This reactor kept me warm through four silent winters out here. Treat it gently — it's the only heartbeat MQ-01 has.",
    kael: "My little tug's core sounded just like that before it died… feels good to hear a live one.",
    act: "1 / 5 · Reactor online — lights & warmth restored."
  },
  shields: {
    el: 'st-shields', angle: 0.52,
    line: "See that scorch line on the emitter? That's from the M64 ion wall three years ago. Nearly lost her there.",
    kael: "I know that wall. Barely made it through myself… glad this thing holds.",
    act: "2 / 5 · Shields online — 98% hull barrier."
  },
  helm: {
    el: 'st-helm', angle: 0.0,
    line: "Two-hand curved yoke. I never let anyone touch it before — guess that means you're stuck helping me fly now.",
    kael: "Whoa… no pressure then. I'll try not to scratch your hull.",
    act: "3 / 5 · Helm unlocked — dual-pilot ready."
  },
  starmap: {
    el: 'st-starmap', angle: -0.52,
    line: "I stare at these three galaxies every single night. Five hundred eighty million light-years behind you… and nobody answered till you.",
    kael: "We're really that far from home… okay. At least I'm not alone out here.",
    act: "4 / 5 · Star Map calibrated."
  },
  array: {
    el: 'st-array', angle: -1.04,
    line: "I stopped sleeping because of this array. Same prime-number heartbeat, night after night, from somewhere nobody's mapped.",
    kael: "Wait… I recorded that exact same pulse on Buoy-07.",
    act: "5 / 5 · Deep-Space Array active!"
  }
};
const EXTRA_OBJECTS = {
  airlock: {
    pos: { x: 0.6, z: 2.35, ry: 0.12 },
    lineOpen: "Heavy seal, isn't it? Keeps the scorched basalt dust out — and gives me a quiet place to breathe.",
    lineClose: "Sealed tight. Good habit out here on a dead rock.",
    kael: "That hydraulic clunk actually makes me feel safe."
  },
  exit_gate: {
    pos: { x: 0.45, z: 7.45, ry: 0.12 }
  },
  locker: {
    pos: { x: 1.55, z: 2.15, ry: 0.62 },
    lineOpen: "Two long-range scout rifles. Never used them on anything living — just keeping ready in case the signal isn't friendly.",
    lineClose: "Locked back up. Hope we never need them.",
    kael: "Smart thinking… I hope whoever's calling is just lonely like us."
  },
  chair: {
    pos: { x: 1.1, z: -1.45, ry: -0.25 },
    line: "That quilted seat belonged to my mentor before he vanished chasing the first signal. I kept the leather polished.",
    kael: "I won't waste the seat. Promise.",
    kaelMood: 'warm'
  },
  sys_left: {
    pos: { x: -2.2, z: -0.6, ry: 1.1 },
    lineOn: "Stealth red-amber engaged. Keeps our eyes sharp when the hull drops dark.",
    lineOff: "Cruise cyan restored. Easier to read the instruments."
  },
  sys_right: {
    pos: { x: 2.2, z: -0.6, ry: -1.1 },
    line: "RCS coolant purged — clears out scorched basalt grit from the attitude nozzles.",
    kael: "Love that hiss. Sounds ready to fly."
  },
  vent_left: {
    pos: { x: -2.2, z: -0.6, ry: 1.1 },
    lineOn: "Life-support circulation spinning back up. Fresh filtered air.",
    lineOff: "Cabin fans muted — dead quiet so you can hear space outside."
  },
  vent_right: {
    pos: { x: 2.2, z: -0.6, ry: -1.1 },
    lineOn: "Starboard intake louver open. Air pressure nominal.",
    lineOff: "Starboard louver sealed for silence."
  },
  conduits: {
    pos: { x: 0.2, z: -2.6, ry: 0.0 },
    line: "Diagnostic sweep green. All three armored power braids carrying balanced load from the dorsal core.",
    kael: "Clean surge across every truss bar."
  },
  yoke: {
    pos: { x: 0.9, z: -2.3, ry: -0.3 },
    line: "Trim actuators responding clean. Feel that slight kick? That's MQ-01 saying hello.",
    kael: "Okay, yeah… she actually feels alive in my hands."
  },
  radar_bank: {
    pos: { x: -0.8, z: -2.5, ry: 0.3 },
    line: "Long-range phosphor sweep. Three contacts locked: Hoag's Object way behind us, M64 right beneath us, and that pulsing unknown ahead.",
    kael: "Seeing our whole jump on one tiny green circle makes it feel real."
  },
  nav_bank: {
    pos: { x: 0.85, z: -2.5, ry: -0.3 },
    line: "Trajectory buffer's green. The second we trace that signal outside, I lock the intergalactic bearing right here.",
    kael: "Alright… let's find out what's out there."
  },
  server_left: {
    pos: { x: -1.6, z: 2.0, ry: 2.6 },
    line: "Main power distribution blades. Redundant bus — even if a meteor fries half the rack, the life-support stays warm.",
    kael: "Wish my old RV-04 had half this backup."
  },
  server_right: {
    pos: { x: -2.3, z: 1.7, ry: 2.4 },
    line: "Deep-space comms buffer. Keeps four years of prime-number recordings archived on hardened glass drives.",
    kael: "Every lonely night you spent listening is sitting right in those blinking lights."
  },
  out_terminal: {
    line: "Hab pressure steady at 101.4 kPa, minus 138 outside. And look — REC #419 is still flashing live on the M64 array.",
    mood: 'curious'
  },
  out_server: {
    line: "Backup power cells keeping this little outpost warm while the dust settles outside.",
    mood: 'calm'
  },
  bunk: {
    pos: { x: 0.2, z: 4.8, ry: 0.4 },
    line: "Upper bunk's mine. Lower bunk's clean if you need real sleep before we leave M64.",
    kael: "First real bed since I left Hoag's Object… thank you, Muque."
  },
  cells: {
    pos: { x: 0.4, z: 4.8, ry: -0.4 },
    line: "Three auxiliary D-He³ energy cells at 98% charge. Emergency backup if our main core ever drops.",
    kael: "Good to know we won't go dark halfway to that signal."
  }
};
let doneStations = new Set();
let cmpPlayed = { buoy: false, m64: false, both: false };
let cmpPhase = 0;
let chosenLine = '';
// Act IV Co-Pilot Trial Flight state (5 levels!)
let trLevel = 0; // 1..5
let trTransitioning = false;
let trHits = 0, trRepairStep = 0, trRepairActive = 0, trRepairProg = 0, trResumeLevel = 4, trCrashed = false;
const TR_HIT_LIMIT = 5;
let trProg = 0, trSpeed = 0, trYaw = 0, trPitch = 0, trRoll = 0, trShield = 100, trHeat = 24;
let trYawRate = 0, trPitchRate = 0, trDist = 0, trDodgeX = 0, trStep = 0, trHitFlash = 0, trShake = 0, trBrakeArmed = false, trCooling = 0;
let trAccelPitch = 0, trPullZ = 0, trPrevSpeed = 0;
const TR_MARKERS = [
  { tag: 'ALPHA',   x: -0.34, y:  0.14 },
  { tag: 'BRAVO',   x:  0.34, y: -0.10 },
  { tag: 'CHARLIE', x:  0.00, y:  0.22 }
];

// Zero bossy "[F] Do This" buttons in Chapter II — keep #ctx-prompt hidden so every action is free & physical!
function setPrompt(text) {
  ctxPrompt.classList.add('hidden');
  if (text && objLine) {
    const clean = String(text).replace(/^\[F\][^\·]*·\s*/i, '').replace(/^[✓\s]+/, '').trim();
    if (clean) objLine.textContent = clean;
  }
}

function showScene(which) {
  clearTooltip();
  outpost.grp.visible = which === 'outpost';
  shipExt.grp.visible = which === 'exterior';
  bridge.grp.visible = which === 'bridge';
  m64Sky.grp.position.set(0, which === 'exterior' ? 175 : 210, -980);
  m64Sky.grp.scale.setScalar(which === 'bridge' ? 28 : 26);
}

function updateStepUI() {
  const nextId = STATION_ORDER.find(id => !doneStations.has(id));
  STATION_ORDER.forEach(id => {
    const el = document.getElementById(STATION_INFO[id].el);
    if (!el) return;
    const isDone = doneStations.has(id);
    const isCur = id === nextId;
    el.className = isDone ? 'ok' : (isCur ? 'cur' : '');
    const raw = el.textContent.slice(2);
    el.textContent = (isDone ? '✓ ' : (isCur ? '▸ ' : '○ ')) + raw;
  });
}

function isCh1Cleared() {
  return hasCh1Access();
}
applyCh2LockState(isCh1Cleared());
syncPlayerNameUi();

// ---------- ACT I: Outpost Wake + Violet Vial ----------
function startChapter2() {
  if (!isCh1Cleared()) { location.href = 'index.html'; return; }
  authUI.setPillVisible(false);
  clearTimers();
  logQueue.length = 0; logTimer = 0; breathPause = 0; audio.stopSpeech();
  walkX = 0; walkZ = 0.65; walkVX = 0; walkVZ = 0; extVX = 0; extVZ = 0; walkStepAccum = 0; outYaw = 0; outYawGoal = 0;
  fieldPatchBonus = 0; suitPwrCD = 0; pwrRingT = 0; pwrRing.visible = false; syncPowerPill();
  m64Sky.grp.position.set(0, 210, -980);
  bridge.setLockerOpen(false);
  p1DrinkSeqT = -1; if (p1DrinkAttached) { p1.releaseDrink(); p1DrinkAttached = false; }
  p1UnlockPopup?.classList.add('hidden');
  doneStations.clear();
  cmpPlayed = { buoy: false, m64: false, both: false };
  inventory.clear(); discoveries.clear(); cellSlotted = false; rifleEquipped = false; isAiming = false; aimPointEl?.classList.add('hidden');
  flashlightOn = false; flashlight.intensity = 0; isCrouching = false; crouchY = 0; chosenMod = '';
  fpsReticle?.classList.remove('rifle');
  syncInvUI();
  trLevel = 0; trTransitioning = false; trHits = 0; trRepairStep = 0; trRepairActive = 0; trRepairProg = 0; trCrashed = false; trSpeed = 0; trShield = 100; trHeat = 24; trHitFlash = 0; trShake = 0;
  crackEl.classList.add('hidden'); crackEl.classList.remove('ch2-cracks'); crackEl.style.opacity = ''; repairModal.classList.add('hidden');
  smOpen = false; smModal.classList.add('hidden');
  rxOpen = false; rxModal.classList.add('hidden');
  rx.fuel = rx.field = rx.pump = rx.online = false; rx.temp = 290; rx.mw = 0; rx.targetPwr = 65; rxPower.value = '65';
  armOpen = false; armModal.classList.add('hidden');
  arm.unlocked = arm.loaded = arm.safetyOff = arm.passed = false; arm.ammo = 0; arm.hits = 0;
  finaleStep = ''; finaleShake = 0; finaleLaunchT = 0; shipExt.setBlastFX(0);
  probeExtracted = false; gatePasskeyGiven = false; gateUnlocked = false; passkeyOpen = false;
  mimicP1 = false; mimicP2 = false; mimicExposed = false; mimicDone = false; mimicPingCd = 1.4;
  mimicHud?.classList.add('hidden');
  scene.fog = null;
  pkModal?.classList.add('hidden');
  shipExt.setProbeVisible(false); shipExt.activateProbeBeacon(false); shipExt.setMuqueSkyDefense(false);
  shipExt.setMimicVisible(false); shipExt.setMimicPylonState(1, false); shipExt.setMimicPylonState(2, false);
  shipExt.setMimicCoreState('idle'); shipExt.setMimicAtmosphere(0); shipExt.setMuqueObserve(false);
  bridge.setAirlockUnlocked(false); bridge.setAirlockOpen(false);
  bridge.setMuqueSpeedBoost(false); bridge.setMuqueArmed(false);
  isRestingOnBunk = false; bunkProg = 0; eyelids.className = '';
  audio.stopAlarm(); audio.stopFire(); audio.stopTremor(); bridge.setEmergencyAlarm(false); shipExt.setMuqueUrgent(false);
  bridge.setRepairFX(0); bridge.setMuqueSeated(false, false); bridge.snapMuque(2.55, -1.95, -0.82);
  bridge.resetStations(); bridge.setPowerLevel(false); bridge.setFlightMode(false);
  trialCourse.grp.visible = false; trialCourse.setBuoy(false);
  outpost.reset();
  missionCard.classList.add('hidden');
  endCard.classList.add('hidden');
  cmpModal.classList.add('hidden');
  decModal.classList.add('hidden');
  stepsBox.classList.add('hidden');
  lookBar.classList.add('hidden');
  trialHud.classList.add('hidden');
  flightBar.classList.add('hidden');
  aimReticle.classList.add('hidden');
  flightTarget.classList.add('hidden');
  ctrlHint.classList.add('hidden');
  topBar.classList.remove('hidden');
  invBar?.classList.remove('hidden');
  fpsReticle?.classList.remove('hidden');
  audio.updateEngine(0);

  if (!audio.enabled) audio.toggle(true);
  audio.setTension(0.42);
  document.getElementById('btn-snd').classList.add('on');
  document.getElementById('btn-snd').textContent = 'Music';

  stage = 'outpost';
  act1Step = 'wake';
  showScene('outpost');
  actLabel.textContent = 'ACT I · WAKING UNDER M64';
  objLine.textContent = "Inside Muque's outpost — recovering from the crash";
  setPrompt('');

  // Slow realistic waking blink + blurry injured vision (Muque stands right in front of Kael)
  eyelids.className = 'shut';
  canvas.className = 'weak';
  timers.push(setTimeout(() => { eyelids.className = 'half'; }, 800));
  timers.push(setTimeout(() => { eyelids.className = 'shut'; }, 1650));
  timers.push(setTimeout(() => {
    eyelids.className = 'squint';
    log('MUQUE', `Easy, ${getPlayerName()}… are you alright? I'm Muque. I pulled you from your wreck.`, 4.2, true, 'warm');
  }, 2400));
  timers.push(setTimeout(() => {
    eyelids.className = '';
    log('KAEL', "My head… where am I?", 2.8, true, 'weak');
  }, 6800));
  timers.push(setTimeout(() => {
    // Only Muque holds & shows the single violet drink while standing right in front of P1
    outpost.showVial(true);
    act1Step = 'offer';
    log('MUQUE', "Take this. It'll clear the fog.", 3.2, true, 'warm');
    objLine.textContent = 'Take the violet drink from Muque (Click / H)';
  }, 9900));
}

function drinkVioletVial() {
  if (act1Step !== 'offer') return;
  act1Step = 'drinking';
  setPrompt('');
  outpost.grabVial(); // remove vial from Muque's hand immediately — ZERO duplicate!
  p1DrinkSeqT = 0;     // drives P1's real shared rig: reach -> attach -> sip -> release (works in 1P & 3P!)
  p1DrinkAttached = false;
  p1HeldVial.userData.liq.scale.y = 1;
  vmDrinkT = 0;
  audio.drinkPotion();
  canvas.className = 'recovering';
  // Wait for P1 to finish sipping while Muque is STILL right in front of him!
  timers.push(setTimeout(() => {
    canvas.className = '';
    log('KAEL', "Everything's clearing up… thank you.", 2.8, true, 'amazed');
  }, 3600));
  // Muque explains M64 & her ship BEFORE turning around to leave (never talks after walking out!)
  timers.push(setTimeout(() => {
    p1UnlockPopup?.classList.remove('hidden'); // New Chapter II unlock pop-up!
    audio.consoleClick(820);
    log('MUQUE', "We're inside M64 — far from Hoag's Object. My ship's right outside when you're ready.", 4.8, true, 'warm');
  }, 6700));
  // Only AFTER Muque's last subtitle finishes does she turn & silently walk out the door!
  timers.push(setTimeout(() => {
    outpost.startMuqueExit();
    audio.doorOpen(false);
  }, 12200));
  timers.push(setTimeout(() => {
    audio.doorOpen(true);
  }, 15600));
  timers.push(setTimeout(() => {
    act1Step = 'readyLeave';
    objLine.textContent = 'Explore freely — step through the east door anytime';
    ctrlHint.classList.remove('hidden');
    ctrlHint.innerHTML = '<b>WASD / Arrows</b> Move · <b>Shift</b> Sprint · <b>C</b> Crouch · <b>Tab</b> Mouse Look · <b>Click / H</b> Use · <b>L</b> Light';
  }, 16000));
}

function leaveOutpostToShip() {
  if (act1Step === 'leaving') return;
  act1Step = 'leaving';
  audio.consoleClick(640);
  setPrompt('');
  outpost.setDoorOpen(true);
  audio.doorOpen(false);
  [0.45, 0.9].forEach(delay => timers.push(setTimeout(() => audio.footstep('metal'), delay * 1000)));
  timers.push(setTimeout(() => { enterShipExterior(); }, 1500));
}

// ---------- ACT II: 3D Front Reveal of Muque's Big Ship -> 180° Interior Bridge Tour ----------
function enterShipExterior() {
  stage = 'exterior';
  interactCooldown = 0.85;
  audio.hatchHiss();
  audio.setTension(0.56);
  showScene('exterior');
  extTheta = 0.24; extPhi = 0.16; extDist = 34;
  extWalkX = 2.0; extWalkZ = 34.0; extYaw = 0.06; extYawGoal = 0.06; extPitch = 0.04;
  hoveredItem = null;
  actLabel.textContent = 'ACT II · MQ-01 EXTERIOR';
  objLine.textContent = "Roam M64 freely — walk up MQ-01's ramp whenever you're ready";
  ctrlHint.classList.remove('hidden');
  ctrlHint.innerHTML = '<b>WASD / Arrows</b> Move · <b>Shift</b> Sprint · <b>C</b> Crouch · <b>Tab</b> Mouse Look · <b>Click / H</b> Inspect · <b>L</b> Light';
}

function enterBridge() {
  stage = 'bridge';
  toggleAim(false);
  interactCooldown = 0.75;
  audio.hatchHiss();
  audio.setTension(0.62);
  showScene('bridge');
  bridgeYaw = 0; bridgeYawGoal = 0; bridgePitch = -0.04;
  walkX = 0; walkZ = 0.6; walkStepAccum = 0;
  stepsBox.classList.remove('hidden');
  lookBar.classList.remove('hidden');
  ctrlHint.classList.remove('hidden');
  ctrlHint.innerHTML = '<b>WASD / Arrows</b> Move · <b>Shift</b> Sprint · <b>C</b> Crouch · <b>Tab</b> Mouse Look · <b>Click / H</b> Use · <b>L</b> Light';
  updateStepUI();
  actLabel.textContent = 'ACT II · MQ-01 BRIDGE';
  objLine.textContent = 'Explore freely — use any station, door, locker or bunk in any order';
}

function activateStation(id) {
  if (stage !== 'bridge' && stage !== 'explore') return;
  audio.consoleClick(760);

  // Interactive personal objects around MQ-01 (build character relation!)
  if (EXTRA_OBJECTS[id]) {
    if (id === 'exit_gate') {
      interactBlastGate();
      return;
    }
    const ex = EXTRA_OBJECTS[id];
    bridge.setMuqueTarget(ex.pos.x, ex.pos.z, ex.pos.ry);
    if (id === 'airlock') {
      const open = bridge.toggleAirlock();
      audio.doorOpen(!open);
    } else if (id === 'locker') {
      openArmoryPanel();
    } else if (id === 'chair') {
      bridge.toggleChairSwivel();
      audio.seatSwivel();
    } else if (id === 'sys_left') {
      const stealth = bridge.toggleStealthLighting();
      audio.stationLock(stealth ? 0 : 2);
    } else if (id === 'sys_right') {
      audio.ventCool();
    } else if (id === 'vent_left' || id === 'vent_right') {
      const on = bridge.toggleAirflow();
      audio.airFlow(on);
    } else if (id === 'conduits') {
      bridge.triggerConduitSweep();
      audio.chime(660, 0.5);
      setTimeout(() => audio.chime(880, 0.5), 180);
    } else if (id === 'yoke') {
      bridge.triggerYokeTest();
      audio.consoleClick(480);
      setTimeout(() => audio.updateEngine(0.35), 120);
      setTimeout(() => audio.updateEngine(0), 1450);
    } else if (id === 'radar_bank') {
      audio.chime(920, 0.25); setTimeout(() => audio.chime(660, 0.35), 220);
    } else if (id === 'nav_bank') {
      audio.stationLock(3);
    } else if (id === 'server_left' || id === 'server_right') {
      bridge.triggerConduitSweep();
      audio.chime(id === 'server_left' ? 540 : 780, 0.38);
    } else if (id === 'bunk') {
      toggleBunkRest();
    } else if (id === 'cells') {
      if (!inventory.has('cell') && !cellSlotted) {
        inventory.add('cell');
        audio.pickupItem();
        syncInvUI();
      } else {
        audio.chime(840, 0.35);
      }
    } else if (id === 'patch_crate') {
      if (!inventory.has('patch')) {
        inventory.add('patch');
        audio.pickupItem();
        syncInvUI();
      }
    }
    return;
  }

  const info = STATION_INFO[id];
  if (!info) return;
  bridgeYawGoal = info.angle;
  updateLookButtons(info.angle);
  // Always keep Muque standing gracefully clear of every console, screen & chair!
  const standMap = {
    reactor: { x: -2.25, z: -0.95, ry:  0.85 },
    shields: { x: -2.95, z: -1.35, ry:  0.55 },
    helm:    { x:  2.75, z: -0.95, ry: -0.78 },
    starmap: { x:  3.05, z: -1.15, ry: -0.68 },
    array:   { x:  3.25, z: -0.55, ry: -0.92 }
  };
  const sm = standMap[id] || { x: 2.48, z: -2.05, ry: -0.78 };
  bridge.setMuqueTarget(sm.x, sm.z, sm.ry);

  if (id === 'reactor') {
    openReactorPanel();
    return;
  }
  if (doneStations.has(id) || stage === 'explore') {
    if (id === 'shields') {
      bridge.triggerShieldTest();
      audio.chime(520, 0.7);
      objLine.textContent = 'Deflector sweep fired — barrier at 98%.';
    } else if (id === 'helm') {
      bridge.triggerYokeTest();
      audio.consoleClick(520);
      if (stage === 'explore' || doneStations.size === STATION_ORDER.length) {
        lookBar.classList.add('hidden');
        startAct4MimicSignal();
      }
    } else if (id === 'starmap') {
      openStarMap();
    } else if (id === 'array') {
      bridge.triggerArrayBoost();
      audio.playPrimeSequence('m64');
      openComparator();
    }
    if (stage === 'bridge' && doneStations.size < STATION_ORDER.length) {
      const rem = STATION_ORDER.filter(k => !doneStations.has(k)).map(k => `[${STATION_ORDER.indexOf(k) + 1}] ${k.toUpperCase()}`);
      objLine.textContent = `Remaining for tour (${doneStations.size}/5): ${rem.join(' · ')}`;
    }
    return;
  }
  const idx = STATION_ORDER.indexOf(id);
  doneStations.add(id);
  bridge.markDone(id);
  audio.stationLock(idx);
  if (id === 'reactor') bridge.setPowerLevel(true);
  if (id === 'shields') bridge.triggerShieldTest();
  if (id === 'helm') bridge.triggerYokeTest();
  if (id === 'starmap') openStarMap();
  if (id === 'array') { bridge.triggerArrayBoost(); audio.playPrimeSequence('m64'); }
  updateStepUI();
  objLine.textContent = `${doneStations.size} / 5 · ${info.act.replace(/^\d+\s*\/\s*5\s*·\s*/, '')}`;

  if (doneStations.size === STATION_ORDER.length) {
    timers.push(setTimeout(() => {
      stepsBox.classList.add('hidden');
      actLabel.textContent = 'ACT III · TWIN SIGNALS';
      objLine.textContent = 'Check [5] Deep Array to compare Buoy-07 & M64';
      audio.setTension(0.78);
    }, 3200));
  }
}

// ---------- ACT III: Side-by-Side Signal Comparison & Decision ----------
function openComparator() {
  clearTooltip();
  stage = 'compare';
  setPrompt('');
  cmpModal.classList.remove('hidden');
  audio.setTension(0.84);
}
function checkCmpReady() {
  if (cmpPlayed.both || (cmpPlayed.buoy && cmpPlayed.m64)) {
    cmpBadge.textContent = '100% MATCH';
    cmpBadge.style.color = '#62f5c8';
    cmpBadge.style.borderColor = '#62f5c8';
    cmpStatus.className = 'cmp-status locked';
    cmpStatus.textContent = 'EXACT PRIME-NUMBER MATCH · Same deep-space bearing from an unknown galaxy!';
    cmpNext.disabled = false;
  }
}
document.getElementById('cmp-buoy').addEventListener('click', () => {
  cmpPlayed.buoy = true;
  audio.playPrimeSequence('buoy');
  checkCmpReady();
});
document.getElementById('cmp-m64').addEventListener('click', () => {
  cmpPlayed.m64 = true;
  audio.playPrimeSequence('m64');
  checkCmpReady();
});
document.getElementById('cmp-both').addEventListener('click', () => {
  cmpPlayed.buoy = cmpPlayed.m64 = cmpPlayed.both = true;
  audio.playPrimeSequence('both');
  audio.setTension(0.92);
  log('MUQUE', "Same phase. Whoever's sending this isn't calling Hoag's Object or M64… they're calling everywhere.", 5.0, true, 'serious');
  checkCmpReady();
});
function closeComparator() {
  cmpModal.classList.add('hidden');
  stage = 'bridge';
  audio.consoleClick(580);
  if (doneStations.size === STATION_ORDER.length) {
    setPrompt('[F] / Click · Compare Buoy-07 vs M64 Signal', 'violet');
  }
}
document.getElementById('cmp-close').addEventListener('click', closeComparator);
cmpNext.addEventListener('click', () => {
  cmpModal.classList.add('hidden');
  stage = 'decision';
  decModal.classList.remove('hidden');
});

document.querySelectorAll('.choice-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const ch = btn.dataset.choice;
    decModal.classList.add('hidden');
    const p = getPlayerName();
    const endings = {
      scared: `${p} exhales, gripping the co-pilot edge: "I'm terrified… let's go." Muque freezes — the array speaker just switched to a signal right outside MQ-01.`,
      curious: `${p} nods firmly: "If someone out there is calling like I did, we owe it to them." Suddenly the deep-space pulse dies… and echoes back from the basalt fog outside.`,
      home: "Muque lingers one quiet minute on Hoag's Object before the prime-number signal suddenly jumps 80 meters outside the ship."
    };
    chosenLine = endings[ch] || endings.scared;
    chosenMod = ch === 'scared' ? 'DEFLECTOR+' : (ch === 'curious' ? 'THRUST+' : 'SCANNER+');
    saveCloudProgress({ choice: { ch2Decision: ch, shipMod: chosenMod } });
    syncInvUI();
    audio.consoleClick(660);
    stepsBox.classList.add('hidden');
    // Immediately launch NEW Act IV: "THE MIMIC SIGNAL"
    startAct4MimicSignal();
  });
});

// ---------- ACT IV: 5-Level Co-Pilot Trial Flights inside MQ-01! ----------
function updateTrialHud() {
  const names = [
    '1 · Lift-Off & Burn',
    '2 · Yaw & Pitch Trim',
    '3 · Retro-Brake Stop',
    '4 · Debris Slalom',
    '5 · Shear Vector Lock'
  ];
  for (let i = 1; i <= 5; i++) {
    const el = document.getElementById(`tr-${i}`);
    if (!el) continue;
    const ok = i < trLevel;
    const cur = i === trLevel;
    el.className = ok ? 'ok' : (cur ? 'cur' : '');
    el.textContent = (ok ? '✓ ' : (cur ? '▸ ' : '○ ')) + names[i - 1];
  }
}

function startTrialLevel(n) {
  trLevel = n;
  trTransitioning = false;
  trCrashed = false;
  trHits = 0;
  trProg = 0; trDist = 0; trStep = 0; trBrakeArmed = false;
  trShield = 100; trHeat = 24; trYaw = 0; trPitch = 0; trRoll = 0; trDodgeX = 0;
  crackEl.classList.add('hidden');
  fbHitsWrap.classList.toggle('hidden', n !== 4);
  fbHitsWrap.className = n === 4 ? '' : 'hidden';
  fbHits.textContent = '0';
  trialCourse.setBuoy(n === 3, -110);
  if (n === 4) trialCourse.resetRocks();
  updateTrialHud();
  fbLvl.textContent = `LEVEL ${n} / 5`;
  fbProg.style.width = '0%';
  audio.setTension(0.50 + n * 0.09);

  if (n === 1) {
    objLine.textContent = 'Hold [W] or [↑] to hit 40 m/s & burn 120 m smoothly';
    fbGoal.textContent = 'Hold [W] / [↑] throttle — build speed to 40 m/s & fly 120 m';
    log('MUQUE', "Level 1: Smooth lift-off. Hold W and feel her weight.", 4.6, true, 'warm');
  } else if (n === 2) {
    objLine.textContent = 'Steer reticle over ALPHA · BRAVO · CHARLIE (A/D & ↑/↓)';
    fbGoal.textContent = 'Use A/D (or ←/→) & ↑/↓ to hold each marker';
    log('MUQUE', "Level 2: Precision steering. Hold each marker dead-center.", 4.6, true, 'calm');
  } else if (n === 3) {
    objLine.textContent = 'Accelerate > 35 m/s toward buoy, then brake [Space] to stop';
    fbGoal.textContent = 'Phase 1: Build speed past 35 m/s toward the buoy';
    log('MUQUE', "Level 3: Inertia. Speed up toward that buoy, then hit Space to stop dead.", 5.2, true, 'calm');
  } else if (n === 4) {
    objLine.textContent = 'Dodge basalt rocks (←/→) for 220 m · Max 5 hits!';
    fbGoal.textContent = 'Weave past rocks with A/D or ←/→ · Limit: 5 asteroid hits!';
    log('MUQUE', "Level 4: Debris slalom. You can take 5 hits max — past that, I'm taking the stick!", 5.2, true, 'urgent');
  } else if (n === 5) {
    objLine.textContent = 'Hold [Shift] boost & [R] cool vent — lock Vector Gate 100%';
    fbGoal.textContent = 'Final Exam: Boost [Shift], keep centered, press [R] to vent heat!';
    log('MUQUE', "Final exam: Dust shear! Boost with Shift, vent heat with R, hold the vector!", 5.4, true, 'urgent');
  }
}

function startAct4Trials() {
  stage = 'trials';
  bridgeYaw = 0; bridgeYawGoal = 0; bridgePitch = -0.02;
  bridge.setPowerLevel(true);
  bridge.setFlightMode(true);
  showScene('bridge');
  trialCourse.grp.visible = true;
  trialHud.classList.remove('hidden');
  flightBar.classList.remove('hidden');
  ctrlHint.classList.remove('hidden');
  ctrlHint.innerHTML = '<b>W/S</b> Throttle · <b>A/D / ←→</b> Yaw · <b>↑/↓</b> Pitch · <b>Shift</b> Boost · <b>Space</b> Brake · <b>R</b> Vent Heat';
  actLabel.textContent = 'ACT IV · CO-PILOT FLIGHT TRIALS';
  switchTip.classList.add('hidden');
  setPrompt('');
  audio.hatchHiss();
  startTrialLevel(1);
}

function triggerTrainingCrash() {
  if (trCrashed) return;
  trCrashed = true;
  trResumeLevel = trLevel;
  trRepairStep = 0; trRepairActive = 0; trRepairProg = 0;
  trSpeed = 0;
  audio.updateEngine(0);
  audio.rockHit();
  trHitFlash = 0.95; trShake = 2.4;
  crackEl.classList.remove('hidden'); crackEl.classList.add('ch2-cracks'); crackEl.style.opacity = '0.92';
  aimReticle.classList.add('hidden');
  flightTarget.classList.add('hidden');
  flightBar.classList.add('hidden');
  audio.setTension(0.84);
  actLabel.textContent = 'CRASHED · MUQUE INCOMING';
  objLine.textContent = 'Wait for Muque to check on you & begin repairs';

  [1, 2, 3].forEach(i => {
    const b = document.getElementById(`rep-${i}`);
    b.classList.remove('done', 'working');
    b.disabled = i !== 1;
    document.getElementById(`rep-bar-${i}`).style.width = '0%';
  });
  repBadge.textContent = 'REPAIR 0 / 3';
  repHint.textContent = 'Click Process 1 to watch Muque weld the hull breach.';
  repResume.disabled = true;

  // Unhurried, grounded check-in scene: crash -> Kael groans -> Muque walks over -> asks if he's alright -> offers help -> repair card appears!
  log('KAEL', "Ow… I lost her…", 2.8, true, 'scared');
  timers.push(setTimeout(() => {
    bridge.setMuqueTarget(0.85, -2.55, -0.35);
    log('MUQUE', `${getPlayerName()}! Hey — are you alright?`, 3.0, true, 'urgent');
  }, 2400));
  timers.push(setTimeout(() => {
    log('KAEL', "Yeah… just shaken up. Sorry, I wrecked her.", 3.2, true, 'weak');
  }, 5400));
  timers.push(setTimeout(() => {
    log('MUQUE', "Okay, it's alright. Let me help you out with this.", 3.6, true, 'warm');
    actLabel.textContent = 'MUQUE TAKES CHARGE · 3-STEP REPAIR';
    objLine.textContent = 'Watch each repair step complete — then resume training';
    repairModal.classList.remove('hidden');
  }, 8500));
}

[1, 2, 3].forEach(stepNum => {
  document.getElementById(`rep-${stepNum}`).addEventListener('click', () => {
    if (trRepairActive > 0 || stepNum !== trRepairStep + 1) return;
    trRepairActive = stepNum;
    trRepairProg = 0;
    const btn = document.getElementById(`rep-${stepNum}`);
    btn.classList.add('working');
    btn.disabled = true;
    audio.repairWork(stepNum);
    bridge.setRepairFX(stepNum);
    if (stepNum === 1) {
      bridge.setMuqueTarget(0.15, -3.05, 0.08);
      repHint.textContent = 'Welding hull breach & sealing cracked canopy…';
      log('MUQUE', "Sealing the cracked frame… hold steady.", 3.2, true, 'calm');
    } else if (stepNum === 2) {
      bridge.setMuqueTarget(-1.35, -3.05, 0.45);
      repHint.textContent = 'Rebuilding deflector shield grid back to 100%…';
      log('MUQUE', "Bringing the deflector grid back up…", 3.2, true, 'calm');
    } else {
      bridge.setMuqueTarget(-0.15, -2.95, 0.0);
      repHint.textContent = 'Venting core heat & re-aligning main thrusters…';
      log('MUQUE', "Venting core heat and aligning thrusters…", 3.2, true, 'calm');
    }
  });
});

repResume.addEventListener('click', () => {
  if (repResume.disabled) return;
  repairModal.classList.add('hidden');
  flightBar.classList.remove('hidden');
  bridge.setMuqueTarget(2.55, -1.95, -0.82);
  bridge.setRepairFX(0);
  trCrashed = false;
  startTrialLevel(trResumeLevel);
});

function passTrialLevel() {
  if (trTransitioning) return;
  trTransitioning = true;
  audio.levelPass();
  if (trLevel < 5) {
    const next = trLevel + 1;
    setPrompt(`✓ LEVEL ${trLevel} / 5 PASSED`, 'violet');
    timers.push(setTimeout(() => { setPrompt(''); if (stage === 'trials') startTrialLevel(next); }, 1400));
  } else {
    // ALL 5 TRIALS PASSED -> ACT V FINALE: Asteroid Impacts, Weapons, Search, Fire & Escape from M64!
    startAct5Finale();
  }
}

// ---------- ACT V FINALE: Blast #1 -> Arm Up -> Search Smoke -> Blast #2 Fire -> Blast #3 Launch! ----------
let finaleStep = ''; // rest | blast1 | arm | search | blast2 | check | blast3 | launch
let finaleShake = 0, finaleLaunchT = 0, launchIgnited = false, launchSeatedMsg = false;

function triggerBlast(power = 1.0, flashAlpha = 0.85) {
  audio.explosion(power);
  finaleShake = Math.max(finaleShake, 0.55 * power);
  trHitFlash = Math.max(trHitFlash, flashAlpha);
}

function scheduleAfterSpeech(minMs, extraQuietMs, fn) {
  const start = performance.now();
  const check = () => {
    const elapsed = performance.now() - start;
    const busy = logQueue.length > 0 || audio.isSpeaking() || logTimer > 0;
    if (elapsed >= minMs && (!busy || elapsed >= minMs + 14000)) {
      timers.push(setTimeout(fn, extraQuietMs));
    } else {
      timers.push(setTimeout(check, 600));
    }
  };
  timers.push(setTimeout(check, Math.min(minMs, 2000)));
}

function startAct5Finale() {
  stage = 'finale';
  finaleStep = 'rest';
  audio.updateEngine(0);
  audio.loadBlastSample();
  trialCourse.grp.visible = false;
  flightTarget.classList.add('hidden');
  aimReticle.classList.add('hidden');
  flightBar.classList.add('hidden');
  trialHud.classList.add('hidden');
  lookBar.classList.remove('hidden');
  ctrlHint.classList.remove('hidden');
  ctrlHint.innerHTML = '<b>W/A/S/D</b> Roam &amp; Rest inside MQ-01 · <b>Drag</b> Look Around';
  actLabel.textContent = 'ACT V · AFTER TRAINING';
  objLine.textContent = 'Catch your breath & explore MQ-01…';
  setPrompt('');
  bridge.setFlightMode(false);
  bridge.setPowerLevel(true);
  bridge.setMuqueSpeedBoost(false);
  bridge.setMuqueArmed(false);
  bridge.setMuqueTarget(0.2, 5.2, 0.2); // Muque steps into Bay 02
  gatePasskeyGiven = true;
  gateUnlocked = false;
  bridge.setAirlockUnlocked(false);
  bridge.setAirlockOpen(false);
  audio.setTension(0.45);
  log('MUQUE', "Well done, man — you handled her great! Oh, here's the exterior blast gate passkey: 7-4-0-9. Take a breather, I'll check the cells.", 6.0, false, 'warm');

  // Crisp realistic pacing after training: brief quiet window -> BLAST #1 + alarm -> P2 SPRINTS to P1 immediately!
  scheduleAfterSpeech(11000, 2000, () => {
    if (stage !== 'finale' || finaleStep !== 'rest') return;
    finaleStep = 'blast1';
    if (isRestingOnBunk) toggleBunkRest(true); // Blast #1 jolts Kael awake off the bunk!
    triggerBlast(1.25, 0.85);
    audio.setTension(0.95);
    bridge.setEmergencyAlarm(true); // Strobing crimson emergency & fire lights!
    actLabel.textContent = 'ACT V · BLAST & FIRE ALERT';
    objLine.textContent = 'Massive blast outside — talk to Muque!';
    // Immediate fire crackling, rumble & klaxon right after the boom!
    timers.push(setTimeout(() => {
      if (stage === 'finale') { audio.startFire(0.58); audio.startTremor(0.38); audio.startAlarm(); }
    }, 680));
    // P2 reacts INSTANTLY — sprints right up toward P1 in panic!
    bridge.setMuqueSpeedBoost(true);
    bridge.setMuqueTarget(walkX + 0.85, walkZ - 1.35, Math.atan2(-(0.85), 1.35));
    [0.2, 0.44, 0.68, 0.92, 1.16].forEach(d => timers.push(setTimeout(() => audio.footstep('metal'), d * 1000)));
    timers.push(setTimeout(() => {
      if (stage !== 'finale') return;
      log('MUQUE', "Did you hear that too?! WHAT was that?!", 3.1, true, 'urgent');
      timers.push(setTimeout(() => {
        if (stage !== 'finale') return;
        log('KAEL', "That shook the whole hull… is somebody attacking us?!", 3.3, true, 'scared');
      }, 2400));
      // Immediately sprint to Gear Locker, grab her weapon, and tell P1 to grab his & unlock the gate (7409)!
      timers.push(setTimeout(() => {
        if (stage !== 'finale') return;
        finaleStep = 'arm';
        bridge.setMuqueTarget(2.15, 2.35, 0.45);
        timers.push(setTimeout(() => {
          if (stage !== 'finale') return;
          bridge.setLockerOpen(true);
          audio.lockerOpen(true);
          audio.cellLoad();
          bridge.setMuqueArmed(true); // Muque visibly grabs her plasma rifle!
          bridge.setMuqueTarget(0.85, 2.25, -0.35);
          log('MUQUE', "Grab your weapon too — FAST! Unlock the blast gate with 7-4-0-9 and let's check outside!", 5.2, true, 'urgent');
          objLine.textContent = 'Grab your rifle at Locker, then unlock Blast Gate [7409] to go outside!';
        }, 1150));
      }, 4800));
    }, 900));
  });
}

// ---------- NEW ACT IV: "THE MIMIC SIGNAL" (Unhurried Psychological Mystery + Observation!) ----------
let probeExtracted = false;
let mimicP1 = false, mimicP2 = false, mimicExposed = false, mimicDone = false, mimicPingCd = 1.4;

function syncMimicList() {
  if (!ms1El || !ms2El || !ms3El) return;
  ms1El.className = mimicP1 ? 'ok' : 'cur';
  ms1El.textContent = (mimicP1 ? '✓ ' : '▸ ') + '1 · Harmonic Pylon';
  ms2El.className = mimicP2 ? 'ok' : (mimicP1 ? 'cur' : '');
  ms2El.textContent = (mimicP2 ? '✓ ' : (mimicP1 ? '▸ ' : '○ ')) + '2 · Echo Reflection Relay';
  ms3El.className = mimicDone ? 'ok' : ((mimicP1 && mimicP2) || mimicExposed ? 'cur' : '');
  ms3El.textContent = (mimicDone ? '✓ ' : (((mimicP1 && mimicP2) || mimicExposed) ? '▸ ' : '○ ')) + '3 · Central Monolith Core';
}

function getMimicActiveTarget() {
  const pos = shipExt.getMimicPositions();
  if (!mimicP1) return pos.pylon1;
  if (!mimicP2) return pos.pylon2;
  return pos.monolith;
}

function updateMimicHud(dt, t) {
  if (stage !== 'finale' || finaleStep !== 'mimic_hunt' || !shipExt.grp.visible) {
    mimicHud?.classList.add('hidden');
    return;
  }
  mimicHud?.classList.remove('hidden');
  syncMimicList();
  const target = getMimicActiveTarget();
  const dx = target.x - extWalkX, dz = target.z - extWalkZ;
  const dist = Math.hypot(dx, dz);
  const prox = Math.max(0, Math.min(1, 1 - (dist - 3.5) / 30.0));
  if (mimicDistEl) mimicDistEl.textContent = `${Math.round(dist)} m`;
  if (mimicStrength) mimicStrength.style.width = `${Math.round(12 + prox * 88)}%`;

  // Bearing needle relative to camera forward (-sin(extYaw), -cos(extYaw))
  const tgtYaw = Math.atan2(-dx, -dz);
  const rel = tgtYaw - extYaw;
  if (mimicArrow) mimicArrow.style.transform = `rotate(${(-rel * 180 / Math.PI).toFixed(1)}deg)`;

  // Spatial crystalline echo ping accelerates & warms as you close distance
  mimicPingCd -= dt;
  if (mimicPingCd <= 0) {
    mimicPingCd = 2.15 - prox * 1.45;
    audio.mimicPing(prox);
  }

  // Live oscilloscope echo wave (throttled ~20 Hz to save CPU/GPU during the hunt!)
  if (mimicWaveCtx && (mimicHudTick++ % 3 === 0)) {
    const W = 176, H = 44;
    mimicWaveCtx.fillStyle = '#04060d';
    mimicWaveCtx.fillRect(0, 0, W, H);
    mimicWaveCtx.strokeStyle = 'rgba(255,255,255,0.08)';
    mimicWaveCtx.lineWidth = 1;
    mimicWaveCtx.beginPath(); mimicWaveCtx.moveTo(0, H / 2); mimicWaveCtx.lineTo(W, H / 2); mimicWaveCtx.stroke();
    mimicWaveCtx.strokeStyle = prox > 0.65 ? '#62f5c8' : '#b97aff';
    mimicWaveCtx.lineWidth = 2;
    mimicWaveCtx.beginPath();
    const jitter = (1 - prox) * 11;
    for (let x = 0; x <= W; x += 3) {
      const env = 0.28 + 0.72 * Math.pow(Math.max(0, Math.sin(x * 0.045 - t * (2.6 + prox * 2.2))), 4);
      const y = H / 2 + Math.sin(x * (0.14 + prox * 0.04) - t * 6.0) * (14 * env) + Math.sin(x * 1.3 + t * 19) * jitter * 0.35;
      if (x === 0) mimicWaveCtx.moveTo(x, y); else mimicWaveCtx.lineTo(x, y);
    }
    mimicWaveCtx.stroke();
  }
}

function startAct4MimicSignal() {
  stage = 'finale';
  finaleStep = 'arm';
  mimicP1 = false; mimicP2 = false; mimicExposed = false; mimicDone = false; mimicPingCd = 1.6;
  gatePasskeyGiven = true;
  gateUnlocked = false;
  audio.updateEngine(0);
  audio.loadBlastSample();
  trialCourse.grp.visible = false;
  flightTarget.classList.add('hidden');
  aimReticle.classList.add('hidden');
  flightBar.classList.add('hidden');
  trialHud.classList.add('hidden');
  lookBar.classList.remove('hidden');
  ctrlHint.classList.remove('hidden');
  ctrlHint.innerHTML = '<b>W/A/S/D</b> Move · <b>Tab</b> Mouse Look · <b>Click / H</b> Grab Rifle &amp; Check Bay 02 Gate';
  bridge.setFlightMode(false);
  bridge.setPowerLevel(true);
  bridge.setAirlockUnlocked(false);
  bridge.setAirlockOpen(false);
  bridge.setMuqueTarget(0.85, 1.85, -0.35);
  shipExt.setProbeVisible(false);
  shipExt.setMimicVisible(true);
  shipExt.setMimicPylonState(1, false);
  shipExt.setMimicPylonState(2, false);
  shipExt.setMimicCoreState('idle');
  shipExt.setMimicAtmosphere(0.35);
  audio.setTension(0.76);
  audio.mimicEcho();

  actLabel.textContent = 'ACT IV · THE MIMIC SIGNAL';
  objLine.textContent = 'Listen to Muque — signal shifted outside MQ-01…';

  // Unhurried 3-beat bridge realization (Muque is physically right beside Kael!)
  log('MUQUE', "Wait… that signal just stopped coming from deep space.", 4.2, true, 'curious');
  timers.push(setTimeout(() => {
    if (stage !== 'finale' || finaleStep !== 'arm') return;
    audio.mimicEcho();
    log('KAEL', "That's my own distress call from RV-04. Eighty meters outside.", 4.0, true, 'amazed');
  }, 4800));
  timers.push(setTimeout(() => {
    if (stage !== 'finale' || finaleStep !== 'arm') return;
    bridge.setLockerOpen(true);
    bridge.setMuqueSpeedBoost(true);
    bridge.setMuqueArmed(true);
    bridge.setMuqueTarget(0.85, 2.15, -0.35);
    audio.lockerOpen(true);
    audio.cellLoad();
    log('MUQUE', "Impossible. Passkey is 7-4-0-9. Grab your rifle and meet me at the Bay 02 gate.", 5.0, true, 'urgent');
    objLine.textContent = 'Grab rifle at Locker → open Bay 02 → enter 7409 at Exterior Blast Gate!';
    ctrlHint.innerHTML = '<b>W/A/S/D</b> Move · <b>Tab</b> Mouse Look · <b>Click / H</b> Grab Rifle &amp; Open Bay 02 Gate [7409]';
  }, 9400));
}

function syncMimicPylon(idx) {
  if (idx === 1 && !mimicP1) {
    mimicP1 = true;
    discoveries.add('beacon');
    audio.pylonSync(1);
    shipExt.setMimicPylonState(1, true);
    shipExt.setMimicAtmosphere(0.58);
    syncInvUI();
    syncMimicList();
    shipExt.setMuqueObserve(true, 12.8, 30.2, 17.5, 41.0);
    objLine.textContent = 'Pylon 1 linked — track the echo radar to Relay 2!';
    log('KAEL', "Same frequency as Buoy-07… it's recording.", 3.8, true, 'curious');
    timers.push(setTimeout(() => {
      if (stage === 'finale' && finaleStep === 'mimic_hunt') {
        log('MUQUE', "And it's feeding power straight into that tower.", 3.8, true, 'serious');
      }
    }, 4200));
  } else if (idx === 2 && !mimicP2) {
    mimicP2 = true;
    discoveries.add('vent');
    audio.pylonSync(2);
    shipExt.setMimicPylonState(2, true);
    shipExt.setMimicAtmosphere(0.88);
    syncInvUI();
    syncMimicList();
    shipExt.setMuqueObserve(true, 19.6, 36.2, 17.5, 41.0);
    objLine.textContent = 'Look UP at the sky-shield — now approach the Central Monolith!';
    log('KAEL', "My hull ID is etched inside the crystal. It was listening.", 4.2, true, 'amazed');
    timers.push(setTimeout(() => {
      if (stage === 'finale' && finaleStep === 'mimic_hunt') {
        log('MUQUE', "Look up — it's holding a shield over the whole valley.", 4.2, true, 'urgent');
      }
    }, 4600));
  }
  if (mimicP1 && mimicP2 && !mimicExposed) {
    exposeMimicCore();
  }
}

function exposeMimicCore() {
  if (mimicExposed || mimicDone) return;
  mimicExposed = true;
  audio.stationLock(3);
  shipExt.setMimicCoreState('exposed');
  shipExt.setMimicAtmosphere(1.0);
  syncMimicList();
  shipExt.setMuqueObserve(true, 14.5, 37.8, 17.5, 41.0);
  objLine.textContent = 'Monolith core exposed — inspect / shut down the loop [H / Click]!';
  timers.push(setTimeout(() => {
    if (stage === 'finale' && finaleStep === 'mimic_hunt' && !mimicDone) {
      log('MUQUE', "Wait… it wasn't trapping us. It was holding the sky back.", 4.2, true, 'serious');
    }
  }, 1600));
}

function triggerMimicCollapse() {
  if (mimicDone) return;
  mimicDone = true;
  mimicExposed = true;
  finaleStep = 'mimic_collapse';
  mimicHud?.classList.add('hidden');
  syncMimicList();
  shipExt.setMimicCoreState('shattering');
  shipExt.setMuqueObserve(true, extWalkX + 2.8, extWalkZ - 2.2, 17.5, 41.0);
  audio.shieldShatter();
  finaleShake = 1.05;
  trHitFlash = 0.78;
  audio.setTension(0.95);
  actLabel.textContent = 'ACT IV · SKY-SHIELD SHATTERED';
  objLine.textContent = 'The orbital shield just broke — watch the sky!';
  log('KAEL', "The sky shield — it just broke!", 3.6, true, 'scared');

  // 5.5 s eerie quiet while glowing points ignite across the upper sky
  timers.push(setTimeout(() => {
    if (stage !== 'finale' || finaleStep !== 'mimic_collapse') return;
    shipExt.setBlastFX(1); // 12-rock cratered stony asteroid shower ignites across the horizon ring!
    objLine.textContent = 'Incoming fire streaks breaking through the upper atmosphere…';
  }, 5500));

  // 11.0 s -> BLAST #1 + 10 s Sky-Defense Blaster Barrage!
  timers.push(setTimeout(() => {
    if (stage !== 'finale' || finaleStep !== 'mimic_collapse') return;
    finaleStep = 'defend';
    triggerBlast(1.22, 0.72);
    shipExt.setMuqueSkyDefense(true);
    if (!inventory.has('rifle')) inventory.add('rifle');
    rifleEquipped = true;
    fpsReticle?.classList.add('rifle');
    syncInvUI();
    actLabel.textContent = 'ACT V · INCOMING ASTEROID SHOWER';
    objLine.textContent = 'Aim UP & shoot incoming asteroids with your blaster! (10s)';
    log('MUQUE', "Look up! Incoming asteroids — blasters out!", 3.6, true, 'urgent');
    timers.push(setTimeout(() => {
      if (stage !== 'finale' || finaleStep !== 'defend') return;
      finaleStep = 'blast2';
      triggerBlast(1.5, 0.96);
      shipExt.setMuqueSkyDefense(false);
      shipExt.setBlastFX(2);
      audio.setFireLevel(0.95);
      audio.startTremor(0.85);
      audio.startAlarm();
      shipExt.setMuqueUrgent(true, extWalkX, extWalkZ);
      actLabel.textContent = 'ACT V · SHOWER INTENSIFYING — RETREAT!';
      objLine.textContent = 'Too many asteroids! RUN back up MQ-01 ramp right now!';
      log('MUQUE', "Too many! Back to the ship — run!", 3.6, true, 'urgent');
    }, 10000));
  }, 11000));
}

function advanceFinale() {
  audio.consoleClick(720);
  // In Act V exterior blasts, position player cleanly facing MQ-01 from the scorched ground
  if (finaleStep === 'arm') {
    finaleStep = 'mimic_hunt';
    setPrompt('');
    bridge.setLockerOpen(true);
    shipExt.setProbeVisible(false);
    shipExt.setMimicVisible(true);
    shipExt.setMimicPylonState(1, false);
    shipExt.setMimicPylonState(2, false);
    shipExt.setMimicCoreState('idle');
    shipExt.setMimicAtmosphere(0.45);
    shipExt.setBlastFX(0);
    shipExt.setMuqueUrgent(false);
    if (!inventory.has('rifle')) inventory.add('rifle');
    rifleEquipped = true;
    fpsReticle?.classList.add('rifle');
    syncInvUI();
    shipExt.snapMuque(6.0, 23.0, Math.atan2(10.5 - 6.0, 29.0 - 23.0));
    shipExt.setMuqueObserve(true, 6.4, 24.5, 10.5, 29.0);
    scene.fog = null;
    showScene('exterior');
    extWalkX = 4.0; extWalkZ = 22.0;
    extYaw = Math.atan2(-(10.5 - 4.0), -(29.0 - 22.0));
    extYawGoal = extYaw; extPitch = 0.04;
    lookBar.classList.add('hidden');
    ctrlHint.innerHTML = '<b>WASD</b> Move · <b>H</b> Aim · <b>Space</b> Shoot · <b>Click / H</b> Inspect Pylons &amp; Monolith · <b>L</b> Light';
    actLabel.textContent = 'ACT IV · THE MIMIC SIGNAL';
    objLine.textContent = 'Follow the Echo Radar through the fog to Pylon 1!';
    log('KAEL', "The fog's humming. Look at those rings coming off the ridge.", 3.8, true, 'curious');
    timers.push(setTimeout(() => {
      if (stage === 'finale' && finaleStep === 'mimic_hunt') {
        log('MUQUE', "Follow the echo radar. Stay close — observe before shooting.", 4.2, true, 'serious');
      }
    }, 4200));
  } else if (finaleStep === 'search') {
    finaleStep = 'searching';
    setPrompt('');
    [0.4, 0.95, 1.5, 2.05].forEach(d => timers.push(setTimeout(() => audio.footstep('stone'), d * 1000)));
    log('KAEL', "Nothing here… no ships, no tracks… wait—", 3.8, false, 'curious');
    scheduleAfterSpeech(5500, 2200, () => {
      if (stage !== 'finale') return;
      finaleStep = 'blast2';
      triggerBlast(1.5, 0.96);
      shipExt.setBlastFX(2); // BLAST #2 right near MQ-01 — fire & black smoke surround the ship!
      audio.setFireLevel(0.95); // Fire crackle roars loudly around burning MQ-01!
      audio.startTremor(0.85);  // Continuous deep seismic ground rumble!
      audio.startAlarm();       // Ensure klaxon keeps wailing loudly!
      shipExt.setMuqueUrgent(true, extWalkX, extWalkZ); // Muque sprints straight toward P1 in panic!
      actLabel.textContent = 'ACT V · DIRECT STRIKE NEAR MQ-01';
      objLine.textContent = 'MQ-01 is surrounded by fire & black smoke — run back!';
      setPrompt('[F] / Click · Run Back to MQ-01!', 'violet');
      timers.push(setTimeout(() => {
        if (stage === 'finale') log('MUQUE', "NO! Right beside the ship! We have to leave RIGHT NOW — run back with me!", 4.4, false, 'urgent');
      }, 1100));
    });
  } else if (finaleStep === 'blast2') {
    finaleStep = 'check';
    setPrompt('');
    [0.2, 0.48, 0.76, 1.04].forEach(d => timers.push(setTimeout(() => audio.footstep('stone'), d * 1000)));
    extWalkX = 2.0; extWalkZ = 22.0; extYaw = 0.08; extYawGoal = 0.08; extPitch = 0.08;
    actLabel.textContent = 'ACT V · CHECKING MQ-01';
    objLine.textContent = 'Hull held — hairline cracks across the canopy glass!';
    log('KAEL', "Thank god… she's still standing! Just scorched — wait, the canopy glass is cracked!", 4.8, false, 'amazed');
    log('MUQUE', "This is the time. We need to leave — right now!", 4.2, false, 'urgent');
    scheduleAfterSpeech(4200, 1400, () => {
      if (stage !== 'finale') return;
      finaleStep = 'blast3';
      triggerBlast(1.35, 0.88); // BLAST #3!
      setPrompt('[F] / Click · Take Your Seat & Launch MQ-01!', 'violet');
      timers.push(setTimeout(() => {
        if (stage === 'finale') log('KAEL', "Third blast — boarding now!", 3.0, false, 'scared');
      }, 1200));
    });
  } else if (finaleStep === 'blast3') {
    finaleStep = 'launch';
    toggleAim(false);
    mimicHud?.classList.add('hidden');
    scene.fog = null;
    setPrompt('');
    audio.doorOpen(true);
    bridge.setEmergencyAlarm(true);
    audio.startAlarm();
    showScene('bridge');
    crackEl.classList.remove('hidden'); crackEl.classList.add('ch2-cracks'); crackEl.style.opacity = '0.82';
    ctrlHint.innerHTML = '<b>ACT V FINALE</b> · Boarding, Seating &amp; Emergency Launch…';
    // Beat 1: Both board through the rear airlock — Muque hurries ahead to her pilot seat!
    bridge.snapMuque(0.72, 1.35, Math.PI);
    bridge.setMuqueSeated(true, false);
    walkX = -0.18; walkZ = 2.65; bridgeYaw = -0.22; bridgeYawGoal = -0.22; bridgePitch = -0.02;
    finaleShake = 0.35;
    finaleLaunchT = 0;
    launchIgnited = false;
    launchSeatedMsg = false;
    actLabel.textContent = 'ACT V · BOARDING MQ-01';
    objLine.textContent = 'Muque hurries to her pilot seat…';
    saveCloudProgress({ ch2Cleared: true }, true);
    log('MUQUE', "Straight to your seat beside me — go!", 3.0, false, 'urgent');
    timers.push(setTimeout(() => {
      if (stage !== 'finale') return;
      audio.seatSwivel();
      actLabel.textContent = 'ACT V · TAKING SEATS';
      objLine.textContent = 'Muque sits at the helm — taking the seat beside her…';
      log('KAEL', "Strapped in. Punch it!", 2.6, false, 'warm');
    }, 3800));
    timers.push(setTimeout(() => {
      if (stage !== 'finale') return;
      launchIgnited = true;
      bridge.setMuqueSeated(true, true);
      audio.consoleClick(820);
      setTimeout(() => audio.stationLock(3), 220);
      audio.thrusterRoar();
      actLabel.textContent = 'ACT V · ENGINE IGNITION';
      objLine.textContent = 'Muque fires the main engines — spooling up for liftoff…';
      log('MUQUE', "Engines hot — full burn!", 3.0, false, 'urgent');
    }, 7400));
    timers.push(setTimeout(() => {
      if (stage !== 'finale') return;
      actLabel.textContent = 'ACT V · LIFTOFF & CLIMB';
      objLine.textContent = 'MQ-01 lifts off — pitching back past the impact zone!';
      audio.thrusterRoar();
      log('KAEL', "We're off the ground!", 2.8, false, 'amazed');
    }, 12200));
    timers.push(setTimeout(() => {
      if (stage !== 'finale') return;
      audio.stopAlarm();
      audio.stopFire();
      audio.stopTremor();
      bridge.setEmergencyAlarm(false);
      actLabel.textContent = 'ACT V · BREAKING ORBIT';
      objLine.textContent = 'Escaping M64 gravity — setting course toward the unknown signal…';
      log('MUQUE', "Breaking orbit. Setting vector for the signal.", 3.6, false, 'warm');
    }, 17600));
    timers.push(setTimeout(() => {
      stage = 'end';
      audio.stopAlarm();
      audio.stopFire();
      audio.stopTremor();
      shipExt.setMuqueUrgent(false);
      bridge.setEmergencyAlarm(false);
      ctrlHint.classList.add('hidden');
      endLine.innerHTML = `<i>Inside M64's basalt fog, ${getPlayerName()} and <b>Muque</b> traced the mimic signal echoing RV-04's distress call to an ancient crystalline monolith. Shutting down its core shattered the valley's orbital shield — forcing them through fiery falling asteroids to board <b>MQ-01</b>, sit side by side, and launch into deep space toward the unknown signal.</i><br><br>${chosenLine}`;
      endCard.classList.remove('hidden');
    }, 22400));
  }
}

function updateAct4Trials(dt, t) {
  if (trCrashed) {
    trShake = Math.max(0, trShake - dt * 1.4);
    trHitFlash = Math.max(0, trHitFlash - dt * 1.4);
    hurtEl.style.opacity = trHitFlash.toFixed(2);
    if (trRepairActive > 0) {
      trRepairProg = Math.min(1, trRepairProg + dt / 3.2);
      document.getElementById(`rep-bar-${trRepairActive}`).style.width = `${Math.round(trRepairProg * 100)}%`;
      if (trRepairActive === 1) {
        crackEl.style.opacity = String(Math.max(0, 1 - trRepairProg));
        trShake = Math.max(trShake, 0.22);
      } else if (trRepairActive === 2) {
        trShield = Math.round(10 + trRepairProg * 90);
      } else if (trRepairActive === 3) {
        trHeat = Math.round(88 - trRepairProg * 64);
      }
      if (trRepairProg >= 1) {
        const done = trRepairActive;
        trRepairActive = 0; trRepairStep = done;
        bridge.setRepairFX(0);
        const btn = document.getElementById(`rep-${done}`);
        btn.classList.remove('working'); btn.classList.add('done');
        repBadge.textContent = `REPAIR ${done} / 3`;
        audio.stationLock(done);
        if (done === 1) {
          crackEl.classList.add('hidden'); crackEl.style.opacity = '';
          document.getElementById('rep-2').disabled = false;
          repHint.textContent = 'Hull sealed! Click Process 2 to rebuild shields.';
          log('MUQUE', "Hull's sealed tight.", 2.6, true, 'calm');
        } else if (done === 2) {
          trShield = Math.min(100, 100 + fieldPatchBonus);
          document.getElementById('rep-3').disabled = false;
          repHint.textContent = 'Shields back at 100%! Click Process 3 to align thrusters.';
          log('MUQUE', "Shields back at full strength.", 2.8, true, 'calm');
        } else {
          trHeat = 24;
          bridge.setMuqueTarget(2.55, -1.95, -0.82);
          audio.levelPass();
          repHint.textContent = 'All 3 repairs complete! Click Resume Training.';
          repResume.disabled = false;
          log('MUQUE', `She's yours again. Pick up right where you left off, ${getPlayerName()}.`, 4.6, true, 'warm');
        }
      }
    }
    const sx = (Math.random() - 0.5) * trShake * 0.16;
    const sy = (Math.random() - 0.5) * trShake * 0.16;
    camera.position.set(sx, 1.85 + sy, 0.6);
    bridge.update(dt, t, null, { yIn: 0, pIn: 0, speed: 0, heat: trHeat, shield: trShield, pitch: trPitch, roll: trRoll, level: trLevel });
    return;
  }
  let thr = 0, yIn = 0, pIn = 0;
  const K = settings.keys;
  if (keys.has(K.fwd) || (trLevel === 1 && keys.has('arrowup'))) thr += 1;
  if (keys.has(K.back)) thr -= 1;
  if (keys.has(K.left) || keys.has('arrowleft')) yIn += 1;
  if (keys.has(K.right) || keys.has('arrowright')) yIn -= 1;
  if (keys.has(K.pitchUp) || keys.has('arrowup')) pIn += 1;
  if (keys.has(K.pitchDown) || keys.has('arrowdown')) pIn -= 1;
  const boosting = keys.has(K.boost) && trHeat < 95;
  const braking = keys.has(K.brake);
  const thrustMod = chosenMod === 'THRUST+' ? 1.18 : 1.0;
  const hitCap = chosenMod === 'DEFLECTOR+' ? TR_HIT_LIMIT + 1 : TR_HIT_LIMIT;

  // Level 5 shear crosswind pushes nose gently so Kael trims actively!
  const shearDrift = trLevel === 5 ? Math.sin(t * 1.45) * 0.28 : 0;
  trYawRate = yIn * 0.95 + shearDrift;
  trPitchRate = pIn * 0.72;
  trYaw = Math.max(-0.62, Math.min(0.62, trYaw + trYawRate * dt));
  trPitch = Math.max(-0.38, Math.min(0.38, trPitch + trPitchRate * dt));
  trRoll += (-yIn * 0.24 - trRoll) * Math.min(1, dt * 6);
  // Gentle self-centering in Levels 1/3/4/5 so reticle feels crisp
  if (trLevel !== 2) {
    trYaw *= Math.pow(0.45, dt);
    trPitch *= Math.pow(0.45, dt);
  }

  const maxSpd = boosting ? 92 * thrustMod : 62 * thrustMod;
  if (thr !== 0) trSpeed = Math.max(0, Math.min(maxSpd, trSpeed + thr * (boosting ? 56 : 36) * thrustMod * dt));
  if (braking) trSpeed *= Math.pow(0.06, dt);
  else trSpeed *= Math.pow(0.92, dt);
  // Real takeoff inertia: forward thrust (W / Shift) tilts the nose UP / pulls back; braking dips forward!
  const accel = (trSpeed - trPrevSpeed) / Math.max(0.008, dt);
  trPrevSpeed = trSpeed;
  const targetAccelPitch = Math.max(-0.09, Math.min(0.16, accel * 0.0028 + (thr > 0 ? (boosting ? 0.115 : 0.068) : 0)));
  const targetPullZ = Math.max(-0.10, Math.min(0.28, accel * 0.0044 + (thr > 0 ? (boosting ? 0.17 : 0.09) : 0)));
  trAccelPitch += (targetAccelPitch - trAccelPitch) * Math.min(1, dt * 4.5);
  trPullZ += (targetPullZ - trPullZ) * Math.min(1, dt * 4.5);
  if (trCooling > 0) trCooling -= dt;
  const targetHeat = trCooling > 0 ? 22 : (boosting ? 98 : 24 + (trSpeed / 92) * 34);
  trHeat += (targetHeat - trHeat) * dt * (trCooling > 0 ? 2.4 : (boosting ? 0.45 : 0.35));

  audio.updateEngine(trSpeed / 90);
  trShake = Math.max(0, trShake - dt * 2.2);
  trHitFlash = Math.max(0, trHitFlash - dt * 2.2);
  hurtEl.style.opacity = trHitFlash.toFixed(2);
  if (trLevel === 5) trShake = Math.max(trShake, 0.28 + (boosting ? 0.22 : 0));

  trDodgeX = Math.max(-22, Math.min(22, trDodgeX - yIn * 22 * dt));
  trialCourse.update(dt, {
    speed: trSpeed,
    yawRate: trYawRate,
    pitchRate: trPitchRate,
    showRocks: trLevel === 4,
    showSquall: trLevel === 5,
    dodgeX: trDodgeX,
    onHit: () => {
      if (trCrashed || trTransitioning) return;
      trHits++;
      trShield = Math.max(0, 100 - trHits * 18);
      fbHits.textContent = String(Math.min(trHits, TR_HIT_LIMIT));
      fbHitsWrap.className = trHits >= 4 ? 'danger' : (trHits >= 3 ? 'warn' : '');
      trHitFlash = 0.85; trShake = 1.45;
      audio.rockHit();
      if (trHits > hitCap) {
        triggerTrainingCrash();
      } else if (trHits === hitCap) {
        log('MUQUE', `That's ${hitCap} hits! One more rock and I'm taking over!`, 3.6, true, 'urgent');
      }
    }
  });

  // Update bridge Helm CRT + animated yoke!
  bridge.update(dt, t, null, { yIn, pIn, speed: trSpeed, heat: trHeat, shield: trShield, pitch: trPitch, roll: trRoll, level: trLevel });
  const sx = (Math.random() - 0.5) * trShake * 0.14;
  const sy = (Math.random() - 0.5) * trShake * 0.14;
  camera.position.set(sx, 1.85 + sy - trAccelPitch * 0.45, 0.6 + trPullZ);
  camera.rotation.set(-0.04 + trPitch * 0.26 + trAccelPitch, trYaw * 0.32, trRoll * 0.12);

  // Per-level objectives & reticle!
  flightTarget.classList.add('hidden');
  aimReticle.classList.add('hidden');
  aimReticle.classList.remove('lock');
  if (trTransitioning) {
    fbSpd.textContent = Math.round(trSpeed);
    fbShd.textContent = Math.round(trShield);
    fbHeat.textContent = Math.round(trHeat);
    fbProg.style.width = '100%';
    return;
  }
  if (trLevel === 1) {
    if (trSpeed >= 40) trDist += trSpeed * dt;
    trProg = Math.min(1, trDist / 120);
    fbGoal.textContent = trSpeed < 40 ? `Hold [W] / [↑] throttle — speed ${Math.round(trSpeed)} / 40 m/s` : `Keep flying smooth — ${Math.round(trDist)} / 120 m`;
    if (trProg >= 1) passTrialLevel();
  } else if (trLevel === 2) {
    const mk = TR_MARKERS[trStep];
    const dx = trYaw - mk.x, dy = trPitch - mk.y;
    const locked = Math.hypot(dx, dy) < 0.16;
    if (locked) trProg = Math.min(1, trProg + dt * 0.72);
    const sx2 = window.innerWidth * (0.5 - (mk.x - trYaw) * 0.62);
    const sy2 = window.innerHeight * (0.34 - (mk.y - trPitch) * 0.52);
    aimReticle.classList.remove('hidden');
    aimReticle.classList.toggle('lock', locked);
    flightTarget.classList.remove('hidden');
    flightTarget.classList.toggle('lock', locked);
    flightTarget.style.left = `${Math.max(85, Math.min(window.innerWidth - 250, sx2))}px`;
    flightTarget.style.top = `${Math.max(138, Math.min(window.innerHeight - 160, sy2))}px`;
    ftMark.textContent = locked ? '◈' : '◇';
    ftTxt.textContent = `${mk.tag} · ${Math.round(trProg * 100)}%`;
    const hints = [];
    if (mk.x - trYaw > 0.08) hints.push('A / ←');
    else if (mk.x - trYaw < -0.08) hints.push('D / →');
    if (mk.y - trPitch > 0.06) hints.push('↑');
    else if (mk.y - trPitch < -0.06) hints.push('↓');
    fbGoal.textContent = locked
      ? `LOCKED! Hold steady on ${mk.tag} (${Math.round(trProg * 100)}%)`
      : `Hold [ ${hints.join(' + ') || 'CENTER'} ] to move ${mk.tag} into ⊕ (${trStep + 1} / 3)`;
    if (trProg >= 1) {
      trStep++; trProg = 0; audio.chime(660, 0.28);
      if (trStep >= TR_MARKERS.length) passTrialLevel();
    }
  } else if (trLevel === 3) {
    aimReticle.classList.remove('hidden');
    flightTarget.classList.remove('hidden');
    flightTarget.style.left = '50%'; flightTarget.style.top = '34%';
    ftMark.textContent = trBrakeArmed ? '◈' : '◇';
    ftTxt.textContent = trBrakeArmed ? 'HOLD [SPACE]' : 'BUOY';
    if (!trBrakeArmed) {
      trProg = Math.min(0.5, (trSpeed / 38) * 0.5);
      fbGoal.textContent = `Build speed > 35 m/s (${Math.round(trSpeed)} m/s)`;
      if (trSpeed >= 35) { trBrakeArmed = true; audio.chime(580, 0.25); }
    } else {
      trProg = 0.5 + Math.min(0.5, (1 - Math.min(1, trSpeed / 35)) * 0.5);
      fbGoal.textContent = `Hit [Space] Retro-Brake! Speed: ${Math.round(trSpeed)} m/s (< 6)`;
      if (trSpeed < 6) { trProg = 1; passTrialLevel(); }
    }
  } else if (trLevel === 4) {
    trDist += trSpeed * 0.72 * dt;
    trProg = Math.min(1, trDist / 220);
    fbGoal.textContent = trSpeed < 6
      ? `Hold [W] forward & weave rocks! ${Math.round(trDist)} / 220 m · Hits: ${trHits} / ${TR_HIT_LIMIT}`
      : `Slalom through rocks — ${Math.round(trDist)} / 220 m · Hits: ${trHits} / ${TR_HIT_LIMIT}`;
    if (trProg >= 1) passTrialLevel();
  } else if (trLevel === 5) {
    const centered = Math.hypot(trYaw, trPitch) < 0.19;
    aimReticle.classList.remove('hidden');
    aimReticle.classList.toggle('lock', centered && boosting);
    flightTarget.classList.remove('hidden');
    flightTarget.classList.toggle('lock', centered && boosting);
    flightTarget.style.left = `${window.innerWidth * (0.5 + trYaw * 0.45)}px`;
    flightTarget.style.top = `${window.innerHeight * (0.34 + trPitch * 0.42)}px`;
    ftMark.textContent = centered && boosting ? '◈' : '◇';
    ftTxt.textContent = `VECTOR GATE`;
    if (boosting && centered && trHeat < 92) trProg = Math.min(1, trProg + dt * 0.28);
    fbGoal.textContent = trHeat > 84
      ? 'OVERHEATING! Press [R] to vent coolant!'
      : 'Hold [Shift]+[W] centered in ⊕ ([R] cools)';
    if (trProg >= 1) passTrialLevel();
  }

  fbSpd.textContent = Math.round(trSpeed);
  fbShd.textContent = Math.round(trShield);
  fbHeat.textContent = Math.round(trHeat);
  fbProg.style.width = `${Math.round(trProg * 100)}%`;
}

// ---------- Inputs (180° look-around, Raycast clicks, [F], [1–5], [M]) ----------
function updateLookButtons(ang) {
  const norm = Math.atan2(Math.sin(ang), Math.cos(ang));
  document.querySelectorAll('#look-bar button').forEach(b => {
    const ba = parseFloat(b.dataset.ang);
    const diff = Math.abs(Math.atan2(Math.sin(norm - ba), Math.cos(norm - ba)));
    b.classList.toggle('active', diff < 0.35);
  });
}
document.querySelectorAll('#look-bar button').forEach(b => {
  b.addEventListener('click', () => {
    audio.consoleClick(620);
    const ang = parseFloat(b.dataset.ang);
    bridgeYawGoal = ang;
    walkX = 0;
    walkZ = Math.abs(ang) > 2.2 ? 1.35 : 0.6;
    walkVX = 0; walkVZ = 0;
    updateLookButtons(bridgeYawGoal);
  });
});

const keys = new Set();
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();

function toggleBunkRest(forceStand = false) {
  if (isRestingOnBunk || forceStand) {
    if (!isRestingOnBunk) return;
    isRestingOnBunk = false;
    eyelids.className = 'half';
    timers.push(setTimeout(() => { if (!isRestingOnBunk) eyelids.className = ''; }, 380));
    walkX = preRestX; walkZ = preRestZ;
    bridgePitch = -0.04;
    audio.footstep('metal');
    if (stage !== 'finale') setPrompt('');
  } else {
    isRestingOnBunk = true;
    preRestX = walkX; preRestZ = walkZ;
    audio.consoleClick(460);
    setPrompt('[H] / [W] / Click · Stand Up From Bunk', 'violet');
    timers.push(setTimeout(() => { if (isRestingOnBunk) eyelids.className = 'squint'; }, 650));
    timers.push(setTimeout(() => { if (isRestingOnBunk) eyelids.className = 'half'; }, 1450));
    timers.push(setTimeout(() => { if (isRestingOnBunk) eyelids.className = 'shut'; }, 2400));
  }
}

function handlePrimaryInteract() {
  if (interactCooldown > 0) return;
  if (isRestingOnBunk) { toggleBunkRest(false); return; }
  audio.consoleClick(700);
  if (stage === 'outpost' && act1Step === 'offer') drinkVioletVial();
  else if (stage === 'outpost' && act1Step === 'readyLeave') leaveOutpostToShip();
  else if (stage === 'exterior') enterBridge();
  else if (stage === 'bridge' && doneStations.size === STATION_ORDER.length) openComparator();
  else if (stage === 'explore') { lookBar.classList.add('hidden'); startAct4MimicSignal(); }
  else if (stage === 'finale' && finaleStep === 'arm') {
    if (!gateUnlocked) openPasskeyModal();
    else if (!bridge.isExitGateOpen()) { bridge.setAirlockOpen(true); audio.gateOpen(); }
    else advanceFinale();
  }
  else if (stage === 'finale' && ['search', 'blast2', 'blast3'].includes(finaleStep)) advanceFinale();
}

ctxPrompt.addEventListener('click', handlePrimaryInteract);

function triggerHoveredItem() {
  if (!hoveredItem) return false;
  const id = hoveredItem.stationId;
  if (!id) return false;
  audio.consoleClick(740);
  if (stage === 'outpost' && id === 'vial') { drinkVioletVial(); return true; }
  if (stage === 'outpost' && EXTRA_OBJECTS[id]) {
    if (id === 'out_door') { leaveOutpostToShip(); return true; }
    return true;
  }
  if (stage === 'outpost' && id === 'out_door') { leaveOutpostToShip(); return true; }
  if ((stage === 'exterior' || (stage === 'finale' && shipExt.grp.visible)) && id === 'ship_ramp') {
    if (stage === 'exterior') { enterBridge(); }
    else { finaleStep = 'blast3'; advanceFinale(); }
    return true;
  }
  if ((stage === 'exterior' || (stage === 'finale' && shipExt.grp.visible)) && id === 'wreck_rv04') {
    discoveries.add('rv04'); audio.pickupItem(); syncInvUI(); return true;
  }
  if ((stage === 'exterior' || (stage === 'finale' && shipExt.grp.visible)) && id === 'discovery_beacon') {
    discoveries.add('beacon'); audio.pickupItem(); syncInvUI(); return true;
  }
  if ((stage === 'exterior' || (stage === 'finale' && shipExt.grp.visible)) && id === 'mimic_pylon1') {
    syncMimicPylon(1); return true;
  }
  if ((stage === 'exterior' || (stage === 'finale' && shipExt.grp.visible)) && id === 'mimic_pylon2') {
    syncMimicPylon(2); return true;
  }
  if ((stage === 'exterior' || (stage === 'finale' && shipExt.grp.visible)) && id === 'mimic_core') {
    if (!(mimicP1 && mimicP2) && !mimicExposed) {
      objLine.textContent = 'Inspect Pylon 1 & Relay 2 first to trace the power tethers.';
      return true;
    }
    if (!mimicExposed) exposeMimicCore();
    else triggerMimicCollapse();
    return true;
  }
  if ((stage === 'exterior' || (stage === 'finale' && shipExt.grp.visible)) && id === 'fallen_probe') {
    return true;
  }
  if ((stage === 'exterior' || (stage === 'finale' && shipExt.grp.visible)) && id === 'discovery_vent') {
    discoveries.add('vent'); audio.pickupItem(); syncInvUI(); return true;
  }
  if (stage === 'finale' && shipExt.grp.visible && hoveredItem.isHazard) {
    if (inventory.has('rifle')) { rifleEquipped = true; syncInvUI(); fireEquippedRifle(); }
    else objLine.textContent = 'Grab the scout rifle from the Gear Locker first.';
    return true;
  }
  if (stage === 'bridge' || stage === 'explore' || stage === 'finale') {
    if (stage === 'finale' && !shipExt.grp.visible) {
      if (id === 'airlock') {
        const open = bridge.toggleAirlock();
        audio.doorOpen(!open);
        return true;
      }
      if (id === 'exit_gate') {
        if (!gateUnlocked) { openPasskeyModal(); return true; }
        if (!bridge.isExitGateOpen()) {
          bridge.setAirlockOpen(true); audio.gateOpen();
          objLine.textContent = 'Blast Gate OPEN — click again or walk through to check outside!';
          return true;
        }
        audio.gateClose();
        if (finaleStep === 'arm' || finaleStep === 'blast1') {
          finaleStep = 'arm';
          advanceFinale();
        }
        return true;
      }
      if (id === 'locker') {
        if (!inventory.has('rifle')) {
          inventory.add('rifle'); rifleEquipped = true; arm.unlocked = true; arm.loaded = true; arm.ammo = 8;
          bridge.setLockerOpen(true); audio.lockerOpen(true); audio.cellLoad(); syncInvUI();
        }
        openArmoryPanel();
        return true;
      }
      if (id === 'bunk') {
        toggleBunkRest();
        return true;
      }
      return true;
    }
    activateStation(id);
    return true;
  }
  return false;
}

window.addEventListener('keydown', e => {
  if (passkeyOpen) {
    const pk = e.key.toLowerCase();
    if (pk === 'escape') { closePasskeyModal(); return; }
    if (pk === 'backspace') { passkeyInput = passkeyInput.slice(0, -1); audio.keypadBeep(520); renderPasskeyUI(); return; }
    if (pk === 'enter') { submitPasskey(); return; }
    if (/^[0-9]$/.test(pk)) handlePasskeyKey(pk);
    return;
  }
  if (settingsUI.isOpen() || authUI.isOpen()) return;
  const k = e.key.toLowerCase();
  if (k === 'tab') { e.preventDefault(); btnMouseLook?.click(); return; }
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k) && !settingsUI.isOpen() && !authUI.isOpen()) {
    e.preventDefault();
  }
  if (k === 'escape' && stage === 'compare') { closeComparator(); return; }
  if (k === 'escape' && armOpen) { closeArmoryPanel(); return; }
  if (k === 'escape' && rxOpen) { closeReactorPanel(); return; }
  if (k === 'escape' && smOpen) { closeStarMap(); return; }
  if (k === 'escape' && p1Inspector.isOpen()) { p1Inspector.close(); return; }
  if (k === 'escape' && p2Inspector.isOpen()) { p2Inspector.close(); return; }
  if (k === 'o' && !e.repeat && stage !== 'trials') {
    if (p1Inspector.isOpen()) p1Inspector.close();
    else p1Inspector.open('tq');
    return;
  }
  if (k === 'p' && !e.repeat && stage !== 'trials') {
    if (p2Inspector.isOpen()) p2Inspector.close();
    else p2Inspector.open('tq');
    return;
  }
  if (k === 'v' && !e.repeat && stage !== 'trials' && stage !== 'mission') {
    toggleCameraMode();
    return;
  }
  if (p1Inspector.isOpen() || p2Inspector.isOpen()) return;
  if (smOpen || rxOpen || armOpen) return;
  const K = settings.keys;
  keys.add(k);
  if (e.repeat) return;
  if (k === 'l' && stage !== 'trials') { toggleFlashlight(); return; }
  if (k === 'c' && stage !== 'trials' && stage !== 'mission') {
    isCrouching = !isCrouching;
    camDipY = isCrouching ? -0.065 : 0.04;
    return;
  }
  if (k === K.mute) {
    const on = audio.toggle();
    document.getElementById('btn-snd').classList.toggle('on', on);
    document.getElementById('btn-snd').textContent = on ? 'Music' : 'Muted';
  }
  if (k === 'h' && isRestingOnBunk) { toggleBunkRest(true); return; }
  if ((k === 'w' || k === ' ' || k === 'escape') && isRestingOnBunk) { toggleBunkRest(true); return; }
  if (k === 'h') {
    if (triggerHoveredItem()) return;
    if (shipExt.grp.visible && rifleEquipped && inventory.has('rifle')) {
      toggleAim();
      return;
    }
    handlePrimaryInteract();
    return;
  }
  if (k === ' ' && shipExt.grp.visible && rifleEquipped && inventory.has('rifle')) {
    e.preventDefault();
    fireEquippedRifle();
    return;
  }
  if (k === K.interact) {
    if (!ctxPrompt.classList.contains('hidden')) handlePrimaryInteract();
    else if (triggerHoveredItem()) return;
    else handlePrimaryInteract();
  }
  if (k === K.vent && stage === 'trials') { trCooling = 1.6; audio.ventCool(); }
  else if (k === 'r' && stage !== 'trials' && stage !== 'mission') { triggerSuitPower(); return; }
  if (stage === 'bridge' || stage === 'explore') {
    if (k === '1') activateStation('reactor');
    if (k === '2') activateStation('shields');
    if (k === '3') activateStation('helm');
    if (k === '4') activateStation('starmap');
    if (k === '5') activateStation('array');
  }
});
window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));

canvas.addEventListener('pointerdown', e => {
  dragging = true; lastX = e.clientX; lastY = e.clientY;
  ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  if (stage === 'outpost' && act1Step === 'offer') {
    const h = raycaster.intersectObject(outpost.vial, true);
    if (h.length) { drinkVioletVial(); dragging = false; }
  } else if (stage === 'outpost' && act1Step !== 'wake') {
    const hits = raycaster.intersectObjects(outpost.clickables || [], false);
    if (hits.length) {
      const id = hits[0].object.userData.stationId;
      audio.consoleClick(720);
      if (id === 'out_door') leaveOutpostToShip();
      dragging = false;
    }
  } else if (stage === 'exterior' || (stage === 'finale' && shipExt.grp.visible)) {
    const hId = hoveredItem?.stationId || '';
    const isInteractiveExt = hId.startsWith('discovery') || hId.startsWith('mimic_') || hId === 'wreck_rv04' || hId === 'ship_ramp';
    if (rifleEquipped && !isInteractiveExt) {
      if (fireEquippedRifle()) { dragging = false; return; }
    }
    const hits = raycaster.intersectObjects((shipExt.clickables || []).filter(o => o.visible), false);
    if (hits.length) {
      hoveredItem = hits[0].object.userData;
      triggerHoveredItem();
      dragging = false;
    }
  } else if (stage === 'bridge' || stage === 'explore' || (stage === 'finale' && !shipExt.grp.visible && (finaleStep === 'rest' || finaleStep === 'blast1' || finaleStep === 'arm'))) {
    const hits = raycaster.intersectObjects(bridge.clickables, false);
    if (hits.length) {
      if (stage === 'finale') {
        hoveredItem = hits[0].object.userData;
        triggerHoveredItem();
      } else {
        activateStation(hits[0].object.userData.stationId);
      }
      dragging = false;
    }
  }
});
window.addEventListener('pointermove', e => {
  const dx = ptrLocked ? (e.movementX || 0) : (e.clientX - lastX);
  const dy = ptrLocked ? (e.movementY || 0) : (e.clientY - lastY);
  if (dragging || ptrLocked) { vmLookDX += dx; vmLookDY += dy; }
  lastX = e.clientX; lastY = e.clientY;
  if (dragging || ptrLocked) {
    // Completely unrestricted 360° free look (pointer-lock OR drag!)
    const sens = isAiming ? 0.52 : 1.0;
    if (stage === 'exterior' || (stage === 'finale' && shipExt.grp.visible)) {
      extYawGoal -= dx * (ptrLocked ? 0.0028 : 0.0058) * sens;
      extPitch = Math.max(-1.35, Math.min(1.35, extPitch - dy * (ptrLocked ? 0.0024 : 0.0042) * sens));
    } else if (stage === 'outpost') {
      outYawGoal -= dx * (ptrLocked ? 0.0028 : 0.0058);
      bridgePitch = Math.max(-1.35, Math.min(1.35, bridgePitch - dy * (ptrLocked ? 0.0024 : 0.0042)));
    } else if (stage === 'bridge' || stage === 'explore' || stage === 'finale') {
      bridgeYawGoal -= dx * (ptrLocked ? 0.0028 : 0.006);
      bridgePitch = Math.max(-1.35, Math.min(1.35, bridgePitch - dy * (ptrLocked ? 0.0024 : 0.0042)));
      updateLookButtons(bridgeYawGoal);
    }
  }
  if (!dragging && (stage === 'bridge' || stage === 'explore' || stage === 'outpost' || stage === 'exterior' || stage === 'finale')) {
    if (ptrLocked) ndc.set(0, 0);
    else ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const list = stage === 'outpost'
      ? (outpost.clickables || [])
      : ((stage === 'exterior' || (stage === 'finale' && shipExt.grp.visible)) ? (shipExt.clickables || []).filter(o => o.visible) : bridge.clickables);
    const hits = raycaster.intersectObjects(list, false);
    if (hits.length) {
      hoveredItem = hits[0].object.userData;
      const cue = hoveredItem.isHazard ? 'Click / [H] Shatter Boulder' : `${hoveredItem.tip} · [H]`;
      if (ptrLocked) {
        switchTip.classList.add('hidden');
        fpsReticle?.classList.add('active');
        if (fpsRetCue) fpsRetCue.textContent = cue;
      } else {
        fpsReticle?.classList.remove('active');
        switchTip.textContent = cue;
        const tx = Math.max(12, Math.min(window.innerWidth - 290, e.clientX + 14));
        const ty = Math.max(12, Math.min(window.innerHeight - 105, e.clientY - 28));
        switchTip.style.left = `${tx}px`; switchTip.style.top = `${ty}px`;
        switchTip.classList.remove('hidden');
      }
      canvas.style.cursor = rifleEquipped ? 'crosshair' : 'pointer';
    } else {
      hoveredItem = null;
      fpsReticle?.classList.remove('active');
      switchTip.classList.add('hidden');
      canvas.style.cursor = ptrLocked ? 'none' : (rifleEquipped ? 'crosshair' : 'grab');
    }
  }
});
window.addEventListener('pointerup', () => { dragging = false; });
canvas.addEventListener('contextmenu', e => {
  if (shipExt.grp.visible && rifleEquipped && inventory.has('rifle')) {
    e.preventDefault();
    toggleAim();
  }
});
canvas.addEventListener('wheel', e => {
  if (stage === 'exterior') {
    e.preventDefault();
    extDist = Math.max(18, Math.min(52, extDist * Math.exp(e.deltaY * 0.001)));
  }
}, { passive: false });

// ch2-begin onclick is wired cleanly inside applyCh2LockState()
document.getElementById('ch2-replay').addEventListener('click', startChapter2);
document.getElementById('btn-snd').addEventListener('click', e => {
  const on = audio.toggle();
  e.target.classList.toggle('on', on);
  e.target.textContent = on ? 'Music' : 'Muted';
});

// ---------- Render Loop ----------
function drawCompareWaves(t) {
  cmpPhase += cmpPlayed.both ? 0.04 : 0.02;
  const draw = (ctx, col, phaseOff, matched) => {
    const w = 320, h = 92;
    ctx.fillStyle = '#040910'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();
    ctx.strokeStyle = matched ? '#62f5c8' : col;
    ctx.lineWidth = 2.4; ctx.beginPath();
    for (let x = 0; x <= w; x += 3) {
      // Prime-harmonic visual packet pulse
      const env = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(x * 0.022 - t * 2.1 + phaseOff)), 4);
      const y = h / 2 + Math.sin(x * 0.08 - t * 5.2 + phaseOff) * 26 * env;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    if (matched) {
      ctx.strokeStyle = 'rgba(255,142,168,0.55)'; ctx.lineWidth = 1.6; ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const env = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(x * 0.022 - t * 2.1)), 4);
        const y = h / 2 + Math.sin(x * 0.08 - t * 5.2) * 26 * env;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  };
  const locked = cmpPlayed.both || (cmpPlayed.buoy && cmpPlayed.m64);
  draw(wfBuoy, '#7cb8ff', 0, locked);
  draw(wfM64, '#ff8ea8', locked ? 0 : 1.15, locked);
}

let last = performance.now();
function moveInsideBridge(dt, t, speed = 3.9) {
  if (keys.has('q')) bridgeYawGoal += 2.05 * dt;
  if (keys.has('e')) bridgeYawGoal -= 2.05 * dt;
  const sprinting = keys.has('shift');
  const effSpd = speed * (sprinting ? 1.52 : (isCrouching ? 0.58 : 1.0));
  const fwd = ((keys.has('w') || keys.has('arrowup')) ? 1 : 0) - ((keys.has('s') || keys.has('arrowdown')) ? 1 : 0);
  const str = ((keys.has('d') || keys.has('arrowright')) ? 1 : 0) - ((keys.has('a') || keys.has('arrowleft')) ? 1 : 0);
  let tvx = 0, tvz = 0;
  if (fwd !== 0 || str !== 0) {
    const sx = -Math.sin(bridgeYaw) * fwd + Math.cos(bridgeYaw) * str;
    const sz = -Math.cos(bridgeYaw) * fwd - Math.sin(bridgeYaw) * str;
    const len = Math.hypot(sx, sz) || 1;
    tvx = (sx / len) * effSpd; tvz = (sz / len) * effSpd;
  }
  const damp = Math.min(1, dt * 10.5);
  walkVX += (tvx - walkVX) * damp; walkVZ += (tvz - walkVZ) * damp;
  const canStand = (x, z) =>
    (Math.hypot(x, z) <= 3.75 && z <= 2.65 && z >= -2.55) ||
    (bridge.isAirlockOpen() && Math.abs(x) <= 0.92 && z > 2.25 && z <= 8.35);
  if (canStand(walkX + walkVX * dt, walkZ)) walkX += walkVX * dt; else walkVX *= 0.15;
  if (canStand(walkX, walkZ + walkVZ * dt)) walkZ += walkVZ * dt; else walkVZ *= 0.15;
  const spd = Math.hypot(walkVX, walkVZ);
  if (spd > 0.35) {
    walkStepAccum += dt * (spd / 3.5);
    if (walkStepAccum > (sprinting ? 0.30 : 0.42)) { walkStepAccum = 0; audio.footstep('metal'); }
    return Math.abs(Math.sin(t * (sprinting ? 10.6 : 7.8))) * (sprinting ? 0.062 : 0.044) * Math.min(1, spd / 3.5);
  }
  return 0;
}
function loop(now) {
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  const t = now * 0.001;
  fpsFrames++; fpsAccum += dt;
  if (fpsAccum >= 0.75) {
    const curFps = Math.round(fpsFrames / fpsAccum);
    window.__wgFps = curFps;
    // Automatic low-FPS safety guard: drop fullscreen bloom smoothly if a GPU struggles!
    if (curFps < 28 && ch2Composer.enabled) {
      lowFpsAccum += fpsAccum;
      if (lowFpsAccum >= 2.5) ch2Composer.enabled = false;
    } else {
      lowFpsAccum = 0;
    }
    fpsFrames = 0; fpsAccum = 0;
  }
  if (interactCooldown > 0) interactCooldown = Math.max(0, interactCooldown - dt);
  if (rifleCooldown > 0) rifleCooldown = Math.max(0, rifleCooldown - dt);
  if (muzzleT > 0) { muzzleT -= dt; if (muzzleT <= 0) muzzleFlashEl?.classList.add('hidden'); }
  if (vmDrinkT > 0) vmDrinkT = Math.max(0, vmDrinkT - dt);
  if (suitPwrCD > 0) { suitPwrCD = Math.max(0, suitPwrCD - dt); syncPowerPill(); }
  if (pwrRingT > 0) {
    pwrRingT = Math.max(0, pwrRingT - dt);
    const p = 1 - pwrRingT / 0.85;
    const isExoR = (settings.p1Custom?.suitStyle || 'mechanic') === 'exo';
    pwrRing.scale.setScalar(1 + p * (isExoR ? 18 : 11));
    pwrRing.material.opacity = (1 - p) * 0.78;
    if (pwrRingT <= 0) pwrRing.visible = false;
  }
  crouchY += ((isCrouching ? -0.52 : 0) - crouchY) * Math.min(1, dt * 10);
  camDipY *= Math.pow(0.012, dt);

  // Dynamic FOV boost when sprinting on foot or firing thrusters / Shift-boosting!
  const onFootSprint = keys.has('shift') && Math.hypot(walkVX, walkVZ, extVX, extVZ) > 1.2 && stage !== 'trials';
  const trialBoost = stage === 'trials' ? Math.min(10, trSpeed * 0.09 + (keys.has('shift') ? 4.5 : 0)) : 0;
  const launchBoost = (stage === 'finale' && finaleStep === 'launch' && launchIgnited) ? Math.min(10, finaleLaunchT * 1.4) : 0;
  const targetFov = isAiming ? 42 : (64 + (onFootSprint ? 6.0 : 0) + trialBoost + launchBoost);
  if (Math.abs(camera.fov - targetFov) > 0.04) {
    camera.fov += (targetFov - camera.fov) * Math.min(1, dt * (isAiming ? 9.5 : 5.0));
    camera.updateProjectionMatrix();
  }
  if (isAiming && shipExt.grp.visible && (aimCheckTick++ % 3 === 0)) {
    ndc.set(0, 0); raycaster.setFromCamera(ndc, camera);
    aimPointEl?.classList.toggle('lock', Boolean(shipExt.hasAimTarget?.(raycaster)));
  } else if (!isAiming && aimPointEl && !aimPointEl.classList.contains('hidden')) {
    aimPointEl.classList.add('hidden');
  }

  // Sync shared P1 rig position, visibility, grounded gait, grab->sip->release IK & smooth 1P/3P camera blend!
  const p1Show = stage !== 'trials' && stage !== 'mission' && !isRestingOnBunk && !(stage === 'finale' && finaleStep === 'launch');
  p1.root.visible = p1Show;
  camBlend += ((camMode === 'tp' ? 1 : 0) - camBlend) * Math.min(1, dt * 7.5);
  let p1GrabPhase = 'idle';
  if (p1DrinkSeqT >= 0) {
    p1DrinkSeqT += dt;
    if (p1DrinkSeqT < 0.45) {
      p1GrabPhase = 'reach';
    } else if (p1DrinkSeqT < 1.15) {
      p1GrabPhase = 'grab';
      if (!p1DrinkAttached) { p1.attachDrink(p1HeldVial); p1DrinkAttached = true; }
    } else if (p1DrinkSeqT < 2.75) {
      p1GrabPhase = 'sip';
      p1HeldVial.userData.liq.scale.y = Math.max(0.06, 1 - (p1DrinkSeqT - 1.15) / 1.4);
    } else if (p1DrinkSeqT < 3.45) {
      p1GrabPhase = 'release';
      if (p1DrinkAttached) { p1.releaseDrink(); p1DrinkAttached = false; }
    } else {
      p1DrinkSeqT = -1;
    }
  }
  const isExtGlobal = shipExt.grp.visible;
  if (p1Show) {
    const curX = isExtGlobal ? extWalkX : walkX;
    const curZ = isExtGlobal ? extWalkZ : walkZ;
    const curYaw = isExtGlobal ? extYaw : (stage === 'outpost' ? outYaw : bridgeYaw);
    const curPitch = isExtGlobal ? extPitch : bridgePitch;
    const curSpd = isExtGlobal ? Math.hypot(extVX, extVZ) : Math.hypot(walkVX, walkVZ);
    const p1Scale = isExtGlobal ? 1.22 : (stage === 'outpost' ? 1.02 : 1.12);
    p1.root.scale.setScalar(p1Scale);
    const backOff = camMode === 'fp' ? 0.18 * (1 - camBlend) : 0;
    p1.root.position.set(curX + Math.sin(curYaw) * backOff, 0, curZ + Math.cos(curYaw) * backOff);
    p1.root.rotation.y = curYaw + Math.PI;
    p1.update(dt, t, {
      speed: curSpd,
      sprinting: onFootSprint,
      crouching: isCrouching,
      grabPhase: p1GrabPhase,
      drinkTargetWorld: outpost.vial?.position
    });
  }

  // Keep foreground viewmodel synced for tools/rifle/cell/patch (hidden in 3P & during P1's shared-rig drink!)
  const wantTool = (camMode === 'tp' || stage === 'trials' || isRestingOnBunk || stage === 'mission' || p1DrinkSeqT >= 0 || (stage === 'finale' && finaleStep === 'launch'))
    ? 'none'
    : (rifleEquipped ? 'rifle'
      : (inventory.has('cell') && !cellSlotted ? 'cell'
        : (inventory.has('patch') && stage !== 'exterior' ? 'patch' : 'none')));
  viewmodel.setTool(wantTool);
  const moveSpdRatio = Math.min(1, Math.hypot(walkVX, walkVZ, extVX, extVZ) / (onFootSprint ? 10 : 4.2));
  viewmodel.update(dt, t, {
    speedRatio: moveSpdRatio,
    sprinting: onFootSprint,
    crouching: isCrouching,
    lookDX: vmLookDX,
    lookDY: vmLookDY,
    drinking: vmDrinkT > 0,
    aiming: isAiming
  });
  vmLookDX = 0; vmLookDY = 0;

  const pxScale = renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360));
  updateLogs(dt);
  drawReactorSchematic(dt, t);
  drawArmoryRange(dt, t);
  if (smOpen) {
    smFocus.lerp(smFocusGoal, Math.min(1, dt * 4.5));
    smR += (smRGoal - smR) * Math.min(1, dt * 5);
    smCam.position.set(
      smFocus.x + smR * Math.sin(smPhi) * Math.sin(smTheta),
      smFocus.y + smR * Math.cos(smPhi),
      smFocus.z + smR * Math.sin(smPhi) * Math.cos(smTheta)
    );
    smCam.lookAt(smFocus);
    const smPx = smRenderer.domElement.height / (2 * Math.tan(smCam.fov * Math.PI / 360));
    smHoag.update(dt, smPx);
    smM64.update(dt, smPx);
    smUnk.update(dt, smPx);
    smRenderer.render(smScene, smCam);
    requestAnimationFrame(loop);
    return;
  }
  m64Sky.update(dt, pxScale);

  if (isRestingOnBunk) {
    bunkProg = Math.min(1, bunkProg + dt * 1.9);
    const e = bunkProg * bunkProg * (3 - 2 * bunkProg);
    const bx = walkX + (-1.45 - walkX) * e;
    const by = 1.85 + (0.98 - 1.85) * e + Math.sin(t * 1.4) * 0.015 * e;
    const bz = walkZ + (7.28 - walkZ) * e;
    bridge.update(dt, t, null, null, surf => audio.footstep(surf));
    camera.position.set(bx, by, bz);
    camera.rotation.set(bridgePitch + (0.72 - bridgePitch) * e, bridgeYaw + (Math.PI - 0.15 - bridgeYaw) * e, 0);
    if (ch2Composer.enabled) ch2Composer.render();
    else renderer.render(scene, camera);
    requestAnimationFrame(loop);
    return;
  } else if (bunkProg > 0) {
    bunkProg = Math.max(0, bunkProg - dt * 2.4);
  }
  if (stage === 'mission' || stage === 'outpost') {
    outpost.update(dt, t, surf => audio.footstep(surf));
    let bob = 0;
    if (stage === 'outpost' && act1Step !== 'wake') {
      if (keys.has('q')) outYawGoal += 2.05 * dt;
      if (keys.has('e')) outYawGoal -= 2.05 * dt;
      outYaw += (outYawGoal - outYaw) * Math.min(1, dt * 11.0);
      const fwd = ((keys.has('w') || keys.has('arrowup')) ? 1 : 0) - ((keys.has('s') || keys.has('arrowdown')) ? 1 : 0);
      const str = ((keys.has('d') || keys.has('arrowright')) ? 1 : 0) - ((keys.has('a') || keys.has('arrowleft')) ? 1 : 0);
      let tvx = 0, tvz = 0;
      if (fwd !== 0 || str !== 0) {
        const sx = -Math.sin(outYaw) * fwd + Math.cos(outYaw) * str;
        const sz = -Math.cos(outYaw) * fwd - Math.sin(outYaw) * str;
        const len = Math.hypot(sx, sz) || 1;
        tvx = (sx / len) * 3.8; tvz = (sz / len) * 3.8;
      }
      const damp = Math.min(1, dt * 10.5);
      walkVX += (tvx - walkVX) * damp; walkVZ += (tvz - walkVZ) * damp;
      walkX = Math.max(-3.9, Math.min(3.9, walkX + walkVX * dt));
      walkZ = Math.max(-3.6, Math.min(2.4, walkZ + walkVZ * dt));
      const spd = Math.hypot(walkVX, walkVZ);
      if (spd > 0.35) {
        bob = Math.abs(Math.sin(t * 7.6)) * 0.04 * Math.min(1, spd / 3.2);
        walkStepAccum += dt * (spd / 3.2);
        if (walkStepAccum > 0.44) { walkStepAccum = 0; audio.footstep('metal'); }
      }
      camera.position.set(walkX, 1.56 + bob + crouchY + camDipY, walkZ);
      camera.rotation.set(bridgePitch, outYaw, 0);
      // Physical walk-through trigger: walk up to the East Airlock Door anytime after waking!
      if (act1Step !== 'wake' && act1Step !== 'leaving' && walkX > 3.25 && walkZ < -1.15 && interactCooldown <= 0) {
        leaveOutpostToShip();
      }
    } else {
      camera.position.set(0, 1.56, 0.65);
      camera.rotation.set(Math.sin(t * 0.35) * 0.015 - 0.04, Math.sin(t * 0.22) * 0.04, 0);
    }
  } else if (stage === 'exterior') {
    shipExt.update(t);
    // Buttery smooth first-person WASD + Arrow keys walking anywhere on the basalt planet!
    if (keys.has('q')) extYawGoal += 2.05 * dt;
    if (keys.has('e')) extYawGoal -= 2.05 * dt;
    extYaw += (extYawGoal - extYaw) * Math.min(1, dt * 11.0);
    const fwd = ((keys.has('w') || keys.has('arrowup')) ? 1 : 0) - ((keys.has('s') || keys.has('arrowdown')) ? 1 : 0);
    const str = ((keys.has('d') || keys.has('arrowright')) ? 1 : 0) - ((keys.has('a') || keys.has('arrowleft')) ? 1 : 0);
    let tvx = 0, tvz = 0;
    const sprinting = keys.has('shift');
    const effExtSpd = sprinting ? 13.8 : (isCrouching ? 4.8 : 8.6);
    if (fwd !== 0 || str !== 0) {
      const sx = -Math.sin(extYaw) * fwd + Math.cos(extYaw) * str;
      const sz = -Math.cos(extYaw) * fwd - Math.sin(extYaw) * str;
      const len = Math.hypot(sx, sz) || 1;
      tvx = (sx / len) * effExtSpd; tvz = (sz / len) * effExtSpd;
    }
    const damp = Math.min(1, dt * 10.0);
    extVX += (tvx - extVX) * damp; extVZ += (tvz - extVZ) * damp;
    extWalkX = Math.max(-48, Math.min(48, extWalkX + extVX * dt));
    extWalkZ = Math.max(-42, Math.min(54, extWalkZ + extVZ * dt));
    const spd = Math.hypot(extVX, extVZ);
    let bob = 0;
    if (spd > 0.6) {
      bob = Math.abs(Math.sin(t * (sprinting ? 11.4 : 8.2))) * (sprinting ? 0.11 : 0.08) * Math.min(1, spd / 7.5);
      walkStepAccum += dt * (spd / 7.5);
      if (walkStepAccum > (sprinting ? 0.28 : 0.40)) { walkStepAccum = 0; audio.footstep('stone'); }
    }
    camera.position.set(extWalkX, 2.35 + bob + crouchY + camDipY, extWalkZ);
    camera.rotation.set(extPitch, extYaw, 0);
    // Physical walk-up trigger: walk right up MQ-01's front boarding ramp to enter the bridge!
    if (Math.abs(extWalkX) < 2.6 && extWalkZ < 15.2 && extWalkZ > 9.0 && interactCooldown <= 0) {
      enterBridge();
    }
  } else if (stage === 'trials') {
    updateAct4Trials(dt, t);
  } else if (stage === 'finale') {
    finaleShake = Math.max(0, finaleShake - dt * 0.95);
    // Subtle, grounded seismic tremors (gentle — never dizzying!)
    const minTremor = finaleStep === 'launch'
      ? (launchIgnited ? 0.24 : 0.10)
      : (finaleStep === 'blast2' || finaleStep === 'blast3' || finaleStep === 'check'
        ? 0.16 + (Math.sin(t * 2.1) > 0.88 ? 0.10 : 0)
        : (finaleStep === 'blast1' || finaleStep === 'arm' || finaleStep === 'search' || finaleStep === 'searching'
          ? 0.08 + (Math.sin(t * 1.8) > 0.90 ? 0.08 : 0) : 0));
    const activeShake = Math.max(finaleShake, minTremor);
    trHitFlash = Math.max(0, trHitFlash - dt * 1.4);
    hurtEl.style.opacity = trHitFlash.toFixed(2);
    // Smooth low-frequency hull rumble (not jarring random jumps!)
    const fsx = (Math.sin(t * 27.3) * 0.6 + Math.sin(t * 14.1) * 0.4) * activeShake * 0.085;
    const fsy = (Math.cos(t * 23.7) * 0.6 + Math.sin(t * 17.3) * 0.4) * activeShake * 0.075;
    if (shipExt.grp.visible) {
      shipExt.update(t, dt, extWalkX, extWalkZ, surf => {
        if (surf === 'laser') audio.plasmaShot();
        else audio.footstep(surf);
      }, dist => {
        if (dist < 14) {
          finaleShake = Math.max(finaleShake, 0.55);
          camDipY = Math.min(camDipY, -0.07);
          audio.explosion(0.75);
        }
      });
      // Organic free-roam Blast #2 trigger: only for legacy search branch (never preempts the Fallen Probe 10s watch + 8s sky defense!)
      if (finaleStep === 'search' && !probeExtracted && Math.hypot(extWalkX, extWalkZ - 17.5) > 20.5) {
        finaleStep = 'searching';
        triggerBlast(1.5, 0.96);
        shipExt.setBlastFX(2);
        audio.setFireLevel(0.95);
        audio.startTremor(0.85);
        audio.startAlarm();
        finaleStep = 'blast2';
        shipExt.setMuqueUrgent(true, extWalkX, extWalkZ);
        actLabel.textContent = 'ACT V · DIRECT STRIKE NEAR MQ-01';
        objLine.textContent = 'MQ-01 is burning — sprint back up the ramp!';
        log('MUQUE', "NO! Right beside the ship! We have to leave RIGHT NOW — run back up the ramp!", 4.6, false, 'urgent');
      }
      if (keys.has('q')) extYawGoal += 2.05 * dt;
      if (keys.has('e')) extYawGoal -= 2.05 * dt;
      extYaw += (extYawGoal - extYaw) * Math.min(1, dt * 11.0);
      const fwd = ((keys.has('w') || keys.has('arrowup')) ? 1 : 0) - ((keys.has('s') || keys.has('arrowdown')) ? 1 : 0);
      const str = ((keys.has('d') || keys.has('arrowright')) ? 1 : 0) - ((keys.has('a') || keys.has('arrowleft')) ? 1 : 0);
      let tvx = 0, tvz = 0;
      if (fwd !== 0 || str !== 0) {
        const sprinting = keys.has('shift');
        const effSpd = sprinting ? 13.8 : (isCrouching ? 4.8 : 8.2);
        const sx = -Math.sin(extYaw) * fwd + Math.cos(extYaw) * str;
        const sz = -Math.cos(extYaw) * fwd - Math.sin(extYaw) * str;
        const len = Math.hypot(sx, sz) || 1;
        tvx = (sx / len) * effSpd; tvz = (sz / len) * effSpd;
      }
      const damp = Math.min(1, dt * 10.0);
      extVX += (tvx - extVX) * damp; extVZ += (tvz - extVZ) * damp;
      extWalkX = Math.max(-48, Math.min(48, extWalkX + extVX * dt));
      extWalkZ = Math.max(-42, Math.min(54, extWalkZ + extVZ * dt));
      const spd = Math.hypot(extVX, extVZ);
      let bob = 0;
      if (spd > 0.6) {
        bob = Math.abs(Math.sin(t * 8.2)) * 0.08 * Math.min(1, spd / 7.5);
        walkStepAccum += dt * (spd / 7.5);
        if (walkStepAccum > 0.40) { walkStepAccum = 0; audio.footstep('stone'); }
      }
      camera.position.set(extWalkX + fsx, 2.35 + bob + crouchY + fsy, extWalkZ);
      camera.rotation.set(extPitch, extYaw, 0);
      // Live Mimic Echo Radar + proximity ping + organic walk-up observation triggers!
      if (finaleStep === 'mimic_hunt') {
        const mpos = shipExt.getMimicPositions();
        updateMimicHud(dt, t);
        if (!mimicP1 && Math.hypot(extWalkX - mpos.pylon1.x, extWalkZ - mpos.pylon1.z) < 4.4) syncMimicPylon(1);
        if (!mimicP2 && Math.hypot(extWalkX - mpos.pylon2.x, extWalkZ - mpos.pylon2.z) < 4.6) syncMimicPylon(2);
        if (mimicP1 && mimicP2 && !mimicExposed && Math.hypot(extWalkX - mpos.monolith.x, extWalkZ - mpos.monolith.z) < 7.6) exposeMimicCore();
        if (mimicExposed && !mimicDone && Math.hypot(extWalkX - mpos.monolith.x, extWalkZ - mpos.monolith.z) < 4.0) triggerMimicCollapse();
        // Keep Muque dynamically close to P1 when moving between nodes (before core locks)!
        if (!mimicExposed) {
          const tgt = getMimicActiveTarget();
          const fX = extWalkX + 2.6, fZ = extWalkZ - 2.0;
          shipExt.setMuqueObserve(true, fX, fZ, tgt.x, tgt.z);
        }
      } else {
        mimicHud?.classList.add('hidden');
      }
      // Physical escape trigger: sprint up MQ-01's ramp during Blast #2 / Check to jump into the launch act!
      if ((finaleStep === 'blast2' || finaleStep === 'check' || finaleStep === 'blast3') && Math.abs(extWalkX) < 3.0 && extWalkZ < 15.8 && extWalkZ > 9.0) {
        if (finaleStep === 'blast3') advanceFinale();
        else { finaleStep = 'blast3'; advanceFinale(); }
      }
    } else {
      if (finaleStep === 'launch') {
        finaleLaunchT += dt;
        const ss = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
        // Full 5-beat 22.4 s in-engine takeoff & orbit-break act:
        //   0.0 -  3.8s: Board through rear airlock, watch Muque hurry to pilot seat
        //   3.8 -  7.4s: Sit down beside Muque at the co-pilot helm
        //   7.4 - 12.2s: Ignition & spool-up — ship rocks slightly back as thrusters roar
        //  12.2 - 17.6s: Full backward-tilt liftoff & climb out of the smoke
        //  17.6 - 22.4s: Breaking orbit into open M64 starfield before end card!
        const p1 = ss(0.0, 3.6, finaleLaunchT);
        const p2 = ss(3.8, 7.0, finaleLaunchT);
        const p3 = ss(7.4, 12.2, finaleLaunchT);
        const p4 = ss(12.2, 17.6, finaleLaunchT);
        const p5 = ss(17.6, 22.2, finaleLaunchT);
        const cx = -0.18 + p1 * 0.12 + p2 * 0.26;
        const cy = 1.72 - p2 * 0.38 - p3 * 0.03 - p4 * 0.03 + p5 * 0.02;
        const cz = 2.65 - p1 * 2.25 - p2 * 1.85 + p3 * 0.10 + p4 * 0.14 - p5 * 0.06;
        const walkBob = p1 < 0.95 ? Math.abs(Math.sin(t * 7.8)) * 0.035 : 0;
        // Glance toward Muque while seating, then swing smoothly forward through liftoff & climb!
        const yawTarget = -0.22 - p1 * 0.24 + p2 * 0.08 + ss(6.6, 8.2, finaleLaunchT) * 0.38;
        const pitchTarget = -0.02 - p2 * 0.02 + p3 * 0.08 + p4 * 0.14 - p5 * 0.08;
        const climbRate = p3 * 16 + p4 * 46 + p5 * 22;
        m64Sky.grp.position.y -= dt * climbRate;
        const launchSpd = Math.round(p3 * 52 + p4 * 118 + p5 * 95);
        camera.position.set(cx + fsx, cy + walkBob + fsy, cz);
        camera.rotation.set(pitchTarget, yawTarget, 0);
        bridge.update(dt, t, null, {
          yIn: 0, pIn: Math.min(0.65, p3 * 0.25 + p4 * 0.40), speed: launchSpd,
          heat: 28 + Math.round(p3 * 24 + p4 * 34 - p5 * 14), shield: 94,
          pitch: p3 * 0.10 + p4 * 0.16 - p5 * 0.12, roll: Math.sin(t * 0.8) * 0.03 * p4, level: 5
        }, surf => audio.footstep(surf));
      } else {
        let bob = 0;
        if (finaleStep === 'rest' || finaleStep === 'blast1' || finaleStep === 'arm') bob = moveInsideBridge(dt, t, 3.6);
        bridgeYaw += (bridgeYawGoal - bridgeYaw) * Math.min(1, dt * 11.0);
        camera.position.set(walkX + fsx, 1.85 + bob + crouchY + fsy, walkZ);
        camera.rotation.set(bridgePitch, bridgeYaw, 0);
        bridge.update(dt, t, null, null, surf => audio.footstep(surf));
        // Physically walk straight through the unlocked open EXTERIOR BLAST GATE inside Bay 02!
        if (finaleStep === 'arm' && bridge.isExitGateOpen() && walkZ > 7.95 && Math.abs(walkX) < 1.15) {
          audio.gateClose();
          advanceFinale();
        }
      }
    }
  } else if (stage === 'bridge' || stage === 'explore' || stage === 'compare' || stage === 'decision' || stage === 'end') {
    let bob = 0;
    if (stage === 'bridge' || stage === 'explore') bob = moveInsideBridge(dt, t, 3.9);
    bridgeYaw += (bridgeYawGoal - bridgeYaw) * Math.min(1, dt * 11.0);
    const nextId = stage === 'bridge' ? STATION_ORDER.find(id => !doneStations.has(id)) : null;
    bridge.update(dt, t, nextId, null, surf => audio.footstep(surf));
    camera.position.set(walkX, 1.85 + bob + crouchY + camDipY, walkZ);
    camera.rotation.set(bridgePitch, bridgeYaw, 0);
    if (stage === 'compare') drawCompareWaves(t);
  }

  // Apply smooth Third-Person over-the-shoulder offset AFTER the frame's 1P camera position is set!
  if (p1Show && camBlend > 0.01) {
    const isExt = shipExt.grp.visible;
    const curX = isExt ? extWalkX : walkX;
    const curZ = isExt ? extWalkZ : walkZ;
    const curYaw = isExt ? extYaw : (stage === 'outpost' ? outYaw : bridgeYaw);
    const curPitch = isExt ? extPitch : bridgePitch;
    const tp = resolveTPCameraPos(curX, camera.position.y - 0.08, curZ, curYaw, curPitch, isExt ? 3.4 : 2.55, 0.48);
    camera.position.set(
      camera.position.x + (tp.x - camera.position.x) * camBlend,
      camera.position.y + (tp.y - camera.position.y) * camBlend,
      camera.position.z + (tp.z - camera.position.z) * camBlend
    );
  }

  if (ch2Composer.enabled) ch2Composer.render();
  else renderer.render(scene, camera);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
