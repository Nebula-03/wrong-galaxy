// Wrong Galaxy — Chapter I: "THE DEAD BAND"
// Grounded 6DOF deep-space survival mystery inside Hoag's Object (~600M ly).
// Features:
//  - Real 3D interactive cockpit (animated stick, throttle, 6 clickable breaker switches, 2 live CRT MFDs)
//  - Photoreal interactive Hoag's Object & M64 galaxies (solar-system-4d GLSL star shader + volumetric nebulae)
//  - True free-flight physics, live RDF radio static->harmonic tuning, zero glowing rings
//  - Full 5-act Chapter 1 arc ending stranded under M64's unfamiliar sky (P2 awaits in Chapter 3!)

import { DeadBandAudio } from './audio.js';
import { buildRealHoagObject, buildRealM64 } from './galaxies.js';
import { buildCockpit, buildExteriorTug } from './cockpit.js';
import { buildBuoy07, buildDerelictWreck, buildIceDustPocket, buildMoatAnomaly, buildOrrin4 } from './world.js';

// ---------- DOM ----------
const canvas = document.getElementById('game');
const titleScreen = document.getElementById('title-screen');
const topBar = document.getElementById('top-bar');
const actLabel = document.getElementById('act-label');
const objLine = document.getElementById('obj-line');
const switchTip = document.getElementById('switch-tip');
const ctxPrompt = document.getElementById('ctx-prompt');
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
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const spaceScene = new THREE.Scene();
spaceScene.background = new THREE.Color(0x02040a);
const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 4200);
camera.rotation.order = 'YXZ';

const galScene = new THREE.Scene();
galScene.background = new THREE.Color(0x02040a);
galScene.rotation.x = 0.42;
const galCam = new THREE.PerspectiveCamera(48, 1, 0.1, 600);

function resize() {
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
  galCam.aspect = window.innerWidth / window.innerHeight; galCam.updateProjectionMatrix();
}
window.addEventListener('resize', resize); resize();

// ---------- Lights & Ship Floodlights ----------
const amb = new THREE.AmbientLight(0x5a7394, 0.55);
const sunDir = new THREE.DirectionalLight(0xffe8c8, 1.65);
sunDir.position.set(160, 120, -240);
const rimDir = new THREE.DirectionalLight(0x4b94cc, 0.65);
rimDir.position.set(-140, -60, 180);
spaceScene.add(amb, sunDir, rimDir);

// Distant photoreal galaxy backdrop inside the cockpit view
const hoagBackdrop = buildRealHoagObject(26000);
hoagBackdrop.grp.scale.setScalar(26);
hoagBackdrop.grp.position.set(0, 190, -1450);
hoagBackdrop.grp.rotation.set(0.56, 0.12, 0.06);
spaceScene.add(hoagBackdrop.grp);

const m64Backdrop = buildRealM64(22000);
m64Backdrop.grp.scale.setScalar(24);
m64Backdrop.grp.position.set(0, 130, -1250);
m64Backdrop.grp.rotation.set(0.62, -0.18, 0.08);
m64Backdrop.grp.visible = false;
spaceScene.add(m64Backdrop.grp);

// Interactive Galaxy Chart scene (same photoreal Hoag / M64 scaled for smooth deep zoom!)
const galHoag = buildRealHoagObject(26000);
galScene.add(galHoag.grp);
const galM64 = buildRealM64(22000);
galM64.grp.visible = false;
galScene.add(galM64.grp);

// Chapter 1 Landmarks (no glowing rings!)
const orrin4 = buildOrrin4();
orrin4.grp.position.set(-220, -45, -360);
spaceScene.add(orrin4.grp);

const buoy07 = buildBuoy07();
buoy07.grp.position.set(0, -6, -42);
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
shipRig.add(cockpit.root, extTug.grp, floodLight, floodLight.target);
shipRig.add(camera); // camera sits right inside the 3D cockpit!
spaceScene.add(shipRig);

// ---------- Audio & Narrative Log System ----------
const audio = new DeadBandAudio();
let logTimer = 0;
const logQueue = [];
function log(speaker, text, dur = 6.5, priority = false) {
  const entry = { speaker, text, dur, time: new Date().toTimeString().slice(0, 5) };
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
    logSpeaker.textContent = e.speaker;
    logTime.textContent = e.time;
    logText.textContent = e.text;
    logBox.classList.remove('hidden');
    audio.logChime();
    audio.speak(e.speaker, e.text);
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
  if (id === 'bus' && val) audio.engineBoot();
  if (id === 'drv' && val) audio.engineBoot();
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
    log('KAEL', 'Coolant loop bypassed. Seal holding… gyro drift damped. Heading deeper toward Probe-12.', 5.5, true);
    audio.logChime();
    setTimeout(() => setSwitch('shnt', false, true), 900);
    if (act === 3) setAct(4);
  } else if (anomalyPull > 0.22 && !shuntDone) {
    shuntDone = true;
    audio.shuntBlast();
    flashEl.style.background = '#d8eeff'; flashEl.style.opacity = '0.95';
    setTimeout(() => { flashEl.style.opacity = '0'; }, 240);
    shake = 2.4;
    blackoutTimer = 2.8;
    fuel = Math.max(18, fuel - 38);
    hull = Math.max(42, hull - 18);
    setTimeout(() => triggerAct5(), 2600);
  } else {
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
    actLabel.textContent = 'ACT IV · THE HORIZON TEAR';
    objLine.textContent = 'Track the signal to the Moat Anomaly · Fire [6:SHNT] / [F] to break free';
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
  hoagBackdrop.grp.visible = true; m64Backdrop.grp.visible = false;
  orrin4.grp.visible = true; buoy07.grp.visible = true; wreck.grp.visible = true;
  icePocket.grp.visible = true; probe12.grp.visible = true; anomaly.grp.visible = true;
  shipPos.set(0, 0, 0); shipVel.set(0, 0, 0); yaw = 0; pitch = 0; roll = 0; throttle = 0;
  fuel = 100; o2 = 100; heat = 22; hull = 100; batt = 100;
  leaking = false; gyroDrift = false; leakTriggered = false; patchedOnce = false;
  buoyRead = false; wreckRead = false; probeRead = false; logsFound = 0; usedThrottle = false;
  blackoutTimer = 0; shuntDone = false; anomalyPull = 0; hitCount = 0; shake = 0; hurtFlash = 0;
  ['bus', 'cool', 'drv', 'com', 'lgt', 'shnt'].forEach(k => setSwitch(k, false, true));
  setAct(1); updateTrialUI();
  if (!audio.enabled) { audio.toggle(true); syncAudioUi(); }
  titleScreen.classList.add('hidden'); ch1End.classList.add('hidden'); galUi.classList.add('hidden'); guideModal.classList.add('hidden');
  topBar.classList.remove('hidden'); ctrlHint.classList.remove('hidden');
  log('KAEL', "Pre-flight trial active. Follow the checklist on the right: flip [1:BUS] through [4:COM], then push [W] toward Buoy-07.", 7.0, true);
}

function triggerAct5() {
  act = 5; galaxyTarget = 'm64';
  hoagBackdrop.grp.visible = false; m64Backdrop.grp.visible = true;
  orrin4.grp.visible = false; buoy07.grp.visible = false; wreck.grp.visible = false;
  icePocket.grp.visible = false; probe12.grp.visible = false; anomaly.grp.visible = false;
  galHoag.grp.visible = false; galM64.grp.visible = true;
  shipPos.set(0, 0, 0); shipVel.set(0, 0, 0); throttle = 0;
  pitch = 0.08; yaw = 0; roll = -0.05;
  setSwitch('lgt', false, true); setSwitch('drv', false, true);
  setAct(5);
  log('KAEL', "Stars… don't form a ring anymore. Orrin-4 is gone. Radio's dead except one weak artificial ping ahead.", 7.5, true);
  setTimeout(() => {
    mode = 'ending';
    endStats.innerHTML =
      `<span>Logs recovered: <b>${logsFound}/3</b></span>` +
      `<span>Hull left: <b>${Math.round(hull)}%</b></span>` +
      `<span>Fuel left: <b>${Math.round(fuel)}%</b></span>` +
      `<span>Impacts: <b>${hitCount}</b></span>`;
    ch1End.classList.remove('hidden');
    ctrlHint.classList.add('hidden');
  }, 4200);
}

// ---------- Interactive Galaxy Chart ([G]) ----------
const GAL_JUMPS = {
  overview: { pos: [0, 0, 0], r: 36, name: "Hoag's Object", dist: '~600 million ly · Ring Galaxy', fact: 'A dense golden core of ancient stars surrounded by a pitch-black 70,000-ly gulf — the Empty Moat — and a detached outer ring of young blue stars.' },
  core:     { pos: [0, 0, 0], r: 10.5, name: 'Golden Core', dist: '~24,000 ly diameter', fact: 'Mostly older yellow-orange stars forming an almost perfect sphere. No ship from Orrin-4 has ever crossed to reach it.' },
  moat:     { pos: [7, 0, -5], r: 15, name: 'The Empty Moat', dist: '~70,000 ly dead void', fact: 'Almost completely devoid of stars or gas. Standard radio theory says only thermal static exists here — until Buoy-07 logged a structured pulse.' },
  bg:       { pos: [5.4, 0.1, -6.2], r: 6.2, name: 'Hidden Background Ring', dist: 'Billions of ly farther', fact: "A real astronomical oddity inside Hubble's photo of Hoag's Object: a second faint ring galaxy visible straight through the Empty Moat." },
  buoy:     { pos: [13.5, 0, 1.2], r: 6.5, name: 'Outer Ring · Buoy-07', dist: 'RV-04 Starting Orbit', fact: 'Your six-month relay assignment along the inner lip of the blue star-forming ring, beside twilight ocean world Orrin-4.' },
  anomaly:  { pos: [8.8, 0, -3.5], r: 8.5, name: 'Moat Shear Anomaly', dist: 'Unmapped vector', fact: 'A localized gravitational shear amplifying Probe-12’s final transmission. Crossing without a shunt risks total drive failure.' }
};
function toggleGalaxyChart(force) {
  const open = typeof force === 'boolean' ? force : mode !== 'galaxy';
  if (open) {
    mode = 'galaxy';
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
  } else {
    galUi.classList.add('hidden');
    if (act === 5 && ch1End.classList.contains('hidden')) { mode = 'ending'; ch1End.classList.remove('hidden'); }
    else if (topBar.classList.contains('hidden')) { mode = 'title'; titleScreen.classList.remove('hidden'); }
    else { mode = 'play'; ctrlHint.classList.remove('hidden'); }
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
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  keys.add(k);
  if (e.repeat) return;
  if (k === '1') toggleSwitch('bus');
  if (k === '2') toggleSwitch('cool');
  if (k === '3') toggleSwitch('drv');
  if (k === '4') toggleSwitch('com');
  if (k === '5') toggleSwitch('lgt');
  if (k === '6') toggleSwitch('shnt');
  if (k === 'g' && mode !== 'title') toggleGalaxyChart();
  if (k === 'c' && mode === 'play') {
    camView = camView === 'cockpit' ? 'exterior' : 'cockpit';
    cockpit.root.visible = camView === 'cockpit';
    extTug.grp.visible = camView === 'exterior';
    document.getElementById('btn-cam').textContent = camView === 'cockpit' ? 'Exterior [C]' : 'Cockpit [C]';
  }
  if (k === 'm') { audio.toggle(); syncAudioUi(); }
  if (k === 'h' && mode === 'play') {
    if (guideModal.classList.contains('hidden')) openGuide(true);
    else guideModal.classList.add('hidden');
  }
  if (k === 'f' && mode === 'play') tryInteract();
  if (k === 'r' && mode === 'play' && leaking) handleShuntOrPatch();
});
window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));

canvas.addEventListener('pointerdown', e => {
  dragging = true; lastX = e.clientX; lastY = e.clientY;
  if (mode === 'play' && camView === 'cockpit') {
    mouseNdc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    raycaster.setFromCamera(mouseNdc, camera);
    const hits = raycaster.intersectObjects(cockpit.clickables, false);
    if (hits.length) {
      toggleSwitch(hits[0].object.userData.switchId);
      dragging = false;
    }
  }
});
window.addEventListener('pointermove', e => {
  const dx = e.clientX - lastX, dy = e.clientY - lastY;
  lastX = e.clientX; lastY = e.clientY;
  if (dragging) {
    if (mode === 'galaxy') {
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
  if (mode === 'galaxy') { e.preventDefault(); galRGoal = Math.max(4.5, Math.min(68, galRGoal * Math.exp(e.deltaY * 0.0012))); }
  else if (mode === 'play' && camView === 'exterior') { e.preventDefault(); extDist = Math.max(7, Math.min(34, extDist * Math.exp(e.deltaY * 0.001))); }
}, { passive: false });

// ---------- Interactions (Buoy-07, Wreck, Probe-12, Shunt) ----------
function getNearbyTarget() {
  if (act === 5) return null;
  if (anomalyPull > 0.22 && !shuntDone) return { id: 'shunt', label: '[F] / [6:SHNT] FIRE EMERGENCY SHUNT' };
  if (shipPos.distanceTo(buoy07.grp.position) < 42 && !buoyRead) return { id: 'buoy', label: '[F] Download Buoy-07 Signal Log' };
  if (shipPos.distanceTo(wreck.grp.position) < 46 && !wreckRead) return { id: 'wreck', label: '[F] Salvage Freighter Beacon Log' };
  if (shipPos.distanceTo(probe12.grp.position) < 46 && !probeRead) return { id: 'probe', label: '[F] Decrypt Probe-12 Black Box' };
  if (leaking) return { id: 'patch', label: '[R] / [6:SHNT] Bypass Coolant Leak' };
  return null;
}
function tryInteract() {
  const n = getNearbyTarget();
  if (!n) return;
  if (n.id === 'shunt') { setSwitch('shnt', true); }
  else if (n.id === 'patch') { handleShuntOrPatch(); }
  else if (n.id === 'buoy') {
    buoyRead = true; logsFound++; updateTrialUI();
    log('TRAFFIC', "Buoy-07 shows thermal drift only, RV-04. Stand down. Shutting down relay at 04:00.", 5.8, true);
    log('KAEL', "No… that's not drift. The pulse repeats in primes. Vector points straight into the Empty Moat. Heading in.", 6.8);
    if (act === 1) { setAct(2); updateTrialUI(); }
  } else if (n.id === 'wreck') {
    wreckRead = true; logsFound++;
    log('LOG', "Salvage manifest — unregistered hull. Last entry: 'We heard the tone too. Ice pocket ahead ate our radiator.'", 6.8, true);
  } else if (n.id === 'probe') {
    probeRead = true; logsFound++;
    log('PROBE-12', "FINAL VECTOR LOCKED: Bearing forward deep into the Moat. Gravity shear rising — turn back.", 6.8, true);
    if (act < 4) setAct(4);
  }
}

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
document.getElementById('btn-menu').addEventListener('click', () => {
  mode = 'title'; titleScreen.classList.remove('hidden'); topBar.classList.add('hidden'); ctrlHint.classList.add('hidden'); logBox.classList.add('hidden'); ctxPrompt.classList.add('hidden'); trialBox.classList.add('hidden'); guideModal.classList.add('hidden');
});
document.getElementById('end-replay').addEventListener('click', enterGame);
document.getElementById('end-gal').addEventListener('click', () => toggleGalaxyChart(true));

// ---------- Main Simulation Loop ----------
const fwd = new THREE.Vector3(), tmpV = new THREE.Vector3(), toSig = new THREE.Vector3();
let last = performance.now();

function loop(now) {
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  const t = now * 0.001;
  const pxScale = renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360));
  updateLogs(dt);

  if (mode === 'galaxy') {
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

  // Space backdrop & world landmark animation
  if (hoagBackdrop.grp.visible) hoagBackdrop.update(dt, pxScale);
  if (m64Backdrop.grp.visible) m64Backdrop.update(dt, pxScale);
  orrin4.sphere.rotation.y += dt * 0.02;
  buoy07.update(t); wreck.update(t); probe12.update(t); anomaly.update(t, camera);

  // Inputs
  let pIn = 0, yIn = 0, rIn = 0, thrIn = 0;
  if (mode === 'play' && blackoutTimer <= 0) {
    if (keys.has('arrowup')) pIn += 1;
    if (keys.has('arrowdown')) pIn -= 1;
    if (keys.has('a')) yIn += 1;
    if (keys.has('d')) yIn -= 1;
    if (keys.has('q')) rIn += 1;
    if (keys.has('e')) rIn -= 1;
    if (keys.has('w')) thrIn += 1;
    if (keys.has('s')) thrIn -= 1;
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
    roll += (rIn * 1.15 - roll * 1.35) * dt;

    if (sw.bus && sw.drv && act !== 5 && blackoutTimer <= 0) {
      throttle = Math.max(-0.5, Math.min(1.0, throttle + thrIn * 0.85 * dt));
      if (throttle > 0.15 && !usedThrottle) { usedThrottle = true; updateTrialUI(); }
      if (keys.has(' ')) throttle *= Math.pow(0.05, dt);
      const boost = keys.has('shift') ? 1.85 : 1.0;
      fwd.set(0, 0, -1).applyEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ'));
      shipVel.addScaledVector(fwd, throttle * 26 * boost * dt);
      fuel = Math.max(0, fuel - (Math.abs(throttle) * 0.22 * boost) * dt);
    } else {
      throttle *= Math.pow(0.25, dt);
    }
    if (keys.has(' ') && sw.bus && sw.drv) shipVel.multiplyScalar(Math.pow(0.18, dt));
    else shipVel.multiplyScalar(Math.pow(0.72, dt));

    // Act 4: Moat Anomaly gravitational pull!
    const distAnom = shipPos.distanceTo(anomaly.grp.position);
    anomalyPull = (act !== 5 && distAnom < 200) ? Math.max(0, Math.min(1, 1 - distAnom / 195)) : 0;
    if (anomalyPull > 0 && !shuntDone) {
      tmpV.copy(anomaly.grp.position).sub(shipPos).normalize();
      shipVel.addScaledVector(tmpV, anomalyPull * 24 * dt);
      shake = Math.max(shake, anomalyPull * 0.72);
    }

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
        log('RV-04', 'WARNING: Micrometeoroid puncture. Coolant line venting — nav-gyro drifting left. Press [6:SHNT] or [R] to bypass!', 7.5, true);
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

    // Systems simulation (coolant, reactor heat, battery, floodlights)
    const targetHeat = leaking ? 96 : (sw.cool ? 24 + Math.abs(throttle) * 28 : 52 + Math.abs(throttle) * 42);
    heat += (targetHeat - heat) * dt * (leaking ? 0.14 : 0.25);
    if (sw.bus) batt = Math.max(12, batt - (sw.lgt ? 0.32 : 0.08) * dt + (sw.drv ? 0.12 : 0) * dt);
    o2 = Math.max(20, o2 - 0.015 * dt);
    floodLight.intensity = sw.bus && sw.lgt ? 2.4 : 0.0;

    // RDF signal alignment (aim nose toward active mysterious source!)
    const sigTarget = act === 5 ? new THREE.Vector3(0, 60, -600) : (probeRead ? anomaly.grp.position : (act === 1 ? buoy07.grp.position : probe12.grp.position));
    fwd.set(0, 0, -1).applyEuler(shipRig.rotation);
    toSig.copy(sigTarget).sub(shipPos).normalize();
    const signalAlign = sw.bus && sw.com ? Math.max(0, Math.pow(Math.max(0, fwd.dot(toSig)), 3)) : 0;

    // Ship-relative radar blips for right-hand CRT scope
    const invQ = shipRig.quaternion.clone().invert();
    const makeBlip = (p, color, tag, big = false) => {
      const rel = p.clone().sub(shipPos).applyQuaternion(invQ);
      return { rx: rel.x, rz: rel.z, color, tag, big };
    };
    const blips = act === 5
      ? [makeBlip(new THREE.Vector3(40, 0, -280), '#ffb469', 'BCN', true)]
      : [
          makeBlip(buoy07.grp.position, '#ffb469', buoyRead ? '' : 'B07'),
          makeBlip(wreck.grp.position, '#ff784f', wreckRead ? '' : 'WRK'),
          makeBlip(icePocket.grp.position, '#78a0be', 'ICE'),
          makeBlip(probe12.grp.position, '#62f5c8', probeRead ? '' : 'P12', true),
          makeBlip(anomaly.grp.position, '#d8b0ff', 'ANM', true)
        ];

    const warn = leaking || heat > 78 || anomalyPull > 0.35;
    const warnText = leaking ? 'COOLANT LEAK [R / 6]' : heat > 78 ? 'THERMAL OVERLOAD' : anomalyPull > 0.35 ? 'GRAV SHEAR [F / 6]' : '';
    cockpit.update(dt, sw, pIn, yIn, throttle, {
      bus: sw.bus, com: sw.com, act, speed: shipVel.length(),
      fuel, o2, heat, hull, batt, gyroDrift, warn, warnText,
      blackout: blackoutTimer > 0 || act === 5, signalAlign, blips
    }, now);

    // Camera inside cockpit OR exterior orbit around boxy RV-04 tug
    shake = Math.max(0, shake - dt * 1.9);
    const sx = (Math.random() - 0.5) * shake * 0.14;
    const sy = (Math.random() - 0.5) * shake * 0.14;
    if (camView === 'cockpit') {
      camera.position.set(sx, 0.08 + sy, 0.24);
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

    // Context prompt
    const near = mode === 'play' ? getNearbyTarget() : null;
    if (near) { ctxPrompt.textContent = near.label; ctxPrompt.classList.remove('hidden'); }
    else ctxPrompt.classList.add('hidden');

    hurtFlash = Math.max(0, hurtFlash - dt * 1.6);
    hurtEl.style.opacity = hurtFlash.toFixed(2);

    audio.updateContinuous({
      busOn: sw.bus, driveOn: sw.bus && sw.drv, commsOn: sw.bus && sw.com,
      throttle, signalAlign, leaking, anomalyPull, now
    });
  }

  renderer.render(spaceScene, camera);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
