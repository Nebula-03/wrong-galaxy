// Wrong Galaxy — Chapter I: "THE DEAD BAND"
// Grounded 6DOF deep-space survival mystery inside Hoag's Object (~600M ly).
// Features:
//  - Real 3D interactive cockpit (animated stick, throttle, 6 clickable breaker switches, 2 live CRT MFDs)
//  - Photoreal interactive Hoag's Object & M64 galaxies (solar-system-4d GLSL star shader + volumetric nebulae)
//  - True free-flight physics, live RDF radio static->harmonic tuning, zero glowing rings
//  - Full 5-act Chapter 1 arc ending stranded under M64's unfamiliar sky (P2 awaits in Chapter 3!)

import { DeadBandAudio } from './audio.js?v=3';
import { loadSettings, saveSettings, mountSettingsUI } from './settings.js?v=2';
import { mountAuthUI, saveCloudProgress, getPlayerName, hasCh1Access, markCh1Cleared } from './auth.js?v=6';
import { buildRealHoagObject, buildRealM64 } from './galaxies.js?v=18';
import { buildCockpit, buildExteriorTug } from './cockpit.js?v=20';
import { buildBuoy07, buildDerelictWreck, buildIceDustPocket, buildMoatAnomaly, buildOrrin4, buildDeepBlinkingStars, buildDistantStormNebula, buildNebulaCorridor, buildCrashLandingScene } from './world.js?v=29';
import { buildP2Character } from './p2_character.js?v=3';
import { loadPlanetGLBIfPresent } from './gltf_loader.js?v=1';
import { EffectComposer, RenderPass, UnrealBloomPass, buildSciFiEnvMap, enableSoftShadows } from './postfx.js?v=1';

// ---------- DOM ----------
const canvas = document.getElementById('game');
const titleScreen = document.getElementById('title-screen');
const topBar = document.getElementById('top-bar');
const actLabel = document.getElementById('act-label');
const objLine = document.getElementById('obj-line');
const switchTip = document.getElementById('switch-tip');
const ctxPrompt = document.getElementById('ctx-prompt');
const ctxLabel = document.getElementById('ctx-label');
const ctxBarWrap = document.getElementById('ctx-bar-wrap');
const ctxBar = document.getElementById('ctx-bar');
const hudTarget = document.getElementById('hud-target');
const htBracket = document.getElementById('ht-bracket');
const htText = document.getElementById('ht-text');
const crackOverlay = document.getElementById('crack-overlay');
const fireOverlay = document.getElementById('fire-overlay');
const deathEnd = document.getElementById('death-end');
const eyelids = document.getElementById('eyelids');
const decModal = document.getElementById('decoder-modal');
const decWave = document.getElementById('dec-wave');
const decWaveCtx = decWave.getContext('2d');
const decText = document.getElementById('dec-text');
const decStatus = document.getElementById('dec-status');
const decHint = document.getElementById('dec-hint');
const decBoost = document.getElementById('dec-boost');
const decLock = document.getElementById('dec-lock');
const logBox = document.getElementById('log-box');
const logSpeaker = document.getElementById('log-speaker');
const logTime = document.getElementById('log-time');
const logText = document.getElementById('log-text');
const ctrlHint = document.getElementById('ctrl-hint');
const guideModal = document.getElementById('guide-modal');
const guideLaunchBtn = document.getElementById('guide-launch');
const guideBackBtn = document.getElementById('guide-back');
const trialBox = document.getElementById('trial-box');
const galUi = document.getElementById('gal-ui');
const galName = document.getElementById('gal-name');
const galDist = document.getElementById('gal-dist');
const galFact = document.getElementById('gal-fact');
const ch1End = document.getElementById('ch1-end');
const endStats = document.getElementById('end-stats');
const hurtEl = document.getElementById('hurt-vignette');
const flashEl = document.getElementById('flash');

// ---------- Renderer & Two Scenes (Main 3D Space + Interactive Galaxy Chart) ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
enableSoftShadows(renderer);

const spaceScene = new THREE.Scene();
spaceScene.background = new THREE.Color(0x000000);
const ch1Env = buildSciFiEnvMap(renderer, 0.95);
if (ch1Env) spaceScene.environment = ch1Env;
const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 9000);
camera.rotation.order = 'YXZ';

const ch1Composer = new EffectComposer(renderer);
ch1Composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
ch1Composer.addPass(new RenderPass(spaceScene, camera));
const ch1Bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.36, 0.42, 0.76);
ch1Bloom.exposure = 1.06;
ch1Composer.addPass(ch1Bloom);
let ch1DipY = 0;

const galScene = new THREE.Scene();
galScene.background = new THREE.Color(0x000000);
galScene.rotation.x = 0.42;
const galCam = new THREE.PerspectiveCamera(48, 1, 0.1, 600);

// ---------- Isolated P2 Close-Up Character Inspection Studio (zero impact on flight gameplay!) ----------
const p2Scene = new THREE.Scene();
p2Scene.background = new THREE.Color(0x090d14);
const p2Cam = new THREE.PerspectiveCamera(36, 1, 0.05, 50);
const p2Env = buildSciFiEnvMap(renderer, 0.55);
if (p2Env) p2Scene.environment = p2Env;

const p2Key = new THREE.DirectionalLight(0xffdfc4, 1.48); p2Key.position.set(3.0, 3.2, 2.2);
const p2Rim = new THREE.DirectionalLight(0x7ac6f5, 1.28); p2Rim.position.set(-2.6, 2.3, -2.4);
const p2Fill = new THREE.DirectionalLight(0x8aa4c8, 0.38); p2Fill.position.set(-2.4, 0.7, 2.2);
const p2Amb = new THREE.HemisphereLight(0x637d9c, 0x121720, 0.34);
p2Scene.add(p2Key, p2Rim, p2Fill, p2Amb);

const p2Deck = new THREE.Mesh(
  new THREE.CylinderGeometry(1.35, 1.48, 0.08, 48),
  new THREE.MeshStandardMaterial({ color: 0x161c26, roughness: 0.78, metalness: 0.36 })
);
p2Deck.position.y = -0.04;
const p2DeckRing = new THREE.Mesh(
  new THREE.TorusGeometry(1.22, 0.012, 8, 64),
  new THREE.MeshBasicMaterial({ color: 0x3b6e88 })
);
p2DeckRing.rotation.x = Math.PI / 2; p2DeckRing.position.y = 0.005;
p2Scene.add(p2Deck, p2DeckRing);

let p2StudioChar = buildP2Character(loadSettings().characterQuality || 'high');
p2Scene.add(p2StudioChar.root);
const p2Composer = new EffectComposer(renderer);
p2Composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
p2Composer.addPass(new RenderPass(p2Scene, p2Cam));
const p2Bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.10, 0.35, 0.90);
p2Bloom.exposure = 0.98;
p2Composer.addPass(p2Bloom);

let p2Theta = 0.0, p2Phi = 1.46, p2Dist = 3.95, p2TargetY = 0.84;
let p2ThetaGoal = 0.0, p2PhiGoal = 1.46, p2DistGoal = 3.95, p2TargetYGoal = 0.84;
let p2PrevMode = 'title';
const p2InspectorUi = document.getElementById('p2-inspector');
const p2QualityLabel = document.getElementById('p2-q-label');

function setP2QualityAll(q) {
  const valid = ['high', 'medium', 'low'].includes(q) ? q : 'high';
  settings.characterQuality = valid;
  saveSettings(settings);
  if (p2StudioChar.quality !== valid) {
    p2Scene.remove(p2StudioChar.root);
    p2StudioChar = buildP2Character(valid);
    p2Scene.add(p2StudioChar.root);
  }
  if (crashScene && crashScene.setP2Quality) crashScene.setP2Quality(valid);
  if (p2QualityLabel) p2QualityLabel.textContent = valid.toUpperCase();
  document.querySelectorAll('#p2-inspector [data-q]').forEach(b => b.classList.toggle('on', b.dataset.q === valid));
  if (settingsUI && settingsUI.sync) settingsUI.sync();
}
function openP2Inspector() {
  if (mode === 'p2inspect') return;
  p2PrevMode = mode;
  mode = 'p2inspect';
  setP2QualityAll(settings.characterQuality || 'high');
  p2ThetaGoal = 0.0; p2PhiGoal = 1.46; p2DistGoal = 3.95; p2TargetYGoal = 0.84;
  document.querySelectorAll('#p2-inspector [data-view]').forEach(x => x.classList.toggle('on', x.dataset.view === 'front'));
  if (p2InspectorUi) p2InspectorUi.classList.remove('hidden');
  titleScreen.classList.add('hidden'); ch1End.classList.add('hidden');
  topBar.classList.add('hidden'); ctrlHint.classList.add('hidden');
  ctxPrompt.classList.add('hidden'); trialBox.classList.add('hidden');
  hudTarget.classList.add('hidden'); logBox.classList.add('hidden');
  galUi.classList.add('hidden');
}
function closeP2Inspector() {
  if (p2InspectorUi) p2InspectorUi.classList.add('hidden');
  mode = p2PrevMode || 'title';
  if (mode === 'title') titleScreen.classList.remove('hidden');
  else if (mode === 'ending') ch1End.classList.remove('hidden');
  else if (mode === 'play') { topBar.classList.remove('hidden'); ctrlHint.classList.remove('hidden'); updateTrialUI(); }
}

const P2_PRESETS = {
  front:  { theta: 0.0,           phi: 1.46, dist: 3.95, ty: 0.84 },
  threeq: { theta: 0.62,          phi: 1.42, dist: 3.90, ty: 0.86 },
  face:   { theta: 0.14,          phi: 1.50, dist: 0.92, ty: 1.63 },
  side:   { theta: Math.PI * 0.5, phi: 1.46, dist: 3.95, ty: 0.84 },
  back:   { theta: Math.PI,       phi: 1.44, dist: 3.95, ty: 0.84 }
};
document.querySelectorAll('#p2-inspector [data-view]').forEach(btn => {
  btn.addEventListener('click', () => {
    const p = P2_PRESETS[btn.dataset.view];
    if (!p) return;
    p2ThetaGoal = p.theta; p2PhiGoal = p.phi; p2DistGoal = p.dist; p2TargetYGoal = p.ty;
    document.querySelectorAll('#p2-inspector [data-view]').forEach(x => x.classList.toggle('on', x === btn));
  });
});
document.querySelectorAll('#p2-inspector [data-q]').forEach(btn => {
  btn.addEventListener('click', () => setP2QualityAll(btn.dataset.q));
});
document.getElementById('p2-close')?.addEventListener('click', closeP2Inspector);
document.getElementById('title-p2-btn')?.addEventListener('click', openP2Inspector);
document.getElementById('end-p2')?.addEventListener('click', openP2Inspector);

function resize() {
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  ch1Composer.setSize(window.innerWidth, window.innerHeight);
  p2Composer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
  galCam.aspect = window.innerWidth / window.innerHeight; galCam.updateProjectionMatrix();
  p2Cam.aspect = window.innerWidth / window.innerHeight; p2Cam.updateProjectionMatrix();
}
window.addEventListener('resize', resize); resize();

// ---------- Lights & Ship Floodlights ----------
const amb = new THREE.AmbientLight(0x5a7394, 0.55);
const sunDir = new THREE.DirectionalLight(0xffe8c8, 1.65);
sunDir.position.set(160, 120, -240);
enableSoftShadows(renderer, [sunDir]);
const rimDir = new THREE.DirectionalLight(0x4b94cc, 0.65);
rimDir.position.set(-140, -60, 180);
spaceScene.add(amb, sunDir, rimDir);

// Distant photoreal galaxy backdrop inside the cockpit view (big Hoag's Object straight ahead at 3500 m!)
const STORM_CENTER = new THREE.Vector3(0, 0, -3800);
const STORM_ENTRY_RADIUS = 300; // enters cleanly at 3500 m from start!
const SOS_TRIGGER_DIST = 2500; // 1000 m closer to Hoag's Object (3500 -> 2500 m) after launch!
const GALAXY_CALM_DIST = 200; // 3500 -> 3700 m (200 m calm approach)
const GALAXY_STORM_STRONG = 600; // 3700 -> 4100 m (400 m slow storm to steer <-/->)
const GALAXY_BIG_ROCK_DIST = 850; // 4350 m: steady strong storm ends -> last big rock slams windshield!
const GALAXY_CRASH_DIST = 900; // 4400 m: massive rock impact -> crashes onto P2's planet!
const hoagBackdrop = buildRealHoagObject(34000);
hoagBackdrop.grp.scale.setScalar(48);
hoagBackdrop.grp.position.set(0, 120, -4100);
hoagBackdrop.grp.rotation.set(0.56, 0.12, 0.06);
spaceScene.add(hoagBackdrop.grp);

// Dramatic distant violet/magenta/blue/gold nebula waiting right inside Hoag's Object (matches nebula_ref.mp4!)
const distantNebula = buildDistantStormNebula();
distantNebula.grp.position.set(0, 15, -3520);
spaceScene.add(distantNebula.grp);

const m64Backdrop = buildRealM64(22000);
m64Backdrop.grp.scale.setScalar(24);
m64Backdrop.grp.position.set(0, 130, -1250);
m64Backdrop.grp.rotation.set(0.62, -0.18, 0.08);
m64Backdrop.grp.visible = false;
spaceScene.add(m64Backdrop.grp);

// Interactive Galaxy Chart scene (same photoreal Hoag / M64 scaled for smooth deep zoom!)
const galHoag = buildRealHoagObject(34000);
galScene.add(galHoag.grp);
const galM64 = buildRealM64(22000);
galM64.grp.visible = false;
galScene.add(galM64.grp);

// Pitch-black sky + distant blinking stars (true space void, zero blue wash!)
const deepStars = buildDeepBlinkingStars(2400);
spaceScene.add(deepStars.pts);

// Chapter 1 Landmarks (no glowing rings!) — auto-upgrades Orrin-4 to .glb if configured in assets/models.json!
const orrin4 = buildOrrin4();
orrin4.grp.position.set(-220, -45, -360);
spaceScene.add(orrin4.grp);
loadPlanetGLBIfPresent(orrin4.grp, 92).then((glbModel) => {
  if (glbModel) {
    orrin4.sphere.visible = false;
    if (orrin4.clouds) orrin4.clouds.visible = false;
  }
});

const buoy07 = buildBuoy07();
buoy07.grp.position.set(0, -6, -70);
spaceScene.add(buoy07.grp);

const wreck = buildDerelictWreck('wreck');
wreck.grp.position.set(95, 22, -260);
spaceScene.add(wreck.grp);

const icePocket = buildIceDustPocket(new THREE.Vector3(-125, 16, -340), 54);
spaceScene.add(icePocket.grp);

const probe12 = buildDerelictWreck('probe');
probe12.grp.position.set(-54, -14, -490);
spaceScene.add(probe12.grp);

const anomaly = buildMoatAnomaly(30);
anomaly.grp.position.set(16, 10, -760);
spaceScene.add(anomaly.grp);

// Cinematic 3D Crash-Landing Scene on P2's Planet (ground + amber flare + smoke + high-detail P2!)
const crashScene = buildCrashLandingScene(loadSettings().characterQuality || 'high');
spaceScene.add(crashScene.grp);

// Soft round foreground dust motes (zero square pixels!)
const dustCv = document.createElement('canvas'); dustCv.width = dustCv.height = 32;
const dcx = dustCv.getContext('2d'), dg = dcx.createRadialGradient(16, 16, 0, 16, 16, 16);
dg.addColorStop(0, 'rgba(220,238,255,1)'); dg.addColorStop(0.4, 'rgba(180,210,240,0.45)'); dg.addColorStop(1, 'rgba(160,195,235,0)');
dcx.fillStyle = dg; dcx.fillRect(0, 0, 32, 32);
const dustTex = new THREE.CanvasTexture(dustCv);

const dustN = 520, dustArr = new Float32Array(dustN * 3);
for (let i = 0; i < dustN; i++) {
  dustArr[3 * i] = (Math.random() - 0.5) * 180;
  dustArr[3 * i + 1] = (Math.random() - 0.5) * 120;
  dustArr[3 * i + 2] = (Math.random() - 0.5) * 180;
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustArr, 3));
const dustPts = new THREE.Points(dustGeo, new THREE.PointsMaterial({ map: dustTex, color: 0xaec8df, size: 0.72, transparent: true, opacity: 0.52, depthWrite: false, blending: THREE.AdditiveBlending }));
spaceScene.add(dustPts);

// ---------- RV-04 Ship Rig (Real 3D Cockpit + Exterior Tug + Floodlight) ----------
const shipRig = new THREE.Group();
const cockpit = buildCockpit();
const extTug = buildExteriorTug();
extTug.grp.visible = false;
const floodLight = new THREE.SpotLight(0xfff1dc, 0.0, 260, Math.PI / 5, 0.55);
floodLight.position.set(0, 0.4, -2);
floodLight.target.position.set(0, 0, -40);
// Nebula Corridor + dodgeable asteroids attached to shipRig frame for clean <- / -> dodging!
const nebulaRun = buildNebulaCorridor();
shipRig.add(cockpit.root, extTug.grp, floodLight, floodLight.target, nebulaRun.grp);
shipRig.add(camera); // camera sits right inside the 3D cockpit!
spaceScene.add(shipRig);

// ---------- Audio, Shared Settings & Narrative Log System ----------
const audio = new DeadBandAudio();
// Auto-load user's custom uploaded SOS audio if configured in assets/models.json (zero 404 when absent!)
fetch('./assets/models.json').then(r => (r.ok ? r.json() : null)).then(cfg => {
  if (cfg && cfg.sosAudio) audio.loadSosAudio(cfg.sosAudio);
}).catch(() => {});
const settings = loadSettings();
audio.applyVolumes(settings.volumes);
const settingsUI = mountSettingsUI(settings, {
  hasMusic: false,
  onChange: s => {
    audio.applyVolumes(s.volumes);
    if (s.characterQuality && crashScene.setP2Quality) {
      crashScene.setP2Quality(s.characterQuality);
      if (p2StudioChar.quality !== s.characterQuality) setP2QualityAll(s.characterQuality);
    }
    saveCloudProgress({ settings: s });
  }
});
const authUI = mountAuthUI({
  onProgress: ({ profile }) => {
    if (profile?.settings) {
      settings.volumes = { ...settings.volumes, ...(profile.settings.volumes || {}) };
      settings.keys = { ...settings.keys, ...(profile.settings.keys || {}) };
      saveSettings(settings);
      audio.applyVolumes(settings.volumes);
      settingsUI.sync();
    }
    syncCh2UnlockUi();
  }
});
document.getElementById('btn-set')?.addEventListener('click', () => settingsUI.open());
let logTimer = 0;
const logQueue = [];
function log(speaker, text, dur = 6.5, priority = false, mood = 'calm') {
  if (speaker === 'KAEL') return; // P1 stays completely silent in Chapter I!
  const entry = { speaker, text, dur, mood, time: new Date().toTimeString().slice(0, 5) };
  if (priority) { logQueue.length = 0; logTimer = 0; }
  logQueue.push(entry);
}
function updateLogs(dt) {
  if (logTimer > 0) {
    logTimer -= dt;
    if (logTimer <= 0 && !logQueue.length) logBox.classList.add('hidden');
  }
  if (logTimer <= 0 && logQueue.length) {
    const e = logQueue.shift();
    logTimer = e.dur;
    const isP2 = e.speaker === 'P2';
    const rawName = getPlayerName();
    const pTag = ((typeof rawName === 'string' && rawName.trim()) ? rawName.trim() : 'Kael').toUpperCase();
    const label = isP2 ? 'P2 · UNKNOWN RADIO' : (e.speaker === 'KAEL' ? (e.mood !== 'calm' ? `${pTag} · ${e.mood.toUpperCase()}` : pTag) : e.speaker);
    logSpeaker.textContent = label;
    logTime.textContent = e.time;
    logText.textContent = e.text;
    logBox.className = isP2 ? 'mood-p2' : `mood-${e.mood || 'calm'}`;
    if (isP2) audio.sosPing(); else audio.logChime();
    audio.speak(e.speaker, e.text, e.mood);
  }
}

// ---------- Game State ----------
let mode = 'title'; // title | play | galaxy | ending
let camView = 'cockpit'; // cockpit | exterior
let act = 1; // 1 Cold Start | 2 Empty Moat | 3 Coolant/Gyro Fault | 4 Horizon Tear | 5 Cold Silence
let galaxyTarget = 'hoag'; // hoag | m64
let shipPos = new THREE.Vector3(0, 0, 0);
let shipVel = new THREE.Vector3(0, 0, 0);
let yaw = 0, pitch = 0, roll = 0;
let throttle = 0;
let fuel = 100, o2 = 100, heat = 22, hull = 100, batt = 100;
let leaking = false, gyroDrift = false, leakTriggered = false, patchedOnce = false;
let buoyRead = false, wreckRead = false, probeRead = false, logsFound = 0, usedThrottle = false;
let guideFromFlight = false;
let p2Contacted = false, p2Decoded = false, sosAttempts = 0, sosTargetTries = 3, sosBeepCd = 0;
let lostWarned = false, fuelWarned = false, anomWarned = false, offVecCd = 0;
let decStep = 0, decTargetSteps = 3, decOpen = false, decClarity = 0;
let stormActive = false, stormLevel = 0, stormStrongTime = 0, stormBoltCd = 0, crashedToP2 = false;
let insideGalaxy = false, galaxyTravelled = 0, sosAlertCd = 4.0, sosHintShown = false, sosSignalArrived = false, dead = false, stormSpin = 0;
let lastObjDist = 9999, gameElapsed = 0, introSpoke = false, nebDodgeX = 0, nebDodgeY = 0;
const blinkTimers = [];
function clearBlinkTimers() { while (blinkTimers.length) clearTimeout(blinkTimers.pop()); }
// Interactive [F] download/patch/shunt + [T] SOS radio progress & confirmation state
let fTask = null; // { id, label, prog, dur }
let fBanner = null; // { text, cls, timer }
function showBanner(text, cls = 'done', timer = 2.4) { fBanner = { text, cls, timer }; }
let shake = 0, hurtFlash = 0, anomalyPull = 0, blackoutTimer = 0, shuntDone = false, hitCount = 0;
let extTheta = 0.65, extPhi = 0.35, extDist = 14;
let galTheta = 0.5, galPhi = 0.92, galR = 36;
const galFocus = new THREE.Vector3(0, 0, 0);
const galFocusGoal = new THREE.Vector3(0, 0, 0);
let galRGoal = 36;

// Physical switches on RV-04 dashboard
const sw = { bus: false, cool: false, drv: false, com: false, lgt: false, shnt: false };
function setSwitch(id, val, silent = false) {
  if (sw[id] === val) return;
  sw[id] = val;
  cockpit.switches[id].on = val;
  if (!silent) audio.switchClick(val);
  if (id === 'bus' && val) { audio.engineBoot(); log('KAEL', "Okay… screens alive. Less scary now.", 4.2, false, 'calm'); }
  if (id === 'cool' && val && act === 1) log('KAEL', "Coolant humming. Nice and chilly.", 3.6, false, 'calm');
  if (id === 'drv' && val) { audio.engineBoot(); if (act === 1) log('KAEL', "Old tug still kicks hard.", 3.6, false, 'amazed'); }
  if (id === 'com' && val && act === 1) log('KAEL', "Hear that pulse? What IS that?", 4.8, false, 'curious');
  if (id === 'lgt' && val && act === 1) log('KAEL', "Oh… that looks way too creepy.", 4.4, false, 'scared');
  if (id === 'shnt' && val) handleShuntOrPatch();
  if (act === 1 && sw.bus && sw.cool && sw.drv && sw.com && !buoyRead) {
    objLine.textContent = 'Systems online · Approach Buoy-07 ahead & press [F] to download log';
  }
  updateTrialUI();
}
function toggleSwitch(id) {
  if (mode !== 'play') return;
  if (id !== 'bus' && !sw.bus) {
    log('RV-04', 'Main Bus is offline. Flip [1:BUS] first to power ship circuits.', 3.6, true);
    return;
  }
  setSwitch(id, !sw[id]);
}

function handleShuntOrPatch() {
  if (act === 3 || leaking) {
    leaking = false; gyroDrift = false; patchedOnce = true;
    heat = Math.max(30, heat - 28);
    showBanner('✓ COOLANT BYPASSED · GYRO STABLE', 'done', 2.6);
    log('KAEL', `Got it! Okay… breathe, ${getPlayerName()}.`, 4.4, true, 'happy');
    audio.logChime();
    setTimeout(() => setSwitch('shnt', false, true), 900);
    if (act === 3) setAct(4);
  } else {
    log('KAEL', "Not yet. Save that breaker.", 3.6, true, 'confused');
    setTimeout(() => setSwitch('shnt', false, true), 500);
  }
}

function setAct(n) {
  act = n;
  if (n === 1) {
    actLabel.textContent = 'ACT I · COLD START';
    objLine.textContent = 'Flip [1:BUS] [2:COOL] [3:DRV] [4:COM] · Approach Buoy-07 & press [F]';
  } else if (n === 2) {
    actLabel.textContent = 'ACT II · INTO THE EMPTY MOAT';
    objLine.textContent = 'Follow RDF static/radar into the dark void · Investigate signals';
  } else if (n === 3) {
    actLabel.textContent = 'ACT III · SYSTEMS FAILURE';
    objLine.textContent = 'Coolant leak! Flip [6:SHNT] or hold [R] to bypass & seal';
  } else if (n === 4) {
    actLabel.textContent = 'ACT IV · INTO HOAG\'S OBJECT';
    objLine.textContent = 'Fly straight toward Hoag\'s Object (3500 m ahead) · [T] for SOS radio';
  } else {
    actLabel.textContent = 'ACT V · COLD SILENCE';
    objLine.textContent = 'Unknown sky. Drive depleted. Check [G] Galaxy Chart.';
  }
}

function updateTrialUI() {
  if (mode !== 'play' || act !== 1) { trialBox.classList.add('hidden'); return; }
  trialBox.classList.remove('hidden');
  const mark = (id, done) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle('ok', done);
    el.textContent = (done ? '✓ ' : '○ ') + el.textContent.slice(2);
  };
  mark('t-bus', sw.bus);
  mark('t-cool', sw.cool);
  mark('t-drv', sw.drv);
  mark('t-com', sw.com);
  mark('t-thr', usedThrottle);
  mark('t-buoy', buoyRead);
}

function openGuide(fromFlight = false) {
  guideFromFlight = fromFlight;
  guideLaunchBtn.textContent = fromFlight ? 'RESUME FLIGHT [H]' : 'BEGIN TRIAL & ENTER COCKPIT';
  guideBackBtn.classList.toggle('hidden', fromFlight);
  guideModal.classList.remove('hidden');
}
function closeGuideAndLaunch() {
  guideModal.classList.add('hidden');
  if (guideFromFlight) return;
  enterGame();
}

function enterGame() {
  mode = 'play'; galaxyTarget = 'hoag';
  hoagBackdrop.grp.visible = true; distantNebula.grp.visible = true; m64Backdrop.grp.visible = false;
  orrin4.grp.visible = true; buoy07.grp.visible = true; wreck.grp.visible = true;
  icePocket.grp.visible = true; probe12.grp.visible = true; anomaly.grp.visible = true;
  shipPos.set(0, 0, 0); shipVel.set(0, 0, 0); yaw = 0; pitch = 0; roll = 0; throttle = 0;
  fuel = 100; o2 = 100; heat = 22; hull = 100; batt = 100;
  leaking = false; gyroDrift = false; leakTriggered = false; patchedOnce = false;
  buoyRead = false; wreckRead = false; probeRead = false; logsFound = 0; usedThrottle = false;
  blackoutTimer = 0; shuntDone = false; anomalyPull = 0; hitCount = 0; shake = 0; hurtFlash = 0; fTask = null; fBanner = null;
  p2Contacted = false; p2Decoded = false; sosAttempts = 0; sosTargetTries = 2 + Math.floor(Math.random() * 3); sosBeepCd = 0;
  lostWarned = false; fuelWarned = false; anomWarned = false; offVecCd = 0;
  decOpen = false; decClarity = 0; stormActive = false; stormLevel = 0; stormStrongTime = 0; stormBoltCd = 0; crashedToP2 = false;
  insideGalaxy = false; galaxyTravelled = 0; sosAlertCd = 4.0; sosHintShown = false; sosSignalArrived = false; dead = false; stormSpin = 0;
  gameElapsed = 0; introSpoke = false; nebDodgeX = 0; nebDodgeY = 0;
  clearBlinkTimers();
  audio.stopEndingMusic();
  audio.stopSosSignal();
  nebulaRun.resetBigRock();
  crashScene.grp.visible = false; crashScene.reset();
  eyelids.className = 'hidden'; canvas.classList.remove('blurry', 'soft', 'death-shake');
  crackOverlay.className = 'hidden'; fireOverlay.classList.add('hidden'); deathEnd.classList.add('hidden'); decModal.classList.add('hidden');
  logQueue.length = 0; logTimer = 0; fTask = null; fBanner = null; logBox.classList.add('hidden');
  ['bus', 'cool', 'drv', 'com', 'lgt', 'shnt'].forEach(k => setSwitch(k, false, true));
  setAct(1); updateTrialUI();
  if (!audio.enabled) { audio.toggle(true); syncAudioUi(); }
  titleScreen.classList.add('hidden'); ch1End.classList.add('hidden'); galUi.classList.add('hidden'); guideModal.classList.add('hidden');
  authUI.setPillVisible(false);
  topBar.classList.remove('hidden'); ctrlHint.classList.remove('hidden');
  // Quiet, eerie silence for the first 15 seconds — Kael speaks once the cabin tension sinks in!
}

function triggerBlackHoleDeath() {
  if (dead || crashedToP2) return;
  dead = true;
  mode = 'dead';
  clearBlinkTimers();
  // Dead silence immediately — NO P2, NO sound, NO planet!
  audio.stopEndingMusic();
  audio.stopSosSignal();
  audio.stopSpeech();
  audio.toggle(false);
  syncAudioUi();
  logQueue.length = 0; logTimer = 0; fTask = null; fBanner = null;
  logBox.classList.add('hidden');
  ctxPrompt.classList.add('hidden');
  hudTarget.classList.add('hidden');
  trialBox.classList.add('hidden');
  topBar.classList.add('hidden');
  ctrlHint.classList.add('hidden');
  decModal.classList.add('hidden');
  decOpen = false;
  crashScene.grp.visible = false;
  nebulaRun.update(0, false, 0, 0, null);
  shipVel.set(0, 0, 0); throttle = 0;
  hurtFlash = 0.72; shake = 2.8;
  // Shaky, broken, burning cracked screen + rapid dying eye blinks
  crackOverlay.className = 'heavy';
  fireOverlay.classList.remove('hidden');
  canvas.classList.add('death-shake');
  eyelids.className = 'half';
  blinkTimers.push(setTimeout(() => { eyelids.className = 'shut'; }, 420));
  blinkTimers.push(setTimeout(() => { eyelids.className = 'squint'; }, 920));
  blinkTimers.push(setTimeout(() => { eyelids.className = 'shut'; }, 1550));
  blinkTimers.push(setTimeout(() => { eyelids.className = 'half'; }, 2080));
  blinkTimers.push(setTimeout(() => { eyelids.className = 'droop'; }, 2650));
  blinkTimers.push(setTimeout(() => { eyelids.className = 'fadeout'; }, 3650));
  blinkTimers.push(setTimeout(() => {
    canvas.classList.remove('death-shake');
    deathEnd.classList.remove('hidden');
  }, 4700));
}

function triggerAct5() {
  if (crashedToP2 || dead) return;
  crashedToP2 = true;
  markCh1Cleared();
  syncCh2UnlockUi();
  act = 5; galaxyTarget = 'm64';
  hoagBackdrop.grp.visible = false; distantNebula.grp.visible = false; m64Backdrop.grp.visible = true;
  m64Backdrop.grp.position.set(0, 260, -1080);
  m64Backdrop.grp.scale.setScalar(29);
  orrin4.grp.visible = false; buoy07.grp.visible = false; wreck.grp.visible = false;
  icePocket.grp.visible = false; probe12.grp.visible = false; anomaly.grp.visible = false;
  nebulaRun.update(0, false, 0, 0, null);
  crashScene.reset(); crashScene.grp.visible = true;
  galHoag.grp.visible = false; galM64.grp.visible = true;
  stormActive = false; stormLevel = 0;
  audio.stopSosSignal();
  shipPos.set(0, 0, 0); shipVel.set(0, 0, 0); throttle = 0;
  pitch = 0.04; yaw = 0; roll = -0.04;
  camView = 'cockpit'; cockpit.root.visible = true; extTug.grp.visible = false;
  setSwitch('lgt', false, true); setSwitch('drv', false, true);
  crackOverlay.className = '';
  audio.impact(1.45); audio.thunderCrack();
  hurtFlash = 0.9; shake = 2.0;
  setAct(5);
  ctrlHint.classList.add('hidden');

  // Realistic feathered human waking blink -> see P2 rushing in -> P2 shouts -> Kael shaky whisper -> eyes close -> Chapter I ends!
  clearBlinkTimers();
  eyelids.className = 'shut';
  canvas.classList.add('blurry');
  blinkTimers.push(setTimeout(() => { eyelids.className = 'half'; }, 850));
  blinkTimers.push(setTimeout(() => { eyelids.className = 'shut'; }, 1600));
  blinkTimers.push(setTimeout(() => {
    eyelids.className = 'squint';
    canvas.classList.remove('blurry');
    canvas.classList.add('soft');
  }, 2250));
  blinkTimers.push(setTimeout(() => {
    eyelids.className = '';
    canvas.classList.remove('soft');
    const rawP = getPlayerName();
    const callsign = (typeof rawP === 'string' && rawP.trim()) ? rawP.trim() : 'Kael';
    log('P2', `Oh god, is that you? ${callsign}? Hold on, hold on, I am coming for you!`, 4.8, true, 'shocked');
  }, 3200));
  blinkTimers.push(setTimeout(() => {
    log('KAEL', "H-help… who… who are you…?", 4.2, true, 'shaky');
    eyelids.className = 'droop';
    canvas.classList.add('soft');
    audio.playEndingMusic();
  }, 6200));
  blinkTimers.push(setTimeout(() => {
    eyelids.className = 'fadeout';
    canvas.classList.add('blurry');
  }, 8500));
  blinkTimers.push(setTimeout(() => {
    canvas.classList.remove('soft', 'blurry');
    eyelids.className = '';
    mode = 'ending';
    endStats.innerHTML =
      `<span>Logs: <b>${logsFound}/3</b></span>` +
      `<span>Hull: <b>${Math.round(hull)}%</b></span>` +
      `<span>Fuel: <b>${Math.round(fuel)}%</b></span>` +
      `<span>SOS tries: <b>${sosAttempts}</b></span>`;
    const rawP = getPlayerName();
    const pName = (typeof rawP === 'string' && rawP.trim()) ? rawP.trim() : 'Kael';
    const endTag = ch1End.querySelector('.tagline');
    if (endTag) endTag.innerHTML = `<i>Muque: "Oh god, is that you? ${pName}? Hold on, hold on, I am coming for you!"</i>`;
    ch1End.classList.remove('hidden');
  }, 10100));
}

// ---------- Interactive Galaxy Chart ([G]) ----------
const GAL_JUMPS = {
  overview: { pos: [0, 0, 0], r: 36, name: "Hoag's Object", dist: '~600 million ly · Ring Galaxy', fact: 'A dense golden core of ancient stars surrounded by a pitch-black 70,000-ly gulf — the Empty Moat — and a detached outer ring of young blue stars.' },
  core:     { pos: [0, 0, 0], r: 10.5, name: 'Golden Core', dist: '~17,000 ly across', fact: 'A tight, rounded ball of ancient yellow stars with no bar or spiral arms connecting outward.' },
  deepcore: { pos: [0, 0, 0], r: 3.8, name: 'Deep Core Interior', dist: 'Heart of Hoag\'s Object', fact: 'Billions of tightly packed older stars glow amber in every direction — no ship from Orrin-4 has ever reached it.' },
  moat:     { pos: [7, 0, -5], r: 15, name: 'The Wide Dark Gap', dist: '~40,000–70,000 ly gap', fact: 'A stark dark stretch separating the yellow core from the outer blue ring — not total nothingness, since faint star clusters hide here.' },
  debris:   { pos: [-5.8, 0.1, 3.2], r: 5.8, name: 'Hidden Gap Clusters', dist: 'Inside the Dark Gap', fact: 'Faint ancient star clusters and stray rogue stars tucked quietly inside the wide dark stretch between core and ring.' },
  knots:    { pos: [-12.6, 0, 6.6], r: 6.2, name: 'Young Blue Ring', dist: '~120,000 ly across', fact: 'Hot, massive young blue and pink star clusters encircling the core — slightly wider than the Milky Way, wrapped in a broader invisible HI hydrogen envelope.' },
  bg:       { pos: [4.8, 0.12, -7.2], r: 3.1, name: 'Hidden Background Ring', dist: '1 o\'clock · Billions of ly', fact: "In famous Hubble views of Hoag's Object, a tiny second ring galaxy with a warm yellow core photobombs straight through the dark gap at one o'clock." },
  buoy:     { pos: [13.5, 0, 1.2], r: 6.5, name: 'Outer Ring · Buoy-07', dist: 'RV-04 Starting Orbit', fact: 'Your six-month relay assignment along the inner lip of the blue star-forming ring, beside twilight ocean world Orrin-4.' },
  anomaly:  { pos: [8.8, 0, -3.5], r: 8.5, name: 'Black Ring Hazard', dist: 'Unmapped Moat Sector', fact: 'A stray gravitational singularity drifting outside your route. Keep clear — getting swallowed destroys RV-04 before you ever reach Hoag\'s Object.' }
};
function toggleGalaxyChart(force) {
  const open = typeof force === 'boolean' ? force : mode !== 'galaxy';
  if (open) {
    mode = 'galaxy';
    eyelids.className = 'hidden'; canvas.classList.remove('blurry', 'soft');
    galHoag.grp.visible = galaxyTarget === 'hoag';
    galM64.grp.visible = galaxyTarget === 'm64';
    if (galaxyTarget === 'm64') {
      galName.textContent = 'M64 · The Evil Eye';
      galDist.textContent = '~17 million ly · Counter-Rotating Galaxy';
      galFact.textContent = 'Its inner and outer gas disks literally spin in opposite directions, kicking up violent dark dust lanes. Somewhere inside it sits the faint beacon waiting in Chapter II.';
      document.getElementById('gal-jumps').classList.add('hidden');
    } else {
      document.getElementById('gal-jumps').classList.remove('hidden');
    }
    galUi.classList.remove('hidden'); titleScreen.classList.add('hidden'); ch1End.classList.add('hidden'); ctrlHint.classList.add('hidden');
    ctxPrompt.classList.add('hidden'); trialBox.classList.add('hidden'); hudTarget.classList.add('hidden'); topBar.classList.add('hidden');
  } else {
    galUi.classList.add('hidden');
    if (act === 5 && ch1End.classList.contains('hidden')) { mode = 'ending'; ch1End.classList.remove('hidden'); }
    else if (topBar.classList.contains('hidden') && !buoyRead && !sw.bus && gameElapsed === 0) { mode = 'title'; titleScreen.classList.remove('hidden'); }
    else { mode = 'play'; topBar.classList.remove('hidden'); ctrlHint.classList.remove('hidden'); updateTrialUI(); }
  }
}
document.querySelectorAll('#gal-jumps button').forEach(b => b.addEventListener('click', () => {
  const j = GAL_JUMPS[b.dataset.g];
  if (!j) return;
  galFocusGoal.set(...j.pos); galRGoal = j.r;
  galName.textContent = j.name; galDist.textContent = j.dist; galFact.textContent = j.fact;
}));

// ---------- Inputs (Keyboard, Mouse 3D Raycast Switches, Galaxy Orbit, Gamepad) ----------
const keys = new Set();
const raycaster = new THREE.Raycaster();
const mouseNdc = new THREE.Vector2();
let dragging = false, lastX = 0, lastY = 0;

window.addEventListener('keydown', e => {
  if (settingsUI.isOpen() || authUI.isOpen()) return;
  const k = e.key.toLowerCase();
  const K = settings.keys;
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  keys.add(k);
  if (e.repeat) return;
  if (k === '1') toggleSwitch('bus');
  if (k === '2') toggleSwitch('cool');
  if (k === '3') toggleSwitch('drv');
  if (k === '4') toggleSwitch('com');
  if (k === '5') toggleSwitch('lgt');
  if (k === '6') toggleSwitch('shnt');
  if (k === 'escape' && custLockModal && !custLockModal.classList.contains('hidden')) {
    custLockModal.classList.add('hidden');
    return;
  }
  if (k === 'escape' && mode === 'p2inspect') { closeP2Inspector(); return; }
  if (k === 'p' && (mode === 'title' || mode === 'ending' || mode === 'p2inspect')) {
    if (mode === 'p2inspect') closeP2Inspector(); else openP2Inspector();
    return;
  }
  if (k === K.galaxy && mode !== 'title' && mode !== 'dead' && mode !== 'p2inspect') toggleGalaxyChart();
  if (k === K.cam && mode === 'play') {
    camView = camView === 'cockpit' ? 'exterior' : 'cockpit';
    cockpit.root.visible = camView === 'cockpit';
    extTug.grp.visible = camView === 'exterior';
    document.getElementById('btn-cam').textContent = camView === 'cockpit' ? `Exterior [${K.cam.toUpperCase()}]` : `Cockpit [${K.cam.toUpperCase()}]`;
  }
  if (k === K.mute) { audio.toggle(); syncAudioUi(); }
  if (k === 'escape' && decOpen) {
    if (decClarity >= 0.99 && !decLock.disabled) decLock.click();
    else closeDecoderOnly();
  }
  if (k === K.sos && mode === 'play') triggerSOS();
  if (k === 'h' && mode === 'play') {
    if (guideModal.classList.contains('hidden')) openGuide(true);
    else guideModal.classList.add('hidden');
  }
  if (k === K.interact && mode === 'play') tryInteract();
  if (k === K.vent && mode === 'play' && leaking) handleShuntOrPatch();
});
window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));

canvas.addEventListener('pointerdown', e => {
  dragging = true; lastX = e.clientX; lastY = e.clientY;
  if (mode === 'play' && camView === 'cockpit') {
    mouseNdc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    raycaster.setFromCamera(mouseNdc, camera);
    const hits = raycaster.intersectObjects(cockpit.clickables, false);
    if (hits.length) {
      if (hits[0].object.userData.action === 'sos') triggerSOS();
      else toggleSwitch(hits[0].object.userData.switchId);
      dragging = false;
    }
  }
});
window.addEventListener('pointermove', e => {
  const dx = e.clientX - lastX, dy = e.clientY - lastY;
  lastX = e.clientX; lastY = e.clientY;
  if (dragging) {
    if (mode === 'p2inspect') {
      p2ThetaGoal -= dx * 0.007; p2PhiGoal = Math.max(0.35, Math.min(2.15, p2PhiGoal - dy * 0.006));
    } else if (mode === 'galaxy') {
      galTheta -= dx * 0.006; galPhi = Math.max(0.12, Math.min(Math.PI - 0.12, galPhi - dy * 0.006));
    } else if (mode === 'play' && camView === 'exterior') {
      extTheta -= dx * 0.006; extPhi = Math.max(-0.8, Math.min(1.1, extPhi + dy * 0.006));
    } else if (mode === 'play') {
      yaw -= dx * 0.0028; pitch = Math.max(-1.1, Math.min(1.1, pitch - dy * 0.0024));
    }
  } else if (mode === 'play' && camView === 'cockpit') {
    mouseNdc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    raycaster.setFromCamera(mouseNdc, camera);
    const hits = raycaster.intersectObjects(cockpit.clickables, false);
    if (hits.length) {
      switchTip.textContent = hits[0].object.userData.tip;
      switchTip.style.left = `${e.clientX}px`; switchTip.style.top = `${e.clientY}px`;
      switchTip.classList.remove('hidden');
      canvas.style.cursor = 'pointer';
    } else {
      switchTip.classList.add('hidden');
      canvas.style.cursor = 'crosshair';
    }
  }
});
window.addEventListener('pointerup', () => { dragging = false; });
canvas.addEventListener('wheel', e => {
  if (mode === 'p2inspect') { e.preventDefault(); p2DistGoal = Math.max(0.65, Math.min(4.8, p2DistGoal * Math.exp(e.deltaY * 0.0012))); }
  else if (mode === 'galaxy') { e.preventDefault(); galRGoal = Math.max(2.2, Math.min(72, galRGoal * Math.exp(e.deltaY * 0.0012))); }
  else if (mode === 'play' && camView === 'exterior') { e.preventDefault(); extDist = Math.max(7, Math.min(34, extDist * Math.exp(e.deltaY * 0.001))); }
}, { passive: false });

// ---------- Interactions (Buoy-07, Wreck, Probe-12, Leak, Shunt) ----------
function getNearbyTarget() {
  if (act === 5 || !sw.bus) return null;
  if (leaking) return { id: 'patch', ready: true, label: '[F] / [R] · Bypass Coolant Leak' };
  const dB = shipPos.distanceTo(buoy07.grp.position);
  if (!buoyRead) {
    if (dB < 68) return { id: 'buoy', ready: true, label: `[F] / Click · Download Buoy-07 Log (${Math.round(dB)} m)` };
    if (dB < 180) return { id: 'buoy', ready: false, label: `BUOY-07 · ${Math.round(dB)} m — move closer (< 68 m)` };
  }
  const dW = shipPos.distanceTo(wreck.grp.position);
  if (!wreckRead) {
    if (dW < 70) return { id: 'wreck', ready: true, label: `[F] / Click · Salvage Wreck Log (${Math.round(dW)} m)` };
    if (dW < 180) return { id: 'wreck', ready: false, label: `WRECK · ${Math.round(dW)} m — move closer (< 70 m)` };
  }
  const dP = shipPos.distanceTo(probe12.grp.position);
  if (!probeRead) {
    if (dP < 70) return { id: 'probe', ready: true, label: `[F] / Click · Decrypt Probe-12 (${Math.round(dP)} m)` };
    if (dP < 180) return { id: 'probe', ready: false, label: `PROBE-12 · ${Math.round(dP)} m — move closer (< 70 m)` };
  }
  return null;
}

function getActiveObjective() {
  if (act === 5) return { tag: 'BCN', name: 'Unknown M64 Beacon', pos: new THREE.Vector3(40, 0, -280) };
  // Never tell the player "TURN AROUND" back to an earlier beacon once they're already flying toward Hoag's Object!
  if (shipPos.z < -620 || shipPos.distanceTo(STORM_CENTER) < 2800) {
    return { tag: 'HOAG', name: "Hoag's Object", pos: STORM_CENTER };
  }
  if (!buoyRead) return { tag: 'B07', name: 'Buoy-07', pos: buoy07.grp.position };
  if (!wreckRead) return { tag: 'WRK', name: 'Freighter Wreck', pos: wreck.grp.position };
  if (!probeRead) return { tag: 'P12', name: 'Probe-12', pos: probe12.grp.position };
  return { tag: 'HOAG', name: "Hoag's Object", pos: STORM_CENTER };
}
function getRelativeTurn(targetPos) {
  const invQ = shipRig.quaternion.clone().invert();
  const rel = targetPos.clone().sub(shipPos).applyQuaternion(invQ);
  const dist = Math.round(shipPos.distanceTo(targetPos));
  const turn = rel.z > 0 ? 'TURN AROUND' : (rel.x < -12 ? 'TURN LEFT' : (rel.x > 12 ? 'TURN RIGHT' : 'AHEAD'));
  const vert = rel.y > 16 ? ' · PITCH UP' : (rel.y < -16 ? ' · PITCH DOWN' : '');
  return { rel, dist, cue: `${turn}${vert}` };
}
function triggerSOS() {
  if (fTask || decOpen) return;
  if (!sw.bus) {
    showBanner('NO BUS POWER · Flip [1:BUS] first', 'warn', 2.4);
    log('KAEL', "Dead dash… flip [1:BUS] first.", 3.6, true, 'confused');
    return;
  }
  if (!sw.com) setSwitch('com', true);
  const dGal = Math.max(0, shipPos.distanceTo(STORM_CENTER) - STORM_ENTRY_RADIUS);
  if (!sosSignalArrived && !p2Decoded && dGal > SOS_TRIGGER_DIST) {
    const need = Math.round(dGal - SOS_TRIGGER_DIST);
    showBanner(`SCANNING… No SOS lock yet (${need} m closer to Hoag's Object)`, 'far', 2.6);
    audio.switchClick(false);
    return;
  }
  sosSignalArrived = true;
  const waitSec = 2.0 + Math.random() * 2.5;
  sosBeepCd = 0;
  fTask = { id: 'sos', label: 'SOS TUNING · LOCKING P2 PLANET SIGNAL', prog: 0, dur: waitSec };
  audio.playSosSignal(waitSec + 0.4, 0.28);
}
function openDecoder() {
  decOpen = true;
  decStep = 0;
  decTargetSteps = 2 + Math.floor(Math.random() * 2); // 2 or 3 clicks to fully clean P2's voice!
  decClarity = 0.25;
  decText.classList.remove('locked');
  decLock.disabled = true;
  decLock.className = '';
  decLock.textContent = 'Msg Received (Decode First)';
  decBoost.disabled = false;
  decBoost.textContent = `▶ FILTER & REPLAY VOICE (0 / ${decTargetSteps})`;
  decModal.classList.remove('hidden');
  playDecoderStage(0);
}
function playDecoderStage(step) {
  const pct = Math.min(1, 0.25 + (step / decTargetSteps) * 0.75);
  decClarity = pct;
  if (step === 0) {
    decStatus.textContent = 'DISTORTED · 25%';
    decText.textContent = "…kzz— Who are you…? …kzz… signal from my planet… inside Hoag's Object… find my planet… kzz… help me…";
    decHint.innerHTML = 'Heavy static from far away! Click <b>Filter &amp; Replay Voice</b> to clean up P2’s radio signal.';
    audio.playSosSignal(6.8, 0.20);
    audio.playRadioBurst(0.22, 5.5);
    audio.speak('P2', "kzz... who are you... find my planet... signal coming from Hoag's Object... help me... kzz", 'garbled');
  } else if (step < decTargetSteps) {
    decStatus.textContent = `FILTERING · ${Math.round(pct * 100)}%`;
    decText.textContent = "Who are you…? Who am I talking to…? Are you an alien…? My signal is coming from my planet ahead… I am on a mission, maybe you can help me…";
    decHint.innerHTML = 'Signal clearing! Hit <b>Filter &amp; Replay Voice</b> once more to locate P2’s planet message.';
    audio.playSosSignal(7.4, 0.56);
    audio.playRadioBurst(0.58, 6.2);
    audio.speak('P2', "Who are you? Who am I talking to? Are you an alien? My signal is coming from my planet ahead. I am on a mission, maybe you can help me.", 'distant');
  } else {
    decStatus.textContent = 'LOCKED · 100%';
    decText.textContent = "Who are you? Who am I talking to? Are you an alien? I am on a mission, and maybe you can help me. This signal is coming from my planet inside Hoag's Object — find my planet, I am waiting for you.";
    decText.classList.add('locked');
    decHint.innerHTML = 'Voice crystal clear! Click <b>✓ Msg Received · Continue →</b> to head for P2’s planet.';
    decBoost.textContent = '↻ Replay Clear Voice';
    decLock.disabled = false;
    decLock.className = 'confirm-teal';
    decLock.textContent = '✓ Msg Received · Continue →';
    audio.sosPing();
    audio.playSosSignal(8.6, 0.90);
    audio.speak('P2', "Who are you? Who am I talking to? Are you an alien? I am on a mission, and maybe you can help me. This signal is coming from my planet inside Hoag's Object. Find my planet, I am waiting for you.", 'calm');
  }
}
decBoost.addEventListener('click', () => {
  if (decStep < decTargetSteps) decStep++;
  decBoost.textContent = decStep < decTargetSteps
    ? `▶ FILTER & REPLAY VOICE (${decStep} / ${decTargetSteps})`
    : '↻ Replay Clear Voice';
  playDecoderStage(decStep);
});
function closeDecoderOnly() {
  decOpen = false;
  decModal.classList.add('hidden');
  audio.stopSpeech();
  audio.stopSosSignal();
  if (!p2Decoded) {
    showBanner('RADIO PAUSED · Press [T] anytime to resume decoding', 'far', 2.4);
  }
}
document.getElementById('dec-close').addEventListener('click', () => {
  if (decClarity >= 0.99 && !decLock.disabled) decLock.click();
  else closeDecoderOnly();
});
document.getElementById('dec-dismiss').addEventListener('click', () => {
  if (decClarity >= 0.99 && !decLock.disabled) decLock.click();
  else closeDecoderOnly();
});
decLock.addEventListener('click', () => {
  if (decLock.disabled) return;
  decOpen = false; p2Decoded = true; p2Contacted = true;
  decModal.classList.add('hidden');
  audio.stopSosSignal();
  showBanner("✓ P2 PLANET SIGNAL LOCKED · Enter Hoag's Object ahead", 'done', 3.4);
  log('P2', "Find my planet inside Hoag's Object. I am waiting for you.", 5.6, true, 'calm');
  objLine.textContent = "Find P2's planet inside Hoag's Object (follow straight ahead)";
});

function deliverP2Reply() {
  sosAttempts++;
  if (!p2Decoded) {
    showBanner('⚠ INCOMING DISTANT SIGNAL — DECODING…', 'warn', 2.0);
    log('P2', "▚▀█ kzz— find my planet… Hoag's Object… ▓▒░", 3.2, true, 'garbled');
    setTimeout(() => { if (!p2Decoded) openDecoder(); }, 450);
    return;
  }
  showBanner("📡 P2: \"Find my planet inside Hoag's Object — I am waiting.\"", 'done', 3.6);
  audio.playSosSignal(5.8, 0.85);
  log('P2', "Find my planet inside Hoag's Object. I am waiting for you.", 5.4, true, 'calm');
}

function finishInteract(id) {
  if (id === 'sos') { deliverP2Reply(); return; }
  if (id === 'shunt') { setSwitch('shnt', true); }
  else if (id === 'patch') { handleShuntOrPatch(); }
  else if (nIsBuoy(id)) {
    buoyRead = true; logsFound++; updateTrialUI();
    showBanner('✓ BUOY-07 LOG DOWNLOADED · HEAD TO [WRK]', 'done', 3.0);
    audio.logChime();
    log('TRAFFIC', "Buoy-07 shows thermal drift only, RV-04. Stand down. Shutting down relay at 04:00.", 5.8, true, 'calm');
    log('KAEL', "Prime numbers… someone's out there!", 4.6, false, 'amazed');
    if (act === 1) { setAct(2); updateTrialUI(); }
  } else if (id === 'wreck') {
    wreckRead = true; logsFound++;
    showBanner('✓ FREIGHTER LOG RECOVERED · HEAD TO [P12]', 'done', 2.8);
    audio.logChime();
    log('LOG', "Salvage manifest — unregistered hull. Last entry: 'We heard the tone too. Ice pocket ahead ate our radiator.'", 6.8, true, 'calm');
    log('KAEL', "Wait… they never made it back.", 4.6, false, 'scared');
  } else if (id === 'probe') {
    probeRead = true; logsFound++;
    showBanner('✓ PROBE-12 DECRYPTED · HEAD INTO [HOAG]', 'done', 3.0);
    audio.logChime();
    log('PROBE-12', "FINAL VECTOR LOCKED: Straight ahead into Hoag's Object.", 6.0, true, 'calm');
    log('KAEL', "Stars are glowing ahead… let's go.", 4.4, false, 'curious');
    if (act < 4) setAct(4);
  }
}
function nIsBuoy(id) { return id === 'buoy'; }

function tryInteract() {
  if (fTask) return; // already downloading / charging
  const n = getNearbyTarget();
  if (!n) {
    showBanner('NO SIGNAL IN RANGE (< 68 m) · Check RDF radar', 'far', 1.6);
    audio.switchClick(false);
    return;
  }
  if (!n.ready) {
    showBanner(`${n.label} — hold [W] to close distance`, 'far', 1.6);
    audio.switchClick(false);
    return;
  }
  // Start crisp animated download / charge / patch bar so [F] feels unmistakable!
  const labels = {
    buoy: 'DOWNLOADING BUOY-07 LOG',
    wreck: 'SALVAGING WRECK DATA',
    probe: 'DECRYPTING PROBE-12 BOX',
    patch: 'BYPASSING COOLANT LEAK',
    shunt: 'CHARGING EMERGENCY SHUNT'
  };
  fTask = { id: n.id, label: labels[n.id] || 'SYNCING', prog: 0, dur: n.id === 'shunt' ? 0.75 : 1.05 };
  audio.switchClick(true);
}
ctxPrompt.addEventListener('click', () => { if (mode === 'play') tryInteract(); });

// ---------- UI Buttons ----------
function syncAudioUi() {
  const on = audio.enabled;
  document.getElementById('title-snd-btn').textContent = on ? 'Audio: On' : 'Audio: Off';
  document.getElementById('btn-snd').textContent = on ? 'Audio' : 'Muted';
  document.getElementById('btn-snd').classList.toggle('on', on);
}
document.getElementById('enter-btn').addEventListener('click', () => openGuide(false));
guideLaunchBtn.addEventListener('click', closeGuideAndLaunch);
guideBackBtn.addEventListener('click', () => guideModal.classList.add('hidden'));
document.getElementById('btn-sos').addEventListener('click', () => { if (mode === 'play') triggerSOS(); });
document.getElementById('btn-guide').addEventListener('click', () => openGuide(true));
document.getElementById('preview-gal-btn').addEventListener('click', () => { if (!audio.enabled) { audio.toggle(true); syncAudioUi(); } toggleGalaxyChart(true); });
document.getElementById('title-snd-btn').addEventListener('click', () => { audio.toggle(); syncAudioUi(); });
document.getElementById('btn-snd').addEventListener('click', () => { audio.toggle(); syncAudioUi(); });
document.getElementById('btn-voice').addEventListener('click', e => {
  const on = audio.toggleVoice();
  e.target.classList.toggle('on', on); e.target.textContent = on ? 'Voice' : 'V: Off';
});
document.getElementById('btn-gal').addEventListener('click', () => toggleGalaxyChart(true));
document.getElementById('gal-close').addEventListener('click', () => toggleGalaxyChart(false));
document.getElementById('btn-cam').addEventListener('click', () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'c' })));
const custLockModal = document.getElementById('cust-lock-modal');
const custLockPlayBtn = document.getElementById('cust-lock-play');
function isCh1Cleared() {
  return hasCh1Access();
}
function openCustomizeCharacter() {
  if (isCh1Cleared()) {
    location.href = 'chapter2.html?customize=1';
    return;
  }
  if (custLockPlayBtn) custLockPlayBtn.textContent = mode === 'play' ? 'Resume Flight' : 'Start Chapter I';
  custLockModal?.classList.remove('hidden');
}
function syncCh2UnlockUi() {
  const unlocked = isCh1Cleared();
  const btn = document.getElementById('goto-ch2-btn');
  if (btn) {
    btn.disabled = !unlocked;
    btn.textContent = unlocked ? 'Chapter II: Two Skies' : '🔒 Chapter II (Clear Ch I)';
    btn.title = unlocked ? 'Play Chapter II: Two Skies' : 'Clear Chapter I to unlock Chapter II';
  }
  const tCust = document.getElementById('title-cust-btn');
  if (tCust) {
    tCust.classList.toggle('locked-btn', !unlocked);
    tCust.textContent = unlocked ? 'Customize Character' : '🔒 Customize Character';
    tCust.title = unlocked ? 'Open the 3D Crew Locker & customize your character' : 'Clear Chapter I to unlock';
  }
  const bCust = document.getElementById('btn-cust');
  if (bCust) {
    bCust.classList.toggle('locked-btn', !unlocked);
    bCust.textContent = unlocked ? 'Customize' : '🔒 Customize';
    bCust.title = unlocked ? 'Open the 3D Crew Locker & customize your character' : 'Clear Chapter I to unlock';
  }
}
document.getElementById('goto-ch2-btn')?.addEventListener('click', () => {
  if (isCh1Cleared()) location.href = 'chapter2.html';
});
document.getElementById('title-cust-btn')?.addEventListener('click', openCustomizeCharacter);
document.getElementById('btn-cust')?.addEventListener('click', openCustomizeCharacter);
document.getElementById('end-cust')?.addEventListener('click', openCustomizeCharacter);
document.getElementById('cust-lock-close')?.addEventListener('click', () => custLockModal?.classList.add('hidden'));
custLockModal?.addEventListener('click', e => {
  if (e.target === custLockModal) custLockModal.classList.add('hidden');
});
custLockPlayBtn?.addEventListener('click', () => {
  custLockModal?.classList.add('hidden');
  if (mode === 'title') openGuide(false);
});
syncCh2UnlockUi();

document.getElementById('btn-menu').addEventListener('click', () => {
  syncCh2UnlockUi();
  authUI.setPillVisible(true);
  mode = 'title'; titleScreen.classList.remove('hidden'); topBar.classList.add('hidden'); ctrlHint.classList.add('hidden'); logBox.classList.add('hidden'); ctxPrompt.classList.add('hidden'); hudTarget.classList.add('hidden'); trialBox.classList.add('hidden'); guideModal.classList.add('hidden');
});
document.getElementById('end-replay').addEventListener('click', enterGame);
document.getElementById('death-replay').addEventListener('click', enterGame);
document.getElementById('end-gal').addEventListener('click', () => toggleGalaxyChart(true));

// ---------- Main Simulation Loop ----------
const fwd = new THREE.Vector3(), tmpV = new THREE.Vector3(), toSig = new THREE.Vector3();
let last = performance.now();

function loop(now) {
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  const t = now * 0.001;
  const pxScale = renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360));
  updateLogs(dt);

  if (mode === 'p2inspect') {
    p2Theta += (p2ThetaGoal - p2Theta) * Math.min(1, dt * 6);
    p2Phi += (p2PhiGoal - p2Phi) * Math.min(1, dt * 6);
    p2Dist += (p2DistGoal - p2Dist) * Math.min(1, dt * 6);
    p2TargetY += (p2TargetYGoal - p2TargetY) * Math.min(1, dt * 6);
    p2Cam.position.set(
      p2Dist * Math.sin(p2Phi) * Math.sin(p2Theta),
      p2TargetY + p2Dist * Math.cos(p2Phi),
      p2Dist * Math.sin(p2Phi) * Math.cos(p2Theta)
    );
    p2Cam.lookAt(0, p2TargetY, 0);
    p2StudioChar.update(dt, t, { sprinting: false, skidding: false, speaking: true, showTorch: false });
    p2Composer.render();
    requestAnimationFrame(loop);
    return;
  }

  if (mode === 'galaxy') {
    hudTarget.classList.add('hidden');
    galFocus.lerp(galFocusGoal, Math.min(1, dt * 4));
    galR += (galRGoal - galR) * Math.min(1, dt * 5);
    const worldFocus = galFocus.clone().applyEuler(galScene.rotation);
    galCam.position.set(
      worldFocus.x + galR * Math.sin(galPhi) * Math.cos(galTheta),
      worldFocus.y + galR * Math.cos(galPhi),
      worldFocus.z + galR * Math.sin(galPhi) * Math.sin(galTheta)
    );
    galCam.lookAt(worldFocus);
    if (galHoag.grp.visible) galHoag.update(dt, pxScale);
    if (galM64.grp.visible) galM64.update(dt, pxScale);
    renderer.render(galScene, galCam);
    requestAnimationFrame(loop);
    return;
  }

  if (mode === 'dead') {
    renderer.render(spaceScene, camera);
    requestAnimationFrame(loop);
    return;
  }

  // Space backdrop & world landmark animation
  if (hoagBackdrop.grp.visible) hoagBackdrop.update(dt, pxScale);
  if (distantNebula.grp.visible) distantNebula.update(t);
  if (m64Backdrop.grp.visible) m64Backdrop.update(dt, pxScale);
  deepStars.update(t, shipPos);
  orrin4.sphere.rotation.y += dt * 0.02;
  if (orrin4.clouds) orrin4.clouds.rotation.y += dt * 0.032;
  buoy07.update(t); wreck.update(t); probe12.update(t); anomaly.update(t, camera);

  crashScene.update(dt, t);

  // Inputs (both A/D AND <- / -> arrows steer cleanly!)
  let pIn = 0, yIn = 0, rIn = 0, thrIn = 0;
  if (mode === 'play' && blackoutTimer <= 0) {
    gameElapsed += dt;
    if (!introSpoke && gameElapsed >= 15) {
      introSpoke = true;
      log('KAEL', "Wait… why's everything so quiet today?", 4.6, false, 'curious');
    }
    const K = settings.keys;
    if (keys.has(K.pitchUp) || keys.has('arrowup')) pIn += 1;
    if (keys.has(K.pitchDown) || keys.has('arrowdown')) pIn -= 1;
    if (keys.has(K.left) || keys.has('arrowleft')) yIn += 1;
    if (keys.has(K.right) || keys.has('arrowright')) yIn -= 1;
    if (keys.has('q')) rIn += 1;
    if (keys.has('e')) rIn -= 1;
    if (keys.has(K.fwd)) thrIn += 1;
    if (keys.has(K.back)) thrIn -= 1;
    // Gamepad support (PS5 DualSense)
    const gps = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const gp of gps) {
      if (!gp) continue;
      if (Math.abs(gp.axes[0]) > 0.14) yIn -= gp.axes[0];
      if (Math.abs(gp.axes[1]) > 0.14) pIn -= gp.axes[1];
      if (gp.buttons[7]?.pressed) thrIn += 1;
      if (gp.buttons[6]?.pressed) thrIn -= 1;
    }
  }

  if (mode === 'title') {
    shipPos.set(0, 0, 0);
    yaw = Math.sin(t * 0.14) * 0.25; pitch = 0.08 + Math.cos(t * 0.11) * 0.05; roll = Math.sin(t * 0.09) * 0.06;
    cockpit.root.visible = false; extTug.grp.visible = false;
    camera.position.set(0, 0, 0); camera.rotation.set(pitch, yaw, roll);
    shipRig.position.copy(shipPos); shipRig.rotation.set(0, 0, 0);
  } else {
    cockpit.root.visible = camView === 'cockpit';
    extTug.grp.visible = camView === 'exterior';

    if (blackoutTimer > 0) blackoutTimer -= dt;
    // Flight physics (real 3D inertia & optional gyro drift!)
    const driftYaw = gyroDrift ? -0.09 : 0;
    yaw += (yIn * 0.95 + driftYaw) * dt;
    pitch = Math.max(-1.25, Math.min(1.25, pitch + pIn * 0.85 * dt));
    if (!stormActive || galaxyTravelled < GALAXY_BIG_ROCK_DIST) {
      roll += (rIn * 1.15 - roll * 1.35) * dt;
    }
    // Easy, buttery-smooth 4-way arrow steering inside the storm (gentle banking without fighting you!)
    if (insideGalaxy && !crashedToP2 && galaxyTravelled < GALAXY_BIG_ROCK_DIST) {
      pitch += (pIn * 0.18 - pitch) * Math.min(1, dt * 3.5);
      roll += (-yIn * 0.22 - roll) * Math.min(1, dt * 3.5);
    }

    if (sw.bus && sw.drv && act !== 5 && blackoutTimer <= 0) {
      throttle = Math.max(-0.5, Math.min(1.0, throttle + thrIn * 0.85 * dt));
      if (throttle > 0.15 && !usedThrottle) { usedThrottle = true; updateTrialUI(); }
      if (keys.has(settings.keys.brake)) throttle *= Math.pow(0.05, dt);
      const boost = keys.has(settings.keys.boost) ? 1.85 : 1.0;
      fwd.set(0, 0, -1).applyEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ'));
      shipVel.addScaledVector(fwd, throttle * 26 * boost * dt);
      fuel = Math.max(0, fuel - (Math.abs(throttle) * 0.22 * boost) * dt);
    } else {
      throttle *= Math.pow(0.25, dt);
    }
    if (keys.has(settings.keys.brake) && sw.bus && sw.drv) shipVel.multiplyScalar(Math.pow(0.18, dt));
    else shipVel.multiplyScalar(Math.pow(0.72, dt));

    // Black Ring hazard: pulls gently if you fly too close, and kills you silently (NO P2!) if swallowed!
    const distAnom = shipPos.distanceTo(anomaly.grp.position);
    if (act !== 5 && !dead && !insideGalaxy && distAnom < 165) {
      const pull = Math.pow(Math.max(0, 1 - distAnom / 165), 1.4);
      tmpV.copy(anomaly.grp.position).sub(shipPos).normalize();
      shipVel.addScaledVector(tmpV, pull * 22 * dt);
      shake = Math.max(shake, pull * 1.15);
      if (distAnom < 108 && !fTask && !fBanner) {
        showBanner('⚠ BLACK RING GRAVITY · STEER AWAY', 'warn', 1.2);
      }
      if (distAnom < 34) {
        triggerBlackHoleDeath();
      }
    }
    anomalyPull = 0;

    shipPos.addScaledVector(shipVel, dt);
    shipRig.position.copy(shipPos);
    shipRig.rotation.set(pitch, yaw, roll, 'YXZ');

    // Keep local dust motes wrapped seamlessly around ship!
    const dp = dustGeo.attributes.position.array;
    for (let i = 0; i < dustN; i++) {
      let dx = dp[3 * i] - shipPos.x, dy = dp[3 * i + 1] - shipPos.y, dz = dp[3 * i + 2] - shipPos.z;
      if (dx > 90) dp[3 * i] -= 180; else if (dx < -90) dp[3 * i] += 180;
      if (dy > 60) dp[3 * i + 1] -= 120; else if (dy < -60) dp[3 * i + 1] += 120;
      if (dz > 90) dp[3 * i + 2] -= 180; else if (dz < -90) dp[3 * i + 2] += 180;
    }
    dustGeo.attributes.position.needsUpdate = true;

    // Collisions inside Ice/Dust Pocket (triggers Act 3 coolant leak!)
    if (act !== 5 && shipPos.distanceTo(icePocket.grp.position) < 95) {
      if (!leakTriggered && shipPos.distanceTo(icePocket.grp.position) < 62) {
        leakTriggered = true; leaking = true; gyroDrift = true;
        setAct(3);
        audio.alarm(3, true); audio.impact(1.1);
        hurtFlash = 0.85; shake = 1.4; hitCount++; hull = Math.max(52, hull - 14);
        log('KAEL', "Coolant's blowing! Nose won't hold straight!", 4.8, true, 'panic');
      }
      for (const rk of icePocket.rocks) {
        const d = Math.hypot(shipPos.x - rk.x, shipPos.y - rk.y, shipPos.z - rk.z);
        if (d < rk.r + 3.6) {
          tmpV.set(shipPos.x - rk.x, shipPos.y - rk.y, shipPos.z - rk.z).normalize();
          shipVel.copy(tmpV.multiplyScalar(22));
          hull = Math.max(25, hull - 9); hitCount++; hurtFlash = 0.8; shake = 1.25;
          audio.impact(1.0);
        }
      }
    }

    // Systems simulation (coolant, reactor heat, battery clamped 12..100%, floodlights)
    const targetHeat = leaking ? 96 : (sw.cool ? 24 + Math.abs(throttle) * 28 : 52 + Math.abs(throttle) * 42);
    heat += (targetHeat - heat) * dt * (leaking ? 0.14 : 0.25);
    if (sw.bus) batt = Math.min(100, Math.max(12, batt - (sw.lgt ? 0.32 : 0.08) * dt + (sw.drv ? 0.12 : 0) * dt));
    o2 = Math.max(20, o2 - 0.015 * dt);
    floodLight.intensity = sw.bus && sw.lgt ? 2.4 : 0.0;

    // Emotional reactions, wrong-direction Radar alert, & 200m Space Storm -> Crash onto P2's planet!
    const activeObj = getActiveObjective();
    const activeNav = getRelativeTurn(activeObj.pos);
    if (offVecCd > 0) offVecCd -= dt;
    if (act !== 5 && !fuelWarned && fuel < 40) {
      fuelWarned = true;
      log('KAEL', "Fuel's low… getting nervous here.", 4.2, false, 'scared');
    }
    if (act !== 5 && activeNav.dist > 560 && !lostWarned) {
      lostWarned = true;
      log('KAEL', "Pure black… where's the ring?", 4.4, true, 'confused');
    }
    if (act !== 5 && activeNav.dist < 320 && lostWarned) lostWarned = false;

    // Radar wrong-direction warning whenever player is flying AWAY from the active beacon!
    if (act !== 5 && sw.bus && sw.com && shipVel.length() > 6 && (activeNav.rel.z > 20 || activeNav.dist > lastObjDist + 2.5)) {
      if (offVecCd <= 0 && !fTask && !stormActive) {
        offVecCd = 5.5;
        showBanner(`⚠ OFF VECTOR · ${activeNav.cue} (${activeNav.dist}m)`, 'warn', 2.6);
        audio.offVectorBeep();
      }
    }
    lastObjDist = activeNav.dist;

    // Distance to Hoag's Object entry (3500 m at start -> 2500 m once P1 flies 1000 m closer!)
    const distToGalaxy = Math.max(0, shipPos.distanceTo(STORM_CENTER) - STORM_ENTRY_RADIUS);

    // Trigger incoming SOS beacon + distorted far-away P2 voice once spaceship is started AND 1000 m closer to Hoag's Object!
    if (act !== 5 && sw.bus && sw.drv && sw.com && !p2Decoded && !decOpen && !fTask && !insideGalaxy) {
      if (!sosSignalArrived && distToGalaxy <= SOS_TRIGGER_DIST) {
        sosSignalArrived = true;
        sosHintShown = true;
        sosAlertCd = 11.5;
        audio.playSosSignal(8.0, 0.22);
        showBanner("📡 INCOMING SOS · Signal from P2's planet — Press [T] to Decode", 'warn', 4.2);
        log('P2', "Who are you? Find my planet inside Hoag's Object. This signal is coming from my planet — help me!", 7.2, true, 'garbled');
      } else if (sosSignalArrived) {
        sosAlertCd -= dt;
        if (sosAlertCd <= 0) {
          sosAlertCd = 10.5;
          audio.playSosSignal(3.2, 0.26);
          if (!sosHintShown) {
            sosHintShown = true;
            showBanner("📡 SOS SIGNAL · Press [T] to Decode P2's Planet", 'far', 2.8);
          }
        }
      }
    }

    // Enter Hoag's Object cleanly at 3500 m straight ahead (also catches wide approach inside the outer ring!)
    const enteredWideRing = shipPos.z <= -3500 && Math.hypot(shipPos.x, shipPos.y) < 820;
    if (act !== 5 && !insideGalaxy && (distToGalaxy <= 0 || enteredWideRing)) {
      insideGalaxy = true;
      galaxyTravelled = 0;
      stormSpin = 0;
      shipVel.multiplyScalar(0.45); // calm glide entry!
      actLabel.textContent = "HOAG'S OBJECT · CALM APPROACH";
      log('KAEL', "Glowing clouds… so quiet here.", 3.8, false, 'amazed');
    }

    if (insideGalaxy && !crashedToP2 && act !== 5) {
      // Keep entry glide calm & readable through 200 m calm -> 400 m slow storm -> 300 m heavy spinning storm!
      if (galaxyTravelled < GALAXY_CALM_DIST && shipVel.length() > 36) {
        shipVel.setLength(36);
      }
      // Easy full 4-way arrow steering inside the storm (<- / -> AND up / down!)
      nebDodgeX = Math.max(-26, Math.min(26, nebDodgeX - yIn * 30 * dt));
      nebDodgeY = Math.max(-14, Math.min(14, nebDodgeY + pIn * 22 * dt));
      nebulaRun.grp.position.x = -nebDodgeX * 0.65;
      nebulaRun.grp.position.y = -nebDodgeY * 0.65;
      const travelStep = Math.max(10, Math.min(34, shipVel.length() * 0.65));
      galaxyTravelled += travelStep * dt;

      let nebIntensity = 0.0;
      if (galaxyTravelled >= GALAXY_CALM_DIST && galaxyTravelled < GALAXY_STORM_STRONG) {
        const rise = (galaxyTravelled - GALAXY_CALM_DIST) / (GALAXY_STORM_STRONG - GALAXY_CALM_DIST);
        nebIntensity = 0.1 + rise * 0.45;
        stormLevel = Math.max(stormLevel, rise * 0.42);
        shake = Math.max(shake, 0.08 + rise * 0.28);
        if (actLabel.textContent !== "HOAG'S OBJECT · STORM RISING") {
          actLabel.textContent = "HOAG'S OBJECT · STORM RISING";
        }
      } else if (galaxyTravelled >= GALAXY_STORM_STRONG) {
        nebIntensity = 1.0;
      }

      const rockProgress = galaxyTravelled >= GALAXY_BIG_ROCK_DIST
        ? Math.min(1, (galaxyTravelled - GALAXY_BIG_ROCK_DIST) / (GALAXY_CRASH_DIST - GALAXY_BIG_ROCK_DIST))
        : null;

      nebulaRun.update(dt, true, nebDodgeX, nebDodgeY, () => {
        hull = Math.max(24, hull - 6); hitCount++;
        shake = Math.max(shake, 1.35); hurtFlash = 0.85;
        audio.impact(1.0);
        // Silent screen warning only — Kael stays quiet (no repetitive "whoa" or "dodge left/right"!)
        showBanner('⚠ HULL IMPACT · STEER ← → ↑ ↓', 'warn', 1.4);
      }, nebIntensity, rockProgress);

      if (galaxyTravelled >= GALAXY_STORM_STRONG && !stormActive) {
        stormActive = true;
        stormStrongTime = 0;
        actLabel.textContent = 'STRONG STORM · HOLD STEADY';
        audio.alarm(3, true);
        audio.thunderCrack();
        log('KAEL', "Strong storm! Holding steady!", 3.4, true, 'panic');
      }
      if (stormActive) {
        stormStrongTime += dt;
        stormLevel = Math.min(1, 0.42 + stormStrongTime * 0.22);
        // Stay steady & steerable through 4100 -> 4350 m (gentle sway only — no wild spinning!)
        if (galaxyTravelled < GALAXY_BIG_ROCK_DIST) {
          shake = Math.max(shake, 0.45 + stormLevel * 0.55);
        } else {
          // 4350 -> 4400 m: one last massive asteroid slams straight into the windshield at 4400 m!
          nebulaRun.triggerBigRock();
          actLabel.textContent = 'IMPACT IMMINENT · BRACE!';
          shake = Math.max(shake, 1.45);
          stormSpin = Math.min(2.6, (galaxyTravelled - GALAXY_BIG_ROCK_DIST) * 0.05);
          roll += stormSpin * dt;
        }
        stormBoltCd -= dt;
        if (stormBoltCd <= 0) {
          stormBoltCd = 0.85 + Math.random() * 0.95;
          flashEl.style.background = '#d8c4ff'; flashEl.style.opacity = '0.46';
          setTimeout(() => { flashEl.style.opacity = '0'; }, 110);
          nebulaRun.flashDome(1.25);
          audio.thunderCrack();
          hurtFlash = Math.min(0.85, hurtFlash + 0.45);
          hull = Math.max(24, hull - 6); hitCount++;
        }
        if (galaxyTravelled >= GALAXY_CRASH_DIST || nebulaRun.bigRockHit()) {
          flashEl.style.background = '#fff2df'; flashEl.style.opacity = '0.92';
          setTimeout(() => { flashEl.style.opacity = '0'; }, 180);
          triggerAct5();
        }
      }
    } else {
      nebulaRun.update(dt, false, 0, 0, null, 0);
    }

    // Live top-bar guidance so the player ALWAYS knows what act & which way to turn!
    if (act !== 5 && sw.bus && sw.cool && sw.drv && sw.com) {
      if (insideGalaxy && galaxyTravelled < GALAXY_CALM_DIST) {
        const rem = Math.max(0, Math.round(GALAXY_CALM_DIST - galaxyTravelled));
        objLine.textContent = `Inside Hoag's Object · Calm approach (${rem} m)`;
      } else if (insideGalaxy && !stormActive) {
        const rem = Math.max(0, Math.round(GALAXY_STORM_STRONG - galaxyTravelled));
        objLine.textContent = `Slow storm · Steer ← → ↑ ↓ (${rem} m to heavy storm)`;
      } else if (stormActive) {
        const rem = Math.max(0, Math.round(GALAXY_CRASH_DIST - galaxyTravelled));
        objLine.textContent = galaxyTravelled < GALAXY_BIG_ROCK_DIST
          ? `STRONG STORM · Steer ← → ↑ ↓ (${rem} m to impact)`
          : `BRACE · MASSIVE ASTEROID INCOMING!`;
      } else {
        objLine.textContent = `Target: ${activeObj.name} (${activeNav.dist} m · ${activeNav.cue}) · Galaxy: ${Math.round(distToGalaxy)} m`;
      }
    }

    // Diegetic windshield HUD target bracket (on-screen lock OR off-screen edge chevron!)
    if (mode === 'play' && sw.bus && sw.com && act !== 5 && !insideGalaxy) {
      shipRig.updateMatrixWorld(true);
      const p3 = activeObj.pos.clone();
      const inFront = activeNav.rel.z < -0.5;
      p3.project(camera);
      const sx2 = (p3.x * 0.5 + 0.5) * window.innerWidth;
      const sy2 = (-p3.y * 0.5 + 0.5) * window.innerHeight;
      const padX = 52, padTop = 76, padBot = Math.round(window.innerHeight * 0.34);
      const minY = padTop, maxY = Math.max(minY + 40, window.innerHeight - padBot);
      const onScreen = inFront && sx2 >= padX && sx2 <= window.innerWidth - padX && sy2 >= minY && sy2 <= maxY;
      hudTarget.classList.remove('hidden');
      if (onScreen) {
        hudTarget.classList.remove('off');
        hudTarget.style.left = `${sx2}px`;
        hudTarget.style.top = `${sy2}px`;
        htBracket.textContent = '◇';
        htText.textContent = `${activeObj.tag} · ${activeNav.dist} m`;
      } else {
        hudTarget.classList.add('off');
        // Clamp directional arrow cleanly onto the canopy glass edge!
        let ang = Math.atan2(-activeNav.rel.y, activeNav.rel.x);
        if (!inFront) ang = activeNav.rel.x >= 0 ? 0 : Math.PI;
        const cx = window.innerWidth * 0.5, cy = (minY + maxY) * 0.5;
        const rx = cx - padX, ry = (maxY - minY) * 0.5;
        const px2 = Math.max(padX, Math.min(window.innerWidth - padX, cx + Math.cos(ang) * rx));
        const py2 = Math.max(minY, Math.min(maxY, cy + Math.sin(ang) * ry));
        hudTarget.style.left = `${px2}px`;
        hudTarget.style.top = `${py2}px`;
        htBracket.textContent = !inFront ? '↺' : (Math.abs(Math.cos(ang)) > Math.abs(Math.sin(ang)) ? (Math.cos(ang) > 0 ? '▶' : '◀') : (Math.sin(ang) > 0 ? '▼' : '▲'));
        htText.textContent = `${activeObj.tag} · ${activeNav.dist} m`;
      }
    } else {
      hudTarget.classList.add('hidden');
    }

    // RDF signal alignment (aim nose toward active objective!)
    const sigTarget = activeObj.pos;
    fwd.set(0, 0, -1).applyEuler(shipRig.rotation);
    toSig.copy(sigTarget).sub(shipPos).normalize();
    const signalAlign = sw.bus && sw.com ? Math.max(0, Math.pow(Math.max(0, fwd.dot(toSig)), 3)) : 0;

    // Ship-relative radar blips with highlighted active target & dashed bearing line!
    const invQ = shipRig.quaternion.clone().invert();
    const makeBlip = (p, color, tag, big = false, target = false) => {
      const rel = p.clone().sub(shipPos).applyQuaternion(invQ);
      return { rx: rel.x, rz: rel.z, color, tag, big, target };
    };
    const blips = act === 5
      ? [makeBlip(new THREE.Vector3(40, 0, -280), '#ffb469', 'BCN', true, true)]
      : [
          makeBlip(buoy07.grp.position, '#ffb469', buoyRead ? '' : 'B07', false, activeObj.tag === 'B07'),
          makeBlip(wreck.grp.position, '#ff784f', wreckRead ? '' : 'WRK', false, activeObj.tag === 'WRK'),
          makeBlip(icePocket.grp.position, '#78a0be', 'ICE'),
          makeBlip(probe12.grp.position, '#62f5c8', probeRead ? '' : 'P12', true, activeObj.tag === 'P12'),
          makeBlip(STORM_CENTER, '#ffd27a', 'HOAG', true, activeObj.tag === 'HOAG'),
          makeBlip(anomaly.grp.position, '#8f72aa', '', false, false)
        ];

    const warn = leaking || heat > 78 || anomalyPull > 0.35 || stormActive;
    const warnText = stormActive ? 'SPACE STORM · BRACE!' : leaking ? 'COOLANT LEAK [R / 6]' : heat > 78 ? 'THERMAL OVERLOAD' : anomalyPull > 0.35 ? 'GRAV SHEAR [F / 6]' : '';
    cockpit.update(dt, sw, pIn, yIn, throttle, {
      bus: sw.bus, com: sw.com, act, speed: shipVel.length(),
      fuel, o2, heat, hull, batt, gyroDrift, warn, warnText,
      sosBusy: !!(fTask && fTask.id === 'sos'), p2Decoded,
      blackout: blackoutTimer > 0 || act === 5, signalAlign, blips
    }, now);

    // Camera inside cockpit OR exterior orbit around boxy RV-04 tug (+ dynamic FOV boost & subtle impact dip!)
    shake = Math.max(0, shake - dt * 1.9);
    ch1DipY *= Math.pow(0.015, dt);
    if (hurtFlash > 0.72) ch1DipY = Math.min(ch1DipY, -0.055);
    const burnBoost = (sw.bus && sw.drv && keys.has('shift') && throttle > 0.1) ? 7.5 : 0;
    const targetFov = 70 + Math.min(5.5, shipVel.length() * 0.075) + burnBoost;
    if (Math.abs(camera.fov - targetFov) > 0.04) {
      camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 4.5);
      camera.updateProjectionMatrix();
    }
    const sx = (Math.random() - 0.5) * shake * 0.14;
    const sy = (Math.random() - 0.5) * shake * 0.14;
    if (camView === 'cockpit') {
      const idleBreath = Math.sin(t * 1.45) * 0.004;
      camera.position.set(sx, 0.08 + sy + idleBreath + ch1DipY, 0.24);
      camera.rotation.set(-0.10 + sy * 0.15, sx * 0.15, 0);
    } else {
      extTug.plumes.forEach(p => p.scale.set(1, 1, sw.drv ? 0.5 + Math.max(0, throttle) * 1.4 + Math.random() * 0.1 : 0.01));
      camera.position.set(
        extDist * Math.cos(extPhi) * Math.sin(extTheta) + sx * 4,
        extDist * Math.sin(extPhi) + 2.5 + sy * 4,
        extDist * Math.cos(extPhi) * Math.cos(extTheta)
      );
      camera.lookAt(0, 0, -1);
    }

    // Update active [F] / [T] progress bar + live transmit beeps!
    if (fTask) {
      fTask.prog += dt / fTask.dur;
      if (fTask.id === 'sos') {
        sosBeepCd -= dt;
        if (sosBeepCd <= 0) { sosBeepCd = 0.72; audio.sosBeep(); }
      }
      const pct = Math.min(100, Math.round(fTask.prog * 100));
      ctxPrompt.className = '';
      ctxLabel.textContent = `${fTask.label}… ${pct}%`;
      ctxBarWrap.classList.remove('hidden');
      ctxBar.style.width = `${pct}%`;
      if (fTask.prog >= 1) {
        const doneId = fTask.id;
        fTask = null;
        finishInteract(doneId);
      }
    } else if (fBanner) {
      fBanner.timer -= dt;
      ctxPrompt.className = fBanner.cls;
      ctxLabel.textContent = fBanner.text;
      ctxBarWrap.classList.add('hidden');
      if (fBanner.timer <= 0) fBanner = null;
    } else {
      const near = mode === 'play' ? getNearbyTarget() : null;
      if (near) {
        ctxPrompt.className = near.ready ? '' : 'far';
        ctxLabel.textContent = near.label;
        ctxBarWrap.classList.add('hidden');
      } else {
        ctxPrompt.classList.add('hidden');
      }
    }

    hurtFlash = Math.max(0, hurtFlash - dt * 1.6);
    hurtEl.style.opacity = hurtFlash.toFixed(2);

    audio.updateContinuous({
      busOn: sw.bus, driveOn: sw.bus && sw.drv, commsOn: sw.bus && sw.com,
      throttle, signalAlign, leaking, anomalyPull, stormLevel, now
    });
  }

  // Live animated oscilloscope wave inside Alien Signal Decoder modal!
  if (decOpen) {
    const w = decWave.width, h = decWave.height;
    decWaveCtx.fillStyle = '#040a10'; decWaveCtx.fillRect(0, 0, w, h);
    decWaveCtx.strokeStyle = 'rgba(99,216,196,0.18)'; decWaveCtx.lineWidth = 1;
    decWaveCtx.beginPath(); decWaveCtx.moveTo(0, h / 2); decWaveCtx.lineTo(w, h / 2); decWaveCtx.stroke();
    decWaveCtx.strokeStyle = decClarity >= 0.88 ? '#62f5c8' : (decClarity > 0.5 ? '#ffd27a' : '#ff6b81');
    decWaveCtx.lineWidth = 2.5;
    decWaveCtx.beginPath();
    const noise = (1 - decClarity) * 30;
    for (let x = 0; x <= w; x += 4) {
      const y = h / 2 + Math.sin(x * (0.025 + (1 - decClarity) * 0.02) + t * 8) * (18 + decClarity * 16) + (Math.random() - 0.5) * noise;
      if (x === 0) decWaveCtx.moveTo(x, y); else decWaveCtx.lineTo(x, y);
    }
    decWaveCtx.stroke();
  }

  // Lower bloom gently during Act V / M64 finale so P2's face, hair & dark navy suit stay crisp!
  ch1Bloom.strength = act === 5 ? 0.14 : 0.36;
  ch1Bloom.exposure = act === 5 ? 0.96 : 1.06;
  if (ch1Composer.enabled) ch1Composer.render();
  else renderer.render(spaceScene, camera);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
