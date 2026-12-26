// Wrong Galaxy — Chapter II: "TWO SKIES"
// Exact 3-Act story:
//  - Act I: Slow waking blink inside Muque's dim outpost (wrecked RV-04 & M64 outside),
//           Muque offers a glowing violet vial -> drink [F] -> Kael recovers & follows her out.
//  - Act II: Dramatic 3D front reveal of Muque's BIG ship (MQ-01), then step inside its spacious
//            180° look-around bridge for a guided 5-step briefing & learn about the unknown life signal.
//  - Act III: Impossible reality (nowhere near Hoag's Object), side-by-side Buoy-07 vs M64
//             prime-number signal comparison, and deciding together to go find who's calling!
// Continuous procedural suspense music plays all over Chapter II.

import { Chapter2Audio } from './ch2_audio.js?v=6';
import { loadSettings, saveSettings, mountSettingsUI } from './settings.js?v=1';
import { mountAuthUI, saveCloudProgress, getPlayerName } from './auth.js?v=5';
import { buildRealM64, buildRealHoagObject } from './galaxies.js';
import { buildOutpostScene, buildBigShipExteriorScene, buildBigBridgeScene, buildFlightTrialCourse } from './ch2_scenes.js?v=6';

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

// ---------- Renderer & Scenes ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x03050b);
// Procedural metallic studio/space environment map so MQ-01 hex armor & chrome gleam realistically!
if (THREE.PMREMGenerator) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  // Dark obsidian studio strips so MQ-01 stays sleek, heavy & darkly shaded inside and out!
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x010204);
  const stripTop = new THREE.Mesh(new THREE.PlaneGeometry(34, 5), new THREE.MeshBasicMaterial({ color: 0x323b47, side: THREE.DoubleSide }));
  stripTop.position.set(0, 18, 0); stripTop.rotation.x = Math.PI / 2;
  const stripWarm = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), new THREE.MeshBasicMaterial({ color: 0x2e2318, side: THREE.DoubleSide }));
  stripWarm.position.set(18, 6, 12); stripWarm.lookAt(0, 0, 0);
  const stripCyan = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), new THREE.MeshBasicMaterial({ color: 0x16363a, side: THREE.DoubleSide }));
  stripCyan.position.set(-18, 5, -10); stripCyan.lookAt(0, 0, 0);
  envScene.add(stripTop, stripWarm, stripCyan);
  scene.environment = pmrem.fromScene(envScene, 0.08).texture;
  pmrem.dispose();
}
const camera = new THREE.PerspectiveCamera(64, 1, 0.05, 3200);
camera.rotation.order = 'YXZ';

// ---------- Dedicated Interactive 3D Star Map Scene ([4] STAR MAP) ----------
const smRenderer = new THREE.WebGLRenderer({ canvas: smCanvas, antialias: true, powerPreference: 'high-performance' });
smRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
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
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  smRenderer.setSize(window.innerWidth, window.innerHeight, false);
  smCam.aspect = window.innerWidth / window.innerHeight;
  smCam.updateProjectionMatrix();
}
window.addEventListener('resize', resize); resize();

// Giant M64 (The Evil Eye) dominating the sky in every Chapter II scene!
const m64Sky = buildRealM64(24000);
m64Sky.grp.scale.setScalar(26);
m64Sky.grp.position.set(0, 210, -980);
m64Sky.grp.rotation.set(0.62, -0.18, 0.08);
scene.add(m64Sky.grp);

const outpost = buildOutpostScene();
const shipExt = buildBigShipExteriorScene();
const bridge = buildBigBridgeScene();
const trialCourse = buildFlightTrialCourse();
shipExt.grp.visible = false;
bridge.grp.visible = false;
trialCourse.grp.visible = false;
scene.add(outpost.grp, shipExt.grp, bridge.grp, trialCourse.grp);

// ---------- Audio, Shared Settings & Narrative Logs ----------
const audio = new Chapter2Audio();
const settings = loadSettings();
audio.applyVolumes(settings.volumes);
const settingsUI = mountSettingsUI(settings, {
  hasMusic: true,
  onChange: s => {
    audio.applyVolumes(s.volumes);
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
      saveSettings(settings);
      audio.applyVolumes(settings.volumes);
      settingsUI.sync();
    }
    syncPlayerNameUi();
    applyCh2LockState(Boolean(profile?.completed?.ch1 || isCh1Cleared()));
  }
});
document.getElementById('btn-set')?.addEventListener('click', () => settingsUI.open());
const logQueue = [];
let logTimer = 0;
function log(speaker, text, dur = 5.4, priority = false, mood = 'calm') {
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
    const rawName = getPlayerName();
    const safeName = (typeof rawName === 'string' && rawName.trim()) ? rawName.trim() : 'Kael';
    logSpeaker.textContent = e.speaker === 'MUQUE' ? 'MUQUE · M64 OUTPOST' : `${safeName.toUpperCase()} · ${e.mood.toUpperCase()}`;
    logTime.textContent = e.time;
    logText.textContent = e.text;
    logBox.className = e.speaker === 'MUQUE' ? 'mood-muque' : `mood-${e.mood || 'calm'}`;
    audio.speak(e.speaker, e.text, e.mood);
  }
}

// ---------- State ----------
let stage = 'mission'; // mission | outpost | exterior | bridge | compare | decision | end
let act1Step = 'wake'; // wake -> offer -> drinking -> recovered -> readyLeave
let timers = [];
function clearTimers() { while (timers.length) clearTimeout(timers.pop()); }

let extTheta = 0.24, extPhi = 0.16, extDist = 30;
let bridgeYaw = 0, bridgeYawGoal = 0, bridgePitch = -0.04;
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
const TR_MARKERS = [
  { tag: 'ALPHA',   x: -0.34, y:  0.14 },
  { tag: 'BRAVO',   x:  0.34, y: -0.10 },
  { tag: 'CHARLIE', x:  0.00, y:  0.22 }
];

function setPrompt(text, cls = '') {
  if (!text) { ctxPrompt.classList.add('hidden'); return; }
  ctxLabel.textContent = text;
  ctxPrompt.className = cls;
}

function showScene(which) {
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
  try { return localStorage.getItem('wg_ch1_cleared') === '1'; } catch (_) { return false; }
}
applyCh2LockState(isCh1Cleared());
syncPlayerNameUi();

// ---------- ACT I: Outpost Wake + Violet Vial ----------
function startChapter2() {
  if (!isCh1Cleared()) { location.href = 'index.html'; return; }
  authUI.setPillVisible(false);
  clearTimers();
  doneStations.clear();
  cmpPlayed = { buoy: false, m64: false, both: false };
  trLevel = 0; trTransitioning = false; trHits = 0; trRepairStep = 0; trRepairActive = 0; trRepairProg = 0; trCrashed = false; trSpeed = 0; trShield = 100; trHeat = 24; trHitFlash = 0; trShake = 0;
  crackEl.classList.add('hidden'); crackEl.style.opacity = ''; repairModal.classList.add('hidden');
  smOpen = false; smModal.classList.add('hidden');
  bridge.setRepairFX(0); bridge.setMuqueTarget(2.55, -1.95, -0.82);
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

  // Slow realistic waking blink + blurry injured vision
  eyelids.className = 'shut';
  canvas.className = 'weak';
  timers.push(setTimeout(() => { eyelids.className = 'half'; }, 800));
  timers.push(setTimeout(() => { eyelids.className = 'shut'; }, 1650));
  timers.push(setTimeout(() => {
    eyelids.className = 'squint';
    log('MUQUE', `Easy, ${getPlayerName()}. You're alive. I pulled you out of your wreck before the hull gave out.`, 5.8, true, 'warm');
  }, 2400));
  timers.push(setTimeout(() => {
    eyelids.className = '';
    log('KAEL', "My head… who… where am I?", 4.2, true, 'weak');
  }, 6200));
  timers.push(setTimeout(() => {
    log('MUQUE', "I'm Muque. This is my listening outpost. Drink this — it'll clear the fog.", 5.6, true, 'warm');
    outpost.showVial(true);
    act1Step = 'offer';
    objLine.textContent = 'Drink the glowing violet vial from Muque';
    setPrompt('[F] / Click · Drink Violet Vial', 'violet');
  }, 9600));
}

function drinkVioletVial() {
  if (act1Step !== 'offer') return;
  act1Step = 'drinking';
  setPrompt('');
  outpost.startDrink();
  audio.drinkPotion();
  canvas.className = 'recovering';
  log('KAEL', "Whoa… tastes like cold lightning. Everything's sharpening up.", 4.6, true, 'amazed');
  timers.push(setTimeout(() => {
    canvas.className = '';
    log('MUQUE', "Good. Rest a few minutes and let your head clear — I'll be outside by the ship.", 5.2, true, 'warm');
    // Muque walks out to the sliding outpost door with footsteps + hydraulic hiss!
    outpost.startMuqueExit();
    audio.doorOpen(false);
    objLine.textContent = 'Rest quietly inside the outpost…';
  }, 4200));
  timers.push(setTimeout(() => {
    audio.doorOpen(true);
  }, 7600));
  timers.push(setTimeout(() => {
    act1Step = 'readyLeave';
    objLine.textContent = 'When you feel ready, go meet Muque outside';
    setPrompt("[F] / Click · \"I'm feeling better now — maybe I should meet Muque\"", 'violet');
  }, 9400));
}

function leaveOutpostToShip() {
  if (act1Step !== 'readyLeave') return;
  act1Step = 'leaving';
  audio.consoleClick(640);
  setPrompt('');
  log('KAEL', "I'm feeling better now… maybe I should meet Muque.", 3.6, true, 'calm');
  outpost.setDoorOpen(true);
  audio.doorOpen(false);
  [0.5, 1.0, 1.5].forEach(delay => timers.push(setTimeout(() => audio.footstep('metal'), delay * 1000)));
  timers.push(setTimeout(() => { enterShipExterior(); }, 2100));
}

// ---------- ACT II: 3D Front Reveal of Muque's Big Ship -> 180° Interior Bridge Tour ----------
function enterShipExterior() {
  stage = 'exterior';
  audio.hatchHiss();
  audio.setTension(0.56);
  showScene('exterior');
  extTheta = 0.24; extPhi = 0.16; extDist = 34;
  actLabel.textContent = 'ACT II · MQ-01 EXTERIOR';
  objLine.textContent = "Drag to inspect Muque's big ship · Press [F] to board the bridge";
  setPrompt('[F] / Click · Board Muque\'s Ship (MQ-01)');
  ctrlHint.classList.remove('hidden');
  ctrlHint.innerHTML = '<b>Drag</b> Orbit Front View · <b>Scroll</b> Zoom · <b>F</b> Board Bridge · <b>M</b> Music';
  log('KAEL', "Wait… THAT'S your ship? Mine fits inside it.", 4.6, true, 'amazed');
  timers.push(setTimeout(() => {
    log('MUQUE', "Built for deep jumps between galaxies. Come inside — I'll show you how she runs.", 5.2, false, 'calm');
  }, 4800));
}

function enterBridge() {
  stage = 'bridge';
  audio.hatchHiss();
  audio.setTension(0.62);
  showScene('bridge');
  bridgeYaw = 0; bridgeYawGoal = 0; bridgePitch = -0.04;
  stepsBox.classList.remove('hidden');
  lookBar.classList.remove('hidden');
  ctrlHint.classList.remove('hidden');
  ctrlHint.innerHTML = '<b>Drag</b> or <b>A / D / ← →</b> Look 360° · <b>1–5</b> / Click Stations, Chair, Door &amp; Locker · <b>M</b> Music';
  updateStepUI();
  actLabel.textContent = 'ACT II · MQ-01 SHIP TOUR';
  objLine.textContent = 'Look around — start at [1] Reactor Core or click any object to talk';
  setPrompt('');
  log('MUQUE', "Welcome aboard MQ-01. Look anywhere — 360 degrees. Every scar in here has a story. Start far left at the Reactor.", 6.0, true, 'warm');
}

function activateStation(id) {
  if (stage !== 'bridge' && stage !== 'explore') return;
  audio.consoleClick(760);

  // Interactive personal objects around MQ-01 (build character relation!)
  if (EXTRA_OBJECTS[id]) {
    const ex = EXTRA_OBJECTS[id];
    bridge.setMuqueTarget(ex.pos.x, ex.pos.z, ex.pos.ry);
    if (id === 'airlock') {
      const open = bridge.toggleAirlock();
      audio.doorOpen(!open);
      log('MUQUE', open ? ex.lineOpen : ex.lineClose, 4.8, true, 'warm');
      if (open) log('KAEL', ex.kael, 3.4, false, 'calm');
    } else if (id === 'locker') {
      const open = bridge.toggleLocker();
      audio.lockerOpen(open);
      log('MUQUE', open ? ex.lineOpen : ex.lineClose, 5.0, true, open ? 'serious' : 'calm');
      if (open) log('KAEL', ex.kael, 3.8, false, 'curious');
    } else if (id === 'chair') {
      bridge.toggleChairSwivel();
      audio.seatSwivel();
      log('MUQUE', ex.line, 5.0, true, 'warm');
      log('KAEL', ex.kael, 3.4, false, ex.kaelMood || 'warm');
    } else if (id === 'sys_left') {
      const stealth = bridge.toggleStealthLighting();
      audio.stationLock(stealth ? 0 : 2);
      log('MUQUE', stealth ? ex.lineOn : ex.lineOff, 4.2, true, stealth ? 'serious' : 'calm');
    } else if (id === 'sys_right') {
      audio.ventCool();
      log('MUQUE', ex.line, 4.4, true, 'calm');
      log('KAEL', ex.kael, 3.2, false, 'amazed');
    } else if (id === 'vent_left' || id === 'vent_right') {
      const on = bridge.toggleAirflow();
      audio.airFlow(on);
      log('MUQUE', on ? ex.lineOn : ex.lineOff, 4.0, true, 'calm');
    } else if (id === 'conduits') {
      bridge.triggerConduitSweep();
      audio.chime(660, 0.5);
      setTimeout(() => audio.chime(880, 0.5), 180);
      log('MUQUE', ex.line, 4.6, true, 'calm');
      log('KAEL', ex.kael, 3.2, false, 'curious');
    } else if (id === 'yoke') {
      bridge.triggerYokeTest();
      audio.consoleClick(480);
      setTimeout(() => audio.updateEngine(0.35), 120);
      setTimeout(() => audio.updateEngine(0), 1450);
      log('MUQUE', ex.line, 4.4, true, 'warm');
      log('KAEL', ex.kael, 3.4, false, 'happy');
    }
    return;
  }

  const info = STATION_INFO[id];
  if (!info) return;
  bridgeYawGoal = info.angle;
  updateLookButtons(info.angle);
  // Muque walks subtly nearer the station she's talking about!
  bridge.setMuqueTarget(Math.sin(-info.angle) * 2.1, -Math.cos(info.angle) * 2.35, -info.angle * 0.6);

  if (doneStations.has(id) || stage === 'explore') {
    if (id === 'reactor') {
      const on = bridge.toggleReactorPower();
      audio.stationLock(on ? 1 : 0);
      log('MUQUE', on ? "Reactor back online — lights & core nominal." : "Reactor dropped to standby — quiet dark cabin.", 4.0, true, on ? 'warm' : 'serious');
    } else if (id === 'shields') {
      bridge.triggerShieldTest();
      audio.chime(520, 0.7);
      log('MUQUE', "Deflector sweep fired — barrier holding at 98%.", 4.2, true, 'calm');
    } else if (id === 'helm') {
      bridge.triggerYokeTest();
      audio.consoleClick(520);
      log('MUQUE', "Running attitude gimbal test across the yoke.", 4.0, true, 'calm');
    } else if (id === 'starmap') {
      openStarMap();
    } else if (id === 'array') {
      bridge.triggerArrayBoost();
      audio.playPrimeSequence('m64');
      log('MUQUE', info.line, 5.2, true, 'serious');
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
  objLine.textContent = info.act;
  log('MUQUE', info.line, 5.6, true, id === 'array' ? 'serious' : 'warm');
  log('KAEL', info.kael, 4.0, false, id === 'array' ? 'curious' : 'amazed');

  if (doneStations.size === STATION_ORDER.length) {
    timers.push(setTimeout(() => {
      actLabel.textContent = 'ACT III · TWIN SIGNALS';
      objLine.textContent = 'Open the Signal Comparator to compare Buoy-07 & M64';
      setPrompt('[F] / Click · Compare Buoy-07 vs M64 Signal', 'violet');
      audio.setTension(0.78);
      log('MUQUE', "Pull up your Buoy-07 recording next to mine. Watch this.", 4.6, true, 'serious');
    }, 6400));
  } else {
    const nextId = STATION_ORDER.find(k => !doneStations.has(k));
    if (nextId) {
      timers.push(setTimeout(() => {
        if (stage === 'bridge' && !doneStations.has(nextId)) {
          objLine.textContent = `Next: [${STATION_ORDER.indexOf(nextId) + 1}] ${nextId.toUpperCase()} — or explore Door, Chair & Locker`;
        }
      }, 4200));
    }
  }
}

// ---------- ACT III: Side-by-Side Signal Comparison & Decision ----------
function openComparator() {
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
  log('KAEL', "That's the exact Buoy-07 tone from Hoag's Object.", 4.4, true, 'amazed');
  checkCmpReady();
});
document.getElementById('cmp-m64').addEventListener('click', () => {
  cmpPlayed.m64 = true;
  audio.playPrimeSequence('m64');
  log('MUQUE', "And that's my array recording right here inside M64.", 4.4, true, 'serious');
  checkCmpReady();
});
document.getElementById('cmp-both').addEventListener('click', () => {
  cmpPlayed.buoy = cmpPlayed.m64 = cmpPlayed.both = true;
  audio.playPrimeSequence('both');
  audio.setTension(0.92);
  log('MUQUE', "They lock into the same phase. Whoever is sending that isn't calling Hoag's Object or M64… they're calling everywhere.", 6.4, true, 'serious');
  checkCmpReady();
});
cmpNext.addEventListener('click', () => {
  cmpModal.classList.add('hidden');
  stage = 'decision';
  decModal.classList.remove('hidden');
  audio.speak('MUQUE', "Will you come with me to find who's calling?", 'warm');
});

document.querySelectorAll('.choice-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const ch = btn.dataset.choice;
    decModal.classList.add('hidden');
    const p = getPlayerName();
    const endings = {
      scared: `${p} exhales, gripping the co-pilot edge: "I'm terrified… let's go." Muque nods behind her visor — time to prove they can fly MQ-01.`,
      curious: `${p} nods firmly: "If someone out there is calling like I did, we owe it to them." Muque hands them the helm for qualification.`,
      home: "Muque lingers one quiet minute on Hoag's Object before clearing MQ-01 for lift-off. Five trial flights stand between them and Chapter III."
    };
    chosenLine = endings[ch] || endings.scared;
    saveCloudProgress({ choice: { ch2Decision: ch } });
    audio.consoleClick(660);
    stepsBox.classList.add('hidden');
    // Free Exploration phase before training — let Kael explore every part of MQ-01 first!
    stage = 'explore';
    showScene('bridge');
    bridge.setPowerLevel(true);
    lookBar.classList.remove('hidden');
    ctrlHint.classList.remove('hidden');
    ctrlHint.innerHTML = '<b>Drag / A-D / ←→</b> Explore 360° · Click Consoles, Chair, <b>Rear Door</b> &amp; <b>Locker</b> · <b>[F]</b> Start Trials';
    actLabel.textContent = 'FREE EXPLORATION · MQ-01';
    objLine.textContent = 'Explore the ship at your own pace — start flight trials when ready';
    setPrompt('[F] / Click · Ready — Start Co-Pilot Flight Trials', 'violet');
    audio.setTension(0.54);
    log('MUQUE', "Take a minute to walk around and get to know her — check the door, the gear locker, the chair. Tell me when you're ready to fly.", 6.0, true, 'warm');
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
    objLine.textContent = 'Hold [W] to hit 45 m/s & burn 120 m smoothly';
    fbGoal.textContent = 'Hold [W] throttle — build speed to 45 m/s & fly 120 m';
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
  crackEl.classList.remove('hidden'); crackEl.style.opacity = '1';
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
    // ALL 5 TRIALS PASSED — Mission Eligible -> Ending!
    stage = 'end';
    audio.updateEngine(0);
    trialCourse.grp.visible = false;
    flightTarget.classList.add('hidden');
    aimReticle.classList.add('hidden');
    flightBar.classList.add('hidden');
    trialHud.classList.add('hidden');
    ctrlHint.classList.add('hidden');
    setPrompt('✓ CO-PILOT CERTIFIED · READY FOR THE MISSION');
    saveCloudProgress({ ch2Cleared: true }, true);
    log('MUQUE', "Well done, man — you've handled her pretty good. Alright, let's head out for the mission then.", 6.0, true, 'warm');
    endLine.innerHTML = `<i>Muque: "Well done, man — you've handled her pretty good. Alright, let's head out for the mission then."</i><br><br>${chosenLine}`;
    timers.push(setTimeout(() => {
      setPrompt('');
      endCard.classList.remove('hidden');
    }, 2000));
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
          trShield = 100;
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
  if (keys.has(K.fwd)) thr += 1;
  if (keys.has(K.back)) thr -= 1;
  if (keys.has(K.left) || keys.has('arrowleft')) yIn += 1;
  if (keys.has(K.right) || keys.has('arrowright')) yIn -= 1;
  if (keys.has(K.pitchUp) || keys.has('arrowup')) pIn += 1;
  if (keys.has(K.pitchDown) || keys.has('arrowdown')) pIn -= 1;
  const boosting = keys.has(K.boost) && trHeat < 95;
  const braking = keys.has(K.brake);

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

  const maxSpd = boosting ? 92 : 62;
  if (thr !== 0) trSpeed = Math.max(0, Math.min(maxSpd, trSpeed + thr * (boosting ? 56 : 36) * dt));
  if (braking) trSpeed *= Math.pow(0.06, dt);
  else trSpeed *= Math.pow(0.84, dt);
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
      if (trHits > TR_HIT_LIMIT) {
        triggerTrainingCrash();
      } else if (trHits === TR_HIT_LIMIT) {
        log('MUQUE', "Five hits! One more rock and I'm taking over!", 3.6, true, 'urgent');
      }
    }
  });

  // Update bridge Helm CRT + animated yoke!
  bridge.update(dt, t, null, { yIn, pIn, speed: trSpeed, heat: trHeat, shield: trShield, pitch: trPitch, roll: trRoll, level: trLevel });
  const sx = (Math.random() - 0.5) * trShake * 0.14;
  const sy = (Math.random() - 0.5) * trShake * 0.14;
  camera.position.set(sx, 1.85 + sy, 0.6);
  camera.rotation.set(-0.04 + trPitch * 0.26, trYaw * 0.32, trRoll * 0.12);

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
    if (trSpeed >= 38) trDist += trSpeed * dt;
    trProg = Math.min(1, trDist / 120);
    fbGoal.textContent = trSpeed < 38 ? `Hold [W] throttle — speed ${Math.round(trSpeed)} / 45 m/s` : `Keep flying smooth — ${Math.round(trDist)} / 120 m`;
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
    flightTarget.style.left = `${Math.max(70, Math.min(window.innerWidth - 70, sx2))}px`;
    flightTarget.style.top = `${Math.max(85, Math.min(window.innerHeight - 160, sy2))}px`;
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
    trDist += Math.max(18, trSpeed * 0.65) * dt;
    trProg = Math.min(1, trDist / 220);
    fbGoal.textContent = `Slalom through rocks — ${Math.round(trDist)} / 220 m · Hits: ${trHits} / ${TR_HIT_LIMIT}`;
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
    bridgeYawGoal = parseFloat(b.dataset.ang);
    updateLookButtons(bridgeYawGoal);
  });
});

const keys = new Set();
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();

function handlePrimaryInteract() {
  audio.consoleClick(700);
  if (stage === 'outpost' && act1Step === 'offer') drinkVioletVial();
  else if (stage === 'outpost' && act1Step === 'readyLeave') leaveOutpostToShip();
  else if (stage === 'exterior') enterBridge();
  else if (stage === 'bridge' && doneStations.size === STATION_ORDER.length) openComparator();
  else if (stage === 'explore') { lookBar.classList.add('hidden'); startAct4Trials(); }
}

ctxPrompt.addEventListener('click', handlePrimaryInteract);

window.addEventListener('keydown', e => {
  if (settingsUI.isOpen() || authUI.isOpen()) return;
  const k = e.key.toLowerCase();
  if (k === 'escape' && smOpen) { closeStarMap(); return; }
  if (smOpen) return;
  const K = settings.keys;
  keys.add(k);
  if (e.repeat) return;
  if (k === K.mute) {
    const on = audio.toggle();
    document.getElementById('btn-snd').classList.toggle('on', on);
    document.getElementById('btn-snd').textContent = on ? 'Music' : 'Muted';
  }
  if (k === K.interact) handlePrimaryInteract();
  if (k === K.vent && stage === 'trials') { trCooling = 1.6; audio.ventCool(); }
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
  } else if (stage === 'bridge' || stage === 'explore') {
    const hits = raycaster.intersectObjects(bridge.clickables, false);
    if (hits.length) { activateStation(hits[0].object.userData.stationId); dragging = false; }
  }
});
window.addEventListener('pointermove', e => {
  const dx = e.clientX - lastX, dy = e.clientY - lastY;
  lastX = e.clientX; lastY = e.clientY;
  if (dragging) {
    if (stage === 'exterior') {
      extTheta -= dx * 0.0065;
      extPhi = Math.max(0.04, Math.min(0.68, extPhi + dy * 0.005));
    } else if (stage === 'bridge' || stage === 'explore') {
      // Full 360° look-around so player can inspect rear airlock door & gear locker!
      bridgeYawGoal -= dx * 0.006;
      bridgePitch = Math.max(-0.36, Math.min(0.42, bridgePitch - dy * 0.0035));
      updateLookButtons(bridgeYawGoal);
    }
  } else if (stage === 'bridge' || stage === 'explore') {
    ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(bridge.clickables, false);
    if (hits.length) {
      switchTip.textContent = hits[0].object.userData.tip;
      switchTip.style.left = `${e.clientX}px`; switchTip.style.top = `${e.clientY}px`;
      switchTip.classList.remove('hidden');
      canvas.style.cursor = 'pointer';
    } else {
      switchTip.classList.add('hidden');
      canvas.style.cursor = 'grab';
    }
  }
});
window.addEventListener('pointerup', () => { dragging = false; });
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
document.getElementById('btn-voice').addEventListener('click', e => {
  const on = audio.toggleVoice();
  e.target.classList.toggle('on', on);
  e.target.textContent = on ? 'Voice' : 'V: Off';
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
function loop(now) {
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  const t = now * 0.001;
  const pxScale = renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360));
  updateLogs(dt);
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

  if (stage === 'mission' || stage === 'outpost') {
    outpost.update(dt, t, surf => audio.footstep(surf));
    camera.position.set(0, 1.56, 0.65);
    camera.rotation.set(Math.sin(t * 0.35) * 0.015 - 0.04, Math.sin(t * 0.22) * 0.04, 0);
  } else if (stage === 'exterior') {
    shipExt.update(t);
    if (keys.has('a') || keys.has('arrowleft')) extTheta += 0.85 * dt;
    if (keys.has('d') || keys.has('arrowright')) extTheta -= 0.85 * dt;
    camera.position.set(
      Math.sin(extTheta) * Math.cos(extPhi) * extDist,
      3.5 + Math.sin(extPhi) * extDist * 0.72,
      Math.cos(extTheta) * Math.cos(extPhi) * extDist + 6
    );
    camera.lookAt(0, 4.4, 2);
  } else if (stage === 'trials') {
    updateAct4Trials(dt, t);
  } else if (stage === 'bridge' || stage === 'explore' || stage === 'compare' || stage === 'decision' || stage === 'end') {
    if (stage === 'bridge' || stage === 'explore') {
      if (keys.has('a') || keys.has('arrowleft')) bridgeYawGoal += 1.65 * dt;
      if (keys.has('d') || keys.has('arrowright')) bridgeYawGoal -= 1.65 * dt;
    }
    bridgeYaw += (bridgeYawGoal - bridgeYaw) * Math.min(1, dt * 6.5);
    const nextId = stage === 'bridge' ? STATION_ORDER.find(id => !doneStations.has(id)) : null;
    bridge.update(dt, t, nextId, null, surf => audio.footstep(surf));
    camera.position.set(0, 1.85, 0.6);
    camera.rotation.set(bridgePitch, bridgeYaw, 0);
    if (stage === 'compare') drawCompareWaves(t);
  }

  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
