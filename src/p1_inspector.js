// Close-Up 3D Portrait, Hand-Grab & Live Customization Studio for P1 (Space Mechanic)
// Presets: Face, Front, 3/4, Side, Back, Hand Grab + Reach/Grab/Sip/Release + live Suit/Hair/Skin customization!

import { buildP1Character, P1_SPEC, SUIT_LOADOUTS } from './p1_character.js?v=12';
import { buildSciFiEnvMap } from './postfx.js?v=1';

const PRESETS = {
  face:  { yaw: 0.14,        pitch: 0.04, dist: 1.05, ty: 1.66, tx: 0.00, tz: 0.00 },
  front: { yaw: 0.00,        pitch: 0.04, dist: 4.55, ty: 0.68, tx: 0.00, tz: 0.00 },
  tq:    { yaw: 0.56,        pitch: 0.06, dist: 4.48, ty: 0.68, tx: 0.00, tz: 0.00 },
  side:  { yaw: Math.PI / 2, pitch: 0.04, dist: 4.48, ty: 0.68, tx: 0.00, tz: 0.00 },
  back:  { yaw: Math.PI,     pitch: 0.06, dist: 4.48, ty: 0.68, tx: 0.00, tz: 0.00 },
  hand:  { yaw: 0.92,        pitch: 0.08, dist: 0.95, ty: 1.24, tx: 0.26, tz: 0.42 }
};

const SWATCHES = {
  suitStyle:   [['mechanic', 'Mechanic'], ['scout', 'Scout'], ['exo', 'Exo Armor']],
  visor:       [[false, 'Off'], [true, 'On']],
  hairStyle:   [['swept', 'Swept'], ['slick', 'Slick'], ['wild', 'Wild'], ['short', 'Short'], ['buzz', 'Buzz']],
  hairColor:   ['#38424d', '#c8a35a', '#c46828', '#2b221e', '#56463a', '#8e98a6'],
  suitColor:   ['#d6d8d4', '#7c858f', '#c7a638', '#303740'],
  panelColor:  ['#2c4b66', '#5bc6bc', '#4b5637', '#3a4048'],
  accentColor: ['#a82d25', '#d9732b', '#207872', '#4b5563'],
  skinColor:   ['#f0d8c8', '#dec0aa', '#c99f85', '#ad7d5f', '#8d6246', '#62412f']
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

export function createP1Inspector({ getQuality, onQualityChange, getCustom, onCustomChange, onResetCustom }) {
  const modal = document.getElementById('p1-inspect-modal');
  const canvas = document.getElementById('p1-canvas');
  const badge = document.getElementById('p1-spec-badge');
  const closeBtn = document.getElementById('p1-close');
  const custToggle = document.getElementById('p1-cust-toggle');
  const custPanel = document.getElementById('p1-cust-panel');
  const custBody = document.getElementById('p1-cust-body');
  const custReset = document.getElementById('p1-cust-reset');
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

  function renderCustUI() {
    if (!custBody) return;
    const cur = getCustom?.() || {};
    custBody.innerHTML = '';
    const mkRow = (label, key, items, isColor = true) => {
      const row = document.createElement('div');
      row.className = 'p1-cust-row';
      const lbl = document.createElement('span');
      lbl.className = 'p1-cust-lbl'; lbl.textContent = label;
      const grp = document.createElement('div');
      grp.className = 'p1-cust-opts';
      items.forEach(item => {
        const b = document.createElement('button');
        if (isColor) {
          b.className = 'p1-swatch' + (cur[key] === item ? ' active' : '');
          b.style.background = item;
          b.title = item;
          b.addEventListener('click', () => {
            const next = { ...cur, [key]: item };
            onCustomChange?.(next);
            rebuildChar(getQuality?.() || 'high');
            renderCustUI();
          });
        } else {
          const [val, txt] = item;
          b.className = 'p1-style-btn' + (cur[key] === val ? ' active' : '');
          b.textContent = txt;
          b.addEventListener('click', () => {
            let next = { ...cur, [key]: val };
            if (key === 'suitStyle' && val === 'scout') {
              next = { ...next, suitColor: '#7c858f', panelColor: '#5bc6bc', accentColor: '#d9732b', visor: true };
            } else if (key === 'suitStyle' && val === 'exo') {
              next = { ...next, suitColor: '#c7a638', panelColor: '#4b5637', accentColor: '#a82d25', visor: false };
            } else if (key === 'suitStyle' && val === 'mechanic') {
              next = { ...next, suitColor: '#d6d8d4', panelColor: '#2c4b66', accentColor: '#a82d25', visor: false };
            } else if (key === 'hairStyle' && val === 'swept') {
              next = { ...next, hairColor: '#38424d' };
            } else if (key === 'hairStyle' && val === 'slick') {
              next = { ...next, hairColor: '#c8a35a' };
            } else if (key === 'hairStyle' && val === 'wild') {
              next = { ...next, hairColor: '#c46828' };
            }
            onCustomChange?.(next);
            rebuildChar(getQuality?.() || 'high');
            renderCustUI();
          });
        }
        grp.appendChild(b);
      });
      row.append(lbl, grp);
      custBody.appendChild(row);
    };
    mkRow('Body Suit', 'suitStyle', SWATCHES.suitStyle, false);
    mkRow('Tech Visor', 'visor', SWATCHES.visor, false);
    mkRow('Hair Style', 'hairStyle', SWATCHES.hairStyle, false);
    mkRow('Hair Colour', 'hairColor', SWATCHES.hairColor);
    mkRow('Suit Primary', 'suitColor', SWATCHES.suitColor);
    mkRow('Suit Panels', 'panelColor', SWATCHES.panelColor);
    mkRow('Safety Trim', 'accentColor', SWATCHES.accentColor);
    mkRow('Skin Tone', 'skinColor', SWATCHES.skinColor);

    // Live Loadout Info Card for the active Body Suit (Unique Weapon + Special Power!)
    const lo = SUIT_LOADOUTS[cur.suitStyle] || SUIT_LOADOUTS.mechanic;
    const card = document.createElement('div');
    card.className = 'p1-loadout-card';
    card.style.borderColor = lo.color + '88';
    card.innerHTML = `
      <div class="p1-lo-h" style="color:${lo.color}">${lo.name}</div>
      <div class="p1-lo-row"><b>Weapon:</b> ${lo.weapon}</div>
      <div class="p1-lo-d">${lo.weaponDesc}</div>
      <div class="p1-lo-row" style="margin-top:4px"><b>Power [R]:</b> ${lo.power} <span>(${lo.cooldown}s)</span></div>
      <div class="p1-lo-d">${lo.powerDesc}</div>
      <button id="p1-test-pwr" type="button" style="margin-top:6px;width:100%;border-color:${lo.color};color:${lo.color}">Test Power FX</button>
    `;
    card.querySelector('#p1-test-pwr')?.addEventListener('click', () => p1?.triggerPowerFX?.());
    custBody.appendChild(card);
  }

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
    const hemi = new THREE.HemisphereLight(0x90aec8, 0x1a2028, 0.50);
    const key = new THREE.DirectionalLight(0xfff0dc, 1.18);
    key.position.set(2.4, 3.3, 3.1); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0005;
    const rim = new THREE.DirectionalLight(0x7ac8ff, 0.88); rim.position.set(-2.6, 2.2, -2.5);
    const fill = new THREE.DirectionalLight(0x889cb8, 0.36); fill.position.set(-2.2, 1.3, 2.0);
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
    p1 = buildP1Character(q, getCustom?.() || {});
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

  function open(preset = 'tq', showCustomize = false) {
    if (!modal) return;
    if (document.pointerLockElement) document.exitPointerLock?.();
    modal.classList.remove('hidden');
    buildStage(); resize();
    rebuildChar(getQuality?.() || 'high');
    renderCustUI();
    custPanel?.classList.toggle('hidden', !showCustomize);
    custToggle?.classList.toggle('active', showCustomize);
    applyPreset(preset);
    yaw = gYaw; pitch = gPitch; dist = gDist; ty = gTy; tx = gTx; tz = gTz;
    openFlag = true; lastTs = performance.now();
    cancelAnimationFrame(rafId); rafId = requestAnimationFrame(tick);
  }

  function close() {
    openFlag = false; cancelAnimationFrame(rafId);
    modal?.classList.add('hidden');
  }

  custToggle?.addEventListener('click', () => {
    const show = custPanel?.classList.contains('hidden');
    custPanel?.classList.toggle('hidden', !show);
    custToggle.classList.toggle('active', show);
    if (show) renderCustUI();
  });
  custReset?.addEventListener('click', () => {
    onResetCustom?.();
    rebuildChar(getQuality?.() || 'high');
    renderCustUI();
  });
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
