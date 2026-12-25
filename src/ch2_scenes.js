// Chapter II Procedural 3D Scenes (100% offline Three.js r128)
// 1. Outpost Interior (Act I): Thick curved viewport, wrecked RV-04 outside, M64 sky, 3D Muque & glowing violet vial
// 2. Muque's Big Expedition Ship Exterior (Act II Reveal): Massive 3D front view dwarfing RV-04
// 3. Muque's Spacious 180° Bridge Interior (Act II Tour + Act III): 5 clickable glowing stations around a 180° arc

import { makeRockMaps, makeHullMaps } from './textures.js';

function makeGlowSprite(rgba, size = 4) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const ctx = cv.getContext('2d'), g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0.0, 'rgba(255,255,255,1)');
  g.addColorStop(0.28, rgba);
  g.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }));
  s.scale.set(size, size, 1);
  return s;
}

function makeSmokeTex(rgb = [115, 108, 120]) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const ctx = cv.getContext('2d'), g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0.0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.85)`);
  g.addColorStop(0.45, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.35)`);
  g.addColorStop(1.0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; return t;
}

function makePlateLabel(text, accent = '#63d8c4') {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64;
  const c = cv.getContext('2d');
  c.fillStyle = 'rgba(6, 12, 18, 0.92)'; c.fillRect(0, 0, 256, 64);
  c.strokeStyle = accent; c.lineWidth = 4; c.strokeRect(3, 3, 250, 58);
  c.fillStyle = '#edf4f8'; c.font = 'bold 26px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, 128, 33);
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding;
  return new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.24), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
}

// 3D figure of Muque — sleeker dark bronze-slate scout suit with glowing amber visor
function buildMuqueFigure() {
  const grp = new THREE.Group();
  const suitMat = new THREE.MeshStandardMaterial({ color: 0x2b2528, roughness: 0.68, metalness: 0.34 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x5c463b, roughness: 0.52, metalness: 0.45 });
  const visorMat = new THREE.MeshBasicMaterial({ color: 0xffc072 });

  const hips = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.26, 0.34), suitMat);
  hips.position.y = 1.05;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.72, 10), suitMat);
  torso.position.y = 1.52;
  const chestTrim = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.34), trimMat);
  chestTrim.position.set(0, 1.68, 0.04);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.14, 10), trimMat);
  neck.position.y = 1.94;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), suitMat);
  head.scale.set(0.96, 1.06, 1.0); head.position.y = 2.18;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.10, 0.12), visorMat);
  visor.position.set(0, 2.20, 0.19);
  const visorGlow = makeGlowSprite('rgba(255,190,104,0.55)', 0.65);
  visorGlow.position.set(0, 2.20, 0.28);

  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.96, 0.22), suitMat); legL.position.set(-0.15, 0.48, 0);
  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.96, 0.22), suitMat); legR.position.set(0.15, 0.48, 0);
  const armL = new THREE.Group(); armL.position.set(-0.36, 1.76, 0);
  const armLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.68, 0.15), suitMat); armLMesh.position.y = -0.32;
  armL.add(armLMesh);
  const armR = new THREE.Group(); armR.position.set(0.36, 1.76, 0);
  const armRMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.68, 0.15), suitMat); armRMesh.position.y = -0.32;
  armR.add(armRMesh);

  grp.add(hips, torso, chestTrim, neck, head, visor, visorGlow, legL, legR, armL, armR);
  return { grp, torso, head, armL, armR };
}

// Wrecked tiny RV-04 tug silhouette (placed outside outpost & beside Muque's huge ship for scale!)
function buildWreckedRV04() {
  const grp = new THREE.Group();
  const hullMaps = makeHullMaps([86, 78, 72], 0.62);
  const bodyMat = new THREE.MeshStandardMaterial({ map: hullMaps.map, bumpMap: hullMaps.bumpMap, roughness: 0.85, metalness: 0.42 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x24282e, roughness: 0.88, metalness: 0.45 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.0, 4.2), bodyMat);
  const nose = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 1.4), darkMat); nose.position.set(0, -0.2, 2.4);
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.35, 2.6), darkMat); wingL.position.set(-2.1, -0.3, -0.4); wingL.rotation.z = 0.25;
  const wingR = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.35, 2.6), darkMat); wingR.position.set(2.1, -0.3, -0.4); wingR.rotation.z = -0.2;
  const thr = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.68, 1.1, 10), darkMat); thr.rotation.x = Math.PI / 2; thr.position.set(0, 0, -2.3);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.68, 0.14), new THREE.MeshBasicMaterial({ color: 0x221c22, transparent: true, opacity: 0.72 }));
  glass.position.set(0, 0.35, 2.12);
  grp.add(body, nose, wingL, wingR, thr, glass);
  grp.rotation.set(0.14, 0.55, -0.22);
  return grp;
}

// Shared scorched basalt ground plane
function buildPlanetGround(width = 260, y = -1.6, z = -70) {
  const gMaps = makeRockMaps('rust');
  const geo = new THREE.PlaneGeometry(width, width, 40, 40);
  const gp = geo.attributes.position;
  for (let i = 0; i < gp.count; i++) {
    const x = gp.getX(i), py = gp.getY(i);
    const bump = Math.sin(x * 0.08) * Math.cos(py * 0.07) * 1.9 + Math.sin(x * 0.21 + py * 0.16) * 0.55;
    gp.setZ(i, bump);
  }
  geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    map: gMaps.map, bumpMap: gMaps.bumpMap, bumpScale: 0.42, color: 0x3b2c25, roughness: 0.96, metalness: 0.06
  }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, y, z);
  return ground;
}

// ---------- SCENE 1: Muque's Outpost Interior (Act I) ----------
export function buildOutpostScene() {
  const grp = new THREE.Group();
  const wallMaps = makeHullMaps([42, 46, 54], 0.45);
  const wallMat = new THREE.MeshStandardMaterial({ map: wallMaps.map, bumpMap: wallMaps.bumpMap, roughness: 0.78, metalness: 0.35 });
  const ribMat = new THREE.MeshStandardMaterial({ color: 0x1c222b, roughness: 0.62, metalness: 0.6 });

  // Warm interior outpost lighting + dim cool starlight from M64
  const amb = new THREE.AmbientLight(0x5b6a82, 0.52);
  const deskLamp = new THREE.PointLight(0xffa95c, 2.2, 16);
  deskLamp.position.set(-2.3, 1.4, -2.0);
  const ceilGlow = new THREE.PointLight(0x63a6cc, 0.65, 14);
  ceilGlow.position.set(0, 3.0, -1.2);
  grp.add(amb, deskLamp, ceilGlow);

  // Floor, curved back-side walls & ceiling ribs
  const floor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.2, 8), wallMat);
  floor.position.set(0, -0.1, -1.2);
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.25, 8.2), ribMat);
  ceil.position.set(0, 3.4, -1.2);
  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.6, 8), wallMat);
  sideL.position.set(-4.6, 1.7, -1.2);
  const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.6, 8), wallMat);
  sideR.position.set(4.6, 1.7, -1.2);
  // Low windowsill ledge under thick panoramic viewport glass
  const sill = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.05, 0.65), ribMat);
  sill.position.set(0, 0.45, -4.6);
  const header = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.58, 0.65), ribMat);
  header.position.set(0, 3.15, -4.6);
  grp.add(floor, ceil, sideL, sideR, sill, header);

  // Heavy viewport vertical mullions (thick glass look!)
  [-3.8, -1.75, 1.75, 3.8].forEach(x => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.35, 0.34), ribMat);
    m.position.set(x, 1.92, -4.55);
    grp.add(m);
  });

  // Subtle side listening desk + faint glowing monitor bar on left
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 1.2), ribMat);
  desk.position.set(-2.9, 0.95, -3.5);
  const mon = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.58, 0.08), new THREE.MeshBasicMaterial({ color: 0x102832 }));
  mon.position.set(-3.0, 1.4, -3.9); mon.rotation.y = 0.28;
  const monGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.44), new THREE.MeshBasicMaterial({ color: 0x3ecfb4, transparent: true, opacity: 0.42 }));
  monGlow.position.set(-2.96, 1.4, -3.84); monGlow.rotation.y = 0.28;
  grp.add(desk, mon, monGlow);

  // Outside planet landscape + wrecked RV-04 + amber flare + smoke!
  grp.add(buildPlanetGround(220, -1.1, -60));
  const wreck = buildWreckedRV04();
  wreck.position.set(-6.5, 0.2, -23);
  grp.add(wreck);

  const flareLight = new THREE.PointLight(0xff8e38, 3.2, 42);
  flareLight.position.set(-4.2, 0.2, -19);
  const flareSp = makeGlowSprite('rgba(255,148,58,0.92)', 4.5);
  flareSp.position.set(-4.2, -0.3, -19);
  grp.add(flareLight, flareSp);

  const smokeTex = makeSmokeTex([120, 110, 126]);
  const smokes = [];
  for (let i = 0; i < 12; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0.22 }));
    sp.position.set(-6.5 + (Math.random() - 0.5) * 4.5, 0.5 + i * 0.7, -23 + (Math.random() - 0.5) * 2.5);
    const s = 3.2 + Math.random() * 3.8; sp.scale.set(s, s * 0.8, 1);
    grp.add(sp);
    smokes.push({ sp, spd: 0.9 + Math.random() * 0.7 });
  }

  // Muque standing inside near the viewport
  const muque = buildMuqueFigure();
  muque.grp.position.set(1.05, 0, -2.9);
  muque.grp.rotation.y = -0.32;
  muque.armL.rotation.x = -0.68; muque.armL.rotation.z = 0.14;
  grp.add(muque.grp);

  // Glowing Violet Vial ("potion") offered right in front of Kael's hand!
  const vial = new THREE.Group();
  const glassMat = new THREE.MeshStandardMaterial({ color: 0xd9b8ff, transparent: true, opacity: 0.42, roughness: 0.1, metalness: 0.2 });
  const liqMat = new THREE.MeshBasicMaterial({ color: 0xb15eff });
  const flask = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 0.28, 18), glassMat);
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.088, 0.20, 16), liqMat);
  liquid.position.y = -0.025;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 0.065, 14), new THREE.MeshStandardMaterial({ color: 0x3b2c4c, metalness: 0.7, roughness: 0.35 }));
  cap.position.y = 0.165;
  const vialGlow = makeGlowSprite('rgba(178,88,255,0.92)', 0.78);
  const vialLight = new THREE.PointLight(0xb258ff, 1.85, 4.5);
  vial.add(flask, liquid, cap, vialGlow, vialLight);
  vial.position.set(0.32, 1.38, -0.82);
  vial.visible = false;
  grp.add(vial);

  let drinkProg = 0, drinking = false, drunk = false;
  return {
    grp, vial,
    showVial(show) { vial.visible = show && !drunk; },
    startDrink() { if (!drunk && !drinking) { drinking = true; drinkProg = 0; } },
    reset() {
      drinking = false; drunk = false; drinkProg = 0;
      vial.visible = false; vial.position.set(0.32, 1.38, -0.82); vial.rotation.set(0, 0, 0);
      liquid.scale.set(1, 1, 1); vialLight.intensity = 1.85;
    },
    update(dt, t) {
      flareLight.intensity = 2.6 + Math.sin(t * 14) * 0.7;
      smokes.forEach(sm => {
        sm.sp.position.y += sm.spd * dt;
        if (sm.sp.position.y > 10) sm.sp.position.y = 0.4;
      });
      muque.torso.position.y = 1.52 + Math.sin(t * 1.6) * 0.015;
      muque.head.rotation.y = Math.sin(t * 0.7) * 0.08;
      if (vial.visible && !drinking) {
        vial.position.y = 1.38 + Math.sin(t * 2.4) * 0.025;
        vial.rotation.y = t * 0.8;
      }
      if (drinking) {
        drinkProg = Math.min(1, drinkProg + dt * 0.82);
        const e = Math.sin(drinkProg * Math.PI);
        vial.position.set(0.32 * (1 - e), 1.38 + e * 0.16, -0.82 + e * 0.42);
        vial.rotation.z = e * 1.45;
        liquid.scale.y = Math.max(0.05, 1 - drinkProg);
        vialLight.intensity = 1.85 * (1 - drinkProg * 0.85);
        if (drinkProg >= 1) { drinking = false; drunk = true; vial.visible = false; }
      }
    }
  };
}

// ---------- SCENE 2: Muque's BIG Expedition Ship Exterior (Act II 3D Front Reveal) ----------
export function buildBigShipExteriorScene() {
  const grp = new THREE.Group();
  const amb = new THREE.AmbientLight(0x637996, 0.65);
  const key = new THREE.DirectionalLight(0xffe7c2, 1.55); key.position.set(28, 34, 24);
  const rim = new THREE.DirectionalLight(0x52a8df, 0.85); rim.position.set(-24, 14, -20);
  grp.add(amb, key, rim);

  grp.add(buildPlanetGround(280, -0.2, -20));

  // Tiny wrecked RV-04 off to the side so Muque's vessel looks HUGE!
  const wreck = buildWreckedRV04();
  wreck.position.set(-22, 0.9, -4);
  wreck.rotation.y = 1.1;
  grp.add(wreck);

  // Scattered basalt boulders
  const rMaps = makeRockMaps('rust');
  const rGeo = new THREE.DodecahedronGeometry(1, 1);
  const rMat = new THREE.MeshStandardMaterial({ map: rMaps.map, bumpMap: rMaps.bumpMap, color: 0x332620, roughness: 0.95 });
  for (let i = 0; i < 18; i++) {
    const b = new THREE.Mesh(rGeo, rMat);
    const s = 1.2 + Math.random() * 2.8;
    b.scale.set(s * 1.2, s * 0.65, s);
    b.position.set((Math.random() - 0.5) * 90, 0.3, -18 - Math.random() * 55);
    if (Math.abs(b.position.x) < 16 && b.position.z > -24) b.position.x += 20;
    grp.add(b);
  }

  // MUQUE'S BIG SHIP ("MQ-01"): sleek heavy expedition corvette!
  const ship = new THREE.Group();
  const hMaps = makeHullMaps([112, 122, 134], 0.42);
  const hullMat = new THREE.MeshStandardMaterial({ map: hMaps.map, bumpMap: hMaps.bumpMap, roughness: 0.48, metalness: 0.62 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x26313d, roughness: 0.52, metalness: 0.7 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xc98a4a, roughness: 0.42, metalness: 0.45 });
  const glassMat = new THREE.MeshBasicMaterial({ color: 0x62f5c8, transparent: true, opacity: 0.72 });

  // Main upper & lower sculpted fuselage
  const core = new THREE.Mesh(new THREE.BoxGeometry(9.5, 4.2, 20.0), hullMat);
  core.position.set(0, 5.2, 0);
  const nose = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 5.2, 8.5, 6), hullMat);
  nose.rotation.x = Math.PI / 2; nose.rotation.z = Math.PI / 6;
  nose.scale.set(1.18, 1.0, 0.58); nose.position.set(0, 5.1, 13.4);
  const prowBand = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.55, 19.6), accentMat);
  prowBand.position.set(0, 3.6, 0.2);

  // Glowing panoramic front bridge strip!
  const bridgeGlass = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.15, 0.45), glassMat);
  bridgeGlass.position.set(0, 6.25, 11.4);
  const bridgeSideL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.0, 4.8), glassMat);
  bridgeSideL.position.set(-4.0, 6.25, 8.6); bridgeSideL.rotation.y = 0.22;
  const bridgeSideR = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.0, 4.8), glassMat);
  bridgeSideR.position.set(4.0, 6.25, 8.6); bridgeSideR.rotation.y = -0.22;

  // Wide swept wings & massive twin engine nacelles
  [-1, 1].forEach(side => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.9, 10.5), trimMat);
    wing.position.set(side * 8.6, 4.6, -2.5); wing.rotation.z = -side * 0.08;
    const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.5, 12.5, 14), hullMat);
    nacelle.rotation.x = Math.PI / 2;
    nacelle.position.set(side * 12.2, 4.4, -4.8);
    const glow = makeGlowSprite('rgba(98,216,255,0.88)', 5.8);
    glow.position.set(side * 12.2, 4.4, -11.4);
    const strutF = new THREE.Mesh(new THREE.BoxGeometry(0.95, 3.8, 1.1), trimMat);
    strutF.position.set(side * 4.4, 1.8, 5.8); strutF.rotation.z = side * 0.16;
    const strutR = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.8, 1.2), trimMat);
    strutR.position.set(side * 5.2, 1.8, -6.5); strutR.rotation.z = side * 0.14;
    const nav = makeGlowSprite(side < 0 ? 'rgba(255,88,88,0.92)' : 'rgba(98,255,190,0.92)', 2.4);
    nav.position.set(side * 13.8, 5.4, 1.2);
    ship.add(wing, nacelle, glow, strutF, strutR, nav);
  });

  // Lit open front boarding ramp inviting Kael inside!
  const ramp = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.3, 8.8), trimMat);
  ramp.position.set(0, 1.45, 13.8); ramp.rotation.x = 0.32;
  const rampLight = new THREE.PointLight(0xffb469, 3.2, 24);
  rampLight.position.set(0, 2.8, 16.5);
  const rampGlow = makeGlowSprite('rgba(255,180,104,0.85)', 5.5);
  rampGlow.position.set(0, 2.5, 11.4);
  ship.add(core, nose, prowBand, bridgeGlass, bridgeSideL, bridgeSideR, ramp, rampLight, rampGlow);

  // Muque standing right at the foot of the ramp waving Kael forward!
  const muque = buildMuqueFigure();
  muque.grp.position.set(2.4, 0, 17.5);
  muque.grp.rotation.y = -0.25;
  grp.add(ship, muque.grp);

  return {
    grp,
    update(t) {
      muque.torso.position.y = 1.52 + Math.sin(t * 1.8) * 0.02;
    }
  };
}

// ---------- SCENE 3: Spacious 180° Bridge Interior (Act II Tour + Act III) ----------
export function buildBigBridgeScene() {
  const grp = new THREE.Group();
  const hullMaps = makeHullMaps([34, 42, 52], 0.44);
  const deckMat = new THREE.MeshStandardMaterial({ map: hullMaps.map, bumpMap: hullMaps.bumpMap, roughness: 0.72, metalness: 0.46 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1a222c, roughness: 0.56, metalness: 0.65 });

  // Bridge lighting — boots brighter once [1:REACTOR] is flipped!
  const amb = new THREE.AmbientLight(0x4d627d, 0.38);
  const mainLight = new THREE.PointLight(0x7ac8e8, 0.55, 22);
  mainLight.position.set(0, 3.6, -1.5);
  const sideAmberL = new THREE.PointLight(0xffa95c, 0.45, 12);
  sideAmberL.position.set(-4.6, 2.2, -1.0);
  const sideTealR = new THREE.PointLight(0x62f5c8, 0.45, 12);
  sideTealR.position.set(4.6, 2.2, -1.0);
  grp.add(amb, mainLight, sideAmberL, sideTealR);

  // Curved panoramic bridge floor & ceiling canopy arches (wide 180° view!)
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.2, 0.2, 28), deckMat);
  floor.position.set(0, -0.1, -0.8);
  const ceilArc = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 7.6, 0.24, 24, 1, false, Math.PI * 0.5, Math.PI), trimMat);
  ceilArc.position.set(0, 3.8, -0.8);
  grp.add(floor, ceilArc);

  // Curved lower front console lip sweeping full 180° arc around the player!
  const deskRadius = 4.6;
  const strutAngles = [-1.32, -0.82, -0.34, 0.34, 0.82, 1.32];
  strutAngles.forEach(a => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.0, 0.22), trimMat);
    m.position.set(Math.sin(a) * 6.2, 1.85, -Math.cos(a) * 6.2);
    m.rotation.y = -a;
    grp.add(m);
  });
  const lowerWall = new THREE.Mesh(new THREE.CylinderGeometry(6.3, 6.3, 1.25, 28, 1, true, Math.PI * 0.48, Math.PI * 1.04), trimMat);
  lowerWall.material.side = THREE.DoubleSide;
  lowerWall.position.set(0, 0.58, -0.4);
  grp.add(lowerWall);

  // Dual pilot seats flanking camera position
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x262c36, roughness: 0.8 });
  const muqueSeat = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.25, 0.72), seatMat);
  muqueSeat.position.set(1.55, 0.75, -1.65); muqueSeat.rotation.y = -0.18;
  grp.add(muqueSeat);

  // Muque standing/leaning right beside Kael — clear of [4] STAR MAP from Center Helm view!
  const muque = buildMuqueFigure();
  muque.grp.position.set(2.55, 0, -1.95);
  muque.grp.rotation.y = -0.82;
  grp.add(muque.grp);
  const muqueGoal = { x: 2.55, z: -1.95, ry: -0.82 };

  // Live 3D repair welding sparks + flickering arc light (visible across front glass during Step 1!)
  const weldLight = new THREE.PointLight(0xffb85c, 0, 12);
  weldLight.position.set(0.35, 1.5, -3.5);
  grp.add(weldLight);
  const sparkN = 48, sparkArr = new Float32Array(sparkN * 3), sparkVel = [];
  for (let i = 0; i < sparkN; i++) {
    sparkArr[3 * i] = 0; sparkArr[3 * i + 1] = -20; sparkArr[3 * i + 2] = -3.4;
    sparkVel.push({ vx: 0, vy: 0, vz: 0, life: 0 });
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkArr, 3));
  const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({
    color: 0xffd27a, size: 0.13, transparent: true, opacity: 0.95,
    blending: THREE.AdditiveBlending, depthWrite: false
  }));
  sparks.visible = false;
  grp.add(sparks);
  // Subtle translucent shield dome sweep ring for Step 2 repair visual
  const shieldPulse = new THREE.Mesh(
    new THREE.RingGeometry(1.0, 1.18, 36),
    new THREE.MeshBasicMaterial({ color: 0x63d8ff, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  shieldPulse.position.set(-1.95, 1.55, -3.8);
  grp.add(shieldPulse);
  let activeRepair = 0; // 0 none | 1 welding | 2 shield pulse | 3 thruster reboot

  // Live canvas for Station 5 (DEEP ARRAY — unknown far-away galaxy waveform!)
  const arrCv = document.createElement('canvas'); arrCv.width = 256; arrCv.height = 128;
  const arrCtx = arrCv.getContext('2d');
  const arrTex = new THREE.CanvasTexture(arrCv); arrTex.encoding = THREE.sRGBEncoding;

  // Live canvas for Station 2 (SHIELDS grid)
  const shdCv = document.createElement('canvas'); shdCv.width = 256; shdCv.height = 128;
  const shdCtx = shdCv.getContext('2d');
  const shdTex = new THREE.CanvasTexture(shdCv); shdTex.encoding = THREE.sRGBEncoding;

  // Live canvas for Station 3 (HELM attitude CRT / flight HUD!)
  const helmCv = document.createElement('canvas'); helmCv.width = 320; helmCv.height = 160;
  const helmCtx = helmCv.getContext('2d');
  const helmTex = new THREE.CanvasTexture(helmCv); helmTex.encoding = THREE.sRGBEncoding;
  let yokePivot = null;

  // 5 Interactive Clickable Bridge Stations spread cleanly across the 180° arc!
  const defs = [
    { id: 'reactor', key: '1', angle: -1.04, title: '[1] REACTOR',    color: '#ffb469' },
    { id: 'shields', key: '2', angle: -0.52, title: '[2] SHIELDS',    color: '#63d8ff' },
    { id: 'helm',    key: '3', angle:  0.00, title: '[3] HELM',       color: '#62f5c8' },
    { id: 'starmap', key: '4', angle:  0.52, title: '[4] STAR MAP',   color: '#b89cff' },
    { id: 'array',   key: '5', angle:  1.04, title: '[5] DEEP ARRAY', color: '#ff8ea8' }
  ];
  const stations = {};
  const clickables = [];

  // Mini glowing 3D holo-galaxies floating above Station 4 (Star Map!)
  const holoGrp = new THREE.Group();
  const hHoag = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 8, 24), new THREE.MeshBasicMaterial({ color: 0x7cb8ff }));
  const hHoagCore = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd27a }));
  hHoag.position.set(-0.42, 0.36, 0); hHoagCore.position.copy(hHoag.position);
  const hM64 = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.05, 8, 24), new THREE.MeshBasicMaterial({ color: 0xffb469 }));
  hM64.position.set(0.05, 0.42, 0.08); hM64.rotation.x = 0.8;
  const hUnk = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff8ea8 }));
  hUnk.position.set(0.50, 0.50, -0.05);
  holoGrp.add(hHoag, hHoagCore, hM64, hUnk);

  defs.forEach(d => {
    const g = new THREE.Group();
    const x = Math.sin(d.angle) * deskRadius;
    const z = -Math.cos(d.angle) * deskRadius;
    g.position.set(x, 0.95, z);
    g.rotation.y = -d.angle;

    const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.72, 0.95), trimMat);
    consoleBox.position.y = -0.25;
    g.add(consoleBox);

    // Angled console glass screen
    const scrMat = d.id === 'array'
      ? new THREE.MeshBasicMaterial({ map: arrTex })
      : (d.id === 'shields'
        ? new THREE.MeshBasicMaterial({ map: shdTex })
        : (d.id === 'helm'
          ? new THREE.MeshBasicMaterial({ map: helmTex })
          : new THREE.MeshBasicMaterial({ color: 0x0b1620 })));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 0.68), scrMat);
    scr.position.set(0, 0.32, 0.16); scr.rotation.x = -0.35;
    g.add(scr);

    if (d.id === 'helm') {
      // Animated dual-pilot flight yoke!
      yokePivot = new THREE.Group();
      yokePivot.position.set(0, 0.02, 0.54);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.42, 8), deckMat);
      stem.position.set(0, 0.20, 0);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.065, 0.065), new THREE.MeshStandardMaterial({ color: 0x5c6e80 }));
      bar.position.set(0, 0.42, 0);
      const gripL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.16, 0.07), trimMat); gripL.position.set(-0.27, 0.46, 0);
      const gripR = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.16, 0.07), trimMat); gripR.position.set(0.27, 0.46, 0);
      yokePivot.add(stem, bar, gripL, gripR);
      g.add(yokePivot);
    }
    if (d.id === 'reactor') {
      // Physical vertical glowing core cylinder
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.85, 14), new THREE.MeshBasicMaterial({ color: 0xffb469, transparent: true, opacity: 0.7 }));
      tube.position.set(-0.62, 0.55, 0.05);
      g.add(tube);
    }
    if (d.id === 'starmap') {
      holoGrp.position.set(0, 0.28, 0.05);
      g.add(holoGrp);
    }

    const plate = makePlateLabel(d.title, d.color);
    plate.position.set(0, 0.86, 0.08);
    g.add(plate);

    const ringGlow = makeGlowSprite(d.color === '#ffb469' ? 'rgba(255,180,104,0.85)' : (d.color === '#63d8ff' ? 'rgba(99,216,255,0.85)' : (d.color === '#62f5c8' ? 'rgba(98,245,200,0.85)' : (d.color === '#b89cff' ? 'rgba(184,156,255,0.85)' : 'rgba(255,142,168,0.85)'))), 1.05);
    ringGlow.position.set(0, 1.15, 0.08);
    g.add(ringGlow);

    const hit = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.45, 1.1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    hit.position.set(0, 0.35, 0.18);
    hit.userData = { stationId: d.id, tip: `${d.title}` };
    g.add(hit);
    clickables.push(hit);

    stations[d.id] = { def: d, grp: g, glow: ringGlow, plate, done: false };
    grp.add(g);
  });

  let tick = 0;
  return {
    grp, stations, clickables,
    setPowerLevel(powered) {
      amb.intensity = powered ? 0.62 : 0.32;
      mainLight.intensity = powered ? 1.55 : 0.42;
      sideAmberL.intensity = powered ? 0.95 : 0.32;
      sideTealR.intensity = powered ? 0.95 : 0.32;
    },
    markDone(id) {
      if (stations[id]) {
        stations[id].done = true;
        stations[id].glow.visible = false;
      }
    },
    resetStations() {
      Object.values(stations).forEach(st => { st.done = false; st.glow.visible = true; st.plate.visible = true; });
    },
    setFlightMode(inFlight) {
      Object.values(stations).forEach(st => {
        st.plate.visible = !inFlight;
        if (inFlight) st.glow.visible = false;
      });
    },
    setMuqueTarget(x, z, ry) {
      muqueGoal.x = x; muqueGoal.z = z; muqueGoal.ry = ry;
    },
    setRepairFX(step) {
      activeRepair = step;
      sparks.visible = step === 1;
      if (step !== 1) weldLight.intensity = 0;
      if (step !== 2) shieldPulse.material.opacity = 0;
    },
    update(dt, t, activeId, flight = null) {
      // Smooth Muque walking motion across the bridge!
      const dxm = muqueGoal.x - muque.grp.position.x;
      const dzm = muqueGoal.z - muque.grp.position.z;
      const moving = Math.hypot(dxm, dzm) > 0.08;
      muque.grp.position.x += dxm * Math.min(1, dt * 1.9);
      muque.grp.position.z += dzm * Math.min(1, dt * 1.9);
      muque.grp.rotation.y += (muqueGoal.ry - muque.grp.rotation.y) * Math.min(1, dt * 2.4);
      muque.grp.position.y = moving ? Math.abs(Math.sin(t * 7.5)) * 0.08 : 0;
      muque.torso.position.y = 1.52 + Math.sin(t * 1.5) * 0.015;
      muque.head.rotation.y = Math.sin(t * 0.65) * 0.08;
      muque.armR.rotation.x = activeRepair > 0 ? -0.95 + Math.sin(t * 10) * 0.14 : 0;
      holoGrp.rotation.y = t * 0.32;

      // Live 3D Repair Visuals!
      if (activeRepair === 1) {
        weldLight.intensity = 1.8 + Math.random() * 2.8;
        weldLight.position.set(0.1 + Math.sin(t * 4) * 0.35, 1.5 + Math.cos(t * 5) * 0.18, -3.5);
        for (let i = 0; i < sparkN; i++) {
          const sv = sparkVel[i];
          sv.life -= dt;
          if (sv.life <= 0) {
            sparkArr[3 * i] = 0.05 + (Math.random() - 0.5) * 0.3;
            sparkArr[3 * i + 1] = 1.48 + (Math.random() - 0.5) * 0.25;
            sparkArr[3 * i + 2] = -3.45;
            sv.vx = (Math.random() - 0.5) * 3.8;
            sv.vy = 0.8 + Math.random() * 2.8;
            sv.vz = (Math.random() - 0.2) * 2.2;
            sv.life = 0.28 + Math.random() * 0.45;
          } else {
            sv.vy -= 5.4 * dt;
            sparkArr[3 * i] += sv.vx * dt;
            sparkArr[3 * i + 1] += sv.vy * dt;
            sparkArr[3 * i + 2] += sv.vz * dt;
          }
        }
        sparkGeo.attributes.position.needsUpdate = true;
      } else if (activeRepair === 2) {
        const sc = 0.6 + ((t * 1.4) % 1.8) * 1.45;
        shieldPulse.scale.set(sc, sc, 1);
        shieldPulse.material.opacity = Math.max(0, 0.72 - ((t * 1.4) % 1.8) * 0.38);
      } else if (activeRepair === 3) {
        mainLight.intensity = 0.85 + Math.sin(t * 8) * 0.45;
        sideAmberL.intensity = 0.7 + Math.sin(t * 6) * 0.45;
      }

      if (yokePivot) {
        const yIn = flight ? flight.yIn : 0;
        const pIn = flight ? flight.pIn : 0;
        yokePivot.rotation.z += (-yIn * 0.36 - yokePivot.rotation.z) * Math.min(1, dt * 8);
        yokePivot.rotation.x += (-pIn * 0.24 - yokePivot.rotation.x) * Math.min(1, dt * 8);
      }

      Object.values(stations).forEach(st => {
        if (!st.done && st.plate.visible) {
          const isNext = st.def.id === activeId;
          st.glow.material.opacity = isNext ? 0.65 + Math.sin(t * 5) * 0.3 : 0.25;
          const sc = isNext ? 1.25 + Math.sin(t * 5) * 0.18 : 0.72;
          st.glow.scale.set(sc, sc, 1);
        }
      });

      if (tick++ % 3 === 0) {
        // Animate HELM artificial horizon CRT!
        const hc = helmCtx;
        hc.fillStyle = '#051118'; hc.fillRect(0, 0, 320, 160);
        hc.strokeStyle = 'rgba(98,245,200,0.45)'; hc.lineWidth = 2; hc.strokeRect(4, 4, 312, 152);
        const fSpd = flight ? Math.round(flight.speed) : 0;
        const fHeat = flight ? Math.round(flight.heat) : 24;
        const fShd = flight ? Math.round(flight.shield) : 98;
        const fPitch = flight ? flight.pitch : 0;
        const fRoll = flight ? flight.roll : 0;
        hc.save(); hc.translate(160, 82); hc.rotate(-fRoll * 0.6);
        const py = Math.max(-34, Math.min(34, fPitch * 46));
        hc.strokeStyle = '#62f5c8'; hc.lineWidth = 2;
        hc.beginPath(); hc.moveTo(-64, py); hc.lineTo(64, py); hc.stroke();
        hc.strokeStyle = 'rgba(98,245,200,0.32)'; hc.lineWidth = 1;
        hc.beginPath(); hc.moveTo(-36, py - 18); hc.lineTo(36, py - 18); hc.moveTo(-36, py + 18); hc.lineTo(36, py + 18); hc.stroke();
        hc.restore();
        hc.fillStyle = '#9cf5da'; hc.font = 'bold 13px monospace';
        hc.textAlign = 'left';
        hc.fillText(`SPD ${fSpd} m/s`, 14, 24);
        hc.fillText(flight ? `TRIAL ${flight.level}/5` : 'HELM STANDBY', 14, 146);
        hc.textAlign = 'right';
        hc.fillStyle = fShd < 70 ? '#ff6b6b' : '#63d8ff';
        hc.fillText(`SHD ${fShd}%`, 306, 24);
        hc.fillStyle = fHeat > 76 ? '#ff6b6b' : '#ffb469';
        hc.fillText(`HEAT ${fHeat}%`, 306, 146);
        hc.strokeStyle = '#ffd27a'; hc.lineWidth = 2;
        hc.beginPath(); hc.moveTo(138, 82); hc.lineTo(152, 82); hc.moveTo(168, 82); hc.lineTo(182, 82); hc.stroke();
        helmTex.needsUpdate = true;

        // Animate DEEP ARRAY live prime waveform
        arrCtx.fillStyle = '#070e16'; arrCtx.fillRect(0, 0, 256, 128);
        arrCtx.strokeStyle = 'rgba(255,142,168,0.22)'; arrCtx.beginPath(); arrCtx.moveTo(0, 64); arrCtx.lineTo(256, 64); arrCtx.stroke();
        arrCtx.strokeStyle = '#ff8ea8'; arrCtx.lineWidth = 3; arrCtx.beginPath();
        for (let x = 0; x <= 256; x += 4) {
          const y = 64 + Math.sin(x * 0.065 - t * 4.2) * (16 + Math.sin(t * 1.8) * 14);
          if (x === 0) arrCtx.moveTo(x, y); else arrCtx.lineTo(x, y);
        }
        arrCtx.stroke();
        arrTex.needsUpdate = true;

        // Animate SHIELDS status grid
        shdCtx.fillStyle = '#06121a'; shdCtx.fillRect(0, 0, 256, 128);
        shdCtx.strokeStyle = fShd < 70 ? '#ff6b6b' : '#63d8ff'; shdCtx.lineWidth = 2.5;
        shdCtx.beginPath(); shdCtx.ellipse(128, 64, 86, 36 + Math.sin(t * 2.1) * 3, 0, 0, Math.PI * 2); shdCtx.stroke();
        shdCtx.fillStyle = fShd < 70 ? '#ff9c9c' : '#9ce9ff'; shdCtx.font = 'bold 16px monospace'; shdCtx.textAlign = 'center';
        shdCtx.fillText(`DEFLECTOR · ${fShd}%`, 128, 69);
        shdTex.needsUpdate = true;
      }
    }
  };
}

// ---------- SCENE 4: Act IV Orbital Space Trial Course (visible outside MQ-01's Bridge Glass!) ----------
export function buildFlightTrialCourse() {
  const grp = new THREE.Group();
  grp.visible = false;

  const dustCv = document.createElement('canvas'); dustCv.width = dustCv.height = 32;
  const dcx = dustCv.getContext('2d'), dg = dcx.createRadialGradient(16, 16, 0, 16, 16, 16);
  dg.addColorStop(0, 'rgba(225,240,255,1)'); dg.addColorStop(0.4, 'rgba(180,210,245,0.45)'); dg.addColorStop(1, 'rgba(160,195,235,0)');
  dcx.fillStyle = dg; dcx.fillRect(0, 0, 32, 32);
  const dustTex = new THREE.CanvasTexture(dustCv);

  const dustN = 320, dustArr = new Float32Array(dustN * 3);
  for (let i = 0; i < dustN; i++) {
    dustArr[3 * i] = (Math.random() - 0.5) * 90;
    dustArr[3 * i + 1] = (Math.random() - 0.5) * 48;
    dustArr[3 * i + 2] = -Math.random() * 160;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustArr, 3));
  grp.add(new THREE.Points(dustGeo, new THREE.PointsMaterial({
    map: dustTex, color: 0xb8d4f0, size: 0.65, transparent: true, opacity: 0.55,
    depthWrite: false, blending: THREE.AdditiveBlending
  })));

  // Orbital Marker Buoy (used in Level 3 Retro-Brake Docking!)
  const buoy = new THREE.Group();
  const bBody = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 4.6, 10), new THREE.MeshStandardMaterial({ color: 0x9aa8b8, metalness: 0.65, roughness: 0.45 }));
  const bBeacon = makeGlowSprite('rgba(98,245,200,0.95)', 9.0);
  bBeacon.position.y = 3.2;
  buoy.add(bBody, bBeacon);
  buoy.visible = false;
  grp.add(buoy);

  // Dedicated bright sunlit key + cool rim lights so every incoming asteroid pops clearly against dark space!
  const rockKey = new THREE.DirectionalLight(0xffe6c4, 2.2);
  rockKey.position.set(18, 22, 16);
  const rockRim = new THREE.DirectionalLight(0x6ec2ff, 1.15);
  rockRim.position.set(-20, 8, -14);
  grp.add(rockKey, rockRim);

  // Drifting Basalt Asteroid Slalom Rocks (Level 4!) — sized, lit & aligned right inside the bridge glass!
  const rMaps = makeRockMaps('storm');
  const rockGeo = new THREE.DodecahedronGeometry(1, 1);
  const rp = rockGeo.attributes.position;
  for (let i = 0; i < rp.count; i++) {
    const x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i);
    const k = 0.82 + 0.3 * Math.sin(x * 4 + y * 2) * Math.cos(z * 3.5);
    rp.setXYZ(i, x * k, y * k, z * k);
  }
  rockGeo.computeVertexNormals();
  const rockMat = new THREE.MeshStandardMaterial({
    map: rMaps.map, bumpMap: rMaps.bumpMap, bumpScale: 0.32,
    color: 0xc2b8ae, emissive: 0x3b2a20, emissiveIntensity: 0.55,
    roughness: 0.82, metalness: 0.1
  });
  const rocks = [];
  for (let i = 0; i < 14; i++) {
    const holder = new THREE.Group();
    const m = new THREE.Mesh(rockGeo, rockMat);
    const s = 1.7 + Math.random() * 1.9;
    m.scale.setScalar(s);
    const halo = makeGlowSprite('rgba(255,180,108,0.52)', s * 3.2);
    holder.add(m, halo);
    const baseX = (Math.random() - 0.5) * 42;
    const baseY = 2.6 + (Math.random() - 0.5) * 3.6; // strictly visible through the bridge glass!
    holder.position.set(baseX, baseY, -55 - i * 11);
    holder.visible = false;
    grp.add(holder);
    rocks.push({ m: holder, mesh: m, halo, r: s, baseX, baseY, rx: (Math.random() - 0.5) * 1.2, ry: (Math.random() - 0.5) * 1.2, hitCd: 0 });
  }

  // Dust shear streaks (Level 5 final exam squall!)
  const strN = 36, strPos = new Float32Array(strN * 6);
  const strData = [];
  for (let i = 0; i < strN; i++) {
    strData.push({ x: (Math.random() - 0.5) * 80, y: (Math.random() - 0.5) * 40, z: -20 - Math.random() * 160, spd: 80 + Math.random() * 65 });
  }
  const strGeo = new THREE.BufferGeometry();
  strGeo.setAttribute('position', new THREE.BufferAttribute(strPos, 3));
  const streaks = new THREE.LineSegments(strGeo, new THREE.LineBasicMaterial({
    color: 0xffc688, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false
  }));
  streaks.visible = false;
  grp.add(streaks);

  return {
    grp, buoy,
    setBuoy(show, zDist = -95) { buoy.visible = show; buoy.position.set(0, 2.2, zDist); },
    resetRocks() {
      rocks.forEach((rk, i) => {
        rk.baseX = (Math.random() - 0.5) * 42;
        rk.baseY = 2.6 + (Math.random() - 0.5) * 3.6;
        rk.m.position.set(rk.baseX, rk.baseY, -62 - i * 12.5);
        rk.hitCd = 0;
      });
    },
    update(dt, { speed, yawRate, pitchRate, showRocks, showSquall, dodgeX, onHit }) {
      const flow = Math.max(4, speed) * 0.85;
      for (let i = 0; i < dustN; i++) {
        dustArr[3 * i] -= yawRate * 18 * dt;
        dustArr[3 * i + 1] += pitchRate * 14 * dt;
        dustArr[3 * i + 2] += flow * dt;
        if (dustArr[3 * i + 2] > 6) {
          dustArr[3 * i + 2] = -155 - Math.random() * 20;
          dustArr[3 * i] = (Math.random() - 0.5) * 90;
          dustArr[3 * i + 1] = (Math.random() - 0.5) * 48;
        }
        if (dustArr[3 * i] > 45) dustArr[3 * i] -= 90;
        else if (dustArr[3 * i] < -45) dustArr[3 * i] += 90;
      }
      dustGeo.attributes.position.needsUpdate = true;

      if (buoy.visible) {
        buoy.position.z += speed * 0.55 * dt;
        buoy.rotation.y += dt * 0.9;
      }

      rocks.forEach(rk => {
        rk.m.visible = showRocks;
        if (!showRocks) return;
        const approach = Math.max(20, Math.min(36, 18 + speed * 0.42));
        rk.m.position.z += approach * dt;
        rk.m.position.x = rk.baseX - (dodgeX || 0);
        rk.m.position.y = rk.baseY;
        rk.mesh.rotation.x += rk.rx * dt;
        rk.mesh.rotation.y += rk.ry * dt;
        // Soft proximity amber halo so threats read effortlessly from afar!
        const near = Math.max(0.18, Math.min(0.85, (rk.m.position.z + 135) / 115));
        rk.halo.material.opacity = near;
        if (rk.hitCd > 0) rk.hitCd -= dt;
        if (rk.hitCd <= 0 && Math.abs(rk.m.position.z + 4.5) < 2.8 && Math.abs(rk.m.position.x) < rk.r + 1.35 && Math.abs(rk.m.position.y - 2.6) < rk.r + 2.4) {
          rk.hitCd = 1.25;
          rk.baseX = (dodgeX || 0) + (Math.random() - 0.5) * 40;
          rk.baseY = 2.6 + (Math.random() - 0.5) * 3.6;
          rk.m.position.z = -165 - Math.random() * 25;
          if (onHit) onHit();
        }
        if (rk.m.position.z > 6) {
          rk.baseX = (dodgeX || 0) + (Math.random() - 0.5) * 40;
          rk.baseY = 2.6 + (Math.random() - 0.5) * 3.6;
          rk.m.position.z = -165 - Math.random() * 25;
        }
      });

      streaks.visible = showSquall;
      if (showSquall) {
        for (let i = 0; i < strN; i++) {
          const sd = strData[i];
          sd.z += sd.spd * dt;
          sd.x -= 22 * dt;
          if (sd.z > 8 || sd.x < -55) {
            sd.z = -150 - Math.random() * 25;
            sd.x = (Math.random() - 0.2) * 80;
            sd.y = (Math.random() - 0.5) * 38;
          }
          const k = i * 6;
          strPos[k] = sd.x; strPos[k + 1] = sd.y; strPos[k + 2] = sd.z;
          strPos[k + 3] = sd.x + 2.4; strPos[k + 4] = sd.y + 0.4; strPos[k + 5] = sd.z - 12;
        }
        strGeo.attributes.position.needsUpdate = true;
      }
    }
  };
}
