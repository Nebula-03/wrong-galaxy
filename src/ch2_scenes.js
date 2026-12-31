// Chapter II Procedural 3D Scenes (100% offline Three.js r128)
// 1. Outpost Interior (Act I): Thick curved viewport, wrecked RV-04 outside, M64 sky, 3D Muque & glowing violet vial
// 2. Muque's Big Expedition Ship Exterior (Act II Reveal): Massive 3D front view dwarfing RV-04
// 3. Muque's Spacious 180° Bridge Interior (Act II Tour + Act III): 5 clickable glowing stations around a 180° arc

import {
  makeRockMaps, makeHullMaps,
  makeHexArmorMaps, makeHullGreebleMaps, makeQuiltedLeatherMaps,
  makeBraidedCableMaps, makeBlueTrussTex, makeDeckGrateMaps, makeCockpitConsoleTex,
  makeServerRackTex, makeOutpostTerminalTex, makeControllerPadTex, makeMatteAeroMaps
} from './textures.js?v=3';

import { buildP2Character } from './p2_character.js?v=7';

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

// ---------- Realistic Vesta/Bennu-style Cratered Stony Asteroid PBR & Geometry ----------
function _astRnd(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCrateredAsteroidPBR(S = 512, seed = 404) {
  const rnd = _astRnd(seed);
  const cCv = document.createElement('canvas'); cCv.width = cCv.height = S;
  const cx = cCv.getContext('2d');
  const hCv = document.createElement('canvas'); hCv.width = hCv.height = S;
  const hx = hCv.getContext('2d');

  // Dusty grey-taupe chondrite regolith base (matches attached asteroid photo!)
  cx.fillStyle = '#8b8278'; cx.fillRect(0, 0, S, S);
  hx.fillStyle = '#808080'; hx.fillRect(0, 0, S, S);

  // Coarse mottled rocky albedo + elevation patches
  for (let i = 0; i < 420; i++) {
    const x = rnd() * S, y = rnd() * S, r = S * (0.015 + rnd() * 0.085);
    const bright = rnd() > 0.48;
    const g = cx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, bright ? 'rgba(175,164,150,0.16)' : 'rgba(54,48,42,0.18)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2); cx.fill();
    const hg = hx.createRadialGradient(x, y, 1, x, y, r);
    hg.addColorStop(0, bright ? 'rgba(185,185,185,0.22)' : 'rgba(65,65,65,0.22)');
    hg.addColorStop(1, 'rgba(128,128,128,0)');
    hx.fillStyle = hg; hx.beginPath(); hx.arc(x, y, r, 0, Math.PI * 2); hx.fill();
  }

  // Nested circular impact craters with raised rims & deep dark cavities
  for (let i = 0; i < 48; i++) {
    const x = rnd() * S, y = rnd() * S;
    const r = i < 8 ? S * (0.055 + rnd() * 0.065) : S * (0.010 + rnd() * 0.032);
    // Raised dusty outer rim
    const rim = hx.createRadialGradient(x, y, r * 0.72, x, y, r * 1.18);
    rim.addColorStop(0, 'rgba(218,218,218,0)');
    rim.addColorStop(0.55, 'rgba(224,224,224,0.52)');
    rim.addColorStop(1, 'rgba(128,128,128,0)');
    hx.fillStyle = rim; hx.beginPath(); hx.arc(x, y, r * 1.18, 0, Math.PI * 2); hx.fill();
    // Deep crater bowl
    const pit = hx.createRadialGradient(x, y, 0, x, y, r * 0.92);
    pit.addColorStop(0, 'rgba(14,14,14,0.88)');
    pit.addColorStop(0.75, 'rgba(32,32,32,0.58)');
    pit.addColorStop(1, 'rgba(128,128,128,0)');
    hx.fillStyle = pit; hx.beginPath(); hx.arc(x, y, r * 0.92, 0, Math.PI * 2); hx.fill();
    // Matching dusty crater interior shading
    const cp = cx.createRadialGradient(x, y, 0, x, y, r);
    cp.addColorStop(0, 'rgba(30,26,22,0.55)');
    cp.addColorStop(0.75, 'rgba(66,60,54,0.28)');
    cp.addColorStop(0.95, 'rgba(182,172,158,0.22)');
    cp.addColorStop(1, 'rgba(0,0,0,0)');
    cx.fillStyle = cp; cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2); cx.fill();
  }

  // Fine rocky pitting / micro-regolith grit
  for (let i = 0; i < 1800; i++) {
    const x = rnd() * S, y = rnd() * S;
    cx.fillStyle = rnd() > 0.45 ? 'rgba(38,34,30,0.34)' : 'rgba(196,188,176,0.22)';
    cx.fillRect(x, y, 2, 2);
    hx.fillStyle = rnd() > 0.45 ? 'rgba(42,42,42,0.35)' : 'rgba(210,210,210,0.25)';
    hx.fillRect(x, y, 2, 2);
  }

  // Sobel height -> tangent-space normalMap for razor-sharp terminator shadows!
  const src = hx.getImageData(0, 0, S, S).data;
  const nCv = document.createElement('canvas'); nCv.width = nCv.height = S;
  const nx = nCv.getContext('2d');
  const img = nx.createImageData(S, S), nd = img.data;
  const samp = (x, y) => src[(((y + S) % S) * S + ((x + S) % S)) * 4] / 255;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const dx = (samp(x + 1, y) - samp(x - 1, y)) * 3.8;
      const dy = (samp(x, y + 1) - samp(x, y - 1)) * 3.8;
      const l = Math.hypot(dx, dy, 1.0);
      const k = (y * S + x) * 4;
      nd[k] = Math.round(((-dx / l) * 0.5 + 0.5) * 255);
      nd[k + 1] = Math.round(((-dy / l) * 0.5 + 0.5) * 255);
      nd[k + 2] = Math.round(((1.0 / l) * 0.5 + 0.5) * 255);
      nd[k + 3] = 255;
    }
  }
  nx.putImageData(img, 0, 0);

  const map = new THREE.CanvasTexture(cCv); map.encoding = THREE.sRGBEncoding;
  const normalMap = new THREE.CanvasTexture(nCv);
  map.wrapS = map.wrapT = normalMap.wrapS = normalMap.wrapT = THREE.RepeatWrapping;
  return { map, normalMap };
}

function createCrateredAsteroidGeo(radius = 1.0, detail = 3, seed = 707) {
  const rnd = _astRnd(seed);
  const geo = new THREE.IcosahedronGeometry(radius, detail);
  const p = geo.attributes.position;
  // Deterministic 3D crater basins distributed around the asteroid sphere
  const craters = [];
  for (let c = 0; c < 14; c++) {
    const th = rnd() * Math.PI * 2;
    const ph = Math.acos(2 * rnd() - 1);
    craters.push({
      nx: Math.sin(ph) * Math.cos(th),
      ny: Math.cos(ph),
      nz: Math.sin(ph) * Math.sin(th),
      r: 0.22 + rnd() * 0.34,
      d: 0.08 + rnd() * 0.14
    });
  }
  const ox = rnd() * 10, oy = rnd() * 10, oz = rnd() * 10;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const len = Math.hypot(x, y, z) || 1;
    const nx = x / len, ny = y / len, nz = z / len;
    // Organic lumpy potato shape (irregular stony asteroid)
    let h = 1.0
      + Math.sin(nx * 2.6 + ox) * Math.cos(ny * 2.2 + oy) * 0.11
      + Math.sin(nz * 5.2 + ox) * Math.sin(nx * 4.8 + oz) * 0.055
      + Math.cos(ny * 9.5 + oy) * Math.sin(nz * 8.4 + ox) * 0.025;
    // Carve real concave impact basins with subtle raised rims
    for (let c = 0; c < craters.length; c++) {
      const cr = craters[c];
      const dist = Math.hypot(nx - cr.nx, ny - cr.ny, nz - cr.nz) / cr.r;
      if (dist < 1.0) {
        h -= (1.0 - dist * dist) * cr.d;
      } else if (dist < 1.32) {
        const u = (dist - 1.0) / 0.32;
        h += Math.sin(u * Math.PI) * cr.d * 0.28;
      }
    }
    const rFinal = radius * Math.max(0.62, h);
    p.setXYZ(i, nx * rFinal, ny * rFinal, nz * rFinal);
  }
  geo.computeVertexNormals();
  return geo;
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
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 64;
  const c = cv.getContext('2d');
  c.fillStyle = 'rgba(6, 12, 18, 0.92)'; c.fillRect(0, 0, 512, 64);
  c.strokeStyle = accent; c.lineWidth = 4; c.strokeRect(3, 3, 506, 58);
  c.fillStyle = '#edf4f8'; c.font = 'bold 28px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, 256, 33, 480);
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding;
  return new THREE.Mesh(new THREE.PlaneGeometry(1.56, 0.22), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
}

// Starry cosmic midnight fabric texture for Muque's jacket & flared pleated skirt
function makeCosmicDressTex() {
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const c = cv.getContext('2d');
  c.fillStyle = '#070914'; c.fillRect(0, 0, S, S);
  // Subtle deep indigo-cobalt cosmic nebula wisps
  for (let i = 0; i < 22; i++) {
    const x = Math.random() * S, y = Math.random() * S, r = 55 + Math.random() * 110;
    const g = c.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, i % 3 === 0 ? 'rgba(42,92,255,0.28)' : 'rgba(22,48,148,0.24)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Sparkling electric-blue & crisp white stars woven across the dress
  for (let i = 0; i < 240; i++) {
    const x = Math.random() * S, y = Math.random() * S;
    const big = Math.random() > 0.90;
    const r = big ? 2.4 + Math.random() * 2.2 : 0.7 + Math.random() * 1.1;
    c.fillStyle = Math.random() > 0.3 ? 'rgba(110,185,255,0.95)' : 'rgba(235,245,255,0.95)';
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    if (big) {
      c.strokeStyle = 'rgba(120,195,255,0.75)'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(x - r * 3.2, y); c.lineTo(x + r * 3.2, y); c.moveTo(x, y - r * 3.2); c.lineTo(x, y + r * 3.2); c.stroke();
    }
  }
  // Delicate dark lace trim near bottom skirt hem
  c.fillStyle = 'rgba(18,22,36,0.92)'; c.fillRect(0, S - 36, S, 36);
  c.strokeStyle = 'rgba(92,145,255,0.42)'; c.lineWidth = 2;
  for (let x = 0; x < S; x += 22) { c.beginPath(); c.arc(x + 11, S - 18, 9, 0, Math.PI, true); c.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// High-res anime-styled face plate for Muque (pale porcelain skin, glowing blue eyes, tiny cross mark under right eye!)
function makeMuqueFaceTex() {
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const c = cv.getContext('2d');
  c.fillStyle = '#eee6ea'; c.fillRect(0, 0, S, S);
  // Soft cool lavender blush contour along cheeks & chin
  const g = c.createRadialGradient(S / 2, S * 0.56, 20, S / 2, S * 0.52, S * 0.55);
  g.addColorStop(0, 'rgba(255,248,252,0.2)'); g.addColorStop(1, 'rgba(165,168,204,0.34)');
  c.fillStyle = g; c.fillRect(0, 0, S, S);
  // Sharp dark lashes + luminous electric-blue eyes
  [-1, 1].forEach(side => {
    const cx = S / 2 + side * 44, cy = 128;
    // Upper lash arc
    c.strokeStyle = '#181926'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx - 26, cy - 6); c.quadraticCurveTo(cx, cy - 22, cx + 26, cy - 6); c.stroke();
    // Iris gradient (electric cobalt -> bright cyan)
    const eg = c.createRadialGradient(cx, cy + 2, 2, cx, cy + 2, 18);
    eg.addColorStop(0, '#c8f0ff'); eg.addColorStop(0.45, '#3b7cff'); eg.addColorStop(1, '#122064');
    c.fillStyle = eg; c.beginPath(); c.ellipse(cx, cy + 2, 17, 13, 0, 0, Math.PI * 2); c.fill();
    // Crisp white specular glint
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(cx - 5, cy - 3, 3.8, 0, Math.PI * 2); c.fill();
    // Delicate silver-white brows
    c.strokeStyle = '#8b92a8'; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(cx - 24, cy - 26); c.quadraticCurveTo(cx, cy - 31, cx + 24, cy - 23); c.stroke();
  });
  // Signature tiny dark gothic cross mark beneath her right eye
  const mx = S / 2 - 48, my = 158;
  c.strokeStyle = '#1a1e30'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(mx, my - 8); c.lineTo(mx, my + 8); c.moveTo(mx - 6, my - 2); c.lineTo(mx + 6, my - 2); c.stroke();
  // Subtle nose shadow & calm composed lips
  c.fillStyle = 'rgba(130,122,144,0.45)'; c.beginPath(); c.moveTo(S / 2, 152); c.lineTo(S / 2 - 4, 168); c.lineTo(S / 2 + 2, 168); c.fill();
  c.strokeStyle = '#9a7886'; c.lineWidth = 2.8; c.lineCap = 'round';
  c.beginPath(); c.moveTo(S / 2 - 14, 192); c.quadraticCurveTo(S / 2, 196, S / 2 + 14, 192); c.stroke();
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; return t;
}

// 3D figure of Muque — cosmic gothic queen (white bob hair, blue-cross crown, starry black/crimson coat, gold buttons!)
function buildMuqueFigure() {
  const grp = new THREE.Group();
  const cosmicTex = makeCosmicDressTex();
  const faceTex = makeMuqueFaceTex();

  const dressMat = new THREE.MeshStandardMaterial({ map: cosmicTex, roughness: 0.44, metalness: 0.22, side: THREE.DoubleSide });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0x720a18, roughness: 0.72, metalness: 0.08, side: THREE.DoubleSide });
  const gloveMat = new THREE.MeshStandardMaterial({ color: 0x0d0f16, roughness: 0.56, metalness: 0.22 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xdcb056, roughness: 0.28, metalness: 0.88 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdfd3d9, roughness: 0.72, metalness: 0.02 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0xd2dbf0, emissive: 0x3852a8, emissiveIntensity: 0.08, roughness: 0.50, metalness: 0.12 });
  const crownMat = new THREE.MeshStandardMaterial({ color: 0x161926, roughness: 0.34, metalness: 0.78 });
  const crossBlue = new THREE.MeshBasicMaterial({ color: 0x3f96ff });

  // Thigh-high dark stockings / boots + subtle porcelain thigh band above
  [-0.145, 0.145].forEach(lx => {
    const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.064, 0.84, 12), gloveMat);
    boot.position.set(lx, 0.42, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.090, 0.22, 12), skinMat);
    thigh.position.set(lx, 0.94, 0);
    grp.add(boot, thigh);
  });

  // Clean flared starry cosmic bell skirt + rich deep crimson-red inner lining (no poking cone spikes!)
  const skirtOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.76, 0.76, 32, 1, true), dressMat);
  skirtOuter.position.set(0, 1.04, 0);
  const skirtInner = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.73, 0.74, 32, 1, true), crimsonMat);
  skirtInner.position.set(0, 1.02, 0);
  grp.add(skirtOuter, skirtInner);

  // Fitted dark cosmic bodice + crimson-trimmed high-collar bolero jacket + double gold buttons!
  const torso = new THREE.Group();
  torso.position.set(0, 1.54, 0);
  const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.19, 0.34, 16), gloveMat);
  waist.position.y = -0.10;
  const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.23, 0.34, 16), dressMat);
  jacket.position.y = 0.18;
  const trimBot = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.015, 6, 24), crimsonMat);
  trimBot.rotation.x = Math.PI / 2; trimBot.position.y = 0.02;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.135, 0.14, 12), gloveMat);
  collar.position.y = 0.39;
  torso.add(waist, jacket, trimBot, collar);
  [-0.095, 0.095].forEach(bx => {
    for (let r = 0; r < 4; r++) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), goldMat);
      btn.position.set(bx, 0.07 + r * 0.082, 0.252);
      torso.add(btn);
    }
  });
  grp.add(torso);

  // Sculpted head + crisp forward-facing anime face (+Z!) + silver-white bob hair + blue-cross gothic crown!
  const head = new THREE.Group();
  head.position.set(0, 2.15, 0);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.070, 0.080, 0.16, 10), skinMat);
  neck.position.y = -0.22;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.212, 24, 20), skinMat);
  skull.scale.set(0.95, 1.04, 0.96);
  // Three.js SphereGeometry centers phi=PI/2 right on +Z! Keep rotation.y = 0 so eyes face straight forward!
  const faceShell = new THREE.Mesh(
    new THREE.SphereGeometry(0.216, 20, 18, Math.PI * 0.26, Math.PI * 0.48, Math.PI * 0.24, Math.PI * 0.52),
    new THREE.MeshBasicMaterial({ map: faceTex, transparent: true })
  );
  faceShell.scale.set(0.95, 1.04, 0.96);

  // Short luminous silver-white bob hair (rounded dome + back bob cleanly on -Z + soft tapered side locks!)
  const hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.236, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.50), hairMat);
  hairTop.position.set(0, 0.055, -0.045);
  const hairBack = new THREE.Mesh(new THREE.CylinderGeometry(0.232, 0.275, 0.34, 18, 1, false, Math.PI * 0.62, Math.PI * 0.76), hairMat);
  hairBack.position.set(0, -0.06, -0.02); // theta=0 is +Z, so thetaStart=0.62PI..1.38PI already wraps the BACK (-Z)!
  [-1, 1].forEach(side => {
    const lock = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.032, 0.34, 10), hairMat);
    lock.position.set(side * 0.195, -0.05, 0.04);
    lock.rotation.set(0.06, 0, side * 0.08);
    const bang = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.012, 0.14, 8), hairMat);
    bang.position.set(side * 0.095, 0.14, 0.185);
    bang.rotation.set(0.28, 0, side * 0.25);
    head.add(lock, bang);
  });

  // Dark Gothic-Cosmic Crown + 5 Crisp Glowing Electric-Blue Crosses!
  const crownBase = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.022, 8, 22), crownMat);
  crownBase.rotation.x = Math.PI / 2; crownBase.position.set(0, 0.228, -0.01);
  head.add(crownBase);
  for (let k = 0; k < 5; k++) {
    const a = -0.95 + k * 0.475;
    const px = Math.sin(a) * 0.175, pz = Math.cos(a) * 0.175 - 0.01;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.10, 4), crownMat);
    spike.position.set(px, 0.275, pz);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.088, 0.015), crossBlue);
    crossV.position.set(px, 0.348, pz);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.015, 0.015), crossBlue);
    crossH.position.set(px, 0.360, pz);
    head.add(spike, crossV, crossH);
  }
  const crownGlow = makeGlowSprite('rgba(64,148,255,0.28)', 0.42);
  crownGlow.position.set(0, 0.36, 0.04);
  head.add(neck, skull, faceShell, hairTop, hairBack, crownGlow);
  grp.add(head);

  // Seamless puffed cosmic bolero sleeves + connected inner arm + slender gloved forearms!
  const makeArm = (side) => {
    const aGrp = new THREE.Group();
    aGrp.position.set(side * 0.32, 1.80, 0);
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), dressMat);
    puff.scale.set(0.95, 1.22, 0.95); puff.position.set(0, -0.06, 0);
    const bridgeArm = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.34, 10), dressMat);
    bridgeArm.position.set(0, -0.22, 0);
    const cuff = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), dressMat);
    cuff.position.set(0, -0.34, 0);
    const redCuff = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.012, 6, 14), crimsonMat);
    redCuff.rotation.x = Math.PI / 2; redCuff.position.set(0, -0.40, 0);
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.30, 10), gloveMat);
    forearm.position.set(0, -0.52, 0);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.046, 8, 8), gloveMat);
    hand.position.set(0, -0.68, 0.02);
    aGrp.add(puff, bridgeArm, cuff, redCuff, forearm, hand);
    return aGrp;
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);
  grp.add(armL, armR);

  // Note: keep torso.position.y base compatible with existing breathing sway (`1.54 + sin(...) * 0.015`)
  return { grp, torso, head, armL, armR };
}

// Heavily crashed, torn-apart RV-04 wreck in an impact crater — ONLY the cockpit survived thanks to Kael's secret shield dome!
function buildWreckedRV04() {
  const grp = new THREE.Group();
  const hullMaps = makeHullMaps([52, 46, 44], 0.72);
  const bodyMat = new THREE.MeshStandardMaterial({ map: hullMaps.map, bumpMap: hullMaps.bumpMap, color: 0x3a322f, roughness: 0.92, metalness: 0.36 });
  const scorchMaps = makeRockMaps('rust');
  const scorchMat = new THREE.MeshStandardMaterial({ map: scorchMaps.map, bumpMap: scorchMaps.bumpMap, bumpScale: 0.35, color: 0x261f1d, roughness: 0.96, metalness: 0.14 });
  const darkMat = new THREE.MeshStandardMaterial({ map: hullMaps.map, bumpMap: hullMaps.bumpMap, color: 0x1a1d22, roughness: 0.88, metalness: 0.45 });

  // Jagged scorched impact crater mound ring (real displaced basalt chunks, zero smooth donut!)
  const rimGeo = new THREE.DodecahedronGeometry(1, 1);
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2;
    const r = 4.2 + (k % 3) * 0.55;
    const rk = new THREE.Mesh(rimGeo, scorchMat);
    const sx = 1.6 + (k % 2) * 0.9;
    rk.scale.set(sx, 0.55 + (k % 3) * 0.25, 1.35 + (k % 2) * 0.5);
    rk.position.set(Math.cos(a) * r * 1.15, -0.58, Math.sin(a) * r * 0.92);
    rk.rotation.set(k * 0.7, a, k * 0.4);
    grp.add(rk);
  }

  // Main crashed fuselage buried nose-down, snapped open at the tail!
  const wreckBody = new THREE.Group();
  const frontPod = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.75, 2.7), bodyMat);
  frontPod.position.set(0, 0.3, 0.8);
  const tornRear = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.45, 2.0), scorchMat);
  tornRear.position.set(-0.35, 0.65, -1.65); tornRear.rotation.set(-0.32, 0.28, -0.18);
  const nose = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.15, 1.1), scorchMat);
  nose.position.set(0, -0.15, 2.35); nose.rotation.x = 0.35;
  // Bent twisted starboard wing still hanging on
  const wingR = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.28, 2.1), bodyMat);
  wingR.position.set(2.1, 0.1, -0.2); wingR.rotation.set(0.22, -0.35, -0.58);
  // Broken thruster bell skewed off rear
  const thr = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.68, 1.1, 10), darkMat);
  thr.rotation.set(Math.PI / 2 + 0.35, 0.4, 0.2); thr.position.set(0.55, 0.55, -2.55);
  // Shattered dark cockpit glass
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.62, 0.12), new THREE.MeshBasicMaterial({ color: 0x16222c, transparent: true, opacity: 0.78 }));
  glass.position.set(0, 0.58, 2.14);
  // Bent snapped radio antenna mast
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 2.1, 6), darkMat);
  mast.position.set(-0.9, 1.55, 0.1); mast.rotation.z = 0.65;
  wreckBody.add(frontPod, tornRear, nose, wingR, thr, glass, mast);

  // SECRET COCKPIT SURVIVAL SHIELD BUBBLE — still weakly shimmering around Kael's cockpit pod!
  const shieldMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `varying vec3 vN; varying vec3 vV; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `
      uniform float uTime; varying vec3 vN; varying vec3 vV;
      void main() {
        float rim = pow(max(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0), 2.2);
        float flick = 0.58 + 0.42 * sin(uTime * 11.0) * sin(uTime * 3.7);
        vec3 col = mix(vec3(0.22, 0.85, 1.0), vec3(0.55, 1.0, 0.92), rim);
        gl_FragColor = vec4(col * (0.28 + rim * 1.4) * flick, (0.14 + rim * 0.68) * flick);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
  });
  const secretShield = new THREE.Mesh(new THREE.SphereGeometry(2.35, 24, 18), shieldMat);
  secretShield.position.set(0, 0.42, 0.95);
  wreckBody.add(secretShield);
  const shieldLight = new THREE.PointLight(0x52e0ff, 1.15, 11);
  shieldLight.position.set(0, 1.1, 1.2);
  wreckBody.add(shieldLight);

  wreckBody.rotation.set(0.38, 0.52, -0.44);
  grp.add(wreckBody);

  // Snapped-off PORT WING & scattered hull debris lying meters away in the dust!
  const snappedWing = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.26, 2.3), bodyMat);
  snappedWing.position.set(-4.6, -0.35, 2.4); snappedWing.rotation.set(-0.24, 0.92, 0.42);
  const chunk1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 1.4), scorchMat);
  chunk1.position.set(3.8, -0.3, 2.9); chunk1.rotation.set(0.3, 0.7, -0.5);
  const chunk2 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.45, 0.9), darkMat);
  chunk2.position.set(-2.9, -0.45, -3.4); chunk2.rotation.set(-0.4, 1.2, 0.3);
  grp.add(snappedWing, chunk1, chunk2);

  // Weak glowing ember fire + rising black soot smoke plume from the torn rear engine!
  const emberSp = makeGlowSprite('rgba(255,112,32,0.86)', 3.6);
  emberSp.position.set(-0.4, 1.15, -1.6);
  const emberLight = new THREE.PointLight(0xff7824, 1.4, 12);
  emberLight.position.set(-0.4, 1.4, -1.5);
  grp.add(emberSp, emberLight);

  const sootTex = makeSmokeTex([32, 28, 30]);
  const sootPlumes = [];
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sootTex, transparent: true, depthWrite: false, opacity: 0.48 }));
    sp.position.set(-0.4 + (Math.random() - 0.5) * 1.4, 1.2 + i * 1.35, -1.6 + (Math.random() - 0.5) * 1.4);
    const s = 2.6 + i * 0.85; sp.scale.set(s, s, 1);
    grp.add(sp); sootPlumes.push({ sp, spd: 0.9 + Math.random() * 0.6 });
  }

  grp.userData.updateWreck = (t) => {
    shieldMat.uniforms.uTime.value = t;
    emberLight.intensity = 0.9 + Math.sin(t * 14) * 0.45;
    shieldLight.intensity = 0.75 + 0.4 * Math.sin(t * 7.5);
    sootPlumes.forEach(p => {
      p.sp.position.y += p.spd * 0.016;
      if (p.sp.position.y > 9.5) p.sp.position.y = 1.0;
    });
  };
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

// ---------- SCENE 1: Muque's Outpost Interior (Act I — Darker Stealth Steel + Sliding Airlock Exit) ----------
export function buildOutpostScene(quality = 'high') {
  const grp = new THREE.Group();
  const wallMaps = makeHullMaps([24, 27, 32], 0.42);
  const grateMaps = makeDeckGrateMaps(4, 3);
  const wallMat = new THREE.MeshStandardMaterial({ map: wallMaps.map, bumpMap: wallMaps.bumpMap, color: 0x626a74, roughness: 0.72, metalness: 0.46 });
  const floorMat = new THREE.MeshStandardMaterial({ map: grateMaps.map, bumpMap: grateMaps.bumpMap, color: 0x525a64, roughness: 0.68, metalness: 0.42 });
  const ribMat = new THREE.MeshStandardMaterial({ color: 0x0e1217, roughness: 0.56, metalness: 0.62 });
  const cyanMat = new THREE.MeshBasicMaterial({ color: 0x3ecfb4 });

  // Moody warm interior outpost lighting + dim cool starlight from M64
  const amb = new THREE.AmbientLight(0x3a485a, 0.36);
  const deskLamp = new THREE.PointLight(0xffa95c, 1.9, 15);
  deskLamp.position.set(-2.3, 1.4, -2.0);
  const ceilGlow = new THREE.PointLight(0x4b8eb5, 0.45, 13);
  ceilGlow.position.set(0, 3.0, -1.2);
  grp.add(amb, deskLamp, ceilGlow);

  // Dark grated floor, armored walls & ceiling ribs
  const floor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.2, 8), floorMat);
  floor.position.set(0, -0.1, -1.2);
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.25, 8.2), ribMat);
  ceil.position.set(0, 3.4, -1.2);
  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.6, 8), wallMat);
  sideL.position.set(-4.6, 1.7, -1.2);
  const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.6, 8), wallMat);
  sideR.position.set(4.6, 1.7, -1.2);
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

  // Detailed listening workstation + dual screen + keyboard + wall server rack + overhead beams!
  const termTex = makeOutpostTerminalTex();
  const rackTex = makeServerRackTex();
  const padTex = makeControllerPadTex();
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 1.25), ribMat);
  desk.position.set(-2.9, 0.95, -3.5);
  const deskLegL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.92, 1.0), ribMat); deskLegL.position.set(-3.9, 0.46, -3.5);
  const deskLegR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.92, 1.0), ribMat); deskLegR.position.set(-1.9, 0.46, -3.5);
  const mon = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.80, 0.10), ribMat);
  mon.position.set(-2.95, 1.48, -3.88); mon.rotation.y = 0.28;
  const monGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.68), new THREE.MeshBasicMaterial({ map: termTex }));
  monGlow.position.set(-2.92, 1.48, -3.82); monGlow.rotation.y = 0.28;
  const kbPad = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.34), new THREE.MeshBasicMaterial({ map: padTex }));
  kbPad.position.set(-2.85, 1.03, -3.26); kbPad.rotation.set(-Math.PI / 2 + 0.14, 0, 0.28);
  // Left-wall blade server / power distribution cabinet with blinking LEDs
  const serverCab = new THREE.Mesh(new THREE.BoxGeometry(0.58, 2.7, 1.45), ribMat);
  serverCab.position.set(-4.28, 1.35, -1.65);
  const serverFace = new THREE.Mesh(new THREE.PlaneGeometry(1.28, 2.52), new THREE.MeshBasicMaterial({ map: rackTex }));
  serverFace.position.set(-3.98, 1.35, -1.65); serverFace.rotation.y = Math.PI / 2;
  // Overhead steel cross-beams for realistic industrial depth
  [-3.2, -1.0, 1.2].forEach(bz => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.22, 0.26), ribMat);
    beam.position.set(0, 3.24, bz);
    grp.add(beam);
  });
  // Recovery cot rail edge subtly visible near player's spawn corner
  const cotBase = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.42, 0.95), ribMat);
  cotBase.position.set(2.2, 0.21, 0.45);
  const cotPad = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.12, 0.85), new THREE.MeshStandardMaterial({ color: 0x262932, roughness: 0.88 }));
  cotPad.position.set(2.2, 0.48, 0.45);
  grp.add(desk, deskLegL, deskLegR, mon, monGlow, kbPad, serverCab, serverFace, cotBase, cotPad);

  // Clickable objects inside the Outpost (terminal & exit door!)
  const outClickables = [];
  const makeOutHit = (w, h, d, x, y, z, id, tip) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    m.position.set(x, y, z); m.userData = { stationId: id, tip };
    grp.add(m); outClickables.push(m);
  };
  makeOutHit(1.8, 1.1, 0.9, -2.95, 1.38, -3.55, 'out_terminal', 'LISTENING TERMINAL · Telemetry');
  makeOutHit(0.7, 2.7, 1.5, -4.1, 1.35, -1.65, 'out_server', 'OUTPOST SERVER RACK · Hab Power');
  makeOutHit(0.95, 2.8, 2.1, 4.35, 1.4, -2.15, 'out_door', 'EAST AIRLOCK · Step Outside to M64');

  // Heavy sliding airlock exit door on the RIGHT bulkhead (Muque walks out here!)
  const outDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.85, 1.85), ribMat);
  outDoorFrame.position.set(4.42, 1.42, -2.15);
  const outDoor = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.65, 1.56), wallMat);
  outDoor.position.set(4.36, 1.33, -2.15);
  const outDoorBtn = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.20, 0.12), cyanMat);
  outDoorBtn.position.set(4.24, 1.42, -1.08);
  const outDoorGlow = new THREE.PointLight(0x3ecfb4, 0.55, 6);
  outDoorGlow.position.set(3.9, 2.35, -2.15);
  // Subtle dark hallway backdrop behind the sliding door
  const outHall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.8, 1.8), new THREE.MeshBasicMaterial({ color: 0x05070c }));
  outHall.position.set(4.65, 1.4, -2.15);
  grp.add(outHall, outDoorFrame, outDoor, outDoorBtn, outDoorGlow);

  // Outside planet landscape + wrecked RV-04 + amber flare + smoke!
  grp.add(buildPlanetGround(220, -1.1, -60));
  const wreck = buildWreckedRV04();
  wreck.position.set(-6.5, 0.2, -23);
  grp.add(wreck);

  const flareLight = new THREE.PointLight(0xff8e38, 3.0, 42);
  flareLight.position.set(-4.2, 0.2, -19);
  const flareSp = makeGlowSprite('rgba(255,148,58,0.88)', 4.5);
  flareSp.position.set(-4.2, -0.3, -19);
  grp.add(flareLight, flareSp);

  const smokeTex = makeSmokeTex([100, 92, 108]);
  const smokes = [];
  for (let i = 0; i < 12; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0.22 }));
    sp.position.set(-6.5 + (Math.random() - 0.5) * 4.5, 0.5 + i * 0.7, -23 + (Math.random() - 0.5) * 2.5);
    const s = 3.2 + Math.random() * 3.8; sp.scale.set(s, s * 0.8, 1);
    grp.add(sp);
    smokes.push({ sp, spd: 0.9 + Math.random() * 0.7 });
  }

  // High-detail deterministic P2 (Muque) standing inside near the viewport
  let muque = buildP2Character(quality);
  muque.root.scale.setScalar(1.18);
  muque.root.position.set(1.05, 0, -2.9);
  muque.root.rotation.y = -0.32;
  muque.setTorchVisible(false);
  grp.add(muque.root);

  // Glowing Violet Recovery Vial — held physically in Muque's outstretched gloved hand until P1 grabs it!
  const vial = new THREE.Group();
  const glassMat = new THREE.MeshStandardMaterial({ color: 0xd9b8ff, transparent: true, opacity: 0.44, roughness: 0.1, metalness: 0.2 });
  const liqMat = new THREE.MeshBasicMaterial({ color: 0xb15eff });
  const flask = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.084, 0.22, 18), glassMat);
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.070, 0.16, 16), liqMat);
  liquid.position.y = -0.02;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.050, 0.052, 14), new THREE.MeshStandardMaterial({ color: 0x3b2c4c, metalness: 0.7, roughness: 0.35 }));
  cap.position.y = 0.132;
  const vialGlow = makeGlowSprite('rgba(178,88,255,0.88)', 0.48);
  const vialLight = new THREE.PointLight(0xb258ff, 0.95, 3.6);
  vial.add(flask, liquid, cap, vialGlow, vialLight);
  vial.visible = false;
  grp.add(vial);

  let muqueState = 'stay'; // stay | leaving | gone
  let doorOpenGoal = 0, doorSlide = 0, stepAccum = 0, vialHeldByMuque = false, vialTaken = false;
  const _handPos = new THREE.Vector3();
  return {
    grp, vial, clickables: outClickables,
    showVial(show) {
      vialHeldByMuque = Boolean(show) && !vialTaken;
      vial.visible = vialHeldByMuque;
    },
    grabVial() {
      // Immediately removes the vial from Muque's hand so P1's viewmodel vial is the ONLY drink visible!
      vialTaken = true;
      vialHeldByMuque = false;
      vial.visible = false;
    },
    startDrink() {
      vialTaken = true;
      vialHeldByMuque = false;
      vial.visible = false;
    },
    setCharQuality(q) {
      const pos = muque.root.position.clone(), ry = muque.root.rotation.y, vis = muque.root.visible;
      grp.remove(muque.root);
      muque = buildP2Character(q);
      muque.root.scale.setScalar(1.18);
      muque.root.position.copy(pos); muque.root.rotation.y = ry; muque.root.visible = vis;
      muque.setTorchVisible(false);
      grp.add(muque.root);
    },
    startMuqueExit() {
      muqueState = 'leaving';
      doorOpenGoal = 1;
      stepAccum = 0;
    },
    setDoorOpen(open) { doorOpenGoal = open ? 1 : 0; },
    reset() {
      vialTaken = false; vialHeldByMuque = false;
      muqueState = 'stay'; doorOpenGoal = 0; doorSlide = 0; stepAccum = 0;
      muque.root.visible = true;
      muque.root.position.set(1.05, 0, -2.9);
      muque.root.rotation.y = -0.32;
      muque.setTorchVisible(false);
      outDoor.position.z = -2.15;
      vial.visible = false; vial.rotation.set(0, 0, 0);
      liquid.scale.set(1, 1, 1); vialLight.intensity = 0.95;
    },
    update(dt, t, onStep) {
      flareLight.intensity = 2.6 + Math.sin(t * 14) * 0.7;
      if (wreck.userData.updateWreck) wreck.userData.updateWreck(t);
      smokes.forEach(sm => {
        sm.sp.position.y += sm.spd * dt;
        if (sm.sp.position.y > 10) sm.sp.position.y = 0.4;
      });
      // Smooth sliding outpost exit door
      doorSlide += (doorOpenGoal - doorSlide) * Math.min(1, dt * 2.6);
      outDoor.position.z = -2.15 - doorSlide * 1.48;

      if (muqueState === 'leaving') {
        const dx = 4.25 - muque.root.position.x, dz = -2.15 - muque.root.position.z;
        const dist = Math.hypot(dx, dz);
        muque.root.rotation.y += (Math.atan2(dx, dz) - muque.root.rotation.y) * Math.min(1, dt * 4.5);
        if (dist > 0.18) {
          const sp = Math.min(dist, dt * 1.55);
          muque.root.position.x += (dx / dist) * sp;
          muque.root.position.z += (dz / dist) * sp;
          muque.root.position.y = Math.abs(Math.sin(t * 7.2)) * 0.04;
          muque.update(dt, t, { sprinting: true, speaking: false, showTorch: false });
          stepAccum += dt;
          if (stepAccum > 0.48) { stepAccum = 0; if (onStep) onStep('metal'); }
        } else {
          muque.root.visible = false;
          muqueState = 'gone';
          doorOpenGoal = 0;
        }
      } else if (muqueState === 'stay') {
        muque.root.position.y = 0;
        muque.update(dt, t, { sprinting: false, speaking: true, showTorch: false });
        if (vialHeldByMuque && !vialTaken) {
          // Muque gently raises her left arm forward, holding the violet drink out to P1!
          muque.armL.rotation.x = -1.16 + Math.sin(t * 1.6) * 0.03;
          muque.armL.rotation.z = -0.18;
          muque.root.updateMatrixWorld(true);
          _handPos.set(0, -0.58, 0.06);
          muque.armL.localToWorld(_handPos);
          grp.worldToLocal(_handPos);
          vial.position.copy(_handPos);
          vial.rotation.set(0.08, t * 0.6, 0);
          vial.visible = true;
          vialLight.intensity = 0.85 + Math.sin(t * 3.8) * 0.16;
        } else {
          vial.visible = false;
        }
      }
    }
  };
}

// Helper: Rounded rectangle shape for sleek engine nacelle housings & vents
function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const hw = w * 0.5, hh = h * 0.5;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh); s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r); s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh); s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r); s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

// Helper: Signature diamond-quilted espresso leather armored pilot chair (ref frame_18!)
function buildArmoredPilotChair(leatherMaps, armorMat, trimMat) {
  const g = new THREE.Group();
  const leatherMat = new THREE.MeshStandardMaterial({
    map: leatherMaps.map, bumpMap: leatherMaps.bumpMap, bumpScale: 0.035,
    color: 0xb89682, roughness: 0.72, metalness: 0.05
  });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.36, 0.68), armorMat);
  base.position.set(0, 0.24, 0);
  const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.62), leatherMat);
  cushion.position.set(0, 0.48, 0.04);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.86, 0.18), leatherMat);
  back.position.set(0, 0.94, -0.22); back.rotation.x = -0.14;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.18), leatherMat);
  head.position.set(0, 1.48, -0.30); head.rotation.x = -0.08;
  const frameBack = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.88, 0.08), trimMat);
  frameBack.position.set(0, 0.94, -0.33); frameBack.rotation.x = -0.14;
  g.add(base, cushion, back, head, frameBack);

  // Angled black armored shoulder wing-guards & padded side armrests
  [-1, 1].forEach(s => {
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.44, 0.30), armorMat);
    guard.position.set(s * 0.36, 1.18, -0.14);
    guard.rotation.set(-0.14, -s * 0.26, -s * 0.10);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.46), leatherMat);
    arm.position.set(s * 0.35, 0.68, 0.06);
    const armSupport = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.34, 0.42), armorMat);
    armSupport.position.set(s * 0.35, 0.48, 0.02);
    g.add(guard, arm, armSupport);
  });
  return g;
}

// Helper: Signature MQ-01 Hex-Armored Interceptor Exterior (matches Demonic Arts ref frames 01/03/05/07/12!)
function buildMQ01Exterior() {
  const ship = new THREE.Group();
  // Consistent world-space UV scales so hexagons stay uniform across nose, wings, and pods!
  const hexHullMaps = makeHexArmorMaps(0.18, 0.18);   // ExtrudeGeometry uses world units
  const hexBoxMaps  = makeHexArmorMaps(1.8, 1.2);     // BoxGeometry uses 0..1 UVs
  const greebMaps   = makeHullGreebleMaps(1.4, 0.8);
  const leatherMaps = makeQuiltedLeatherMaps(1.0, 1.0);

  // Darker stealth obsidian/graphite armor materials!
  const hexMat = new THREE.MeshStandardMaterial({
    map: hexHullMaps.map, bumpMap: hexHullMaps.bumpMap, bumpScale: 0.14,
    roughnessMap: hexHullMaps.roughnessMap, color: 0x454c56, roughness: 0.56, metalness: 0.50
  });
  const wingHexMat = new THREE.MeshStandardMaterial({
    map: hexBoxMaps.map, bumpMap: hexBoxMaps.bumpMap, bumpScale: 0.12,
    roughnessMap: hexBoxMaps.roughnessMap, color: 0x424952, roughness: 0.56, metalness: 0.48
  });
  const greebMat = new THREE.MeshStandardMaterial({
    map: greebMaps.map, bumpMap: greebMaps.bumpMap, bumpScale: 0.15,
    color: 0x3b424c, roughness: 0.60, metalness: 0.46
  });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x0b0e13, roughness: 0.54, metalness: 0.54 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0x444e5a, roughness: 0.34, metalness: 0.72 });
  const cyanMat = new THREE.MeshBasicMaterial({ color: 0x3ee6cc });
  const warmVentMat = new THREE.MeshBasicMaterial({ color: 0xffe4b0 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x7cb8d8, transparent: true, opacity: 0.20,
    roughness: 0.10, metalness: 0.18, depthWrite: false, side: THREE.DoubleSide
  });

  // 1. Sleek tapered fuselage body — rotation.y = -Math.PI/2 so +X nose points FORWARD (+Z)!
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-10.0, 2.2);   // rear lower
  hullShape.lineTo(-4.0, 1.4);    // ventral belly flat
  hullShape.lineTo(5.8, 1.5);     // under nose bay
  hullShape.lineTo(13.6, 2.65);   // sharp wedge prow tip (+Z!)
  hullShape.lineTo(13.4, 3.65);   // upper prow bevel
  hullShape.lineTo(8.2, 5.15);    // canopy brow seat (open above for proud glass cockpit!)
  hullShape.lineTo(3.2, 6.75);    // behind canopy ridge
  hullShape.lineTo(-3.8, 6.85);   // dorsal spine peak
  hullShape.lineTo(-9.8, 5.9);    // rear dorsal taper
  hullShape.closePath();

  const mainHull = new THREE.Mesh(
    new THREE.ExtrudeGeometry(hullShape, { depth: 6.0, bevelEnabled: true, bevelThickness: 0.72, bevelSize: 0.45, bevelSegments: 2 }),
    hexMat
  );
  mainHull.rotation.y = -Math.PI / 2;
  mainHull.position.set(3.0, 0.35, 0);
  ship.add(mainHull);

  // Sloped armored cheek flanks with intricate circuit greeble plating
  [-1, 1].forEach(side => {
    const flank = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.6, 11.8), greebMat);
    flank.position.set(side * 3.72, 3.6, -2.2);
    flank.rotation.z = side * 0.22;
    ship.add(flank);
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 4.4), cyanMat);
    seam.position.set(side * 4.18, 4.7, 0.4);
    ship.add(seam);
  });

  // Signature under-nose chin floodlight / sensor pod (ref frame_01!)
  const chinPod = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.56, 1.5), darkMetal);
  chinPod.position.set(0, 2.1, 11.6);
  const chinLens = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.32, 0.26), warmVentMat);
  chinLens.position.set(0, 2.1, 12.35);
  const chinGlow = makeGlowSprite('rgba(165,220,255,0.62)', 2.4);
  chinGlow.position.set(0, 2.08, 12.8);
  ship.add(chinPod, chinLens, chinGlow);

  // 2. Signature 6-Pane Faceted Armored Canopy Cage sitting PROUD atop the tapered nose!
  const canopy = new THREE.Group();
  canopy.position.set(0, 6.25, 6.85);
  // Tinted glass shell revealing dual pilot chairs & glowing console right inside!
  const frontGlassL = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 4.4), glassMat);
  frontGlassL.position.set(-1.10, 0.02, 1.55); frontGlassL.rotation.set(-0.98, -0.14, 0);
  const frontGlassR = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 4.4), glassMat);
  frontGlassR.position.set(1.10, 0.02, 1.55); frontGlassR.rotation.set(-0.98, 0.14, 0);
  const sideGlassL = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.05), glassMat);
  sideGlassL.position.set(-2.68, 0.05, -0.15); sideGlassL.rotation.set(0, -Math.PI / 2 + 0.36, 0.24);
  const sideGlassR = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.05), glassMat);
  sideGlassR.position.set(2.68, 0.05, -0.15); sideGlassR.rotation.set(0, Math.PI / 2 - 0.36, -0.24);
  canopy.add(frontGlassL, frontGlassR, sideGlassL, sideGlassR);

  // Thick beveled dark canopy struts matching exact frame_01 / frame_07 pattern
  const spineStrut = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.34, 5.1), darkMetal);
  spineStrut.position.set(0, 0.06, 1.58); spineStrut.rotation.x = 0.59;
  const crossBar = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.28, 0.28), darkMetal);
  crossBar.position.set(0, 0.22, 1.48);
  const upperRim = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.34, 0.36), darkMetal);
  upperRim.position.set(0, 1.38, -0.28);
  canopy.add(spineStrut, crossBar, upperRim);
  [-1, 1].forEach(s => {
    const sideStrut = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 5.4), darkMetal);
    sideStrut.position.set(s * 2.18, 0.02, 1.28);
    sideStrut.rotation.set(0.58, s * 0.24, 0);
    const cheekRib = new THREE.Mesh(new THREE.BoxGeometry(0.30, 2.5, 0.34), darkMetal);
    cheekRib.position.set(s * 2.75, -0.02, 0.25);
    cheekRib.rotation.set(0.46, 0, s * 0.28);
    canopy.add(sideStrut, cheekRib);
  });

  // Visible cockpit interior seats & glowing cyan instrument bar inside the glass!
  [-1.02, 1.02].forEach(sx => {
    const miniChair = buildArmoredPilotChair(leatherMaps, darkMetal, chromeMat);
    miniChair.scale.setScalar(0.95);
    miniChair.position.set(sx, -1.25, -0.75);
    canopy.add(miniChair);
  });
  const miniDash = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.16, 0.42), cyanMat);
  miniDash.position.set(0, -0.62, 1.25);
  const miniLight = new THREE.PointLight(0x52d8f0, 1.4, 8);
  miniLight.position.set(0, -0.1, 0.4);
  canopy.add(miniDash, miniLight);
  ship.add(canopy);

  // 3. Dorsal Glowing Capacitor Core Bay (ref frame_07 / frame_12!)
  const dorsalBay = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.44, 6.2), greebMat);
  dorsalBay.position.set(0, 7.22, -0.5);
  ship.add(dorsalBay);
  [[-1.35, 0.8], [1.35, 0.8], [-1.35, -1.7], [1.35, -1.7]].forEach(([dx, dz]) => {
    const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.62, 0.36, 16), chromeMat);
    dome.position.set(dx, 7.52, dz);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.42, 12), cyanMat);
    core.position.set(dx, 7.53, dz);
    ship.add(dome, core);
  });
  [-0.55, 0, 0.55].forEach(rx => {
    const rod = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.20, 3.6), cyanMat);
    rod.position.set(rx, 7.53, -0.45);
    ship.add(rod);
  });
  const dorsalGlow = makeGlowSprite('rgba(80,235,220,0.42)', 5.6);
  dorsalGlow.position.set(0, 7.85, -0.6);
  ship.add(dorsalGlow);
  // Dual angled rear dorsal stabilizer fins
  [-1.95, 1.95].forEach(fx => {
    const finShape = new THREE.Shape();
    finShape.moveTo(0, 0); finShape.lineTo(4.4, 0); finShape.lineTo(0.8, 1.95); finShape.lineTo(-0.4, 0.8); finShape.closePath();
    const fin = new THREE.Mesh(new THREE.ExtrudeGeometry(finShape, { depth: 0.28, bevelEnabled: false }), darkMetal);
    fin.rotation.y = Math.PI / 2;
    fin.position.set(fx - 0.14, 7.0, -5.2);
    ship.add(fin);
  });

  // 4. Signature Double-Arch Swept Gull-Wings + Twin Engine Nacelles + 5-Bar Cyan Intakes + Twin Cannons!
  [-1, 1].forEach(side => {
    const uWing = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.82, 7.2), wingHexMat);
    uWing.position.set(side * 6.8, 7.1, -2.8);
    uWing.rotation.z = side * 0.12;
    uWing.rotation.y = -side * 0.18;
    ship.add(uWing);

    const lWing = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.56, 4.6), wingHexMat);
    lWing.position.set(side * 6.6, 2.35, -3.2);
    lWing.rotation.z = side * 0.34;
    lWing.rotation.y = -side * 0.10;
    ship.add(lWing);

    const podGroup = new THREE.Group();
    podGroup.position.set(side * 11.4, 6.4, -3.6);
    const podShape = roundedRectShape(6.2, 3.6, 1.15);
    const podBody = new THREE.Mesh(
      new THREE.ExtrudeGeometry(podShape, { depth: 10.6, bevelEnabled: true, bevelThickness: 0.48, bevelSize: 0.36, bevelSegments: 2 }),
      hexMat
    );
    podBody.position.z = -5.3;
    podGroup.add(podBody);

    const podPlate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.1, 7.4), greebMat);
    podPlate.position.set(side * 3.35, 0, -0.2);
    podGroup.add(podPlate);

    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0, 0); bladeShape.lineTo(6.2, 0); bladeShape.lineTo(1.2, 1.75); bladeShape.lineTo(-0.3, 0.7); bladeShape.closePath();
    const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(bladeShape, { depth: 0.24, bevelEnabled: false }), darkMetal);
    blade.rotation.y = Math.PI / 2;
    blade.position.set(side * 0.2 - 0.12, 2.05, -2.6);
    podGroup.add(blade);

    for (let v = 0; v < 6; v++) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 0.48), warmVentMat);
      strip.position.set(-side * 1.1, 2.15, 2.4 - v * 1.05);
      podGroup.add(strip);
    }

    const mouth = new THREE.Mesh(new THREE.BoxGeometry(5.1, 2.65, 0.55), darkMetal);
    mouth.position.set(0, 0, 5.45);
    podGroup.add(mouth);
    for (let b = 0; b < 5; b++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.22, 0.24), cyanMat);
      bar.position.set(0, -0.84 + b * 0.42, 5.68);
      podGroup.add(bar);
    }
    const intakeGlow = makeGlowSprite('rgba(64,230,210,0.68)', 5.2);
    intakeGlow.position.set(0, 0, 6.2);
    podGroup.add(intakeGlow);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.95, 1.8, 16), chromeMat);
    collar.rotation.x = Math.PI / 2; collar.position.set(0, 0, -6.2);
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.75, 2.6, 12), darkMetal);
    nozzle.rotation.x = Math.PI / 2; nozzle.position.set(0, 0, -8.1);
    const exhGlow = makeGlowSprite('rgba(76,216,245,0.78)', 6.2);
    exhGlow.position.set(0, 0, -9.8);
    podGroup.add(collar, nozzle, exhGlow);

    [-0.92, 0.92].forEach(cx => {
      const gunMount = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 2.6), darkMetal);
      gunMount.position.set(cx, -2.55, 2.1);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 3.6, 10), chromeMat);
      barrel.rotation.x = Math.PI / 2; barrel.position.set(cx, -2.58, 4.1);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.85, 10), cyanMat);
      tip.rotation.x = Math.PI / 2; tip.position.set(cx, -2.58, 6.1);
      const tipGlow = makeGlowSprite('rgba(68,235,215,0.62)', 1.65);
      tipGlow.position.set(cx, -2.58, 6.45);
      podGroup.add(gunMount, barrel, tip, tipGlow);
    });

    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.2, 0.85), darkMetal);
    strut.position.set(side * 4.2, 1.1, 2.8); strut.rotation.z = side * 0.14;
    ship.add(podGroup, strut);
  });

  // Glowing open forward boarding ramp inviting Kael into MQ-01!
  const ramp = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, 7.2), darkMetal);
  ramp.position.set(0, 1.05, 12.6); ramp.rotation.x = 0.28;
  const rampLight = new THREE.PointLight(0x52c8e8, 1.8, 18);
  rampLight.position.set(0, 2.2, 16.0);
  const rampGlow = makeGlowSprite('rgba(84,210,235,0.52)', 3.8);
  rampGlow.position.set(0, 1.75, 11.4);
  ship.add(ramp, rampLight, rampGlow);

  return ship;
}

// ---------- SCENE 2: Muque's Upgraded MQ-01 Hex-Armored Interceptor Exterior (Act II Reveal) ----------
export function buildBigShipExteriorScene(quality = 'high') {
  const grp = new THREE.Group();
  const amb = new THREE.AmbientLight(0x6c829e, 0.62);
  const key = new THREE.DirectionalLight(0xfff0d4, 2.1); key.position.set(24, 34, 28);
  const rimL = new THREE.DirectionalLight(0x7cd8ff, 1.15); rimL.position.set(-28, 16, -12);
  const rimR = new THREE.DirectionalLight(0xffb470, 0.72); rimR.position.set(24, 12, -24);
  grp.add(amb, key, rimL, rimR);

  grp.add(buildPlanetGround(280, -0.2, -20));

  // Tiny wrecked RV-04 off to the side so Muque's interceptor looks HUGE & sharp!
  const wreck = buildWreckedRV04();
  wreck.position.set(-23, 0.9, -4);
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
    if (Math.abs(b.position.x) < 18 && b.position.z > -26) b.position.x += 22;
    grp.add(b);
  }

  // MUQUE'S UPGRADED MQ-01 INTERCEPTOR!
  const ship = buildMQ01Exterior();
  grp.add(ship);

  // High-detail deterministic P2 (Muque) standing at the foot of the ramp
  let muque = buildP2Character(quality);
  muque.root.scale.setScalar(1.22);
  muque.root.position.set(2.8, 0, 17.5);
  muque.root.rotation.y = -0.28;
  grp.add(muque.root);
  let mUrgent = false, mTargetX = 2.8, mTargetZ = 17.5, mStepAcc = 0, mArrived = false;

  // Act V Impact Finale FX: distant blast smoke + roaring fire & black smoke surrounding MQ-01!
  const blastFx = new THREE.Group();
  const darkSmokeTex = makeSmokeTex([48, 42, 46]);
  const greySmokeTex = makeSmokeTex([108, 96, 88]);
  const distPlumes = [];
  for (let i = 0; i < 16; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: i % 2 === 0 ? greySmokeTex : darkSmokeTex, transparent: true, depthWrite: false, opacity: 0.48
    }));
    const bx = (i - 7.5) * 9.5 + (Math.random() - 0.5) * 8;
    const by = 1.5 + Math.random() * 14;
    const bz = -34 - Math.random() * 28;
    sp.position.set(bx, by, bz);
    const sz = 14 + Math.random() * 16;
    sp.scale.set(sz * 1.2, sz, 1);
    blastFx.add(sp);
    distPlumes.push({ sp, spd: 1.4 + Math.random() * 1.8 });
  }
  // Close roaring fires & thick black/ash smoke surrounding MQ-01 after Blast #2!
  const shipFireGrp = new THREE.Group();
  const firePlumes = [];
  const fireLights = [];
  [[-10, 8], [11, 7], [-14, -4], [14, -2], [-4, 15], [5, 14], [0, -14]].forEach(([fx, fz]) => {
    const fSp = makeGlowSprite('rgba(255,108,24,0.88)', 8.2);
    fSp.position.set(fx, 4.4, fz);
    shipFireGrp.add(fSp);
    firePlumes.push({ sp: fSp, base: 7.4 + Math.random() * 2.8, ph: Math.random() * 6.28 });
    const fl = new THREE.PointLight(0xff7828, 2.8, 28);
    fl.position.set(fx, 4.6, fz);
    shipFireGrp.add(fl);
    fireLights.push(fl);
    for (let s = 0; s < 3; s++) {
      const bSm = new THREE.Sprite(new THREE.SpriteMaterial({
        map: darkSmokeTex, transparent: true, depthWrite: false, opacity: 0.62
      }));
      bSm.position.set(fx + (Math.random() - 0.5) * 3.5, 5.2 + s * 4.2, fz + (Math.random() - 0.5) * 3.5);
      const ss = 9.5 + s * 4.0;
      bSm.scale.set(ss, ss * 0.9, 1);
      shipFireGrp.add(bSm);
      distPlumes.push({ sp: bSm, spd: 2.2 + Math.random() * 1.6, wrapMax: 24, baseY: 3.5 });
    }
  });
  blastFx.visible = false;
  shipFireGrp.visible = false;
  grp.add(blastFx, shipFireGrp);

  // Optional Discovery #2: Muque's Mentor's Broken Relay Beacon (glowing amber pulsing mast off east ridge!)
  const beaconGrp = new THREE.Group();
  beaconGrp.position.set(19.5, 0, 4.0);
  const bBase = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.5, 0.7, 8), new THREE.MeshStandardMaterial({ color: 0x2a313a, roughness: 0.7, metalness: 0.5 }));
  const bMast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 4.8, 8), new THREE.MeshStandardMaterial({ color: 0x5c6876, roughness: 0.5, metalness: 0.65 }));
  bMast.position.set(0.3, 2.3, 0); bMast.rotation.z = -0.26;
  const bDish = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.45, 10, 1, true), new THREE.MeshStandardMaterial({ color: 0x6f7c8c, roughness: 0.45, metalness: 0.7, side: THREE.DoubleSide }));
  bDish.position.set(0.85, 4.05, 0); bDish.rotation.z = -0.7;
  const bLed = makeGlowSprite('rgba(255,176,82,0.92)', 2.4);
  bLed.position.set(0.92, 4.45, 0);
  const bLight = new THREE.PointLight(0xffb45c, 1.4, 14);
  bLight.position.set(0.92, 4.2, 0);
  beaconGrp.add(bBase, bMast, bDish, bLed, bLight);
  grp.add(beaconGrp);
  const beaconHit = new THREE.Mesh(new THREE.BoxGeometry(4.2, 5.2, 4.2), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  beaconHit.position.set(19.5, 2.2, 4.0);
  beaconHit.userData = { stationId: 'discovery_beacon', tip: "MENTOR'S BROKEN BEACON · Inspect" };
  grp.add(beaconHit);

  // Optional Discovery #3: Glowing Seismic Vent Fissure (steaming basalt melt — proves impacts, not lasers!)
  const ventGrp = new THREE.Group();
  ventGrp.position.set(-14.5, 0.05, 19.5);
  const ventCrack = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 1.35), new THREE.MeshBasicMaterial({ color: 0xff6224 }));
  ventCrack.rotation.y = 0.45;
  const ventLight = new THREE.PointLight(0xff6b28, 2.2, 14); ventLight.position.set(0, 1.2, 0);
  const ventSmokeTex = makeSmokeTex([135, 92, 74]);
  const ventSteams = [];
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: ventSmokeTex, transparent: true, depthWrite: false, opacity: 0.34 }));
    sp.position.set((Math.random() - 0.5) * 2.8, 0.6 + i * 0.9, (Math.random() - 0.5) * 1.4);
    sp.scale.set(3.2 + i * 0.4, 3.0 + i * 0.3, 1);
    ventGrp.add(sp);
    ventSteams.push({ sp, spd: 1.0 + Math.random() * 0.8 });
  }
  ventGrp.add(ventCrack, ventLight);
  grp.add(ventGrp);
  const ventHit = new THREE.Mesh(new THREE.BoxGeometry(5.0, 2.8, 3.8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  ventHit.position.set(-14.5, 1.0, 19.5);
  ventHit.userData = { stationId: 'discovery_vent', tip: 'SEISMIC VENT FISSURE · Inspect' };
  grp.add(ventHit);

  // Hyper-detailed Vesta/Bennu-style cratered stony asteroid PBR material (matches attached photo!)
  const astPBR = makeCrateredAsteroidPBR(512, 20261230);
  const astMat = new THREE.MeshStandardMaterial({
    map: astPBR.map, normalMap: astPBR.normalMap, normalScale: new THREE.Vector2(1.35, 1.35),
    color: 0xa69d92, roughness: 0.94, metalness: 0.04
  });
  const hazardAstGeo = createCrateredAsteroidGeo(1.0, 2, 511);

  // Act V Shatterable Real Cratered Fallen Asteroids (shoot with Scout Rifle or Exo Shockwave!)
  const hazardRocks = [];
  const hazMat = new THREE.MeshStandardMaterial({
    map: astPBR.map, normalMap: astPBR.normalMap, normalScale: new THREE.Vector2(1.4, 1.4),
    color: 0x9b8f82, emissive: 0x3b1206, emissiveIntensity: 0.45, roughness: 0.93, metalness: 0.05
  });
  [[4.5, 25.5], [-3.8, 27.0], [9.5, 22.0]].forEach(([hx, hz], idx) => {
    const m = new THREE.Mesh(hazardAstGeo, hazMat);
    const sc = 1.55 + idx * 0.22;
    m.scale.set(sc * 1.12, sc * 0.88, sc);
    m.position.set(hx, sc * 0.56, hz);
    m.rotation.set(idx * 0.7, idx * 1.4, 0.3);
    m.visible = false;
    m.userData = { stationId: `hazard_${idx}`, tip: 'FALLEN ASTEROID · Fire Rifle / [R] Shockwave', isHazard: true, hp: 1 };
    // Subtle scorched crater rim around the fallen rock (NO childish bright orange balloon glow!)
    const rimRing = new THREE.Mesh(
      new THREE.RingGeometry(sc * 0.9, sc * 1.65, 20),
      new THREE.MeshBasicMaterial({ color: 0x221a16, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
    );
    rimRing.rotation.x = -Math.PI / 2; rimRing.position.y = -sc * 0.45;
    const wisp = new THREE.Sprite(new THREE.SpriteMaterial({ map: darkSmokeTex, transparent: true, depthWrite: false, opacity: 0.38 }));
    wisp.position.set(0, sc * 0.85, 0); wisp.scale.set(sc * 2.1, sc * 2.4, 1);
    m.add(rimRing, wisp);
    grp.add(m);
    hazardRocks.push(m);
  });

  // Realistic 3D Atmospheric Falling Asteroid Shower (12 stony cratered rocks across near perimeter + 10km horizon ring!)
  // Visible to the naked eye across the planet skyline: tumbling rock + white-hot bow shock + tapered plasma/dust trail + impact dust ring!
  const meteors = [];
  const metGrp = new THREE.Group();
  metGrp.visible = false;
  const meteorGeo = createCrateredAsteroidGeo(1.0, 1, 819);
  const trailMatBase = new THREE.MeshBasicMaterial({
    color: 0xffc88a, transparent: true, opacity: 0.44, blending: THREE.AdditiveBlending, depthWrite: false
  });
  const smokeTrailTex = makeSmokeTex([138, 128, 122]);
  const impactRingMatBase = new THREE.MeshBasicMaterial({
    color: 0xcab9a4, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false
  });

  const showerSpecs = [
    // 4 dramatic closer incoming asteroids (20-55m out — crystal-clear cratered rock detail!)
    { sx: -48, tx: -18, tz:  6, sy: 68, r: 1.4, period: 7.2, phase: 0.0 },
    { sx:  54, tx:  22, tz: 14, sy: 74, r: 1.6, period: 8.6, phase: 2.3 },
    { sx: -28, tx:   4, tz: -28, sy: 72, r: 1.8, period: 9.8, phase: 4.5 },
    { sx:  38, tx: -10, tz: -18, sy: 64, r: 1.2, period: 6.9, phase: 5.8 },
    // 8 distant horizon-ring asteroids (~10 km visual spacing across the planet skyline!)
    { sx: -195, tx: -145, tz: -95,  sy: 115, r: 3.4, period: 11.4, phase: 1.1 },
    { sx:  210, tx:  155, tz: -88,  sy: 122, r: 3.8, period: 12.6, phase: 3.4 },
    { sx: -120, tx:  -82, tz: -165, sy: 128, r: 4.1, period: 10.8, phase: 5.1 },
    { sx:  115, tx:   78, tz: -178, sy: 132, r: 3.9, period: 13.2, phase: 0.8 },
    { sx: -245, tx: -198, tz:  30,  sy: 110, r: 3.2, period: 14.0, phase: 6.7 },
    { sx:  235, tx:  188, tz:  45,  sy: 118, r: 3.6, period: 12.0, phase: 4.2 },
    { sx:  -42, tx:    8, tz: -210, sy: 138, r: 4.5, period: 11.8, phase: 2.9 },
    { sx:   62, tx:  -12, tz: -195, sy: 126, r: 4.0, period: 13.8, phase: 8.1 }
  ];
  showerSpecs.forEach(sp => {
    const holder = new THREE.Group();
    const rock = new THREE.Mesh(meteorGeo, astMat);
    rock.scale.setScalar(sp.r);
    // Subtle white-hot atmospheric compression bow-shock ONLY on leading entry nose
    const bowShock = makeGlowSprite('rgba(255,228,185,0.88)', sp.r * 3.8);
    bowShock.position.set(0, -sp.r * 0.4, 0);
    // Long tapered ionized plasma + vaporized dust trail oriented along trajectory
    const trail = new THREE.Mesh(new THREE.ConeGeometry(sp.r * 0.85, sp.r * 16.0, 10, 1, true), trailMatBase.clone());
    trail.position.set(0, sp.r * 8.0, 0);
    const smokeWake = new THREE.Mesh(new THREE.ConeGeometry(sp.r * 1.45, sp.r * 24.0, 8, 1, true), new THREE.MeshBasicMaterial({
      color: 0x6f655c, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide
    }));
    smokeWake.position.set(0, sp.r * 12.0, 0);
    holder.add(rock, bowShock, trail, smokeWake);
    metGrp.add(holder);

    // Real ground impact FX (lightweight sprite flash instead of 12 per-pixel PointLights — HUGE FPS boost!)
    const impRing = new THREE.Mesh(new THREE.RingGeometry(sp.r * 0.8, sp.r * 2.1, 20), impactRingMatBase.clone());
    impRing.rotation.x = -Math.PI / 2; impRing.position.set(sp.tx, 0.14, sp.tz); impRing.visible = false;
    const impPlume = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTrailTex, transparent: true, depthWrite: false, opacity: 0 }));
    impPlume.position.set(sp.tx, sp.r * 1.2, sp.tz); impPlume.visible = false;
    const impFlash = makeGlowSprite('rgba(255,190,118,0.95)', sp.r * 9.0);
    impFlash.position.set(sp.tx, sp.r * 1.4, sp.tz); impFlash.visible = false;
    metGrp.add(impRing, impPlume, impFlash);

    meteors.push({ obj: holder, rock, impRing, impPlume, impFlash, impT: 0, t: sp.phase, period: sp.period, sx: sp.sx, tx: sp.tx, tz: sp.tz, sy: sp.sy, r: sp.r });
  });
  grp.add(metGrp);

  // ---------- ACT IV HERO PROP: The Fallen Deep-Space Relay Probe inside a fresh scorched crater! ----------
  const probeGrp = new THREE.Group();
  probeGrp.position.set(14.0, 0.0, 26.5);
  probeGrp.visible = false;
  const pCrater = new THREE.Mesh(
    new THREE.RingGeometry(1.5, 4.2, 24),
    new THREE.MeshBasicMaterial({ color: 0x1e1612, transparent: true, opacity: 0.78, side: THREE.DoubleSide })
  );
  pCrater.rotation.x = -Math.PI / 2; pCrater.position.y = 0.08;
  const pHull = new THREE.Group();
  pHull.position.set(0, 1.05, 0); pHull.rotation.set(0.34, 0.55, -0.30);
  const pMetal = new THREE.MeshStandardMaterial({ color: 0x5c6876, roughness: 0.42, metalness: 0.78 });
  const pDark = new THREE.MeshStandardMaterial({ color: 0x202730, roughness: 0.62, metalness: 0.60 });
  const pCoreMat = new THREE.MeshBasicMaterial({ color: 0x6ef2e6 });
  const pBus = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.12, 1.65, 8), pMetal);
  const pRing = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.12, 8, 16), pDark);
  pRing.rotation.x = Math.PI / 2; pRing.position.y = 0.35;
  const pDish = new THREE.Mesh(new THREE.ConeGeometry(0.92, 0.36, 12, 1, true), pMetal);
  pDish.position.set(0.55, 1.18, 0.18); pDish.rotation.set(-0.4, 0.2, -0.65);
  // Twisted broken solar wing frame
  const pWing = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.72), pDark);
  pWing.position.set(-1.65, -0.15, -0.1); pWing.rotation.set(0.18, 0.12, 0.32);
  // Pulsing Prime-Number Memory Core nestled in the open hatch
  const pCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 1), pCoreMat);
  pCore.position.set(0, 0.15, 1.05);
  const pLight = new THREE.PointLight(0x78e8ff, 2.8, 22); pLight.position.set(0, 1.5, 1.1);
  pHull.add(pBus, pRing, pDish, pWing, pCore);
  // Towering vertical skyward distress beacon beam (fires straight into orbit once P1 extracts the core!)
  const pBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.85, 120, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xa67cff, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
  );
  pBeam.position.set(0, 60, 0);
  pBeam.visible = false;
  const pSmoke = [];
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: darkSmokeTex, transparent: true, depthWrite: false, opacity: 0.34 }));
    sp.position.set((Math.random() - 0.5) * 2.2, 0.8 + i * 1.1, (Math.random() - 0.5) * 2.2);
    const sc = 2.6 + i * 0.5; sp.scale.set(sc, sc * 1.05, 1);
    probeGrp.add(sp);
    pSmoke.push({ sp, spd: 0.8 + Math.random() * 0.6 });
  }
  probeGrp.add(pCrater, pHull, pLight, pBeam);
  grp.add(probeGrp);
  const probeHit = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.8, 5.2), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  probeHit.position.set(14.0, 1.6, 26.5);
  probeHit.userData = { stationId: 'fallen_probe', tip: 'FALLEN PROBE · Extract Prime-Number Core [H]' };
  probeHit.visible = false;
  grp.add(probeHit);
  let probeBeaconOn = false;

  // ---------- NEW ACT IV: "THE MIMIC SIGNAL" — Canyon Crags, Mist, 2 Relays, 11.5m Crystalline Monolith & Sky-Shield! ----------
  const mimicGrp = new THREE.Group();
  mimicGrp.visible = false;
  const obsMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#141922').convertSRGBToLinear(),
    roughness: 0.28, metalness: 0.72
  });
  const obsMatteMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1d222b').convertSRGBToLinear(),
    roughness: 0.88, metalness: 0.14
  });
  const cragMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1a1b24').convertSRGBToLinear(),
    roughness: 0.94, metalness: 0.05
  });
  const cyanEmitMat = new THREE.MeshBasicMaterial({ color: 0x4ef6e0, transparent: true, opacity: 0.9 });
  const violetEmitMat = new THREE.MeshBasicMaterial({ color: 0xb97aff, transparent: true, opacity: 0.9 });

  // Far basalt canyon crags ring (~95-128 m out) for strong parallax depth silhouettes!
  const cragRnd = _astRnd(202701);
  for (let i = 0; i < 20; i++) {
    const ang = (i / 20) * Math.PI * 2 + (cragRnd() - 0.5) * 0.16;
    const dist = 88 + cragRnd() * 44;
    const h = 14 + cragRnd() * 28;
    const crag = new THREE.Mesh(new THREE.ConeGeometry(10 + cragRnd() * 14, h, 6), cragMat);
    crag.position.set(Math.cos(ang) * dist, h * 0.42 - 2.0, Math.sin(ang) * dist);
    crag.rotation.set((cragRnd() - 0.5) * 0.2, cragRnd() * Math.PI, (cragRnd() - 0.5) * 0.18);
    mimicGrp.add(crag);
  }

  // Drifting low-lying indigo-violet ground mist layers (7 balanced sprites — huge GPU fill-rate relief!)
  const mistTex = makeSmokeTex([74, 68, 118]);
  const mimicMist = [];
  for (let i = 0; i < 7; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: mistTex, transparent: true, depthWrite: false, opacity: 0.22 + (i % 2) * 0.06
    }));
    const ang = (i / 7) * Math.PI * 2 + cragRnd() * 0.3;
    const rad = 12 + cragRnd() * 24;
    const bx = 16.5 + Math.cos(ang) * rad;
    const bz = 34.0 + Math.sin(ang) * rad;
    const sc = 15 + cragRnd() * 12;
    sp.position.set(bx, 1.4 + cragRnd() * 2.2, bz);
    sp.scale.set(sc, sc * 0.38, 1);
    mimicGrp.add(sp);
    mimicMist.push({ sp, bx, bz, ph: cragRnd() * Math.PI * 2, spd: 0.2 + cragRnd() * 0.25 });
  }

  // Rising cyan-violet atmospheric spores orbiting the monolith clearing (64 lightweight motes)
  const sporeN = 64, sporeArr = new Float32Array(sporeN * 3);
  for (let i = 0; i < sporeN; i++) {
    const a = cragRnd() * Math.PI * 2, r = 2 + cragRnd() * 24;
    sporeArr[3 * i] = 17.5 + Math.cos(a) * r;
    sporeArr[3 * i + 1] = 0.4 + cragRnd() * 14.0;
    sporeArr[3 * i + 2] = 41.0 + Math.sin(a) * r;
  }
  const sporeGeo = new THREE.BufferGeometry();
  sporeGeo.setAttribute('position', new THREE.BufferAttribute(sporeArr, 3));
  const spores = new THREE.Points(sporeGeo, new THREE.PointsMaterial({
    color: 0xa29bff, size: 0.26, transparent: true, opacity: 0.72, depthWrite: false, blending: THREE.AdditiveBlending
  }));
  mimicGrp.add(spores);

  // Helper: Build energy tether beam connecting Pylon -> Monolith core
  function buildTether(pFrom, pTo, colorHex) {
    const dir = new THREE.Vector3().subVectors(pTo, pFrom);
    const len = dir.length();
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, len, 8, 1, true),
      new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    const mid = new THREE.Vector3().addVectors(pFrom, pTo).multiplyScalar(0.5);
    m.position.copy(mid);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return m;
  }

  // --- Observation Node 1: Outer Harmonic Pylon at (10.5, 0, 29.0) ---
  const P1_POS = new THREE.Vector3(10.5, 0, 29.0);
  const P2_POS = new THREE.Vector3(21.5, 0, 31.5);
  const MONO_POS = new THREE.Vector3(17.5, 0, 41.0);
  const MONO_CORE_POS = new THREE.Vector3(17.5, 5.1, 41.0);

  const pylon1 = new THREE.Group();
  pylon1.position.copy(P1_POS);
  const p1Base = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.65, 0.55, 6), obsMatteMat);
  p1Base.position.y = 0.28;
  const p1Spire = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.52, 4.2, 6), obsMat);
  p1Spire.position.y = 2.35; p1Spire.rotation.z = 0.08;
  const p1Strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.0, 0.36), cyanEmitMat.clone());
  p1Strip.position.set(0, 2.25, 0.22);
  const p1Ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.045, 8, 24), new THREE.MeshBasicMaterial({ color: 0x4ef6e0, transparent: true, opacity: 0.72 }));
  p1Ring.position.y = 3.2; p1Ring.rotation.x = Math.PI * 0.42;
  const p1Glow = makeGlowSprite('rgba(78,246,224,0.85)', 2.4);
  p1Glow.position.y = 3.2;
  pylon1.add(p1Base, p1Spire, p1Strip, p1Ring, p1Glow);
  mimicGrp.add(pylon1);

  const pylon1Hit = new THREE.Mesh(new THREE.BoxGeometry(3.4, 4.8, 3.4), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  pylon1Hit.position.set(P1_POS.x, 2.1, P1_POS.z);
  pylon1Hit.userData = { stationId: 'mimic_pylon1', tip: 'HARMONIC PYLON · Inspect Recording [H]' };
  pylon1Hit.visible = false;
  grp.add(pylon1Hit);

  // --- Observation Node 2: Echo Reflection Relay at (21.5, 0, 31.5) ---
  const pylon2 = new THREE.Group();
  pylon2.position.copy(P2_POS);
  const p2Base = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.8, 0.52, 6), obsMatteMat);
  p2Base.position.y = 0.26;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.2, 0.24), obsMat);
    leg.position.set(Math.cos(a) * 0.78, 1.55, Math.sin(a) * 0.78);
    leg.rotation.set(Math.sin(a) * 0.28, 0, -Math.cos(a) * 0.28);
    pylon2.add(leg);
  }
  const p2Prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), new THREE.MeshStandardMaterial({
    color: new THREE.Color('#8e64ff').convertSRGBToLinear(),
    emissive: new THREE.Color(0x6b32d8), emissiveIntensity: 0.75,
    roughness: 0.14, metalness: 0.45
  }));
  p2Prism.position.y = 3.2;
  const p2Holo1 = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.03, 8, 32), new THREE.MeshBasicMaterial({ color: 0xb97aff, transparent: true, opacity: 0.65 }));
  p2Holo1.position.y = 3.2;
  const p2Holo2 = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.024, 8, 32), new THREE.MeshBasicMaterial({ color: 0x4ef6e0, transparent: true, opacity: 0.42 }));
  p2Holo2.position.y = 3.2; p2Holo2.rotation.x = Math.PI * 0.35;
  const p2Glow = makeGlowSprite('rgba(182,112,255,0.88)', 2.6);
  p2Glow.position.y = 3.2;
  pylon2.add(p2Base, p2Prism, p2Holo1, p2Holo2, p2Glow);
  mimicGrp.add(pylon2);

  const pylon2Hit = new THREE.Mesh(new THREE.BoxGeometry(3.8, 4.8, 3.8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  pylon2Hit.position.set(P2_POS.x, 2.1, P2_POS.z);
  pylon2Hit.userData = { stationId: 'mimic_pylon2', tip: 'ECHO RELAY · Inspect Hull Stamp [H]' };
  pylon2Hit.visible = false;
  grp.add(pylon2Hit);

  // --- Observation Node 3: Central 11.5m Crystalline Mimic Monolith at (17.5, 0, 41.0) ---
  const monoGrp = new THREE.Group();
  monoGrp.position.copy(MONO_POS);

  // Glowing fractured basalt crater base
  const mCrater = new THREE.Mesh(new THREE.RingGeometry(2.2, 6.2, 24), new THREE.MeshStandardMaterial({
    color: new THREE.Color('#13141c').convertSRGBToLinear(), roughness: 0.96, metalness: 0.05
  }));
  mCrater.rotation.x = -Math.PI / 2; mCrater.position.y = 0.06;
  const mGlowRing = new THREE.Mesh(new THREE.RingGeometry(2.35, 2.65, 32), new THREE.MeshBasicMaterial({
    color: 0x7e6cff, transparent: true, opacity: 0.72, side: THREE.DoubleSide
  }));
  mGlowRing.rotation.x = -Math.PI / 2; mGlowRing.position.y = 0.08;

  // Twin tall monolithic obsidian blades framing the exposed prime-echo core!
  const mLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 1.35, 11.2, 5), obsMat);
  mLeft.position.set(-1.35, 5.4, 0); mLeft.rotation.z = -0.06;
  const mRight = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 1.35, 11.6, 5), obsMat);
  mRight.position.set(1.35, 5.6, 0); mRight.rotation.z = 0.06;
  const mSpine = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.9, 9.8, 4), obsMat);
  mSpine.position.set(0, 4.8, -1.45); mSpine.rotation.x = 0.08;

  // Counter-rotating containment halo rings around the floating core
  const mHalo1 = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.11, 10, 40), obsMat);
  mHalo1.position.y = 5.1;
  const mHalo2 = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.07, 8, 40), new THREE.MeshBasicMaterial({
    color: 0x56f0dc, transparent: true, opacity: 0.65
  }));
  mHalo2.position.y = 5.1; mHalo2.rotation.x = Math.PI * 0.35;

  // Levitating fractured obsidian shards orbiting slowly
  const mShards = [];
  for (let i = 0; i < 6; i++) {
    const sh = new THREE.Mesh(new THREE.TetrahedronGeometry(0.45 + (i % 2) * 0.25, 0), obsMat);
    const a = (i / 6) * Math.PI * 2;
    sh.position.set(Math.cos(a) * 3.8, 2.2 + (i % 3) * 2.1, Math.sin(a) * 3.8);
    monoGrp.add(sh);
    mShards.push({ mesh: sh, a, r: 3.6 + (i % 2) * 0.9, by: 2.2 + (i % 3) * 2.1, ph: i * 1.1 });
  }

  // Exposed pulsing Prime-Echo Core + vertical orbital stabilizer beam
  const mCoreMat = new THREE.MeshBasicMaterial({ color: 0x9b72ff, transparent: true, opacity: 0.92 });
  const mCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.92, 1), mCoreMat);
  mCore.position.y = 5.1;
  const mCoreGlow = makeGlowSprite('rgba(162,118,255,0.85)', 5.2);
  mCoreGlow.position.y = 5.1;
  const mLight = new THREE.PointLight(0x9a6eff, 4.2, 34);
  mLight.position.y = 5.2;
  const mSkyBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 1.05, 190, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x6ce8ff, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
  );
  mSkyBeam.position.y = 100;

  // 3 Expanding concentric 3D ground echo rings radiating outward across the rock floor!
  const echoRings = [];
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(
      new THREE.RingGeometry(0.82, 1.0, 48),
      new THREE.MeshBasicMaterial({ color: i === 1 ? 0xb87aff : 0x4ef6e0, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    r.rotation.x = -Math.PI / 2; r.position.y = 0.14;
    monoGrp.add(r);
    echoRings.push({ mesh: r, phase: i / 3 });
  }

  monoGrp.add(mCrater, mGlowRing, mLeft, mRight, mSpine, mHalo1, mHalo2, mCore, mCoreGlow, mLight, mSkyBeam);
  mimicGrp.add(monoGrp);

  // Energy tethers linking Pylon 1 & Relay 2 straight into the monolith core!
  const tether1 = buildTether(new THREE.Vector3(P1_POS.x, 3.2, P1_POS.z), MONO_CORE_POS, 0x4ef6e0);
  const tether2 = buildTether(new THREE.Vector3(P2_POS.x, 3.2, P2_POS.z), MONO_CORE_POS, 0xb97aff);
  mimicGrp.add(tether1, tether2);

  // Low indigo atmospheric horizon haze band (creates deep ridge parallax WITHOUT hiding M64 in the sky!)
  const hazeBand = new THREE.Mesh(
    new THREE.CylinderGeometry(84, 84, 22, 48, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x1a1533, transparent: true, opacity: 0.34,
      side: THREE.BackSide, depthWrite: false, fog: false
    })
  );
  hazeBand.position.set(14, 7.5, 24);
  mimicGrp.add(hazeBand);

  // Vast translucent hexagonal orbital sky-shield arching over the entire M64 valley!
  const skyShieldMat = new THREE.MeshBasicMaterial({
    color: 0x5ad4ff, wireframe: true, transparent: true, opacity: 0.10,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide
  });
  const skyShield = new THREE.Mesh(new THREE.SphereGeometry(96, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.48), skyShieldMat);
  skyShield.position.set(14, -4, 24);
  mimicGrp.add(skyShield);

  grp.add(mimicGrp);

  const monoHit = new THREE.Mesh(new THREE.BoxGeometry(5.6, 8.2, 5.6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  monoHit.position.set(MONO_POS.x, 3.6, MONO_POS.z);
  monoHit.userData = { stationId: 'mimic_core', tip: 'MIMIC MONOLITH · Shut Down Core Loop [H]' };
  monoHit.visible = false;
  grp.add(monoHit);

  let mimicSynced1 = false, mimicSynced2 = false, mimicCoreState = 'idle', mimicShatterT = 0, mimicAtmo = 0, mimicSporeTick = 0;
  let mObsMode = false, mObsTX = 10, mObsTZ = 28, mObsLX = 17.5, mObsLZ = 41.0;

  // Clickable hitbox on crashed RV-04 so player can inspect the secret cockpit survival shield!
  const wreckHit = new THREE.Mesh(new THREE.BoxGeometry(9.5, 4.5, 9.5), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  wreckHit.position.set(-23, 1.2, -4);
  wreckHit.userData = { stationId: 'wreck_rv04', tip: 'CRASHED RV-04 · Inspect Secret Shield Pod' };
  grp.add(wreckHit);

  // Physical clickable boarding ramp hitbox so player can walk UP OR click the ramp to board MQ-01 anytime!
  const rampHit = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.8, 7.6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  rampHit.position.set(0, 1.3, 12.8);
  rampHit.userData = { stationId: 'ship_ramp', tip: 'MQ-01 BOARDING RAMP · Enter Ship' };
  grp.add(rampHit);

  // Exterior P2 asteroid blaster + sky-ward glowing plasma bolt pool for the Act V 8-sec defense stand!
  let mSkyDefend = false, mBoltCD = 0;
  const mExtBlaster = new THREE.Group();
  const ebBody = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.62), new THREE.MeshStandardMaterial({ color: 0x1e252e, roughness: 0.45, metalness: 0.72 }));
  ebBody.position.set(0, -0.52, 0.20);
  const ebBar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.030, 0.38, 8), new THREE.MeshStandardMaterial({ color: 0x7d8a98, roughness: 0.3, metalness: 0.85 }));
  ebBar.rotation.x = Math.PI / 2; ebBar.position.set(0, -0.50, 0.62);
  const ebCell = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.16), new THREE.MeshBasicMaterial({ color: 0x48f0d4 }));
  ebCell.position.set(0, -0.58, 0.16);
  const ebMuzzle = makeGlowSprite('rgba(98,245,220,0.92)', 0.9);
  ebMuzzle.position.set(0, -0.50, 0.86); ebMuzzle.visible = false;
  mExtBlaster.add(ebBody, ebBar, ebCell, ebMuzzle);
  mExtBlaster.visible = false;
  muque.armR.add(mExtBlaster);

  const boltGeo = new THREE.CylinderGeometry(0.07, 0.12, 2.2, 6);
  const boltMat = new THREE.MeshBasicMaterial({ color: 0x72ffe8, transparent: true, opacity: 0.92 });
  const skyBolts = [];
  for (let i = 0; i < 16; i++) {
    const bm = new THREE.Mesh(boltGeo, boltMat);
    bm.visible = false;
    grp.add(bm);
    skyBolts.push({ mesh: bm, vx: 0, vy: 0, vz: 0, life: 0 });
  }

  return {
    grp,
    hazardRocks,
    clickables: [wreckHit, beaconHit, ventHit, rampHit, probeHit, pylon1Hit, pylon2Hit, monoHit, ...hazardRocks],
    getMimicPositions() {
      return { pylon1: P1_POS, pylon2: P2_POS, monolith: MONO_POS };
    },
    setMimicVisible(vis) {
      mimicGrp.visible = Boolean(vis);
      pylon1Hit.visible = Boolean(vis);
      pylon2Hit.visible = Boolean(vis);
      monoHit.visible = Boolean(vis);
      if (vis) {
        skyShield.visible = true;
        skyShield.scale.setScalar(1);
        mCore.visible = true;
        mCoreGlow.visible = true;
        mSkyBeam.visible = true;
      }
    },
    setMimicPylonState(idx, synced) {
      if (idx === 1) {
        mimicSynced1 = Boolean(synced);
        tether1.material.opacity = mimicSynced1 ? 0.58 : 0.0;
        p1Strip.material.color.setHex(mimicSynced1 ? 0x62ffe0 : 0x4ef6e0);
        p1Glow.scale.setScalar(mimicSynced1 ? 3.4 : 2.4);
      } else if (idx === 2) {
        mimicSynced2 = Boolean(synced);
        tether2.material.opacity = mimicSynced2 ? 0.58 : 0.0;
        p2Glow.scale.setScalar(mimicSynced2 ? 3.8 : 2.6);
      }
    },
    setMimicCoreState(st = 'idle') {
      mimicCoreState = st;
      if (st === 'idle') {
        mimicShatterT = 0;
        skyShield.visible = true; skyShield.scale.setScalar(1); skyShieldMat.opacity = 0.10; skyShieldMat.color.setHex(0x5ad4ff);
        mCore.visible = true; mCore.scale.setScalar(1); mCoreGlow.visible = true; mSkyBeam.visible = true;
        mCoreMat.color.setHex(0x9b72ff); mLight.color.setHex(0x9a6eff); mLight.intensity = 4.2;
      } else if (st === 'exposed') {
        skyShieldMat.opacity = 0.24; skyShieldMat.color.setHex(0x90e8ff);
        mCoreMat.color.setHex(0xffc970); mLight.color.setHex(0xffb458); mLight.intensity = 6.2;
      } else if (st === 'shattering') {
        mimicShatterT = 0;
        mCoreMat.color.setHex(0xffffff); mLight.color.setHex(0x88f4ff); mLight.intensity = 10.0;
      } else if (st === 'dead') {
        skyShield.visible = false; mCore.visible = false; mCoreGlow.visible = false; mSkyBeam.visible = false;
        tether1.material.opacity = 0; tether2.material.opacity = 0;
        mLight.intensity = 0.25; mGlowRing.material.opacity = 0.12;
      }
    },
    setMimicAtmosphere(level = 0) {
      mimicAtmo = Math.max(0, Math.min(1, level));
      skyShieldMat.opacity = mimicCoreState === 'dead' ? 0 : (0.09 + mimicAtmo * 0.22);
    },
    setMuqueObserve(active, tx = 10, tz = 28, lx = 17.5, lz = 41.0) {
      mObsMode = Boolean(active);
      mObsTX = tx; mObsTZ = tz; mObsLX = lx; mObsLZ = lz;
    },
    snapMuque(x, z, ry = 0) {
      muque.root.position.set(x, 0, z);
      muque.root.rotation.y = ry;
    },
    setProbeVisible(vis) {
      probeGrp.visible = Boolean(vis);
    },
    activateProbeBeacon(on) {
      probeBeaconOn = Boolean(on);
      pBeam.visible = probeBeaconOn;
      pCoreMat.color.setHex(probeBeaconOn ? 0xc292ff : 0x6ef2e6);
      pLight.color.setHex(probeBeaconOn ? 0xb47cff : 0x78e8ff);
      pLight.intensity = probeBeaconOn ? 4.8 : 2.8;
    },
    setMuqueSkyDefense(active) {
      mSkyDefend = Boolean(active);
      mExtBlaster.visible = mSkyDefend;
      ebMuzzle.visible = false;
      mBoltCD = 0.08;
    },
    setBlastFX(level = 0) {
      // 0 = clean | 1 = distant blast smoke | 2 = MQ-01 surrounded by fire, falling meteors & shatterable boulders!
      blastFx.visible = level >= 1;
      shipFireGrp.visible = level >= 2;
      metGrp.visible = level >= 1; // Real asteroid shower visible across the planet skyline immediately on exit!
      hazardRocks.forEach(r => { if (level === 0) r.userData.hp = 1; r.visible = level >= 1 && r.userData.hp > 0; });
      key.color.setHex(level >= 2 ? 0xff9b5a : 0xfff0d4);
      key.intensity = level >= 2 ? 1.65 : 2.1;
    },
    spawnPlayerBolt(origin, dir) {
      const free = skyBolts.find(b => b.life <= 0);
      if (!free) return;
      free.mesh.position.copy(origin).addScaledVector(dir, 0.85);
      free.vx = dir.x * 78; free.vy = dir.y * 78; free.vz = dir.z * 78;
      free.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      free.life = 1.05;
      free.mesh.visible = true;
    },
    shootAsteroid(raycaster) {
      if (!metGrp.visible) return false;
      const targets = meteors.filter(mt => mt.obj.visible).map(mt => mt.rock);
      if (!targets.length) return false;
      const hits = raycaster.intersectObjects(targets, false);
      if (!hits.length) return false;
      const mt = meteors.find(m => m.rock === hits[0].object);
      if (!mt) return false;
      mt.impFlash.position.copy(mt.obj.position);
      mt.impFlash.visible = true;
      mt.impT = 1.4;
      mt.obj.visible = false;
      mt.t = -2.4; // brief respawn pause!
      mt.hit = true;
      return true;
    },
    hasAimTarget(raycaster) {
      const haz = hazardRocks.filter(r => r.visible);
      if (haz.length && raycaster.intersectObjects(haz, false).length) return true;
      if (metGrp.visible) {
        const rocks = meteors.filter(mt => mt.obj.visible).map(mt => mt.rock);
        if (rocks.length && raycaster.intersectObjects(rocks, false).length) return true;
      }
      return false;
    },
    shatterRock(mesh) {
      if (!mesh || !mesh.userData) return false;
      mesh.userData.hp = 0;
      mesh.visible = false;
      return true;
    },
    setCharQuality(q) {
      const pos = muque.root.position.clone(), ry = muque.root.rotation.y;
      grp.remove(muque.root);
      muque = buildP2Character(q);
      muque.root.scale.setScalar(1.22);
      muque.root.position.copy(pos); muque.root.rotation.y = ry;
      muque.armR.add(mExtBlaster);
      grp.add(muque.root);
    },
    setMuqueUrgent(active, targetX = 2.8, targetZ = 17.5) {
      mUrgent = Boolean(active);
      mTargetX = targetX;
      mTargetZ = targetZ;
      if (!mUrgent) {
        muque.root.position.set(2.8, 0, 17.5);
        muque.root.rotation.y = -0.28;
        mArrived = false;
      }
    },
    update(t, dt = 0.016, playerX = null, playerZ = null, onStep = null, onMeteor = null) {
      // Animate Act IV "The Mimic Signal" — pulsing rings, spores, mist, tethers, monolith & shattering sky-shield!
      if (mimicGrp.visible) {
        p1Ring.rotation.z = t * (mimicSynced1 ? 2.4 : 0.8);
        p2Prism.rotation.y = t * (mimicSynced2 ? 2.6 : 0.9);
        p2Prism.position.y = 3.2 + Math.sin(t * 2.2) * 0.16;
        p2Holo1.rotation.y = -t * 1.1; p2Holo1.rotation.x = Math.sin(t * 0.7) * 0.4;
        p2Holo2.rotation.z = t * 1.4;
        // Mist drifts slowly sideways across the ridge for atmospheric depth
        mimicMist.forEach(m => {
          m.sp.position.x = m.bx + Math.sin(t * m.spd + m.ph) * 4.5;
          m.sp.position.z = m.bz + Math.cos(t * m.spd * 0.8 + m.ph) * 3.0;
        });
        // Spores float gently upward toward the sky-shield (upload GPU buffer every 2nd frame!)
        if ((mimicSporeTick++ & 1) === 0) {
          const spArr = sporeGeo.attributes.position.array;
          for (let i = 0; i < sporeN; i++) {
            spArr[3 * i + 1] += dt * 1.3;
            if (spArr[3 * i + 1] > 14.5) spArr[3 * i + 1] = 0.4;
          }
          sporeGeo.attributes.position.needsUpdate = true;
        }

        const isAlive = mimicCoreState !== 'dead';
        if (isAlive) {
          mHalo1.rotation.y = t * (mimicCoreState === 'exposed' ? 1.8 : 0.55);
          mHalo1.rotation.x = Math.sin(t * 0.4) * 0.25;
          mHalo2.rotation.y = -t * (mimicCoreState === 'exposed' ? 2.2 : 0.75);
          mCore.rotation.y = t * (mimicCoreState === 'exposed' ? 3.2 : 1.0);
          mCore.rotation.x = t * 0.7;
          mCoreGlow.scale.setScalar(4.8 + Math.sin(t * (mimicCoreState === 'exposed' ? 8.0 : 2.6)) * 0.85);
          mSkyBeam.material.opacity = (mimicSynced1 && mimicSynced2 ? 0.34 : 0.16) + Math.sin(t * 3.5) * 0.06;
          mShards.forEach(sh => {
            const ang = sh.a + t * (mimicCoreState === 'exposed' ? 0.85 : 0.24);
            sh.mesh.position.set(Math.cos(ang) * sh.r, sh.by + Math.sin(t * 1.4 + sh.ph) * 0.42, Math.sin(ang) * sh.r);
            sh.mesh.rotation.y = t * 0.8 + sh.ph;
          });
          // 3 expanding concentric 3D ground echo rings radiating out across the basalt ridge!
          echoRings.forEach(er => {
            er.phase = (er.phase + dt * 0.31) % 1.0;
            const sc = 2.6 + er.phase * 34.0;
            er.mesh.scale.setScalar(sc);
            er.mesh.material.opacity = Math.sin(er.phase * Math.PI) * (0.28 + mimicAtmo * 0.22);
          });
          if (mimicSynced1) tether1.material.opacity = 0.46 + Math.sin(t * 6.5) * 0.14;
          if (mimicSynced2) tether2.material.opacity = 0.46 + Math.sin(t * 7.2 + 1.0) * 0.14;
          skyShield.rotation.y = t * 0.03;
        }
        if (mimicCoreState === 'shattering') {
          mimicShatterT += dt;
          const k = Math.min(1, mimicShatterT / 3.0);
          skyShield.scale.setScalar(1 + k * 0.55);
          skyShieldMat.color.setHex(k < 0.35 ? 0xffffff : 0xff9b5a);
          skyShieldMat.opacity = Math.max(0, (1 - k) * 0.62);
          mShards.forEach(sh => {
            sh.mesh.position.y = Math.max(0.35, sh.by * (1 - k * k));
          });
          mSkyBeam.material.opacity = Math.max(0, (1 - k) * 0.58);
          mCore.scale.setScalar(1 + k * 1.8);
          mLight.intensity = Math.max(0.3, (1 - k) * 10.0);
          if (k >= 1) this.setMimicCoreState('dead');
        }
      }
      // Animate Fallen Probe pulsing core, smoke wisps & towering orbit distress beam!
      if (probeGrp.visible) {
        pCore.rotation.y = t * (probeBeaconOn ? 3.2 : 1.1);
        pLight.intensity = (probeBeaconOn ? 4.4 : 2.4) + Math.sin(t * (probeBeaconOn ? 8.0 : 3.2)) * 0.9;
        if (probeBeaconOn) pBeam.material.opacity = 0.34 + Math.sin(t * 7.5) * 0.14;
        pSmoke.forEach(ps => {
          ps.sp.position.y += ps.spd * dt;
          if (ps.sp.position.y > 7.5) ps.sp.position.y = 0.7;
        });
      }
      // Animate optional discoveries (beacon pulse & vent steam!)
      bLed.scale.setScalar(2.0 + Math.sin(t * 4.2) * 0.55);
      bLight.intensity = 1.1 + Math.sin(t * 4.2) * 0.55;
      ventLight.intensity = 1.8 + Math.sin(t * 7.5) * 0.55;
      ventSteams.forEach(vs => {
        vs.sp.position.y += vs.spd * dt;
        if (vs.sp.position.y > 6.5) vs.sp.position.y = 0.5;
      });
      // Animate realistic tumbling cratered asteroid shower + dust ejecta impact rings!
      if (metGrp.visible) {
        meteors.forEach(mt => {
          mt.t += dt;
          if (mt.t > mt.period) mt.t -= mt.period;
          const fallDur = mt.r > 2.5 ? 2.8 : 1.9;
          const p = mt.t / fallDur;
          if (p <= 1.0) {
            mt.obj.visible = true;
            const px = mt.sx + (mt.tx - mt.sx) * p;
            const py = mt.sy * (1 - p);
            const pz = mt.tz;
            mt.obj.position.set(px, py, pz);
            // Align plasma/smoke trail cleanly backwards along incoming trajectory!
            const dx = mt.sx - mt.tx, dy = mt.sy;
            mt.obj.rotation.z = -Math.atan2(dx, dy);
            mt.rock.rotation.x += dt * 1.4;
            mt.rock.rotation.y += dt * 1.9;
            if (p > 0.96 && !mt.hit) {
              mt.hit = true;
              mt.impT = 3.2;
              mt.impFlash.position.set(mt.tx, mt.r * 1.4, mt.tz);
              if (onMeteor && playerX !== null && playerZ !== null) {
                onMeteor(Math.hypot(playerX - mt.tx, playerZ - mt.tz));
              }
            }
          } else {
            mt.obj.visible = false;
            mt.hit = false;
          }
          // Expanding dusty ejecta ring + rising grey impact plume + brief strike flash
          if (mt.impT > 0) {
            mt.impT = Math.max(0, mt.impT - dt);
            const q = 1 - mt.impT / 3.2;
            mt.impRing.visible = true;
            mt.impRing.scale.setScalar(1 + q * (mt.r > 2.5 ? 8.5 : 5.5));
            mt.impRing.material.opacity = Math.max(0, (1 - q) * 0.65);
            mt.impPlume.visible = true;
            mt.impPlume.position.y = mt.r * (1.0 + q * 9.5);
            const ps = mt.r * (2.5 + q * 7.0);
            mt.impPlume.scale.set(ps, ps * 1.15, 1);
            mt.impPlume.material.opacity = Math.max(0, (1 - q) * 0.52);
            mt.impFlash.visible = q < 0.16;
            if (mt.impFlash.visible) mt.impFlash.scale.setScalar(mt.r * (9.5 - q * 24));
          } else {
            mt.impRing.visible = false;
            mt.impPlume.visible = false;
            mt.impFlash.visible = false;
          }
        });
      }
      // Animate P2 sky-ward asteroid blaster defense bolts!
      skyBolts.forEach(b => {
        if (b.life > 0) {
          b.life -= dt;
          b.mesh.position.x += b.vx * dt;
          b.mesh.position.y += b.vy * dt;
          b.mesh.position.z += b.vz * dt;
          if (b.life <= 0) b.mesh.visible = false;
        }
      });
      if (mSkyDefend) {
        muque.root.position.y = 0;
        muque.update(dt, t, { sprinting: false, speaking: true, showTorch: false });
        // P2 looks straight up into the sky aiming her asteroid blaster at incoming fiery rocks!
        muque.head.rotation.x = -0.58 + Math.sin(t * 2.4) * 0.06;
        muque.head.rotation.y = Math.sin(t * 1.9) * 0.28;
        muque.armR.rotation.x = -2.35 + Math.sin(t * 5.2) * 0.08;
        muque.armR.rotation.y = Math.sin(t * 1.9) * 0.24;
        muque.armL.rotation.x = -0.65;
        mBoltCD -= dt;
        ebMuzzle.visible = mBoltCD > 0.34;
        if (mBoltCD <= 0) {
          mBoltCD = 0.42;
          const free = skyBolts.find(b => b.life <= 0);
          if (free) {
            const ang = Math.sin(t * 2.1) * 0.45;
            free.mesh.position.set(muque.root.position.x + 0.35, 2.35, muque.root.position.z + 0.2);
            free.vx = Math.sin(ang) * 28;
            free.vy = 56;
            free.vz = -Math.cos(ang) * 28;
            free.mesh.rotation.set(-0.46, ang, 0);
            free.life = 1.25;
            free.mesh.visible = true;
            if (onStep) onStep('laser');
          }
        }
      } else if (mUrgent) {
        const tx = playerX !== null ? playerX : mTargetX;
        const tz = playerZ !== null ? playerZ : mTargetZ;
        const dx = tx - muque.root.position.x;
        const dz = tz - muque.root.position.z;
        const dist = Math.hypot(dx, dz);
        const stopDist = 3.6;
        // Turn directly toward P1 urgently!
        const wantRy = Math.atan2(dx, dz);
        let diff = wantRy - muque.root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        muque.root.rotation.y += diff * Math.min(1, dt * 8.5);

        if (dist > stopDist) {
          mArrived = false;
          const runSpd = 8.4;
          muque.root.position.x += (dx / dist) * runSpd * dt;
          muque.root.position.z += (dz / dist) * runSpd * dt;
          muque.root.position.y = Math.abs(Math.sin(t * 14.5)) * 0.14;
          muque.update(dt, t, { sprinting: true, speaking: false, showTorch: true });
          mStepAcc += dt;
          if (mStepAcc > 0.23) { mStepAcc = 0; if (onStep) onStep('stone'); }
        } else {
          // Arrived right beside P1 — panting anxiously & urgently gesturing back toward MQ-01!
          mArrived = true;
          muque.root.position.y = 0;
          muque.update(dt, t, { sprinting: false, speaking: true, showTorch: true });
          muque.armR.rotation.x = -1.25 + Math.sin(t * 8.0) * 0.22; // waving urgently!
          muque.armL.rotation.x = -0.35 + Math.sin(t * 6.5) * 0.12;
        }
      } else if (mObsMode) {
        // Tactical companion follow & observation posture during "The Mimic Signal"!
        const dx = mObsTX - muque.root.position.x, dz = mObsTZ - muque.root.position.z;
        const dist = Math.hypot(dx, dz);
        const lookX = dist > 0.85 ? dx : (mObsLX - muque.root.position.x);
        const lookZ = dist > 0.85 ? dz : (mObsLZ - muque.root.position.z);
        const wantRy = Math.atan2(lookX, lookZ);
        let diff = wantRy - muque.root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        muque.root.rotation.y += diff * Math.min(1, dt * 5.2);
        if (dist > 0.85) {
          const sp = Math.min(dist, dt * 4.8);
          muque.root.position.x += (dx / dist) * sp;
          muque.root.position.z += (dz / dist) * sp;
          muque.root.position.y = Math.abs(Math.sin(t * 8.2)) * 0.06;
          muque.update(dt, t, { sprinting: false, speaking: false, showTorch: true });
          mStepAcc += dt;
          if (mStepAcc > 0.36) { mStepAcc = 0; if (onStep) onStep('stone'); }
        } else {
          muque.root.position.y = 0;
          muque.update(dt, t, { sprinting: false, speaking: false, showTorch: true });
          // Alert cautious rifle aim / observation stance looking toward the monolith or sky!
          muque.armR.rotation.x = -0.78 + Math.sin(t * 1.4) * 0.04;
          muque.head.rotation.y = Math.sin(t * 0.9) * 0.18;
          muque.head.rotation.x = mimicAtmo > 0.6 ? -0.32 : 0.0;
        }
      } else {
        muque.root.position.y = 0;
        muque.update(dt, t, { sprinting: false, speaking: false, showTorch: true });
      }
      if (wreck.userData.updateWreck) wreck.userData.updateWreck(t);
      if (blastFx.visible) {
        distPlumes.forEach(p => {
          p.sp.position.y += p.spd * 0.016;
          if (p.sp.position.y > (p.wrapMax || 28)) p.sp.position.y = p.baseY || 1.2;
        });
      }
      if (shipFireGrp.visible) {
        firePlumes.forEach(fp => {
          const s = fp.base * (0.86 + Math.sin(t * 11 + fp.ph) * 0.22);
          fp.sp.scale.set(s, s * 1.12, 1);
        });
        fireLights.forEach((fl, i) => { fl.intensity = 2.0 + Math.sin(t * 13 + i) * 1.1; });
      }
    }
  };
}

// ---------- SCENE 3: High-Definition 180° MQ-01 Cockpit & Interior (ref frames 09/11/13/16/18!) ----------
export function buildBigBridgeScene(quality = 'high') {
  const grp = new THREE.Group();
  const hexMaps = makeHexArmorMaps(2.5, 1.5);
  const greebMaps = makeHullGreebleMaps(2.2, 1.4);
  const grateMaps = makeDeckGrateMaps(5, 5);
  const leatherMaps = makeQuiltedLeatherMaps(1.0, 1.0);
  const cableMaps = makeBraidedCableMaps(14, 1);
  const trussTex = makeBlueTrussTex(10);
  const consoleTexL = makeCockpitConsoleTex(0);
  const consoleTexR = makeCockpitConsoleTex(1);
  const rackTex = makeServerRackTex();
  const padTex = makeControllerPadTex();

  // Live spinning phosphor Radar canvas (mounted right on the Tactical Radar Bank!)
  const radCv = document.createElement('canvas'); radCv.width = radCv.height = 256;
  const radCtx = radCv.getContext('2d');
  const radTex = new THREE.CanvasTexture(radCv); radTex.encoding = THREE.sRGBEncoding;

  // Photorealistic matte anodized dark slate aerospace finish (NASA / ISS Cupola style!)
  const aeroMaps = makeMatteAeroMaps(1.2, 1.0);
  const aeroFloorMaps = makeMatteAeroMaps(2.4, 2.4);
  const aeroWallMaps = makeMatteAeroMaps(1.6, 1.2);
  const armorMat = new THREE.MeshStandardMaterial({
    map: aeroMaps.map, bumpMap: aeroMaps.bumpMap, bumpScale: 0.04,
    color: 0x8e98a6, roughness: 0.68, metalness: 0.28
  });
  const trimMat = new THREE.MeshStandardMaterial({
    map: aeroWallMaps.map, bumpMap: aeroWallMaps.bumpMap, bumpScale: 0.035,
    color: 0x68727e, roughness: 0.56, metalness: 0.38
  });
  const brushedBezelMat = new THREE.MeshStandardMaterial({
    color: 0x56606c, roughness: 0.44, metalness: 0.60
  });
  const darkRecessMat = new THREE.MeshStandardMaterial({
    color: 0x0b0e13, roughness: 0.82, metalness: 0.22
  });
  const deckMat = new THREE.MeshStandardMaterial({
    map: aeroFloorMaps.map, bumpMap: aeroFloorMaps.bumpMap, bumpScale: 0.05,
    color: 0x58626e, roughness: 0.72, metalness: 0.28
  });
  const hexOuterMat = new THREE.MeshStandardMaterial({ map: hexMaps.map, bumpMap: hexMaps.bumpMap, bumpScale: 0.14, roughnessMap: hexMaps.roughnessMap, color: 0x363d46, roughness: 0.60, metalness: 0.46 });
  const roofMat = new THREE.MeshStandardMaterial({ map: aeroWallMaps.map, bumpMap: aeroWallMaps.bumpMap, bumpScale: 0.035, color: 0x646e7a, roughness: 0.62, metalness: 0.32 });
  const bayMat = new THREE.MeshStandardMaterial({ map: greebMaps.map, bumpMap: greebMaps.bumpMap, bumpScale: 0.12, color: 0x343b45, roughness: 0.68, metalness: 0.36 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0x626c78, roughness: 0.40, metalness: 0.66 });
  const cyanStripMat = new THREE.MeshBasicMaterial({ color: 0x4ed4be });
  const blueGlowMat = new THREE.MeshStandardMaterial({ color: 0x161c24, roughness: 0.62, metalness: 0.42, emissive: new THREE.Color(0x07161e), emissiveIntensity: 0.35 });
  const cableMat = new THREE.MeshStandardMaterial({ map: cableMaps.map, bumpMap: cableMaps.bumpMap, bumpScale: 0.08, color: 0x262c35, roughness: 0.62, metalness: 0.45 });

  // Realistic ISS Cupola lighting: deep dark matte slate + soft cool window bounce + subtle warm amber sill pins!
  const amb = new THREE.AmbientLight(0x465468, 0.34);
  const mainLight = new THREE.PointLight(0x9bc8e4, 0.54, 24);
  mainLight.position.set(0, 3.3, -1.6);
  const sideAmberL = new THREE.PointLight(0xffb46a, 0.38, 12);
  sideAmberL.position.set(-4.2, 2.0, -1.2);
  const sideTealR = new THREE.PointLight(0x68cbbd, 0.34, 12);
  sideTealR.position.set(4.2, 2.0, -1.2);
  const windowBounce = new THREE.DirectionalLight(0xaad0ea, 0.38);
  windowBounce.position.set(0, 2.8, -8.5);
  const alarmLight = new THREE.PointLight(0xff2818, 0, 26);
  alarmLight.position.set(0, 3.35, -0.4);
  grp.add(amb, mainLight, sideAmberL, sideTealR, windowBounce, alarmLight);
  let alarmOn = false;

  // Grated dark deck floor + signature glowing mint-cyan edge walkway strips (frame_18!)
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.2, 0.2, 32), deckMat);
  floor.position.set(0, -0.1, -0.6);
  grp.add(floor);
  const floorStrips = [];
  [-1.95, 1.95].forEach(fx => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 5.8), cyanStripMat);
    strip.position.set(fx, 0.02, -0.9);
    grp.add(strip);
    floorStrips.push(strip);
  });

  // Angled matte slate overhead canopy ceiling (matches NASA / ISS cupola frame!)
  const ceilArc = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 7.4, 0.28, 24, 1, false, Math.PI * 0.5, Math.PI), trimMat);
  ceilArc.position.set(0, 3.85, -0.6);
  grp.add(ceilArc);
  // Crisp brushed-aluminum window bezel frame + recessed rib notches + tiny warm amber corner indicator LEDs!
  const bezelTop = new THREE.Mesh(new THREE.CylinderGeometry(6.18, 6.18, 0.10, 32, 1, true, Math.PI * 0.54, Math.PI * 0.92), brushedBezelMat);
  bezelTop.material.side = THREE.DoubleSide; bezelTop.position.set(0, 3.36, -0.35);
  const bezelBot = new THREE.Mesh(new THREE.CylinderGeometry(5.68, 5.68, 0.09, 32, 1, true, Math.PI * 0.52, Math.PI * 0.96), brushedBezelMat);
  bezelBot.material.side = THREE.DoubleSide; bezelBot.position.set(0, 1.71, -0.35);
  const sillTrim = new THREE.Mesh(new THREE.CylinderGeometry(5.58, 5.58, 0.05, 32, 1, true, Math.PI * 0.52, Math.PI * 0.96), chromeMat);
  sillTrim.material.side = THREE.DoubleSide; sillTrim.position.set(0, 1.24, -0.35);
  grp.add(bezelTop, bezelBot, sillTrim);
  [-3.85, -1.95, 1.95, 3.85].forEach(lx => {
    const amberLed = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffb866 }));
    const az = -Math.sqrt(Math.max(1, 5.25 * 5.25 - lx * lx)) + 0.15;
    amberLed.position.set(lx, 1.75, az);
    const ledGlow = new THREE.PointLight(0xffb45c, 0.34, 3.8);
    ledGlow.position.set(lx, 1.82, az + 0.25);
    grp.add(amberLed, ledGlow);
  });
  const overheadCyan = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.06, 0.10), brushedBezelMat);
  overheadCyan.position.set(0, 3.66, 2.4);
  grp.add(overheadCyan);

  // Sharp angled matte-slate beveled canopy struts with brushed silver inner window flange flush with bezels!
  const deskRadius = 4.6;
  const strutAngles = [-1.28, -0.78, -0.34, 0.34, 0.78, 1.28];
  strutAngles.forEach(a => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.3, 0.30), trimMat);
    m.position.set(Math.sin(a) * 6.0, 1.85, -Math.cos(a) * 6.0);
    m.rotation.y = -a;
    m.rotation.x = 0.14;
    const flange = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.72, 0.32), brushedBezelMat);
    flange.position.set(Math.sin(a) * 5.88, 2.53, -Math.cos(a) * 5.88);
    flange.rotation.y = -a;
    flange.rotation.x = 0.14;
    grp.add(m, flange);
  });
  // Top & lower matte slate canopy frames with machined brushed-silver inner lip!
  const brow = new THREE.Mesh(new THREE.CylinderGeometry(6.3, 6.3, 0.36, 28, 1, true, Math.PI * 0.54, Math.PI * 0.92), trimMat);
  brow.material.side = THREE.DoubleSide;
  brow.position.set(0, 3.55, -0.35);
  grp.add(brow);
  // Subtle outer hex-armor nose cowling peeking past lower windshield sill (ref frame_18!)
  const noseHood = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.55, 2.4), hexOuterMat);
  noseHood.position.set(0, 0.72, -6.5); noseHood.rotation.x = 0.16;
  grp.add(noseHood);

  // SIGNATURE BLUE BACKLIT LATTICE TRUSS + 3 BRAIDED ARMORED POWER CABLES shining cleanly across lower windshield sill!
  const lowerWall = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.2, 1.05, 32, 1, true, Math.PI * 0.48, Math.PI * 1.04), armorMat);
  lowerWall.material.side = THREE.DoubleSide;
  lowerWall.position.set(0, 0.50, -0.35);
  grp.add(lowerWall);
  const trussBand = new THREE.Mesh(new THREE.CylinderGeometry(5.65, 5.65, 0.46, 32, 1, true, Math.PI * 0.52, Math.PI * 0.96), blueGlowMat);
  trussBand.material.side = THREE.DoubleSide;
  trussBand.position.set(0, 1.48, -0.35);
  grp.add(trussBand);
  [1.34, 1.46, 1.58].forEach(cy => {
    const cable = new THREE.Mesh(new THREE.TorusGeometry(5.52, 0.055, 8, 48, Math.PI * 0.92), cableMat);
    cable.rotation.x = Math.PI / 2;
    cable.rotation.z = -Math.PI * 0.96;
    cable.position.set(0, cy, -0.35);
    grp.add(cable);
  });

  // High-definition white-rimmed blue holographic side consoles flanking left & right (frame_09 / 11 / 13!)
  [-1, 1].forEach(side => {
    const sc = new THREE.Group();
    const ang = side * 1.38;
    sc.position.set(Math.sin(ang) * 4.55, 0.95, -Math.cos(ang) * 4.55);
    sc.rotation.y = -ang;
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.92, 0.95), armorMat);
    base.position.y = -0.35;
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(2.42, 0.88),
      new THREE.MeshBasicMaterial({ map: side < 0 ? consoleTexL : consoleTexR })
    );
    panel.position.set(0, 0.24, 0.30); panel.rotation.x = -0.62;
    // Matte recessed louver vent hanging cleanly above the side console (frame_09 / 13!)
    const vent = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.52, 0.22), trimMat);
    vent.position.set(0, 1.22, -0.18);
    sc.add(base, panel, vent);
    grp.add(sc);
  });

  // Rear cabin bulkhead SPLIT OPEN around the real sliding airlock doorway!
  const rearWall = new THREE.Group();
  const rwL = new THREE.Mesh(new THREE.BoxGeometry(4.85, 4.2, 0.35), roofMat); rwL.position.set(-3.36, 1.9, 3.85);
  const rwR = new THREE.Mesh(new THREE.BoxGeometry(4.85, 4.2, 0.35), roofMat); rwR.position.set(3.36, 1.9, 3.85);
  const rwTop = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.12, 0.35), roofMat); rwTop.position.set(0, 3.44, 3.85);
  rearWall.add(rwL, rwR, rwTop);

  // Hollow 3-piece beveled door frame (no solid block blocking the doorway!)
  const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.96, 0.42), trimMat); jambL.position.set(-0.98, 1.48, 3.74);
  const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.96, 0.42), trimMat); jambR.position.set(0.98, 1.48, 3.74);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.20, 0.42), trimMat); lintel.position.set(0, 2.96, 3.74);
  grp.add(jambL, jambR, lintel);

  // Restored FREE sliding interior door leading into the Bay 02 / Crew Quarters room (NO passkey required!)
  const doorPanel = new THREE.Group();
  const bayDoorMat = new THREE.MeshStandardMaterial({
    map: aeroWallMaps.map, bumpMap: aeroWallMaps.bumpMap, bumpScale: 0.035,
    color: new THREE.Color('#2c3542').convertSRGBToLinear(), roughness: 0.54, metalness: 0.52
  });
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.82, 2.86, 0.24), bayDoorMat);
  door.position.set(0, 1.43, 3.60);
  const doorWinFrame = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.80, 0.08), trimMat);
  doorWinFrame.position.set(0, 2.16, 3.45);
  const doorWin = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.62), new THREE.MeshBasicMaterial({ color: 0x0b1622, transparent: true, opacity: 0.42 }));
  doorWin.position.set(0, 2.16, 3.40); doorWin.rotation.y = Math.PI;
  const doorBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 14), cyanStripMat);
  doorBtn.rotation.x = Math.PI / 2; doorBtn.position.set(0.64, 1.38, 3.43);
  doorPanel.add(door, doorWinFrame, doorWin, doorBtn);

  // ---------- REAL 3D CREW QUARTERS & REACTOR CORRIDOR (behind the airlock door, z = 3.8 -> 9.6!) ----------
  const bay = new THREE.Group();
  const bayFloor = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.18, 5.8), deckMat); bayFloor.position.set(0, -0.09, 6.75);
  const bayCeil = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.20, 5.8), trimMat); bayCeil.position.set(0, 3.12, 6.75);
  const bayWallL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.3, 5.8), bayMat); bayWallL.position.set(-2.12, 1.56, 6.75);
  const bayWallR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.3, 5.8), bayMat); bayWallR.position.set(2.12, 1.56, 6.75);
  // Hollow 3-piece back bulkhead (leaves a REAL open doorway for the Exterior Blast Gate — never blocks the view outside!)
  const bayBackL = new THREE.Mesh(new THREE.BoxGeometry(1.18, 3.3, 0.26), bayMat); bayBackL.position.set(-1.61, 1.56, 9.55);
  const bayBackR = new THREE.Mesh(new THREE.BoxGeometry(1.18, 3.3, 0.26), bayMat); bayBackR.position.set(1.61, 1.56, 9.55);
  const bayBackT = new THREE.Mesh(new THREE.BoxGeometry(2.10, 0.56, 0.26), bayMat); bayBackT.position.set(0, 2.94, 9.55);
  bay.add(bayFloor, bayCeil, bayWallL, bayWallR, bayBackL, bayBackR, bayBackT);
  // Overhead steel ribs & glowing cyan walkway strips leading inside
  [5.0, 6.7, 8.4].forEach(bz => {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.18, 0.22), trimMat);
    rib.position.set(0, 2.98, bz); bay.add(rib);
  });
  [-0.68, 0.68].forEach(bx => {
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.03, 5.2), cyanStripMat);
    st.position.set(bx, 0.02, 6.6); bay.add(st);
  });
  const bayAmber = new THREE.PointLight(0xffb068, 1.35, 9.5); bayAmber.position.set(0, 2.65, 6.4);
  const bayCyan = new THREE.PointLight(0x48e6cc, 0.9, 7.5); bayCyan.position.set(0.9, 1.5, 7.4);
  bay.add(bayAmber, bayCyan);
  // Left wall: 2 Stacked Crew Sleeping Bunks (Muque's quarters!)
  const mattMat = new THREE.MeshStandardMaterial({ color: 0x2a303d, roughness: 0.9 });
  const pillMat = new THREE.MeshStandardMaterial({ color: 0x4b423c, roughness: 0.88 });
  [0.52, 1.68].forEach(by => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.12, 2.35), trimMat); frame.position.set(-1.45, by, 6.7);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 2.22), mattMat); pad.position.set(-1.45, by + 0.12, 6.7);
    const pill = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.10, 0.42), pillMat); pill.position.set(-1.45, by + 0.22, 7.5);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.10, 0.28), new THREE.MeshBasicMaterial({ color: 0xffc078 })); lamp.position.set(-1.95, by + 0.48, 7.4);
    bay.add(frame, pad, pill, lamp);
  });
  // Right wall: Auxiliary Energy Cell Rack (3 glowing cyan vertical cylinders!) + supply crate
  const cellRack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.25, 1.65), trimMat); cellRack.position.set(1.68, 1.12, 6.7);
  bay.add(cellRack);
  [-0.45, 0, 0.45].forEach(cz => {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.45, 14), new THREE.MeshBasicMaterial({ color: 0x48f0d4, transparent: true, opacity: 0.85 }));
    cyl.position.set(1.42, 1.12, 6.7 + cz);
    const capT = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 14), chromeMat); capT.position.set(1.42, 1.88, 6.7 + cz);
    const capB = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 14), chromeMat); capB.position.set(1.42, 0.36, 6.7 + cz);
    bay.add(cyl, capT, capB);
  });
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.54, 0.92), armorMat); crate.position.set(1.52, 0.27, 8.35);
  bay.add(crate);
  // Glowing circular Reactor Core Observation Hatch preserved cleanly on Bay 02 upper-left wall!
  const hatchRing = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.08, 12, 24), chromeMat);
  hatchRing.position.set(-1.98, 2.15, 8.55); hatchRing.rotation.y = Math.PI / 2;
  const hatchCore = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), new THREE.MeshBasicMaterial({ color: 0xffa852, side: THREE.DoubleSide }));
  hatchCore.position.set(-1.96, 2.15, 8.55); hatchCore.rotation.y = Math.PI / 2;

  // DEDICATED DARK ULTRA-REALISTIC EXTERIOR PASSKEY BLAST GATE on Bay 02's back bulkhead (z = 9.26)!
  const gateSteelMat = new THREE.MeshStandardMaterial({
    map: aeroWallMaps.map, bumpMap: aeroWallMaps.bumpMap, bumpScale: 0.045,
    color: new THREE.Color('#27303c').convertSRGBToLinear(), roughness: 0.42, metalness: 0.78
  });
  const gateDarkMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#11151b').convertSRGBToLinear(), roughness: 0.64, metalness: 0.58
  });
  const hazMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#b88418').convertSRGBToLinear(), roughness: 0.68, metalness: 0.16
  });
  const gateLockMat = new THREE.MeshBasicMaterial({ color: 0xe8241b }); // crisp red = LOCKED, emerald = UNLOCKED

  const exitFrame = new THREE.Group();
  const railTop = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.16, 0.36), gateDarkMat); railTop.position.set(0, 2.74, 9.24);
  const railBot = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.07, 0.42), gateDarkMat); railBot.position.set(0, 0.035, 9.24);
  const sideJL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.74, 0.36), gateDarkMat); sideJL.position.set(-1.08, 1.37, 9.24);
  const sideJR = sideJL.clone(); sideJR.position.x = 1.08;
  const hazStrip = new THREE.Mesh(new THREE.BoxGeometry(2.00, 0.04, 0.18), hazMat); hazStrip.position.set(0, 0.03, 8.98);
  const statusBar = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.08, 0.08), gateLockMat); statusBar.position.set(0, 2.66, 9.04);
  const baySign = makePlateLabel('EXTERIOR EXIT · PASSKEY', '#ffb469');
  baySign.position.set(0, 2.94, 9.18); baySign.rotation.y = Math.PI;
  // Wall-mounted 3D passkey keypad right beside the gate jamb inside Bay 02
  const padBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.40, 0.10), gateDarkMat); padBox.position.set(1.30, 1.38, 9.22);
  const padLed = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.09), gateLockMat); padLed.position.set(1.30, 1.49, 9.16); padLed.rotation.y = Math.PI;
  const padKeys = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.20), new THREE.MeshBasicMaterial({ map: padTex })); padKeys.position.set(1.30, 1.33, 9.16); padKeys.rotation.y = Math.PI;
  const padLight = new THREE.PointLight(0xff3b2f, 0.55, 3.0); padLight.position.set(1.30, 1.44, 8.90);
  // Real glimpse of the dusty M64 planet horizon & amber blast sky right behind the opening exterior blast gate!
  const extCv = document.createElement('canvas'); extCv.width = 256; extCv.height = 256;
  const ex = extCv.getContext('2d');
  const eg = ex.createLinearGradient(0, 0, 0, 256);
  eg.addColorStop(0.0, '#070a14'); eg.addColorStop(0.45, '#1d1620');
  eg.addColorStop(0.62, '#62422c'); eg.addColorStop(0.68, '#2b1e16'); eg.addColorStop(1.0, '#140f0c');
  ex.fillStyle = eg; ex.fillRect(0, 0, 256, 256);
  const gCore = ex.createRadialGradient(128, 86, 4, 128, 86, 64);
  gCore.addColorStop(0, 'rgba(255,222,168,0.92)'); gCore.addColorStop(0.4, 'rgba(218,142,72,0.34)'); gCore.addColorStop(1, 'rgba(0,0,0,0)');
  ex.fillStyle = gCore; ex.fillRect(0, 0, 256, 256);
  const extTex = new THREE.CanvasTexture(extCv); extTex.encoding = THREE.sRGBEncoding;
  const extBack = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.85), new THREE.MeshBasicMaterial({ map: extTex, side: THREE.DoubleSide }));
  extBack.position.set(0, 1.38, 9.72);
  // Real basalt horizon rim silhouette + soft warm exterior light spilling onto the Bay 02 threshold
  const extSillLight = new THREE.PointLight(0xd99054, 0.0, 5.5);
  extSillLight.position.set(0, 1.35, 9.35);
  bay.add(extSillLight);

  const gateLeafL = new THREE.Group();
  const gateLeafR = new THREE.Group();
  [-1, 1].forEach(side => {
    const lf = side < 0 ? gateLeafL : gateLeafR;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(0.98, 2.66, 0.22), gateSteelMat); slab.position.set(side * 0.49, 1.33, 9.24);
    const ribA = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.14, 0.28), gateDarkMat); ribA.position.set(side * 0.49, 0.58, 9.24);
    const ribB = ribA.clone(); ribB.position.y = 1.34;
    const ribC = ribA.clone(); ribC.position.y = 2.38;
    const winF = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.58, 0.28), gateDarkMat); winF.position.set(side * 0.44, 1.92, 9.24);
    const winG = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.46), new THREE.MeshBasicMaterial({ color: 0x0a1420, transparent: true, opacity: 0.52, side: THREE.DoubleSide }));
    winG.position.set(side * 0.44, 1.92, 9.09);
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.25), hazMat); tooth.position.set(side * 0.04, side < 0 ? 1.12 : 1.52, 9.24);
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.82, 8), chromeMat);
    piston.rotation.z = Math.PI / 2; piston.position.set(side * 0.52, 0.26, 9.10);
    lf.add(slab, ribA, ribB, ribC, winF, winG, tooth, piston);
    exitFrame.add(lf);
  });
  exitFrame.add(railTop, railBot, sideJL, sideJR, hazStrip, statusBar, padBox, padLed, padKeys, padLight, extBack);
  bay.add(hatchRing, hatchCore, baySign, exitFrame);
  grp.add(bay);

  // Vertical open gear / rifle locker with recessed shelf & twin dark rifle silhouettes (frame_16!)
  const lockerBack = new THREE.Mesh(new THREE.BoxGeometry(1.38, 2.75, 0.56), trimMat);
  lockerBack.position.set(2.42, 1.38, 3.46);
  const lockerRecess = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.95), new THREE.MeshBasicMaterial({ color: 0x080b10 }));
  lockerRecess.position.set(2.42, 1.58, 3.17); lockerRecess.rotation.y = Math.PI;
  const rifleGrp = new THREE.Group();
  [-0.25, 0.25].forEach(rx => {
    const r = new THREE.Group();
    r.position.set(2.42 + rx, 0, 3.10);
    // Detailed sci-fi plasma scout rifle silhouette (stock, grip, receiver, cell pack, optic rail, barrel, shroud)
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.44, 0.14), trimMat); stock.position.set(0, 0.92, -0.02);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.11), trimMat); grip.position.set(0, 1.24, -0.09); grip.rotation.x = 0.28;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.86, 0.17), armorMat); body.position.set(0, 1.56, 0.0);
    const cell = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.10), cyanStripMat); cell.position.set(0, 1.48, -0.09);
    const optic = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.30, 0.08), chromeMat); optic.position.set(0, 1.66, 0.12);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.62, 10), chromeMat); barrel.position.set(0, 2.26, 0.01);
    const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 0.09), trimMat); muzzle.position.set(0, 2.52, 0.01);
    r.add(stock, grip, body, cell, optic, barrel, muzzle);
    rifleGrp.add(r);
  });
  grp.add(rifleGrp);
  const lockerGlow = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.08, 0.08), cyanStripMat);
  lockerGlow.position.set(2.42, 2.84, 3.12);
  const lockerLight = new THREE.PointLight(0x42dec8, 0.15, 4.5);
  lockerLight.position.set(2.42, 2.55, 2.85);

  // Rear-left Engineering Blade Server & Breaker Rack + Rear-right Telemetry Rack (detailed ship computers!)
  const srvL = new THREE.Mesh(new THREE.BoxGeometry(1.32, 2.72, 0.62), trimMat);
  srvL.position.set(-2.55, 1.36, 3.44);
  const srvLFace = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 2.48), new THREE.MeshBasicMaterial({ map: rackTex }));
  srvLFace.position.set(-2.55, 1.36, 3.12); srvLFace.rotation.y = Math.PI;
  const srvR = new THREE.Mesh(new THREE.BoxGeometry(1.32, 2.72, 0.62), trimMat);
  srvR.position.set(-4.08, 1.36, 3.10); srvR.rotation.y = 0.28;
  const srvRFace = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 2.48), new THREE.MeshBasicMaterial({ map: rackTex }));
  srvRFace.position.set(-3.99, 1.36, 2.79); srvRFace.rotation.y = Math.PI + 0.28;

  // Dedicated angled Tactical Circular Radar Pedestal cleanly between [2] SHIELDS and [3] HELM (no console overlap!)
  const radPed = new THREE.Group();
  radPed.position.set(-1.32, 0, -3.48); radPed.rotation.y = 0.24; radPed.scale.setScalar(0.68);
  const radBase = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.96, 0.56), armorMat); radBase.position.y = 0.48;
  const radTrim = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.86, 0.045), brushedBezelMat); radTrim.position.set(0, 1.24, 0.025); radTrim.rotation.x = -0.35;
  const radHood = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.82, 0.20), trimMat); radHood.position.set(0, 1.24, -0.09); radHood.rotation.x = -0.35;
  const radScr = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.76), new THREE.MeshBasicMaterial({ map: radTex }));
  radScr.position.set(0, 1.24, 0.058); radScr.rotation.x = -0.35;
  const radPad = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.24), new THREE.MeshBasicMaterial({ map: padTex }));
  radPad.position.set(0, 0.97, 0.22); radPad.rotation.x = -Math.PI / 2 + 0.18;
  radPed.add(radBase, radHood, radTrim, radScr, radPad);

  // Right-side Tactical Telemetry Mini-Tower cleanly between [3] HELM and [4] STAR MAP (no console overlap!)
  const navPed = new THREE.Group();
  navPed.position.set(1.32, 0, -3.48); navPed.rotation.y = -0.24; navPed.scale.setScalar(0.68);
  const navBase = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.96, 0.56), armorMat); navBase.position.y = 0.48;
  const navTrim = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.50, 0.05), brushedBezelMat); navTrim.position.set(0, 1.20, 0.045); navTrim.rotation.x = -0.45;
  const navScr = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.42), new THREE.MeshBasicMaterial({ map: consoleTexR }));
  navScr.position.set(0, 1.20, 0.09); navScr.rotation.x = -0.45;
  const navPad = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.26), new THREE.MeshBasicMaterial({ map: padTex }));
  navPad.position.set(0, 0.98, 0.24); navPad.rotation.x = -Math.PI / 2 + 0.2;
  navPed.add(navBase, navTrim, navScr, navPad);

  grp.add(rearWall, doorPanel, lockerBack, lockerRecess, lockerGlow, lockerLight, srvL, srvLFace, srvR, srvRFace, radPed, navPed);

  // Signature diamond-quilted espresso leather armored pilot chair facing the front consoles!
  const muqueSeat = buildArmoredPilotChair(leatherMaps, armorMat, trimMat);
  muqueSeat.position.set(1.62, 0, -1.65); muqueSeat.rotation.y = Math.PI - 0.22;
  grp.add(muqueSeat);

  let airlockOpen = false, airlockSlide = 0, exitGateOpen = false, exitGateUnlocked = false, exitGateSlide = 0, lockerOpen = false, muqueStepAccum = 0;
  let muqueBoost = false, muqueArmed = false;
  let seatSwivel = false, stealthMode = false, airflowOn = true, reactorPowered = false;
  let shieldTestT = 0, yokeTestT = 0, arrayBoostT = 0, conduitPulseT = 0, rackPull = 0;
  let reactorTubeMat = null;

  // High-detail deterministic P2 (Muque) standing/leaning beside Kael — clear of [4] STAR MAP
  let muque = buildP2Character(quality);
  muque.root.scale.setScalar(1.14);
  muque.root.position.set(2.55, 0, -1.95);
  muque.root.rotation.y = -0.82;
  muque.setTorchVisible(false);
  grp.add(muque.root);
  const muqueGoal = { x: 2.55, z: -1.95, ry: -0.82 };

  // Compact plasma scout rifle attached to Muque's right hand when she grabs weapons in Act V!
  const muqueRifle = new THREE.Group();
  const mrBody = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.11, 0.56), gateDarkMat);
  mrBody.position.set(0, -0.52, 0.16);
  const mrBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.34, 8), chromeMat);
  mrBar.rotation.x = Math.PI / 2; mrBar.position.set(0, -0.50, 0.54);
  const mrCell = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.075, 0.14), new THREE.MeshBasicMaterial({ color: 0x48f0d4 }));
  mrCell.position.set(0, -0.58, 0.12);
  muqueRifle.add(mrBody, mrBar, mrCell);
  muqueRifle.visible = false;
  muque.armR.add(muqueRifle);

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
  let muqueSeated = false, muqueSeatProg = 0, muqueIgnite = false;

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

  // Register ALL interactive ship elements (door, locker, chair, side consoles, vents, conduits, yoke!)
  const makeHit = (w, h, d, x, y, z, ry, id, tip) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    m.position.set(x, y, z); m.rotation.y = ry;
    m.userData = { stationId: id, tip };
    grp.add(m); clickables.push(m);
  };
  makeHit(2.0, 3.0, 0.6, 0, 1.5, 3.5, 0, 'airlock', 'BAY 02 ROOM DOOR · Open / Close');
  makeHit(2.5, 2.8, 0.9, 0.12, 1.4, 9.0, 0, 'exit_gate', 'EXTERIOR BLAST GATE · Passkey Keypad');
  makeHit(1.5, 2.8, 0.8, 2.42, 1.45, 3.25, 0, 'locker', 'GEAR LOCKER · Click to Unlock / Rack');
  makeHit(0.95, 1.65, 0.9, 1.62, 0.85, -1.65, 0, 'chair', 'CO-PILOT CHAIR · Click to Swivel');
  // Left & Right white-rimmed side consoles (stealth lighting toggle & RCS purge!)
  makeHit(2.6, 1.0, 1.1, Math.sin(-1.38) * 4.55, 1.0, -Math.cos(-1.38) * 4.55, 1.38, 'sys_left', 'LIGHTING CONSOLE · Toggle Stealth / Cruise');
  makeHit(2.6, 1.0, 1.1, Math.sin(1.38) * 4.55, 1.0, -Math.cos(1.38) * 4.55, -1.38, 'sys_right', 'RCS CONSOLE · Purge Coolant Vent');
  // Overhead louver air vents (life-support airflow fan toggle!)
  makeHit(1.85, 0.7, 0.5, Math.sin(-1.38) * 4.55, 2.18, -Math.cos(-1.38) * 4.55, 1.38, 'vent_left', 'AIR VENT · Toggle Life-Support Fan');
  makeHit(1.85, 0.7, 0.5, Math.sin(1.38) * 4.55, 2.18, -Math.cos(1.38) * 4.55, -1.38, 'vent_right', 'AIR VENT · Toggle Life-Support Fan');
  // Braided armored power conduits across lower front sill (power diagnostic sweep!)
  makeHit(5.2, 0.52, 0.65, 0, 1.48, -5.4, 0, 'conduits', 'POWER CONDUITS · Run Diagnostic Sweep');
  // Remove separate blocking yoke hitbox so clicking center Helm always hits [3] HELM cleanly!
  // Radar Tower, Nav Telemetry Terminal & Blade Server Racks (matched to scaled pedestal positions!)
  makeHit(0.72, 1.15, 0.55, -1.32, 0.65, -3.48, 0.24, 'radar_bank', 'LONG-RANGE RADAR · Sweep Contacts');
  makeHit(0.72, 1.05, 0.55, 1.32, 0.62, -3.48, -0.24, 'nav_bank', 'NAV COMPUTER · Run Trajectory Check');
  makeHit(1.4, 2.7, 0.8, -2.55, 1.36, 3.25, 0, 'server_left', 'CORE SERVER RACK · Check Bus Diagnostics');
  makeHit(1.4, 2.7, 0.8, -4.0, 1.36, 2.9, 0.28, 'server_right', 'COMMS BUFFER RACK · Ping Signal Log');
  // Clickable objects inside the Crew Quarters bay behind the airlock door!
  makeHit(1.2, 2.4, 2.4, -1.45, 1.25, 6.7, 0, 'bunk', 'CREW BUNKS · Lie Down & Rest');
  makeHit(0.9, 2.3, 1.8, 1.55, 1.15, 6.7, 0, 'cells', 'AUX ENERGY CELL · Grab for Reactor');
  makeHit(0.95, 0.78, 1.05, 1.52, 0.42, 8.35, 0, 'patch_crate', 'HULL PATCH KIT · Grab Supply');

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

    const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.72, 0.95), armorMat);
    consoleBox.position.y = -0.25;
    g.add(consoleBox);
    // Brushed-aluminum Cupola bezel frame + recessed dark screen housing + curved side grab bars!
    const scrBezel = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.80, 0.05), brushedBezelMat);
    scrBezel.position.set(0, 0.31, 0.125); scrBezel.rotation.x = -0.35;
    const scrRecess = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.72, 0.04), darkRecessMat);
    scrRecess.position.set(0, 0.318, 0.138); scrRecess.rotation.x = -0.35;
    g.add(scrBezel, scrRecess);
    [-0.84, 0.84].forEach(gx => {
      const grab = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 16, Math.PI), chromeMat);
      grab.position.set(gx, 0.19, 0.34); grab.rotation.set(-0.55, gx < 0 ? 0.35 : -0.35, 0);
      g.add(grab);
    });
    // Crisp illuminated mechanical keyboard / controller switch bank on every station lip!
    const kb = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 0.34), new THREE.MeshBasicMaterial({ map: padTex }));
    kb.position.set(0, 0.12, 0.38); kb.rotation.x = -Math.PI / 2 + 0.16;
    g.add(kb);

    // Angled console glass screen
    const scrMat = d.id === 'array'
      ? new THREE.MeshBasicMaterial({ map: arrTex })
      : (d.id === 'shields'
        ? new THREE.MeshBasicMaterial({ map: shdTex })
        : (d.id === 'helm'
          ? new THREE.MeshBasicMaterial({ map: helmTex })
          : new THREE.MeshBasicMaterial({ color: 0x03060a })));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 0.68), scrMat);
    scr.position.set(0, 0.326, 0.168); scr.rotation.x = -0.35;
    g.add(scr);

    if (d.id === 'helm') {
      // Upgraded curved twin-grip interceptor flight yoke + central mini-HUD screen & red thumb buttons (frame_18!)
      yokePivot = new THREE.Group();
      yokePivot.position.set(0, -0.02, 0.56);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 0.50, 12), trimMat);
      stem.position.set(0, 0.22, -0.04); stem.rotation.x = 0.22;
      const miniHud = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.05), chromeMat);
      miniHud.position.set(0, 0.49, 0.06); miniHud.rotation.x = -0.42;
      const miniGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.23, 0.11), new THREE.MeshBasicMaterial({ map: helmTex }));
      miniGlow.position.set(0, 0.49, 0.09); miniGlow.rotation.x = -0.42;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.075, 0.075), chromeMat);
      bar.position.set(0, 0.42, 0.02);
      const wrapMat = new THREE.MeshStandardMaterial({ color: 0x3b261d, roughness: 0.72, metalness: 0.12 });
      const redBtn = new THREE.MeshBasicMaterial({ color: 0xff4c4c });
      const gripL = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.048, 0.22, 10), wrapMat); gripL.position.set(-0.29, 0.48, 0.04); gripL.rotation.x = -0.2;
      const gripR = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.048, 0.22, 10), wrapMat); gripR.position.set(0.29, 0.48, 0.04); gripR.rotation.x = -0.2;
      const btnL = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), redBtn); btnL.position.set(-0.29, 0.57, 0.06);
      const btnR = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), redBtn); btnR.position.set(0.29, 0.57, 0.06);
      yokePivot.add(stem, miniHud, miniGlow, bar, gripL, gripR, btnL, btnR);
      g.add(yokePivot);
    }
    if (d.id === 'reactor') {
      // Physical vertical glowing core cylinder
      reactorTubeMat = new THREE.MeshBasicMaterial({ color: 0xffb469, transparent: true, opacity: 0.72 });
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.85, 14), reactorTubeMat);
      tube.position.set(-0.62, 0.55, 0.05);
      g.add(tube);
    }
    if (d.id === 'starmap') {
      holoGrp.scale.setScalar(0.46);
      holoGrp.position.set(0, 0.14, 0.32);
      g.add(holoGrp);
    }

    const plate = makePlateLabel(d.title, d.color);
    plate.position.set(0, d.id === 'starmap' ? 1.02 : 0.86, 0.08);
    plate.visible = false; // No cluttered floating nameplates — hover tooltip shows name cleanly!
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
      reactorPowered = powered;
      amb.intensity = powered ? (stealthMode ? 0.24 : 0.40) : 0.18;
      mainLight.color.setHex(stealthMode ? 0xff4c38 : 0x9bc8e4);
      mainLight.intensity = powered ? (stealthMode ? 0.65 : 0.72) : 0.28;
      sideAmberL.intensity = powered ? 0.48 : 0.20;
      sideTealR.color.setHex(stealthMode ? 0xff6b38 : 0x68cbbd);
      sideTealR.intensity = powered ? 0.42 : 0.20;
      cyanStripMat.color.setHex(powered ? (stealthMode ? 0xe04832 : 0x34bda8) : 0x163834);
    },
    toggleReactorPower() {
      reactorPowered = !reactorPowered;
      this.setPowerLevel(reactorPowered);
      return reactorPowered;
    },
    toggleStealthLighting() {
      stealthMode = !stealthMode;
      this.setPowerLevel(reactorPowered);
      return stealthMode;
    },
    setEmergencyAlarm(on) {
      alarmOn = Boolean(on);
      if (!alarmOn) {
        alarmLight.intensity = 0;
        bayAmber.color.setHex(0xffb068);
        bayAmber.intensity = 1.35;
        this.setPowerLevel(reactorPowered);
      }
    },
    toggleAirflow() {
      airflowOn = !airflowOn;
      return airflowOn;
    },
    triggerShieldTest() { shieldTestT = 2.1; },
    triggerYokeTest() { yokeTestT = 1.6; },
    triggerArrayBoost() { arrayBoostT = 3.2; },
    triggerConduitSweep() { conduitPulseT = 2.0; },
    toggleChairSwivel() {
      seatSwivel = !seatSwivel;
      return seatSwivel;
    },
    markDone(id) {
      if (stations[id]) {
        stations[id].done = true;
        stations[id].glow.visible = false;
      }
    },
    resetStations() {
      Object.values(stations).forEach(st => { st.done = false; st.glow.visible = true; st.plate.visible = false; });
    },
    setFlightMode(inFlight) {
      Object.values(stations).forEach(st => {
        st.plate.visible = false;
        if (inFlight) st.glow.visible = false;
      });
    },
    setMuqueTarget(x, z, ry) {
      muqueGoal.x = x; muqueGoal.z = z; muqueGoal.ry = ry;
    },
    setMuqueSpeedBoost(boost) {
      muqueBoost = Boolean(boost);
    },
    setMuqueArmed(armed) {
      muqueArmed = Boolean(armed);
      muqueRifle.visible = muqueArmed;
    },
    setMuqueSeated(seated, ignite = false) {
      muqueSeated = Boolean(seated);
      muqueIgnite = Boolean(ignite);
      if (muqueSeated) {
        muqueGoal.x = 1.60; muqueGoal.z = -1.78; muqueGoal.ry = Math.PI - 0.22; // facing forward (-Z) seated against backrest!
      }
    },
    setCharQuality(q) {
      const pos = muque.root.position.clone(), ry = muque.root.rotation.y;
      grp.remove(muque.root);
      muque = buildP2Character(q);
      muque.root.scale.setScalar(1.14);
      muque.root.position.copy(pos); muque.root.rotation.y = ry;
      muque.setTorchVisible(false);
      muque.armR.add(muqueRifle);
      muqueRifle.visible = muqueArmed;
      grp.add(muque.root);
    },
    snapMuque(x, z, ry) {
      muque.root.position.set(x, 0, z);
      muque.root.rotation.y = ry;
      muqueGoal.x = x; muqueGoal.z = z; muqueGoal.ry = ry;
      muqueSeated = false; muqueSeatProg = 0; muqueIgnite = false;
    },
    setRepairFX(step) {
      activeRepair = step;
      sparks.visible = step === 1;
      if (step !== 1) weldLight.intensity = 0;
      if (step !== 2) shieldPulse.material.opacity = 0;
    },
    toggleAirlock() {
      airlockOpen = !airlockOpen;
      return airlockOpen;
    },
    isAirlockOpen() {
      return airlockOpen && airlockSlide > 0.65;
    },
    setAirlockUnlocked(u) {
      exitGateUnlocked = Boolean(u);
      const col = exitGateUnlocked ? 0x42f5c0 : 0xe8241b;
      gateLockMat.color.setHex(col);
      padLight.color.setHex(col);
    },
    isAirlockUnlocked() {
      return exitGateUnlocked;
    },
    setAirlockOpen(open) {
      if (open && !exitGateUnlocked) return false;
      exitGateOpen = Boolean(open);
      return exitGateOpen;
    },
    toggleExitGate() {
      if (!exitGateUnlocked) return false;
      exitGateOpen = !exitGateOpen;
      return exitGateOpen;
    },
    isExitGateOpen() {
      return exitGateUnlocked && exitGateOpen && exitGateSlide > 0.65;
    },
    toggleLocker() {
      lockerOpen = !lockerOpen;
      lockerLight.intensity = lockerOpen ? 1.85 : 0.15;
      return lockerOpen;
    },
    setLockerOpen(open) {
      lockerOpen = Boolean(open);
      lockerLight.intensity = lockerOpen ? 1.85 : 0.15;
      return lockerOpen;
    },
    update(dt, t, activeId, flight = null, onStep = null) {
      // Smooth FREE sliding Bay 02 room door!
      airlockSlide += ((airlockOpen ? 1 : 0) - airlockSlide) * Math.min(1, dt * 3.0);
      doorPanel.position.x = -airlockSlide * 1.55;
      // Dual interlocking exterior blast-gate leaves inside Bay 02 (unlocked with passkey 7409!)
      exitGateSlide += ((exitGateOpen && exitGateUnlocked ? 1 : 0) - exitGateSlide) * Math.min(1, dt * 2.2);
      gateLeafL.position.x = -exitGateSlide * 0.96;
      gateLeafR.position.x =  exitGateSlide * 0.96;
      extSillLight.intensity = exitGateSlide * 1.45;
      // Strobing crimson emergency & fire alarm lighting inside MQ-01 during Act V blasts!
      if (alarmOn) {
        const pulse = Math.pow(0.5 + 0.5 * Math.sin(t * 5.8), 2.0);
        alarmLight.intensity = 0.4 + pulse * 3.2;
        cyanStripMat.color.setHex(pulse > 0.42 ? 0xff3424 : 0x4a0e0c);
        mainLight.color.setHex(0xff3824);
        mainLight.intensity = 0.35 + pulse * 0.95;
        bayAmber.color.setHex(0xff3020);
        bayAmber.intensity = 0.5 + pulse * 1.8;
      }
      // Scout rifles visibly slide out & tilt slightly when unlocked!
      rackPull += ((lockerOpen ? 1 : 0) - rackPull) * Math.min(1, dt * 3.5);
      rifleGrp.position.z = -rackPull * 0.22;
      rifleGrp.rotation.x = rackPull * 0.08;
      // Co-pilot armored leather chair smoothly swivels toward / away from console!
      const targetSeatRy = seatSwivel ? 0.95 : Math.PI - 0.22;
      muqueSeat.rotation.y += (targetSeatRy - muqueSeat.rotation.y) * Math.min(1, dt * 3.0);
      // Pulsing reactor tube + diagnostic conduit sweep + interactive shield/yoke tests!
      if (reactorTubeMat) {
        reactorTubeMat.opacity = reactorPowered ? 0.65 + Math.sin(t * 4.2) * 0.2 : 0.16;
      }
      if (conduitPulseT > 0) {
        conduitPulseT = Math.max(0, conduitPulseT - dt);
        blueGlowMat.emissive.setRGB(0.18 + Math.sin(t * 22) * 0.14, 0.52 + Math.sin(t * 16) * 0.22, 0.78);
        blueGlowMat.emissiveIntensity = 1.25;
      } else {
        blueGlowMat.emissive.setHex(reactorPowered ? 0x0c242e : 0x060d12);
        blueGlowMat.emissiveIntensity = reactorPowered ? 0.48 : 0.18;
      }
      if (shieldTestT > 0) {
        shieldTestT = Math.max(0, shieldTestT - dt);
        const sc = 0.45 + (2.1 - shieldTestT) * 1.55;
        shieldPulse.scale.set(sc, sc, 1);
        shieldPulse.material.opacity = Math.min(0.82, shieldTestT * 0.52);
      } else if (activeRepair !== 2) {
        shieldPulse.material.opacity = 0;
      }
      if (arrayBoostT > 0) arrayBoostT = Math.max(0, arrayBoostT - dt);
      if (yokeTestT > 0) yokeTestT = Math.max(0, yokeTestT - dt);

      // Smooth Muque walking / seated-pilot motion across the bridge + subtle metallic footstep triggers!
      const dxm = muqueGoal.x - muque.root.position.x;
      const dzm = muqueGoal.z - muque.root.position.z;
      const distM = Math.hypot(dxm, dzm);
      const moving = distM > 0.08 && muqueSeatProg < 0.3;
      const moveRate = muqueBoost ? 5.2 : (muqueSeated ? 2.6 : 1.9);
      muque.root.position.x += dxm * Math.min(1, dt * moveRate);
      muque.root.position.z += dzm * Math.min(1, dt * moveRate);
      let ryDiff = muqueGoal.ry - muque.root.rotation.y;
      while (ryDiff > Math.PI) ryDiff -= Math.PI * 2;
      while (ryDiff < -Math.PI) ryDiff += Math.PI * 2;
      muque.root.rotation.y += ryDiff * Math.min(1, dt * (muqueBoost ? 9.0 : (muqueSeated ? 4.2 : 2.4)));

      // Smoothly lower Muque into her quilted leather pilot seat when launching!
      const wantSeat = (muqueSeated && distM < 0.45) ? 1 : 0;
      muqueSeatProg += (wantSeat - muqueSeatProg) * Math.min(1, dt * 3.0);
      const seatY = -0.32 * muqueSeatProg;

      muque.root.position.y = seatY + (moving ? Math.abs(Math.sin(t * (muqueBoost ? 14.5 : 8.5))) * (muqueBoost ? 0.09 : 0.05) : 0);
      if (moving) {
        muqueStepAccum += dt;
        if (muqueStepAccum > (muqueBoost ? 0.22 : (muqueSeated ? 0.30 : 0.44))) { muqueStepAccum = 0; if (onStep) onStep('metal'); }
      } else { muqueStepAccum = 0; }
      muque.update(dt, t, { sprinting: moving && (muqueBoost || muqueSeated), speaking: activeRepair > 0 || muqueBoost, showTorch: false });
      if (muqueArmed && muqueSeatProg < 0.25) {
        muque.armR.rotation.x = -0.95;
        muque.armR.rotation.z = 0.08;
      }
      if (muqueSeatProg > 0.25) {
        muque.legL.rotation.x = -1.35 * muqueSeatProg;
        muque.legR.rotation.x = -1.35 * muqueSeatProg;
      }
      if (muqueIgnite && muqueSeatProg > 0.4) {
        muque.torso.rotation.x = -0.08;
        muque.armR.rotation.x = -1.18 + Math.sin(t * 3.5) * 0.05;
        muque.armL.rotation.x = -0.82;
      } else if (muqueSeatProg > 0.4) {
        muque.torso.rotation.x = -0.08;
        muque.armR.rotation.x = -0.58;
        muque.armL.rotation.x = -0.52;
      } else if (activeRepair > 0) {
        muque.armR.rotation.x = -0.95 + Math.sin(t * 10) * 0.14;
      }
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
        const yIn = flight ? flight.yIn : (yokeTestT > 0 ? Math.sin(t * 7.5) * 0.95 : 0);
        const pIn = flight ? flight.pIn : (yokeTestT > 0 ? Math.cos(t * 5.2) * 0.72 : 0);
        yokePivot.rotation.z += (-yIn * 0.36 - yokePivot.rotation.z) * Math.min(1, dt * 8);
        yokePivot.rotation.x += (-pIn * 0.24 - yokePivot.rotation.x) * Math.min(1, dt * 8);
      }

      Object.values(stations).forEach(st => {
        if (!st.done && activeId !== null) {
          const isNext = st.def.id === activeId;
          st.glow.visible = true;
          st.glow.material.opacity = isNext ? 0.58 + Math.sin(t * 4.2) * 0.25 : 0.14;
          const sc = isNext ? 0.85 + Math.sin(t * 4.2) * 0.12 : 0.45;
          st.glow.scale.set(sc, sc, 1);
        } else if (!st.done) {
          st.glow.visible = false;
        }
      });

      if (tick++ % 3 === 0) {
        // Animate live circular phosphor LONG-RANGE RADAR sweep!
        radCtx.fillStyle = '#040d14'; radCtx.fillRect(0, 0, 256, 256);
        radCtx.strokeStyle = 'rgba(72,226,198,0.28)'; radCtx.lineWidth = 1.6;
        [40, 76, 110].forEach(rr => { radCtx.beginPath(); radCtx.arc(128, 128, rr, 0, Math.PI * 2); radCtx.stroke(); });
        radCtx.beginPath(); radCtx.moveTo(18, 128); radCtx.lineTo(238, 128); radCtx.moveTo(128, 18); radCtx.lineTo(128, 238); radCtx.stroke();
        const sa = t * 1.65;
        const sg = radCtx.createRadialGradient(128, 128, 4, 128, 128, 112);
        sg.addColorStop(0, 'rgba(72,240,204,0.18)'); sg.addColorStop(1, 'rgba(72,240,204,0)');
        radCtx.fillStyle = sg; radCtx.beginPath(); radCtx.moveTo(128, 128); radCtx.arc(128, 128, 112, sa - 0.52, sa); radCtx.closePath(); radCtx.fill();
        radCtx.strokeStyle = '#62f5c8'; radCtx.lineWidth = 2.6;
        radCtx.beginPath(); radCtx.moveTo(128, 128); radCtx.lineTo(128 + Math.cos(sa) * 110, 128 + Math.sin(sa) * 110); radCtx.stroke();
        // M64 (center), Hoag's Object blip, Unknown Signal blip!
        radCtx.fillStyle = '#ffb469'; radCtx.beginPath(); radCtx.arc(128, 128, 4.5, 0, Math.PI * 2); radCtx.fill();
        radCtx.fillStyle = '#7cb8ff'; radCtx.beginPath(); radCtx.arc(72, 168, 4.0, 0, Math.PI * 2); radCtx.fill();
        radCtx.fillStyle = (Math.sin(t * 5) > 0) ? '#ff8ea8' : '#7a3446';
        radCtx.beginPath(); radCtx.arc(192, 68, 5.2, 0, Math.PI * 2); radCtx.fill();
        radCtx.fillStyle = '#9cf5da'; radCtx.font = 'bold 11px monospace';
        radCtx.fillText('M64', 135, 124); radCtx.fillText('UNK', 198, 66); radCtx.fillText('HOAG', 40, 182);
        radTex.needsUpdate = true;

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
        arrCtx.strokeStyle = arrayBoostT > 0 ? '#7efce8' : '#ff8ea8';
        arrCtx.lineWidth = arrayBoostT > 0 ? 3.8 : 3; arrCtx.beginPath();
        const ampMul = arrayBoostT > 0 ? 2.1 : 1.0;
        for (let x = 0; x <= 256; x += 4) {
          const y = 64 + Math.sin(x * 0.065 - t * 4.2) * (16 + Math.sin(t * 1.8) * 14) * ampMul;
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
