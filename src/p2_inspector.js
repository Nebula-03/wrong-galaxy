// Lazy-initialized Close-Up 3D Portrait Studio for inspecting P2 (Muque)
// Presets: Face Close-Up, Front, Three-Quarter, Side, Back + free drag orbit, wheel zoom & live High/Med/Low quality switcher.
// Balanced 3-point lighting (soft key, cool rim, gentle fill) + PMREMGenerator reflections + contact shadow.

import { buildP2Character, P2_SPEC } from './p2_character.js?v=7';
import { buildSciFiEnvMap } from './postfx.js?v=1';

const PRESETS = {
  face:  { yaw: 0.08,         pitch: 0.04, dist: 1.06, ty: 1.62 },
  front: { yaw: 0.00,         pitch: 0.04, dist: 3.88, ty: 0.88 },
  tq:    { yaw: 0.56,         pitch: 0.07, dist: 3.80, ty: 0.88 },
  side:  { yaw: Math.PI / 2,  pitch: 0.04, dist: 3.80, ty: 0.88 },
  back:  { yaw: Math.PI,      pitch: 0.06, dist: 3.80, ty: 0.88 }
};

export function createP2Inspector({ getQuality, onQualityChange }) {
  const modal = document.getElementById('p2-inspect-modal');
  const canvas = document.getElementById('p2-canvas');
  const specBadge = document.getElementById('p2-spec-badge');
  const closeBtn = document.getElementById('p2-close');
  const presetBtns = Array.from(modal?.querySelectorAll('[data-p2-view]') || []);
  const qualBtns = Array.from(modal?.querySelectorAll('[data-p2-q]') || []);

  let inited = false;
  let renderer = null, scene = null, camera = null, p2 = null;
  let rafId = 0, lastTs = 0, elapsed = 0;
  let openFlag = false;

  // Spherical orbit camera state
  let yaw = 0.56, pitch = 0.08, dist = 2.68, ty = 0.90;
  let gYaw = yaw, gPitch = pitch, gDist = dist, gTy = ty;
  let dragging = false, lx = 0, ly = 0;

  function syncButtons(activePreset = null) {
    const q = getQuality?.() || 'high';
    if (specBadge) {
      specBadge.textContent = `${P2_SPEC.id} · Seed ${P2_SPEC.seed} · ${q.toUpperCase()}`;
    }
    qualBtns.forEach(b => b.classList.toggle('active', b.dataset.p2Q === q));
    if (activePreset) {
      presetBtns.forEach(b => b.classList.toggle('active', b.dataset.p2View === activePreset));
    }
  }

  function buildStage() {
    if (inited || !canvas) return;
    inited = true;

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090f18);
    scene.fog = new THREE.Fog(0x090f18, 6, 18);

    const env = buildSciFiEnvMap(renderer, 0.88);
    if (env) scene.environment = env;

    camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.08, 40);

    // Restrained, cinematic 3-point portrait studio lighting (never washes out the face!)
    const hemi = new THREE.HemisphereLight(0x8fa8c8, 0x161c26, 0.56);
    const key = new THREE.DirectionalLight(0xfff0dc, 1.35);
    key.position.set(2.4, 3.2, 3.0);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0005;

    const rim = new THREE.DirectionalLight(0x74d4ff, 0.92);
    rim.position.set(-2.6, 2.3, -2.5);

    const fill = new THREE.DirectionalLight(0x8ea4c8, 0.42);
    fill.position.set(-2.4, 1.3, 2.1);

    scene.add(hemi, key, rim, fill);

    // Grounded dark slate circular bay deck + subtle outer ring
    const deck = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 2.8, 0.14, 48),
      new THREE.MeshStandardMaterial({ color: 0x1d2634, roughness: 0.78, metalness: 0.25 })
    );
    deck.position.y = -0.07;
    deck.receiveShadow = true;
    const deckRing = new THREE.Mesh(
      new THREE.RingGeometry(1.18, 1.22, 64),
      new THREE.MeshBasicMaterial({ color: 0x4ba8c4, transparent: true, opacity: 0.42, side: THREE.DoubleSide })
    );
    deckRing.rotation.x = -Math.PI / 2;
    deckRing.position.y = 0.003;
    scene.add(deck, deckRing);

    rebuildChar(getQuality?.() || 'high');
    resize();
  }

  function rebuildChar(q) {
    if (!scene) return;
    if (p2) scene.remove(p2.root);
    p2 = buildP2Character(q);
    p2.setTorchVisible(false);
    p2.root.traverse(o => {
      if (o.isMesh && o.material?.isMeshStandardMaterial && !o.material.transparent) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    scene.add(p2.root);
    syncButtons();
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
    gYaw = p.yaw; gPitch = p.pitch; gDist = p.dist; gTy = p.ty;
    syncButtons(name);
  }

  function tick(ts) {
    if (!openFlag) return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    elapsed += dt;

    // Smooth camera orbit interpolation
    const k = Math.min(1, dt * 8.5);
    let dy = gYaw - yaw;
    while (dy > Math.PI) dy -= Math.PI * 2;
    while (dy < -Math.PI) dy += Math.PI * 2;
    yaw += dy * k;
    pitch += (gPitch - pitch) * k;
    dist += (gDist - dist) * k;
    ty += (gTy - ty) * k;

    camera.position.set(
      Math.sin(yaw) * Math.cos(pitch) * dist,
      ty + Math.sin(pitch) * dist,
      Math.cos(yaw) * Math.cos(pitch) * dist
    );
    camera.lookAt(0, ty, 0);

    if (p2) {
      p2.update(dt, elapsed, { sprinting: false, speaking: false, showTorch: false });
    }
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  }

  function open(preset = 'tq') {
    if (!modal) return;
    if (document.pointerLockElement) document.exitPointerLock?.();
    modal.classList.remove('hidden');
    buildStage();
    resize();
    if (p2 && p2.quality !== (getQuality?.() || 'high')) rebuildChar(getQuality?.() || 'high');
    applyPreset(preset);
    yaw = gYaw; pitch = gPitch; dist = gDist; ty = gTy;
    openFlag = true;
    lastTs = performance.now();
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(tick);
  }

  function close() {
    openFlag = false;
    cancelAnimationFrame(rafId);
    modal?.classList.add('hidden');
  }

  // Event wiring
  presetBtns.forEach(btn => btn.addEventListener('click', () => applyPreset(btn.dataset.p2View)));
  qualBtns.forEach(btn => btn.addEventListener('click', () => {
    const q = btn.dataset.p2Q;
    rebuildChar(q);
    onQualityChange?.(q);
    syncButtons();
  }));
  closeBtn?.addEventListener('click', close);

  canvas?.addEventListener('pointerdown', e => {
    dragging = true; lx = e.clientX; ly = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  });
  window.addEventListener('pointermove', e => {
    if (!dragging || !openFlag) return;
    gYaw -= (e.clientX - lx) * 0.008;
    gPitch = Math.max(-0.28, Math.min(0.68, gPitch + (e.clientY - ly) * 0.006));
    lx = e.clientX; ly = e.clientY;
  });
  window.addEventListener('pointerup', () => { dragging = false; });
  canvas?.addEventListener('wheel', e => {
    if (!openFlag) return;
    e.preventDefault();
    gDist = Math.max(0.68, Math.min(5.2, gDist + e.deltaY * 0.002));
  }, { passive: false });
  window.addEventListener('resize', () => { if (openFlag) resize(); });

  return {
    open,
    close,
    isOpen: () => openFlag,
    syncQuality(q) {
      if (inited && p2 && p2.quality !== q) rebuildChar(q);
      syncButtons();
    }
  };
}
