// Close-Up 3D Portrait & Hand-Interaction Studio for P1 (Space Mechanic)
// Presets: Face, Front, 3/4, Side, Back, Hand Grab + interactive Reach / Grab / Sip / Release test + High/Med/Low quality.

import { buildP1Character, P1_SPEC } from './p1_character.js?v=4';
import { buildSciFiEnvMap } from './postfx.js?v=1';

const PRESETS = {
  face:  { yaw: 0.14,        pitch: 0.04, dist: 1.05, ty: 1.66, tx: 0.00, tz: 0.00 },
  front: { yaw: 0.00,        pitch: 0.04, dist: 4.55, ty: 0.68, tx: 0.00, tz: 0.00 },
  tq:    { yaw: 0.56,        pitch: 0.06, dist: 4.48, ty: 0.68, tx: 0.00, tz: 0.00 },
  side:  { yaw: Math.PI / 2, pitch: 0.04, dist: 4.48, ty: 0.68, tx: 0.00, tz: 0.00 },
  back:  { yaw: Math.PI,     pitch: 0.06, dist: 4.48, ty: 0.68, tx: 0.00, tz: 0.00 },
  hand:  { yaw: 0.92,        pitch: 0.08, dist: 0.95, ty: 1.24, tx: 0.26, tz: 0.42 }
};

function makeStudioDrink() {
  const g = new THREE.Group();
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.042, 0.135, 16),
    new THREE.MeshStandardMaterial({ color: 0xd9b8ff, transparent: true, opacity: 0.48, roughness: 0.1, metalness: 0.2 })
  );
  const liq = new THREE.Mesh(
    new THREE.CylinderGeometry(0.030, 0.035, 0.095, 14),
    new THREE.MeshBasicMaterial({ color: 0xb15eff })
  );
  liq.position.y = -0.012;
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.026, 0.026, 12),
    new THREE.MeshStandardMaterial({ color: 0x3b2c4c, roughness: 0.4, metalness: 0.7 })
  );
  cap.position.y = 0.08;
  g.add(glass, liq, cap);
  return g;
}

export function createP1Inspector({ getQuality, onQualityChange }) {
  const modal = document.getElementById('p1-inspect-modal');
  const canvas = document.getElementById('p1-canvas');
  const badge = document.getElementById('p1-spec-badge');
  const closeBtn = document.getElementById('p1-close');
  const presetBtns = Array.from(modal?.querySelectorAll('[data-p1-view]') || []);
  const qualBtns = Array.from(modal?.querySelectorAll('[data-p1-q]') || []);
  const actBtns = Array.from(modal?.querySelectorAll('[data-p1-act]') || []);

  let inited = false, openFlag = false;
  let renderer = null, scene = null, camera = null, p1 = null, testDrink = null;
  let rafId = 0, lastTs = 0, elapsed = 0;
  let grabPhase = 'idle';

  let yaw = 0.56, pitch = 0.06, dist = 4.48, ty = 0.68, tx = 0, tz = 0;
  let gYaw = yaw, gPitch = pitch, gDist = dist, gTy = ty, gTx = tx, gTz = tz;
  let dragging = false, lx = 0, ly = 0;
  const reachTarget = new THREE.Vector3(0.28, 1.22, 0.44);

  function syncUI(activePreset = null) {
    const q = getQuality?.() || 'high';
    if (badge) badge.textContent = `${P1_SPEC.id} · Seed ${P1_SPEC.seed} · ${q.toUpperCase()}`;
    qualBtns.forEach(b => b.classList.toggle('active', b.dataset.p1Q === q));
    actBtns.forEach(b => b.classList.toggle('active', b.dataset.p1Act === grabPhase));
    if (activePreset) presetBtns.forEach(b => b.classList.toggle('active', b.dataset.p1View === activePreset));
  }

  function setGrabPhase(phase) {
    grabPhase = phase;
    if (!p1 || !testDrink) return;
    if (phase === 'grab' || phase === 'sip') {
      p1.attachDrink(testDrink);
    } else if (phase === 'reach') {
      p1.releaseDrink();
      testDrink.position.copy(reachTarget);
      testDrink.rotation.set(0, 0, 0);
      scene.add(testDrink);
    } else {
      p1.releaseDrink();
      if (testDrink.parent) testDrink.parent.remove(testDrink);
    }
    syncUI();
  }

  function buildStage() {
    if (inited || !canvas) return;
    inited = true;

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b111a);
    scene.fog = new THREE.Fog(0x0b111a, 6, 18);
    const env = buildSciFiEnvMap(renderer, 0.85);
    if (env) scene.environment = env;

    camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.06, 40);

    // Balanced spacecraft bay 3-point lighting (zero white blowout on white suit!)
    const hemi = new THREE.HemisphereLight(0x90aec8, 0x1a2028, 0.50);
    const key = new THREE.DirectionalLight(0xfff0dc, 1.18);
    key.position.set(2.4, 3.3, 3.1);
    key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0005;
    const rim = new THREE.DirectionalLight(0x7ac8ff, 0.88);
    rim.position.set(-2.6, 2.2, -2.5);
    const fill = new THREE.DirectionalLight(0x889cb8, 0.36);
    fill.position.set(-2.2, 1.3, 2.0);
    scene.add(hemi, key, rim, fill);

    const deck = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 2.8, 0.14, 48),
      new THREE.MeshStandardMaterial({ color: 0x1c2430, roughness: 0.80, metalness: 0.24 })
    );
    deck.position.y = -0.07; deck.receiveShadow = true;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.18, 1.22, 64),
      new THREE.MeshBasicMaterial({ color: 0x4ba8c4, transparent: true, opacity: 0.42, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.003;
    scene.add(deck, ring);

    testDrink = makeStudioDrink();
    rebuildChar(getQuality?.() || 'high');
    resize();
  }

  function rebuildChar(q) {
    if (!scene) return;
    if (p1) { p1.releaseDrink(); scene.remove(p1.root); p1.dispose(); }
    p1 = buildP1Character(q);
    p1.setCameraMode('tp');
    p1.root.traverse(o => {
      if (o.isMesh && o.material?.isMeshStandardMaterial && !o.material.transparent) {
        o.castShadow = true; o.receiveShadow = true;
      }
    });
    scene.add(p1.root);
    setGrabPhase(grabPhase);
  }

  function resize() {
    if (!renderer || !camera || !canvas) return;
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = Math.max(0.1, w / Math.max(1, h));
    camera.updateProjectionMatrix();
  }

  function applyPreset(name) {
    const p = PRESETS[name];
    if (!p) return;
    gYaw = p.yaw; gPitch = p.pitch; gDist = p.dist; gTy = p.ty; gTx = p.tx || 0; gTz = p.tz || 0;
    if (name === 'hand' && grabPhase === 'idle') setGrabPhase('grab');
    syncUI(name);
  }

  function tick(ts) {
    if (!openFlag) return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts; elapsed += dt;
    const k = Math.min(1, dt * 8.5);
    let dy = gYaw - yaw;
    while (dy > Math.PI) dy -= Math.PI * 2;
    while (dy < -Math.PI) dy += Math.PI * 2;
    yaw += dy * k; pitch += (gPitch - pitch) * k; dist += (gDist - dist) * k;
    ty += (gTy - ty) * k; tx += (gTx - tx) * k; tz += (gTz - tz) * k;
    camera.position.set(tx + Math.sin(yaw) * Math.cos(pitch) * dist, ty + Math.sin(pitch) * dist, tz + Math.cos(yaw) * Math.cos(pitch) * dist);
    camera.lookAt(tx, ty, tz);
    if (p1) p1.update(dt, elapsed, { speed: 0, grabPhase, drinkTargetWorld: reachTarget });
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  }

  function open(preset = 'tq') {
    if (!modal) return;
    if (document.pointerLockElement) document.exitPointerLock?.();
    modal.classList.remove('hidden');
    buildStage(); resize();
    if (p1 && p1.quality !== (getQuality?.() || 'high')) rebuildChar(getQuality?.() || 'high');
    applyPreset(preset);
    yaw = gYaw; pitch = gPitch; dist = gDist; ty = gTy; tx = gTx; tz = gTz;
    openFlag = true; lastTs = performance.now();
    cancelAnimationFrame(rafId); rafId = requestAnimationFrame(tick);
  }

  function close() {
    openFlag = false; cancelAnimationFrame(rafId);
    modal?.classList.add('hidden');
  }

  presetBtns.forEach(b => b.addEventListener('click', () => applyPreset(b.dataset.p1View)));
  qualBtns.forEach(b => b.addEventListener('click', () => {
    const q = b.dataset.p1Q;
    rebuildChar(q); onQualityChange?.(q); syncUI();
  }));
  actBtns.forEach(b => b.addEventListener('click', () => setGrabPhase(b.dataset.p1Act)));
  closeBtn?.addEventListener('click', close);

  canvas?.addEventListener('pointerdown', e => { dragging = true; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture?.(e.pointerId); });
  window.addEventListener('pointermove', e => {
    if (!dragging || !openFlag) return;
    gYaw -= (e.clientX - lx) * 0.008;
    gPitch = Math.max(-0.28, Math.min(0.68, gPitch + (e.clientY - ly) * 0.006));
    lx = e.clientX; ly = e.clientY;
  });
  window.addEventListener('pointerup', () => { dragging = false; });
  canvas?.addEventListener('wheel', e => {
    if (!openFlag) return;
    e.preventDefault(); gDist = Math.max(0.56, Math.min(5.2, gDist + e.deltaY * 0.002));
  }, { passive: false });
  window.addEventListener('resize', () => { if (openFlag) resize(); });

  return {
    open, close, isOpen: () => openFlag,
    syncQuality(q) { if (inited && p1 && p1.quality !== q) rebuildChar(q); syncUI(); }
  };
}
