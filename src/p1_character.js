// Deterministic High-Detail Shared 1P/3P Player Character Module for P1 (Space Mechanic)
// Fixed P1_SPEC + seeded PRNG (mulberry32) guarantees identical face, hair, suit & proportions across reloads and views.
// Single rig powers BOTH First-Person (hidden head, visible chest/legs/boots + IK arms/hands) and Third-Person (full body).
// Hands & 5-finger articulation ALWAYS remain high-detail even on 'medium' / 'low' quality tiers.

export const SUIT_LOADOUTS = Object.freeze({
  mechanic: Object.freeze({
    name: 'Mechanic Suit',
    weapon: 'Arc Welder',
    weaponDesc: 'High-precision plasma cutter & hull welder.',
    power: 'Field Patch',
    powerDesc: 'Cyan weld surge — restores +25% shield integrity.',
    cooldown: 10,
    color: '#52f2d8'
  }),
  scout: Object.freeze({
    name: 'Scout Coat',
    weapon: 'Pulse Carbine',
    weaponDesc: 'Rapid-cycle aqua plasma carbine.',
    power: 'Phase Dash',
    powerDesc: 'Micro-thruster burst forward + radar scan pulse.',
    cooldown: 7,
    color: '#5bc6bc'
  }),
  exo: Object.freeze({
    name: 'Exo Armor',
    weapon: 'Rail-Gauntlet',
    weaponDesc: 'Arm-mounted heavy kinetic impact cannon.',
    power: 'Shockwave Slam',
    powerDesc: 'Expands a blast ring that shatters nearby boulders.',
    cooldown: 9,
    color: '#d4a63a'
  })
});

export const P1_SPEC = Object.freeze({
  id: 'P1_MECH_V1',
  seed: 20261230,
  height: 1.78,
  palette: Object.freeze({
    whiteSuit:   '#d6d8d4',
    whiteShade:  '#aeb2ae',
    bluePanel:   '#2c4b66',
    blueDark:    '#1f3549',
    redSafety:   '#a82d25',
    rubber:      '#1c2127',
    metal:       '#727d8a',
    metalDark:   '#3b434d',
    glass:       '#7fa8bd',
    skinBase:    '#c99f85',
    skinShadow:  '#8d6550',
    hairBase:    '#38424d',
    hairDark:    '#1f262e',
    hairHighlight:'#556372',
    irisOuter:   '#33291b',
    irisMid:     '#685234',
    irisInner:   '#a28b5a',
    ledTeal:     '#5cd8c8',
    ledAmber:    '#f2aa55'
  }),
  tiers: Object.freeze({
    high: Object.freeze({
      texSize: 512, faceSize: 1024, headSegW: 44, headSegH: 34,
      limbSeg: 18, extraDetails: true, fineStitch: true
    }),
    medium: Object.freeze({
      texSize: 512, faceSize: 512, headSegW: 30, headSegH: 22,
      limbSeg: 14, extraDetails: true, fineStitch: true
    }),
    low: Object.freeze({
      texSize: 256, faceSize: 512, headSegW: 22, headSegH: 18,
      limbSeg: 10, extraDetails: false, fineStitch: false
    })
  })
});

function mulberry32(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
function smoothstep(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}
function lin(hex) {
  return new THREE.Color(hex).convertSRGBToLinear();
}
function makeCanvas(w, h = w) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  return { cv, ctx: cv.getContext('2d') };
}
function toTex(cv, isColor = true, repeat = [1, 1]) {
  const t = new THREE.CanvasTexture(cv);
  if (isColor) t.encoding = THREE.sRGBEncoding;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.needsUpdate = true;
  return t;
}
function heightCanvasToNormal(hCv, strength = 2.0) {
  const W = hCv.width, H = hCv.height;
  const src = hCv.getContext('2d').getImageData(0, 0, W, H).data;
  const { cv, ctx } = makeCanvas(W, H);
  const img = ctx.createImageData(W, H);
  const d = img.data;
  const s = (x, y) => src[(((y + H) % H) * W + ((x + W) % W)) * 4] / 255;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dx = (s(x + 1, y) - s(x - 1, y)) * strength;
      const dy = (s(x, y + 1) - s(x, y - 1)) * strength;
      const len = Math.hypot(dx, dy, 1.0);
      const i = (y * W + x) * 4;
      d[i] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      d[i + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      d[i + 2] = Math.round(((1.0 / len) * 0.5 + 0.5) * 255);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return toTex(cv, false);
}

// ---------- Deterministic PBR Texture Generators ----------
function makeSuitFabricPBR(S, baseHex, seed, fineStitch = true, grime = 0.25) {
  const rnd = mulberry32(seed);
  const c0 = new THREE.Color(baseHex);
  const r0 = Math.round(c0.r * 255), g0 = Math.round(c0.g * 255), b0 = Math.round(c0.b * 255);
  const { cv: cCv, ctx: cx } = makeCanvas(S);
  const { cv: hCv, ctx: hx } = makeCanvas(S);
  const { cv: rCv, ctx: rx } = makeCanvas(S);

  cx.fillStyle = baseHex; cx.fillRect(0, 0, S, S);
  hx.fillStyle = '#808080'; hx.fillRect(0, 0, S, S);
  rx.fillStyle = '#d6d6d6'; rx.fillRect(0, 0, S, S);

  // Ripstop woven cross-hatch
  const step = Math.max(4, Math.floor(S / 64));
  for (let y = 0; y < S; y += step) {
    for (let x = 0; x < S; x += step) {
      const alt = ((x + y) / step) % 2 === 0;
      const j = (rnd() - 0.5) * 10 + (alt ? 5 : -5);
      cx.fillStyle = `rgb(${clamp(r0 + j, 0, 255)},${clamp(g0 + j, 0, 255)},${clamp(b0 + j, 0, 255)})`;
      cx.fillRect(x, y, step, step);
      hx.fillStyle = alt ? '#969696' : '#6c6c6c';
      hx.fillRect(x, y, step - 1, step - 1);
    }
  }
  // Subtle fabric fold / crease AO
  for (let i = 0; i < 14; i++) {
    const x = rnd() * S, y = rnd() * S, w = S * (0.14 + rnd() * 0.28);
    const g = cx.createLinearGradient(x, y, x + w, y + w * 0.35);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.5, 'rgba(22,26,32,0.16)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    cx.fillStyle = g; cx.fillRect(0, 0, S, S);
    const hg = hx.createLinearGradient(x, y, x + w, y + w * 0.35);
    hg.addColorStop(0, 'rgba(128,128,128,0)');
    hg.addColorStop(0.5, 'rgba(84,84,84,0.38)');
    hg.addColorStop(1, 'rgba(128,128,128,0)');
    hx.fillStyle = hg; hx.fillRect(0, 0, S, S);
  }
  // Subtle realistic maintenance dirt / scuff marks
  const scuffCount = Math.floor(24 * grime);
  for (let i = 0; i < scuffCount; i++) {
    const sx = rnd() * S, sy = rnd() * S, rad = S * (0.04 + rnd() * 0.12);
    const g = cx.createRadialGradient(sx, sy, 2, sx, sy, rad);
    g.addColorStop(0, `rgba(48,42,36,${0.08 + rnd() * 0.10})`);
    g.addColorStop(1, 'rgba(48,42,36,0)');
    cx.fillStyle = g; cx.beginPath(); cx.arc(sx, sy, rad, 0, Math.PI * 2); cx.fill();
    rx.fillStyle = 'rgba(240,240,240,0.22)';
    rx.beginPath(); rx.arc(sx, sy, rad * 0.8, 0, Math.PI * 2); rx.fill();
  }
  // Panel seam grooves & double stitching
  if (fineStitch) {
    [S * 0.25, S * 0.75].forEach(sx => {
      cx.strokeStyle = 'rgba(18,22,28,0.48)'; cx.lineWidth = Math.max(2, S / 170);
      cx.beginPath(); cx.moveTo(sx, 0); cx.lineTo(sx, S); cx.stroke();
      hx.strokeStyle = '#363636'; hx.lineWidth = Math.max(2, S / 170);
      hx.beginPath(); hx.moveTo(sx, 0); hx.lineTo(sx, S); hx.stroke();
      cx.strokeStyle = 'rgba(48,54,64,0.34)'; cx.lineWidth = Math.max(1, S / 340);
      cx.setLineDash([Math.max(3, S / 70), Math.max(3, S / 85)]);
      cx.beginPath(); cx.moveTo(sx - 5, 0); cx.lineTo(sx - 5, S); cx.stroke();
      cx.beginPath(); cx.moveTo(sx + 5, 0); cx.lineTo(sx + 5, S); cx.stroke();
      cx.setLineDash([]);
    });
  }
  return { map: toTex(cCv, true), normalMap: heightCanvasToNormal(hCv, 1.85), roughnessMap: toTex(rCv, false) };
}

function makeWebbingPBR(S, hex) {
  const { cv: cCv, ctx: cx } = makeCanvas(S);
  const { cv: hCv, ctx: hx } = makeCanvas(S);
  cx.fillStyle = hex; cx.fillRect(0, 0, S, S);
  hx.fillStyle = '#808080'; hx.fillRect(0, 0, S, S);
  const step = Math.max(4, Math.floor(S / 48));
  for (let y = 0; y < S; y += step) {
    cx.fillStyle = 'rgba(0,0,0,0.12)'; cx.fillRect(0, y, S, 1.5);
    hx.fillStyle = '#b4b4b4'; hx.fillRect(0, y, S, step * 0.5);
  }
  cx.strokeStyle = 'rgba(255,220,200,0.22)'; cx.lineWidth = Math.max(1.5, S / 160);
  cx.setLineDash([6, 6]);
  cx.beginPath(); cx.moveTo(S * 0.14, 0); cx.lineTo(S * 0.14, S);
  cx.moveTo(S * 0.86, 0); cx.lineTo(S * 0.86, S); cx.stroke();
  cx.setLineDash([]);
  return { map: toTex(cCv, true), normalMap: heightCanvasToNormal(hCv, 2.2) };
}

function makeRubberBellowsPBR(S) {
  const { cv: cCv, ctx: cx } = makeCanvas(S);
  const { cv: hCv, ctx: hx } = makeCanvas(S);
  cx.fillStyle = P1_SPEC.palette.rubber; cx.fillRect(0, 0, S, S);
  const ribs = 14;
  for (let i = 0; i < ribs; i++) {
    const y0 = (i / ribs) * S, h = S / ribs;
    const g = hx.createLinearGradient(0, y0, 0, y0 + h);
    g.addColorStop(0.0, '#2a2a2a'); g.addColorStop(0.5, '#eaeaea'); g.addColorStop(1.0, '#2a2a2a');
    hx.fillStyle = g; hx.fillRect(0, y0, S, h);
    const cg = cx.createLinearGradient(0, y0, 0, y0 + h);
    cg.addColorStop(0.0, '#0e1115'); cg.addColorStop(0.5, '#2b323b'); cg.addColorStop(1.0, '#0e1115');
    cx.fillStyle = cg; cx.fillRect(0, y0, S, h);
  }
  return { map: toTex(cCv, true), normalMap: heightCanvasToNormal(hCv, 2.8) };
}

function makeBrushedMetalPBR(S, seed) {
  const rnd = mulberry32(seed);
  const { cv: cCv, ctx: cx } = makeCanvas(S);
  const { cv: hCv, ctx: hx } = makeCanvas(S);
  cx.fillStyle = P1_SPEC.palette.metal; cx.fillRect(0, 0, S, S);
  hx.fillStyle = '#808080'; hx.fillRect(0, 0, S, S);
  for (let i = 0; i < S * 2; i++) {
    const y = rnd() * S, x = rnd() * S, len = S * (0.08 + rnd() * 0.25);
    cx.strokeStyle = rnd() > 0.5 ? 'rgba(230,240,250,0.08)' : 'rgba(18,22,28,0.10)';
    cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + len, y); cx.stroke();
    hx.strokeStyle = rnd() > 0.5 ? 'rgba(180,180,180,0.15)' : 'rgba(90,90,90,0.15)';
    hx.beginPath(); hx.moveTo(x, y); hx.lineTo(x + len, y); hx.stroke();
  }
  return { map: toTex(cCv, true), normalMap: heightCanvasToNormal(hCv, 1.6) };
}

function shadeHex(hex, factor) {
  const c = new THREE.Color(hex);
  const ch = v => Math.min(255, Math.max(0, Math.round(v * factor * 255))).toString(16).padStart(2, '0');
  return `#${ch(c.r)}${ch(c.g)}${ch(c.b)}`;
}

function makeLayeredHairPBR(S, seed, baseHex = P1_SPEC.palette.hairBase) {
  const rnd = mulberry32(seed);
  const { cv: cCv, ctx: cx } = makeCanvas(S);
  const { cv: hCv, ctx: hx } = makeCanvas(S);
  const darkHex = shadeHex(baseHex, 0.56);
  const midHex = shadeHex(baseHex, 0.94);
  const hiHex = shadeHex(baseHex, 1.38);
  cx.fillStyle = baseHex; cx.fillRect(0, 0, S, S);
  hx.fillStyle = '#808080'; hx.fillRect(0, 0, S, S);

  // Subtle root-to-tip depth gradient using customized base hair color!
  const grad = cx.createLinearGradient(0, 0, 0, S);
  grad.addColorStop(0.0, darkHex);
  grad.addColorStop(0.32, midHex);
  grad.addColorStop(0.56, hiHex);
  grad.addColorStop(0.84, midHex);
  grad.addColorStop(1.0, darkHex);
  cx.fillStyle = grad; cx.fillRect(0, 0, S, S);

  const hiCol = new THREE.Color(hiHex);
  const dkCol = new THREE.Color(darkHex);
  const hiRgba = `rgba(${Math.round(hiCol.r * 255)},${Math.round(hiCol.g * 255)},${Math.round(hiCol.b * 255)},0.34)`;
  const dkRgba = `rgba(${Math.round(dkCol.r * 255)},${Math.round(dkCol.g * 255)},${Math.round(dkCol.b * 255)},0.38)`;
  for (let i = 0; i < Math.floor(S * 1.15); i++) {
    const x = rnd() * S;
    const lw = 1 + rnd() * 2.2;
    const bright = rnd() > 0.45;
    cx.strokeStyle = bright ? hiRgba : dkRgba;
    cx.lineWidth = lw;
    cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x + (rnd() - 0.5) * 6, S); cx.stroke();
    hx.strokeStyle = bright ? 'rgba(220,220,220,0.40)' : 'rgba(40,40,40,0.42)';
    hx.lineWidth = lw;
    hx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x + (rnd() - 0.5) * 6, S); cx.stroke();
  }
  const map = toTex(cCv, true);
  const normalMap = heightCanvasToNormal(hCv, 1.45);
  // Rotate -90° so streaks & gradient flow DOWN TubeGeometry strand length!
  [map, normalMap].forEach(t => { t.center.set(0.5, 0.5); t.rotation = -Math.PI / 2; });
  return { map, normalMap };
}

function makeHairLock(points, baseRad, mat, tubularSegs = 10, radialSegs = 6, flatX = 1.24, flatY = 0.72) {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, tubularSegs, 1.0, radialSegs, false);
  const p = geo.attributes.position;
  const ring = radialSegs + 1;
  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    const c = curve.getPointAt(t);
    const taper = baseRad * Math.sin(clamp(t, 0.05, 0.99) * Math.PI * 0.74 + 0.26) * (1.0 - Math.pow(t, 2.0) * 0.88);
    for (let j = 0; j < ring; j++) {
      const idx = i * ring + j;
      p.setXYZ(
        idx,
        c.x + (p.getX(idx) - c.x) * taper * flatX,
        c.y + (p.getY(idx) - c.y) * taper * flatY,
        c.z + (p.getZ(idx) - c.z) * taper
      );
    }
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

function makeP1ChestBadgeTex(suitHex = '#d6d8d4', panelHex = '#2c4b66', accentHex = '#a82d25') {
  const { cv, ctx: c } = makeCanvas(256, 128);
  const isDark = new THREE.Color(suitHex).r < 0.35;
  c.fillStyle = suitHex; c.fillRect(0, 0, 256, 128);
  c.strokeStyle = panelHex; c.lineWidth = 6; c.strokeRect(8, 8, 240, 112);
  c.fillStyle = accentHex; c.fillRect(18, 20, 18, 88);
  c.fillStyle = isDark ? '#e6edf4' : '#1f3549'; c.font = 'bold 34px monospace'; c.fillText('RV-04', 52, 60);
  c.fillStyle = isDark ? '#a8b6c4' : '#3a424c'; c.font = 'bold 20px monospace'; c.fillText('MECH · 01', 52, 92);
  return toTex(cv, true);
}

function makeP1EyeTex(S = 256, seed = 99) {
  const rnd = mulberry32(seed);
  const { cv, ctx: c } = makeCanvas(S);
  const h = S / 2;
  const sg = c.createRadialGradient(h, h, S * 0.16, h, h, S * 0.5);
  sg.addColorStop(0.0, '#dce0e2'); sg.addColorStop(0.75, '#c4c7ca'); sg.addColorStop(1.0, '#8e8d90');
  c.fillStyle = sg; c.fillRect(0, 0, S, S);
  const r = S * 0.27;
  const ig = c.createRadialGradient(h, h, r * 0.25, h, h, r);
  ig.addColorStop(0.0, '#0a0806');
  ig.addColorStop(0.32, P1_SPEC.palette.irisOuter);
  ig.addColorStop(0.62, P1_SPEC.palette.irisMid);
  ig.addColorStop(0.86, '#3a2d1d');
  ig.addColorStop(1.0, '#14100b');
  c.fillStyle = ig; c.beginPath(); c.arc(h, h, r, 0, Math.PI * 2); c.fill();
  for (let i = 0; i < 56; i++) {
    const a = (i / 56) * Math.PI * 2 + (rnd() - 0.5) * 0.06;
    c.strokeStyle = rnd() > 0.45 ? 'rgba(176,148,96,0.38)' : 'rgba(28,22,14,0.48)';
    c.lineWidth = 1.2 + rnd();
    c.beginPath();
    c.moveTo(h + Math.cos(a) * r * 0.30, h + Math.sin(a) * r * 0.30);
    c.lineTo(h + Math.cos(a) * r * 0.88, h + Math.sin(a) * r * 0.88);
    c.stroke();
  }
  c.fillStyle = '#060504'; c.beginPath(); c.arc(h, h, r * 0.36, 0, Math.PI * 2); c.fill();
  // Subtle upper lid shadow
  const ts = c.createLinearGradient(0, h - r, 0, h + r * 0.1);
  ts.addColorStop(0, 'rgba(12,10,8,0.58)'); ts.addColorStop(1, 'rgba(12,10,8,0)');
  c.fillStyle = ts; c.beginPath(); c.arc(h, h, r * 1.2, 0, Math.PI * 2); c.fill();
  // Catchlights
  c.fillStyle = 'rgba(255,250,240,0.88)';
  c.beginPath(); c.ellipse(h - r * 0.34, h - r * 0.30, r * 0.14, r * 0.10, -0.35, 0, Math.PI * 2); c.fill();
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding;
  return t;
}

function makeP1FacePBR(S, seed, skinHex = P1_SPEC.palette.skinBase) {
  const rnd = mulberry32(seed);
  const { cv: cCv, ctx: cx } = makeCanvas(S);
  const { cv: hCv, ctx: hx } = makeCanvas(S);
  cx.fillStyle = skinHex; cx.fillRect(0, 0, S, S);
  hx.fillStyle = '#808080'; hx.fillRect(0, 0, S, S);
  const cx0 = S * 0.5, cy0 = S * 0.5;
  const addRad = (ctx, x, y, rx, ry, inner, outer) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, rx * 0.05, 0, 0, rx);
    g.addColorStop(0, inner); g.addColorStop(1, outer);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };
  // Facial planes & subtle tired orbital AO
  addRad(cx, cx0, cy0 - S * 0.10, S * 0.14, S * 0.08, 'rgba(222,188,164,0.40)', 'rgba(222,188,164,0)');
  addRad(cx, cx0 - S * 0.16, cy0 + S * 0.06, S * 0.11, S * 0.14, 'rgba(104,74,58,0.38)', 'rgba(104,74,58,0)');
  addRad(cx, cx0 + S * 0.16, cy0 + S * 0.06, S * 0.11, S * 0.14, 'rgba(104,74,58,0.38)', 'rgba(104,74,58,0)');
  // Subtle lower-face 5-o'clock stubble shadow + fine stubble grain (capable young mechanic look!)
  addRad(cx, cx0, cy0 + S * 0.16, S * 0.15, S * 0.10, 'rgba(58,46,40,0.34)', 'rgba(58,46,40,0)');
  for (let i = 0; i < Math.floor(S * 1.4); i++) {
    const sx = cx0 + (rnd() - 0.5) * S * 0.22;
    const sy = cy0 + S * (0.10 + rnd() * 0.13);
    if (Math.hypot((sx - cx0) / (S * 0.12), (sy - (cy0 + S * 0.165)) / (S * 0.085)) < 1.0) {
      cx.fillStyle = 'rgba(46,36,30,0.22)';
      cx.fillRect(sx, sy, 1.5, 1.5);
    }
  }
  // Recessed eye sockets + slight fatigue dark circle under eye
  [-1, 1].forEach(side => {
    const ex = cx0 + side * S * 0.072, ey = cy0 - S * 0.010;
    addRad(cx, ex, ey, S * 0.055, S * 0.040, 'rgba(92,64,52,0.44)', 'rgba(92,64,52,0)');
    addRad(cx, ex, ey + S * 0.030, S * 0.036, S * 0.014, 'rgba(84,58,52,0.28)', 'rgba(84,58,52,0)');
    addRad(hx, ex, ey, S * 0.050, S * 0.036, 'rgba(42,42,42,0.58)', 'rgba(128,128,128,0)');
  });
  // Nose bridge highlight & nostrils
  addRad(cx, cx0, cy0 + S * 0.030, S * 0.012, S * 0.046, 'rgba(232,196,174,0.36)', 'rgba(232,196,174,0)');
  addRad(cx, cx0, cy0 + S * 0.072, S * 0.024, S * 0.013, 'rgba(92,62,48,0.44)', 'rgba(92,62,48,0)');
  cx.fillStyle = 'rgba(62,38,28,0.58)';
  [-1, 1].forEach(s => {
    cx.beginPath(); cx.ellipse(cx0 + s * S * 0.013, cy0 + S * 0.070, S * 0.006, S * 0.0034, s * 0.35, 0, Math.PI * 2); cx.fill();
  });
  // Neutral calm natural lips
  cx.fillStyle = '#996a5d';
  cx.beginPath();
  cx.moveTo(cx0 - S * 0.040, cy0 + S * 0.114);
  cx.quadraticCurveTo(cx0, cy0 + S * 0.105, cx0 + S * 0.040, cy0 + S * 0.114);
  cx.quadraticCurveTo(cx0, cy0 + S * 0.118, cx0 - S * 0.040, cy0 + S * 0.114);
  cx.fill();
  cx.strokeStyle = '#5c3830'; cx.lineWidth = Math.max(1.8, S / 260);
  cx.beginPath();
  cx.moveTo(cx0 - S * 0.040, cy0 + S * 0.114);
  cx.quadraticCurveTo(cx0, cy0 + S * 0.117, cx0 + S * 0.040, cy0 + S * 0.114);
  cx.stroke();
  cx.fillStyle = '#ab7b6d';
  cx.beginPath();
  cx.moveTo(cx0 - S * 0.032, cy0 + S * 0.117);
  cx.quadraticCurveTo(cx0, cy0 + S * 0.130, cx0 + S * 0.032, cy0 + S * 0.117);
  cx.quadraticCurveTo(cx0, cy0 + S * 0.120, cx0 - S * 0.032, cy0 + S * 0.117);
  cx.fill();
  // Faint working smudge / micro-scar near left cheek for consistent character identity
  cx.strokeStyle = 'rgba(132,96,80,0.34)'; cx.lineWidth = Math.max(1.4, S / 340);
  cx.beginPath(); cx.moveTo(cx0 + S * 0.072, cy0 + S * 0.042); cx.lineTo(cx0 + S * 0.098, cy0 + S * 0.056); cx.stroke();
  // Skin pores
  for (let i = 0; i < Math.floor(S * 4); i++) {
    const px = cx0 + (rnd() - 0.5) * S * 0.44;
    const py = cy0 + (rnd() - 0.5) * S * 0.44;
    cx.fillStyle = rnd() > 0.5 ? 'rgba(255,232,216,0.035)' : 'rgba(72,48,38,0.045)';
    cx.fillRect(px, py, 2, 2);
    hx.fillStyle = rnd() > 0.5 ? 'rgba(155,155,155,0.16)' : 'rgba(100,100,100,0.16)';
    hx.fillRect(px, py, 2, 2);
  }
  return { map: toTex(cCv, true), normalMap: heightCanvasToNormal(hCv, 1.8) };
}

function makeContactShadowTex() {
  const { cv, ctx: c } = makeCanvas(128);
  const g = c.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0.0, 'rgba(0,0,0,0.68)');
  g.addColorStop(0.45, 'rgba(0,0,0,0.32)');
  g.addColorStop(1.0, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(cv);
}

// Sculpted masculine athletic skull with defined brow, orbital sockets, cheekbones, jaw & nose
function createP1HeadGeo(segW, segH) {
  const geo = new THREE.SphereGeometry(0.180, segW, segH);
  geo.rotateY(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const nx = x / 0.180, ny = y / 0.180, nz = z / 0.180;
    x *= 0.90;
    y *= 1.09;
    z *= nz < 0 ? 1.08 : 0.94;
    if (nz > 0) {
      // Stronger squared-tapered mechanic jawline
      const jawT = smoothstep(-0.18, -0.96, ny);
      x *= 1.0 - jawT * 0.24;
      if (ny < -0.58) {
        const chin = Math.exp(-Math.pow(nx / 0.34, 2) - Math.pow((ny + 0.80) / 0.22, 2));
        z += chin * 0.024;
      }
      if (ny < -0.82) z -= smoothstep(-0.82, -1.0, ny) * 0.052;
      const cheek = Math.exp(-Math.pow((Math.abs(nx) - 0.45) / 0.26, 2) - Math.pow((ny + 0.08) / 0.22, 2));
      x += Math.sign(nx) * cheek * 0.008;
      z += cheek * 0.011;
      const brow = Math.exp(-Math.pow(nx / 0.58, 2) - Math.pow((ny - 0.24) / 0.11, 2));
      z += brow * 0.016;
      const sock = Math.exp(-Math.pow((Math.abs(nx) - 0.36) / 0.22, 2) - Math.pow((ny - 0.06) / 0.15, 2));
      z -= sock * 0.022;
      const noseBridge = Math.exp(-Math.pow(nx / 0.11, 2) - Math.pow((ny + 0.16) / 0.24, 2)) * smoothstep(0.18, -0.10, ny);
      const noseTip = Math.exp(-Math.pow(nx / 0.11, 2) - Math.pow((ny + 0.32) / 0.10, 2));
      z += noseBridge * 0.018 + noseTip * 0.028;
      const lips = Math.exp(-Math.pow(nx / 0.26, 2) - Math.pow((ny + 0.58) / 0.12, 2));
      z += lips * 0.011;
    }
    p.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

// ---------- Main Shared P1 Rig Builder ----------
export function buildP1Character(quality = 'high', custom = {}) {
  const qKey = P1_SPEC.tiers[quality] ? quality : 'high';
  const cfg = P1_SPEC.tiers[qKey];
  const suitStyle = ['scout', 'exo'].includes(custom.suitStyle) ? custom.suitStyle : 'mechanic';
  const isScout = suitStyle === 'scout';
  const isExo = suitStyle === 'exo';
  const showVisor = Boolean(custom.visor);
  const pal = {
    whiteSuit:  custom.suitColor   || (isScout ? '#7c858f' : (isExo ? '#c7a638' : P1_SPEC.palette.whiteSuit)),
    bluePanel:  custom.panelColor  || (isScout ? '#5bc6bc' : (isExo ? '#4b5637' : P1_SPEC.palette.bluePanel)),
    redSafety:  custom.accentColor || (isScout ? '#d9732b' : (isExo ? '#a82d25' : P1_SPEC.palette.redSafety)),
    skinBase:   custom.skinColor   || P1_SPEC.palette.skinBase,
    hairBase:   custom.hairColor   || P1_SPEC.palette.hairBase
  };
  const hairDarkHex = shadeHex(pal.hairBase, 0.56);
  const hairStyle = ['swept', 'slick', 'wild', 'short', 'buzz'].includes(custom.hairStyle) ? custom.hairStyle : 'swept';
  const disposables = [];

  const whitePBR = makeSuitFabricPBR(cfg.texSize, pal.whiteSuit, P1_SPEC.seed + 13, cfg.fineStitch, 0.35);
  const bluePBR  = makeSuitFabricPBR(cfg.texSize, pal.bluePanel, P1_SPEC.seed + 29, cfg.fineStitch, 0.28);
  const webPBR   = makeWebbingPBR(Math.min(256, cfg.texSize), pal.redSafety);
  const rubPBR   = makeRubberBellowsPBR(Math.min(256, cfg.texSize));
  const metPBR   = makeBrushedMetalPBR(Math.min(256, cfg.texSize), P1_SPEC.seed + 41);
  const buzzPBR  = makeLayeredHairPBR(Math.min(512, cfg.texSize), P1_SPEC.seed + 59, pal.hairBase);
  const facePBR  = makeP1FacePBR(cfg.faceSize, P1_SPEC.seed + 71, pal.skinBase);
  const eyeTex   = makeP1EyeTex(cfg.texSize >= 512 ? 256 : 128, P1_SPEC.seed + 83);
  const badgeTex = makeP1ChestBadgeTex(pal.whiteSuit, pal.bluePanel, pal.redSafety);

  const mats = {
    whiteSuit: new THREE.MeshStandardMaterial({
      map: whitePBR.map, normalMap: whitePBR.normalMap, normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: whitePBR.roughnessMap, roughness: 0.86, metalness: 0.04
    }),
    blueSuit: new THREE.MeshStandardMaterial({
      map: bluePBR.map, normalMap: bluePBR.normalMap, normalScale: new THREE.Vector2(0.80, 0.80),
      roughnessMap: bluePBR.roughnessMap, roughness: 0.80, metalness: 0.06
    }),
    redSafety: new THREE.MeshStandardMaterial({
      map: webPBR.map, normalMap: webPBR.normalMap, normalScale: new THREE.Vector2(0.90, 0.90),
      roughness: 0.86, metalness: 0.03
    }),
    rubber: new THREE.MeshStandardMaterial({
      map: rubPBR.map, normalMap: rubPBR.normalMap, normalScale: new THREE.Vector2(1.0, 1.0),
      roughness: 0.90, metalness: 0.04
    }),
    metal: new THREE.MeshStandardMaterial({
      map: metPBR.map, normalMap: metPBR.normalMap, normalScale: new THREE.Vector2(0.7, 0.7),
      roughness: 0.36, metalness: 0.82
    }),
    metalDark: new THREE.MeshStandardMaterial({
      map: metPBR.map, normalMap: metPBR.normalMap, color: lin('#5b646e'),
      roughness: 0.42, metalness: 0.78
    }),
    glass: new THREE.MeshStandardMaterial({
      color: lin(P1_SPEC.palette.glass), roughness: 0.08, metalness: 0.18,
      transparent: true, opacity: 0.44
    }),
    skin: new THREE.MeshStandardMaterial({
      color: lin(pal.skinBase), roughness: 0.74, metalness: 0.0
    }),
    face: new THREE.MeshStandardMaterial({
      map: facePBR.map, normalMap: facePBR.normalMap, normalScale: new THREE.Vector2(0.65, 0.65),
      roughness: 0.72, metalness: 0.0
    }),
  // Also neutralize hair material multiply color so custom blonde/copper/slate render true to swatch!
    hair: new THREE.MeshStandardMaterial({
      map: buzzPBR.map, normalMap: buzzPBR.normalMap, normalScale: new THREE.Vector2(0.75, 0.75),
      color: 0xffffff, roughness: 0.62, metalness: 0.05, side: THREE.DoubleSide
    }),
    hairCap: new THREE.MeshStandardMaterial({
      color: lin(hairDarkHex), roughness: 0.72, metalness: 0.06
    }),
    brow: new THREE.MeshStandardMaterial({ color: lin(hairDarkHex), roughness: 0.85, metalness: 0.0 }),
    eye: new THREE.MeshStandardMaterial({ map: eyeTex, roughness: 0.14, metalness: 0.05 }),
    badge: new THREE.MeshStandardMaterial({ map: badgeTex, roughness: 0.78, metalness: 0.06 }),
    ledTeal: new THREE.MeshBasicMaterial({ color: lin(P1_SPEC.palette.ledTeal) }),
    ledAmber: new THREE.MeshBasicMaterial({ color: lin(P1_SPEC.palette.ledAmber) })
  };

  [whitePBR, bluePBR, webPBR, rubPBR, metPBR, buzzPBR, facePBR].forEach(p => {
    Object.values(p).forEach(t => disposables.push(t));
  });
  disposables.push(eyeTex, badgeTex, ...Object.values(mats));

  const root = new THREE.Group();
  root.userData.quality = qKey;

  const shadowDisc = new THREE.Mesh(
    new THREE.PlaneGeometry(1.18, 0.96),
    new THREE.MeshBasicMaterial({ map: makeContactShadowTex(), transparent: true, depthWrite: false })
  );
  shadowDisc.rotation.x = -Math.PI / 2; shadowDisc.position.y = 0.01;
  root.add(shadowDisc);

  const body = new THREE.Group();
  root.add(body);

  // ---------- Legs & Heavy-Duty Magnetic Work Boots ----------
  const makeLeg = (side) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.142, 0.95, 0);

    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.100, 0.080, 0.43, cfg.limbSeg),
      isScout ? mats.rubber : (isExo ? mats.blueSuit : mats.whiteSuit)
    );
    thigh.position.y = -0.21;
    // Outer thigh panel & restrained safety stripe
    const tPanel = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.30, 0.10), (isScout || isExo) ? mats.metalDark : mats.blueSuit);
    tPanel.position.set(side * 0.078, -0.20, 0.005);
    const tRed = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.24, 0.032), isExo ? mats.metal : mats.redSafety);
    tRed.position.set(side * 0.094, -0.20, 0.025);
    hip.add(thigh, tPanel, tRed);

    if (isScout || isExo) {
      // Tactical thigh harness strap + steel clasp
      const tStrap = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.012, 6, cfg.limbSeg), mats.rubber);
      tStrap.rotation.x = Math.PI / 2; tStrap.position.y = -0.14;
      hip.add(tStrap);
      if (isExo) {
        const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.028, 0.018), mats.metal);
        clasp.position.set(side * 0.090, -0.14, 0.030);
        hip.add(clasp);
      }
    } else if (cfg.extraDetails) {
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.115, 0.098), mats.whiteSuit);
      pocket.position.set(side * 0.082, -0.27, 0.045);
      const pFlap = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.026, 0.100), mats.metalDark);
      pFlap.position.set(side * 0.084, -0.22, 0.045);
      hip.add(pocket, pFlap);
    }

    const kneeGrp = new THREE.Group();
    kneeGrp.position.y = -0.43;
    hip.add(kneeGrp);

    const kneeBall = new THREE.Mesh(new THREE.SphereGeometry(0.078, cfg.limbSeg, 10), mats.rubber);
    const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.106, 0.116, 0.040), isScout ? mats.metalDark : mats.rubber);
    kneePad.position.set(0, 0.0, 0.056);
    const kneeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.014, 0.016), isScout ? mats.redSafety : mats.blueSuit);
    kneeTrim.position.set(0, 0.046, 0.072);
    kneeGrp.add(kneeBall, kneePad, kneeTrim);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.064, 0.39, cfg.limbSeg), isScout ? mats.rubber : (isExo ? mats.blueSuit : mats.whiteSuit));
    shin.position.y = -0.20;
    const shinGuard = new THREE.Mesh(new THREE.BoxGeometry(0.094, 0.24, 0.030), isScout ? mats.whiteSuit : (isExo ? mats.metalDark : mats.blueSuit));
    shinGuard.position.set(0, -0.22, 0.050);

    // Magnetic work boot flush to floor y=0 (Scout uses accent lugged soles; Exo uses steel-trimmed heavy boots!)
    const bootCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.070, 0.064, 0.14, cfg.limbSeg), (isScout || isExo) ? mats.whiteSuit : mats.blueSuit);
    bootCuff.position.y = -0.39;
    const redHeel = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.022, 0.018), mats.redSafety);
    redHeel.position.set(0, -0.44, -0.068);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.126, 0.052, 0.255), isScout ? mats.blueSuit : mats.rubber);
    sole.position.set(0, -0.494, 0.048);
    const instep = new THREE.Mesh(new THREE.BoxGeometry(0.112, 0.072, 0.190), (isScout || isExo) ? mats.metalDark : mats.whiteSuit);
    instep.position.set(0, -0.452, 0.038);
    const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.059, cfg.limbSeg, 8), mats.metalDark);
    toeCap.scale.set(1.04, 0.56, 1.18); toeCap.position.set(0, -0.458, 0.130);
    const heel = new THREE.Mesh(new THREE.BoxGeometry(0.116, 0.070, 0.088), mats.metalDark);
    heel.position.set(0, -0.462, -0.042);

    kneeGrp.add(shin, shinGuard, bootCuff, redHeel, sole, instep, toeCap, heel);
    return { hip, knee: kneeGrp };
  };
  const legL = makeLeg(-1), legR = makeLeg(1);
  body.add(legL.hip, legR.hip);

  // ---------- Pelvis, Waist Belt & Torso Pressure Suit ----------
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.176, 0.200, 0.20, cfg.limbSeg + 4), isExo ? mats.blueSuit : mats.whiteSuit);
  pelvis.scale.set(1.12, 1.0, 0.80); pelvis.position.y = 0.96;
  const sideHipL = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.16, 0.14), isExo ? mats.metalDark : mats.blueSuit);
  sideHipL.position.set(-0.20, 0.96, 0);
  const sideHipR = sideHipL.clone(); sideHipR.position.x = 0.20;
  body.add(pelvis, sideHipL, sideHipR);

  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.172, 0.025, 8, cfg.limbSeg + 8), isExo ? mats.metal : mats.rubber);
  belt.scale.set(1.06, 0.80, 1.0); belt.rotation.x = Math.PI / 2; belt.position.y = 1.04;
  const beltBuckle = new THREE.Mesh(new THREE.BoxGeometry(isExo ? 0.105 : 0.078, isExo ? 0.068 : 0.056, 0.032), isExo ? mats.whiteSuit : mats.metal);
  beltBuckle.position.set(0, 1.04, 0.148);
  const beltPull = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.014, 0.012), isExo ? mats.ledTeal : mats.redSafety);
  beltPull.position.set(0, 1.04, 0.166);
  body.add(belt, beltBuckle, beltPull);

  // Lumbar belt utility pouch & rear magnetic wrench rack
  if (cfg.extraDetails) {
    const pouchL = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.092, 0.056), mats.whiteSuit);
    pouchL.position.set(-0.18, 1.00, 0.05); pouchL.rotation.y = -1.1;
    const pouchR = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.092, 0.056), mats.blueSuit);
    pouchR.position.set(0.18, 1.00, 0.05); pouchR.rotation.y = 1.1;
    const toolBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.034, 0.036), mats.metalDark);
    toolBar.position.set(0, 1.02, -0.155);
    const wrench = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.16, 0.014), mats.metal);
    wrench.position.set(-0.04, 0.99, -0.176); wrench.rotation.z = 0.25;
    body.add(pouchL, pouchR, toolBar, wrench);
  }

  const torso = new THREE.Group();
  torso.position.y = 1.04;
  body.add(torso);

  // Molded suit torso — white mechanic shell OR dark tactical undersuit under Scout tech trench coat!
  const tProf = [
    new THREE.Vector2(0.156, -0.02),
    new THREE.Vector2(0.154, 0.08),
    new THREE.Vector2(0.164, 0.20),
    new THREE.Vector2(0.198, 0.34),
    new THREE.Vector2(0.214, 0.43),
    new THREE.Vector2(0.156, 0.49),
    new THREE.Vector2(0.096, 0.51)
  ];
  const chest = new THREE.Mesh(new THREE.LatheGeometry(tProf, cfg.limbSeg + 8), (isScout || isExo) ? mats.rubber : mats.whiteSuit);
  chest.scale.set(1.08, 1.0, 0.80);
  torso.add(chest);

  const strapSway = [];
  let sensorArm = null;
  if (isExo) {
    // ---------- SUIT 3: EXO ARMOR (dark segmented chest plates, steel collar yoke, cyan slits, yellow cyber right arm!) ----------
    [-1, 1].forEach(side => {
      // Sculpted pectoral armor plate + subtle cyan telemetry slit
      const pec = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.132, 0.055), mats.metalDark);
      pec.position.set(side * 0.088, 0.365, 0.142); pec.rotation.set(-0.14, -side * 0.16, 0);
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.011, 0.010), mats.ledTeal);
      slit.position.set(side * 0.095, 0.295, 0.168);
      // Brushed steel collar yoke brace wrapping cleanly over shoulders
      const yoke = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.445, 0.148),
        new THREE.Vector3(side * 0.13, 0.465, 0.125),
        new THREE.Vector3(side * 0.20, 0.485, 0.00),
        new THREE.Vector3(side * 0.14, 0.465, -0.135),
        new THREE.Vector3(0, 0.445, -0.155)
      ]);
      torso.add(pec, slit, new THREE.Mesh(new THREE.TubeGeometry(yoke, 14, 0.014, 6, false), mats.metal));

      // Segmented steel rib accents + red micro-hydraulics on flanks
      for (let r = 0; r < 3; r++) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.070, 0.022, 0.026), mats.metal);
        rib.position.set(side * 0.145, 0.22 - r * 0.048, 0.105); rib.rotation.y = -side * 0.55;
        const hyd = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.058, 6), mats.redSafety);
        hyd.position.set(side * 0.165, 0.22 - r * 0.048, 0.088); hyd.rotation.z = side * 0.65;
        torso.add(rib, hyd);
      }
      // Segmented abs plates down front center
      for (let a = 0; a < 3; a++) {
        const ab = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.046, 0.030), mats.metalDark);
        ab.position.set(side * 0.046, 0.22 - a * 0.058, 0.138 - a * 0.008);
        torso.add(ab);
      }
    });
    // Sternum cyan core node + low-profile rear spinal stabilizer pack
    const coreNode = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.052, 0.020), mats.ledTeal);
    coreNode.position.set(0, 0.432, 0.158);
    const spineBase = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 0.075), mats.metalDark);
    spineBase.position.set(0, 0.28, -0.158);
    const spineGold = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.24, 0.036), mats.whiteSuit);
    spineGold.position.set(0, 0.31, -0.194);
    const spineLed = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.11, 0.012), mats.ledTeal);
    spineLed.position.set(0, 0.31, -0.212);
    torso.add(coreNode, spineBase, spineGold, spineLed);
  } else if (isScout) {
    // ---------- SUIT 2: SCOUT TECH TRENCH COAT (open high-collar coat, bandolier, shoulder pod & sensor arm!) ----------
    // Coat outer side/back torso wrap
    [-1, 1].forEach(side => {
      const jacket = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.42, 0.26), mats.whiteSuit);
      jacket.position.set(side * 0.184, 0.24, -0.015); jacket.rotation.z = -side * 0.06;
      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.44, 0.020), mats.whiteSuit);
      lapel.position.set(side * 0.118, 0.25, 0.148); lapel.rotation.y = -side * 0.32;
      const piping = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.44, 0.022), mats.redSafety);
      piping.position.set(side * 0.090, 0.25, 0.156); piping.rotation.y = -side * 0.32;
      const innerCol = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.42, 0.014), mats.blueSuit);
      innerCol.position.set(side * 0.114, 0.25, 0.140); innerCol.rotation.y = -side * 0.32;
      torso.add(jacket, lapel, piping, innerCol);
    });
    const backJacket = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.46, 0.10), mats.whiteSuit);
    backJacket.position.set(0, 0.25, -0.135);
    torso.add(backJacket);

    // Signature flared high popped collar with glowing/clean mint-aqua inner lining!
    const colOut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.188, 0.145, 0.145, 22, 1, true, Math.PI * 0.28, Math.PI * 1.44),
      mats.whiteSuit
    );
    colOut.material = mats.whiteSuit.clone(); colOut.material.side = THREE.DoubleSide;
    colOut.rotation.y = Math.PI; colOut.position.set(0, 0.545, -0.025);
    const colIn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.178, 0.138, 0.140, 22, 1, true, Math.PI * 0.28, Math.PI * 1.44),
      mats.blueSuit.clone()
    );
    colIn.material.side = THREE.DoubleSide;
    colIn.rotation.y = Math.PI; colIn.position.set(0, 0.545, -0.022);
    torso.add(colOut, colIn);

    // Diagonal chest bandolier strap + 3 metallic canisters with orange clamps
    const bCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.175, 0.46, 0.06),
      new THREE.Vector3(-0.08, 0.39, 0.168),
      new THREE.Vector3(0.04, 0.29, 0.176),
      new THREE.Vector3(0.165, 0.17, 0.125)
    ]);
    torso.add(new THREE.Mesh(new THREE.TubeGeometry(bCurve, 14, 0.022, 6, false), mats.rubber));
    [0.25, 0.48, 0.72].forEach(u => {
      const pt = bCurve.getPointAt(u);
      const can = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.086, 12), mats.metal);
      can.position.copy(pt).add(new THREE.Vector3(0, 0, 0.018)); can.rotation.set(0.15, 0, 0.72);
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.029, 0.018, 12), mats.redSafety);
      ring.position.copy(can.position); ring.rotation.copy(can.rotation);
      torso.add(can, ring);
    });

    // Open split flowing trench coat-tails (with aqua interior & orange trim piping!)
    const coatBackMat = mats.blueSuit.clone(); coatBackMat.side = THREE.DoubleSide;
    const coatOutMat = mats.whiteSuit.clone(); coatOutMat.side = THREE.DoubleSide;
    [
      { a: Math.PI, wt: 0.34, wb: 0.48, l: 0.56 },
      { a: Math.PI * 0.62, wt: 0.20, wb: 0.30, l: 0.54 },
      { a: -Math.PI * 0.62, wt: 0.20, wb: 0.30, l: 0.54 }
    ].forEach((cfgP, idx) => {
      const pg = new THREE.Group();
      pg.position.set(Math.sin(cfgP.a) * 0.19, 0.02, Math.cos(cfgP.a) * 0.13);
      pg.rotation.y = cfgP.a;
      const sh = new THREE.Shape();
      sh.moveTo(-cfgP.wt / 2, 0); sh.lineTo(cfgP.wt / 2, 0);
      sh.lineTo(cfgP.wb / 2, -cfgP.l); sh.lineTo(-cfgP.wb / 2, -cfgP.l); sh.closePath();
      const o = new THREE.Mesh(new THREE.ShapeGeometry(sh, 6), coatOutMat);
      const inn = new THREE.Mesh(new THREE.ShapeGeometry(sh, 6), coatBackMat); inn.position.z = -0.008;
      const edge = new THREE.Mesh(new THREE.BoxGeometry(cfgP.wb, 0.018, 0.014), mats.redSafety);
      edge.position.set(0, -cfgP.l + 0.008, 0.002);
      pg.add(o, inn, edge); pg.rotation.x = 0.12;
      torso.add(pg);
      strapSway.push({ mesh: pg, baseRx: 0.12, ph: idx * 1.1 });
    });

    // Armored left-shoulder drone/scanner pod + articulated mini sensor arm!
    const pod = new THREE.Group();
    pod.position.set(-0.26, 0.48, -0.02);
    pod.rotation.z = 0.24;
    const pBody = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.20), mats.blueSuit);
    const pFinL = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.14, 0.12), mats.metalDark); pFinL.position.set(-0.075, -0.04, -0.04);
    const pFinR = pFinL.clone(); pFinR.position.x = 0.075;
    pod.add(pBody, pFinL, pFinR);
    sensorArm = new THREE.Group();
    sensorArm.position.set(-0.02, 0.09, -0.04);
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.22, 8), mats.metal);
    stalk.position.set(-0.02, 0.10, 0); stalk.rotation.z = -0.22;
    const headPod = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), mats.blueSuit);
    headPod.position.set(0.00, 0.21, 0.02);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.020, 10), mats.ledTeal);
    lens.position.set(0.00, 0.21, 0.062);
    sensorArm.add(stalk, headPod, lens);
    pod.add(sensorArm);
    torso.add(pod);
  } else {
    // ---------- SUIT 1: CLASSIC WHITE/BLUE MECHANIC PRESSURE SUIT ----------
    [-1, 1].forEach(side => {
      const flank = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.34, 0.16), mats.blueSuit);
      flank.position.set(side * 0.184, 0.24, -0.01); flank.rotation.z = -side * 0.10;
      torso.add(flank);
    });
    [-1, 1].forEach(side => {
      const sx = side * 0.102;
      const hCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx * 1.18, 0.44, -0.145),
        new THREE.Vector3(sx * 1.12, 0.495, 0.00),
        new THREE.Vector3(sx * 1.04, 0.38, 0.162),
        new THREE.Vector3(sx * 0.96, 0.22, 0.142),
        new THREE.Vector3(sx * 0.98, 0.04, 0.132)
      ]);
      const hStrap = new THREE.Mesh(new THREE.TubeGeometry(hCurve, 16, 0.020, 6, false), mats.redSafety);
      const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.046, 0.028), mats.metalDark);
      buckle.position.set(sx * 1.02, 0.34, 0.172);
      const clip = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.020, 0.014), mats.metal);
      clip.position.set(sx * 1.02, 0.34, 0.186);
      torso.add(hStrap, buckle, clip);
    });
    const crossStrap = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.036, 0.020), mats.rubber);
    crossStrap.position.set(0, 0.26, 0.148);
    const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.052, 0.018), mats.badge);
    chestPlate.position.set(-0.048, 0.385, 0.162); chestPlate.rotation.x = -0.16;
    const gaugeRing = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.016, 14), mats.metalDark);
    gaugeRing.rotation.x = Math.PI / 2; gaugeRing.position.set(0.068, 0.385, 0.162);
    const gaugeGlass = new THREE.Mesh(new THREE.CircleGeometry(0.016, 12), mats.glass);
    gaugeGlass.position.set(0.068, 0.385, 0.171);
    const tabL = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.044, 0.010), mats.redSafety);
    tabL.position.set(0.106, 0.422, 0.166);
    torso.add(crossStrap, chestPlate, gaugeRing, gaugeGlass, tabL);
    strapSway.push({ mesh: tabL, baseRx: 0.06, ph: 0.2 });

    const pack = new THREE.Group();
    pack.position.set(0, 0.30, -0.195);
    const pShell = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.34, 0.125), mats.whiteSuit);
    const pCore = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.044), mats.blueSuit);
    pCore.position.z = -0.056;
    const pLed1 = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.014, 0.010), mats.ledTeal);
    pLed1.position.set(-0.045, 0.12, -0.080);
    const pLed2 = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.014, 0.010), mats.ledAmber);
    pLed2.position.set(0.045, 0.12, -0.080);
    const pBadge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.060, 0.012), mats.badge);
    pBadge.position.set(0, -0.03, -0.080); pBadge.rotation.y = Math.PI;
    pack.add(pShell, pCore, pLed1, pLed2, pBadge);

    [-1, 1].forEach(side => {
      const hoseCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.125, -0.10, -0.02),
        new THREE.Vector3(side * 0.238, -0.12, 0.04),
        new THREE.Vector3(side * 0.236, -0.03, 0.16),
        new THREE.Vector3(side * 0.122,  0.00, 0.30)
      ]);
      const hose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 14, 0.013, 6, false), mats.redSafety);
      pack.add(hose);
      strapSway.push({ mesh: hose, baseRx: 0, ph: side });
    });
    torso.add(pack);
  }

  // Heavy recessed circular neck pressure-ring collar
  const neckRing = new THREE.Mesh(new THREE.CylinderGeometry(0.114, 0.128, 0.098, cfg.limbSeg + 4), (isScout || isExo) ? mats.rubber : mats.whiteSuit);
  neckRing.position.y = 0.525;
  const neckSeal = new THREE.Mesh(new THREE.TorusGeometry(0.106, 0.015, 8, cfg.limbSeg + 6), mats.rubber);
  neckSeal.rotation.x = Math.PI / 2; neckSeal.position.y = 0.572;
  const neckLatch = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.018, 0.018), mats.redSafety);
  neckLatch.position.set(0, 0.545, 0.120);
  torso.add(neckRing, neckSeal, neckLatch);

  // ---------- Head (Hidden in First-Person Mode, Shown in Third-Person & Reflections!) ----------
  const head = new THREE.Group();
  head.position.set(0, 0.690, 0.010);
  head.scale.setScalar(0.86);
  torso.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.074, 0.14, cfg.limbSeg), mats.skin);
  neck.position.set(0, -0.165, -0.008);
  const skull = new THREE.Mesh(createP1HeadGeo(cfg.headSegW, cfg.headSegH), mats.face);
  head.add(neck, skull);

  // Layered messy swept-front dark-slate hair (inspired by user's attached hair reference!)
  const hRnd = mulberry32(P1_SPEC.seed + 109);
  const hairGrp = new THREE.Group();
  head.add(hairGrp);

  // Smooth inner crown volume tucked higher & further back so textured strands frame the forehead cleanly!
  const hairCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.190, cfg.headSegW, Math.max(14, Math.floor(cfg.headSegH * 0.55)), 0, Math.PI * 2, 0, Math.PI * 0.42),
    mats.hairCap
  );
  hairCore.scale.set(0.92, 1.01, 1.02);
  hairCore.rotation.x = -0.26;
  hairCore.position.set(0, 0.052, -0.040);
  hairGrp.add(hairCore);

  const hairSway = [];
  if (hairStyle === 'buzz') {
    hairCore.scale.set(0.92, 1.09, 1.08);
    hairCore.rotation.x = -0.14;
    hairCore.position.set(0, 0.014, -0.008);
  } else if (hairStyle === 'slick') {
    // Extracted Style 2: Brushed-back / side-swept tactical quiff (clean tapered sides, lifted front wave!)
    const segT = qKey === 'high' ? 10 : 7;
    hairCore.scale.set(0.93, 1.02, 1.01);
    hairCore.rotation.x = -0.22;
    hairCore.position.set(0, 0.046, -0.034);
    const quiffLocks = [
      { r: 0.048, pts: [[-0.08, 0.175, 0.155], [-0.05, 0.228, 0.125], [-0.01, 0.236, 0.02], [0.02, 0.205, -0.12]] },
      { r: 0.052, pts: [[-0.02, 0.178, 0.165], [0.02, 0.235, 0.115], [0.05, 0.238, 0.00], [0.05, 0.202, -0.14]] },
      { r: 0.046, pts: [[0.05, 0.172, 0.155], [0.10, 0.220, 0.095], [0.12, 0.215, -0.02], [0.10, 0.180, -0.14]] },
      { r: 0.038, pts: [[-0.12, 0.165, 0.135], [-0.15, 0.198, 0.05], [-0.14, 0.182, -0.08]] },
      { r: 0.030, pts: [[-0.07, 0.172, 0.162], [-0.12, 0.168, 0.164], [-0.16, 0.135, 0.138]] }
    ];
    quiffLocks.forEach((l, i) => {
      const m = makeHairLock(l.pts.map(p => new THREE.Vector3(p[0], p[1], p[2])), l.r, mats.hair, segT, 6);
      hairGrp.add(m); hairSway.push({ mesh: m, ph: i * 0.6, amp: 0.004 });
    });
    const backCount = qKey === 'high' ? 20 : 12;
    for (let i = 0; i < backCount; i++) {
      const ang = (i / backCount) * Math.PI * 2;
      if (Math.cos(ang) > 0.45) continue;
      const sx = Math.sin(ang) * 0.184, sz = Math.cos(ang) * 0.192 - 0.02;
      const m = makeHairLock([
        new THREE.Vector3(sx * 0.35, 0.218, sz * 0.35),
        new THREE.Vector3(sx * 0.94, 0.135, sz * 0.96),
        new THREE.Vector3(sx * 0.98, 0.015, sz * 0.96),
        new THREE.Vector3(sx * 0.86, -0.065, sz * 0.84)
      ], 0.042, mats.hair, 6, 6);
      hairGrp.add(m); hairSway.push({ mesh: m, ph: i * 0.5, amp: 0.003 });
    }
  } else if (hairStyle === 'wild') {
    // Extracted Style 3: Windswept spiky layered mane (tousled crown, parted curtain bangs, flared spikes & longer nape!)
    const segT = qKey === 'high' ? 10 : 7;
    hairCore.scale.set(0.94, 1.04, 1.03);
    hairCore.rotation.x = -0.22;
    hairCore.position.set(0, 0.048, -0.036);
    const wildLocks = [
      // Parted framing front curtain bangs flaring outward (thickened to cover forehead cleanly!)
      { r: 0.048, pts: [[0.00, 0.228, 0.04], [-0.068, 0.195, 0.156], [-0.138, 0.115, 0.178], [-0.185, 0.055, 0.148]] },
      { r: 0.048, pts: [[0.00, 0.228, 0.04], [0.068, 0.195, 0.156], [0.138, 0.115, 0.178], [0.182, 0.055, 0.148]] },
      // Dramatic upturned side spikes
      { r: 0.046, pts: [[-0.06, 0.220, 0.00], [-0.165, 0.222, 0.04], [-0.245, 0.175, 0.02], [-0.275, 0.195, -0.02]] },
      { r: 0.046, pts: [[0.06, 0.220, 0.00], [0.165, 0.222, 0.04], [0.245, 0.175, 0.02], [0.272, 0.195, -0.02]] },
      // High tousled crown spikes
      { r: 0.050, pts: [[-0.02, 0.225, 0.00], [-0.06, 0.278, 0.02], [-0.11, 0.285, -0.04]] },
      { r: 0.050, pts: [[0.02, 0.225, 0.00], [0.06, 0.278, 0.01], [0.11, 0.282, -0.05]] },
      { r: 0.046, pts: [[0.00, 0.228, 0.02], [0.01, 0.268, 0.08], [-0.02, 0.252, 0.150]] },
      // Fuller center brow wisps
      { r: 0.036, pts: [[0.00, 0.222, 0.05], [0.005, 0.172, 0.164], [-0.010, 0.088, 0.188]] },
      { r: 0.034, pts: [[-0.02, 0.215, 0.06], [-0.038, 0.162, 0.166], [-0.068, 0.095, 0.184]] },
      { r: 0.034, pts: [[0.02, 0.215, 0.06], [0.038, 0.162, 0.166], [0.068, 0.095, 0.184]] }
    ];
    wildLocks.forEach((l, i) => {
      const m = makeHairLock(l.pts.map(p => new THREE.Vector3(p[0], p[1], p[2])), l.r, mats.hair, segT, 6);
      hairGrp.add(m); hairSway.push({ mesh: m, ph: i * 0.7, amp: 0.016 });
    });
    const backCount = qKey === 'high' ? 28 : 18;
    for (let i = 0; i < backCount; i++) {
      const ang = (i / backCount) * Math.PI * 2;
      if (Math.cos(ang) > 0.55) continue;
      const sx = Math.sin(ang) * 0.202, sz = Math.cos(ang) * 0.212 - 0.02;
      const isBack = Math.cos(ang) < -0.3;
      const dropY = isBack ? (-0.19 - hRnd() * 0.06) : (-0.10 - hRnd() * 0.05);
      const flare = 1.15 + hRnd() * 0.18;
      const m = makeHairLock([
        new THREE.Vector3(sx * 0.30, 0.232, sz * 0.30),
        new THREE.Vector3(sx * 0.98, 0.145 + (hRnd() - 0.5) * 0.02, sz * 0.98),
        new THREE.Vector3(sx * flare, 0.02 + (hRnd() - 0.5) * 0.03, sz * 1.12),
        new THREE.Vector3(sx * (isBack ? 0.98 : 1.08), dropY, sz * (isBack ? 0.94 : 0.92))
      ], 0.048 + hRnd() * 0.012, mats.hair, segT, 6);
      hairGrp.add(m); hairSway.push({ mesh: m, ph: i * 0.55, amp: 0.014 });
    }
  } else {
    const segT = qKey === 'high' ? 10 : 7;
    const isShort = hairStyle === 'short';
    const frontLocks = isShort ? [
      { r: 0.036, pts: [[0.00, 0.215, 0.04], [-0.045, 0.180, 0.145], [-0.088, 0.125, 0.168], [-0.118, 0.095, 0.155]] },
      { r: 0.034, pts: [[0.02, 0.216, 0.04], [0.065, 0.182, 0.142], [0.105, 0.128, 0.162], [0.122, 0.098, 0.148]] },
      { r: 0.030, pts: [[0.00, 0.218, 0.045], [0.005, 0.175, 0.155], [-0.012, 0.118, 0.172]] }
    ] : [
      // Center parted long wisp dipping naturally down near nose bridge
      { r: 0.034, pts: [[0.02, 0.215, 0.03], [0.012, 0.175, 0.145], [-0.008, 0.088, 0.188], [-0.020, 0.002, 0.172]] },
      // Secondary central sweeping bang slightly to viewer's left (+X)
      { r: 0.042, pts: [[0.01, 0.220, 0.04], [0.058, 0.182, 0.155], [0.086, 0.095, 0.186], [0.064, 0.020, 0.170]] },
      // Sweeping thicker tuft flaring outward with subtle curled tip (matching ref!)
      { r: 0.046, pts: [[-0.01, 0.220, 0.02], [-0.068, 0.182, 0.145], [-0.128, 0.098, 0.178], [-0.182, 0.052, 0.158]] },
      { r: 0.036, pts: [[-0.03, 0.215, 0.03], [-0.090, 0.170, 0.150], [-0.142, 0.075, 0.172], [-0.158, 0.015, 0.150]] },
      // Viewer's right framing bangs curving gently down toward brow
      { r: 0.044, pts: [[0.04, 0.212, 0.02], [0.105, 0.168, 0.132], [0.145, 0.085, 0.155], [0.132, 0.005, 0.138]] },
      { r: 0.034, pts: [[0.05, 0.205, 0.00], [0.132, 0.150, 0.115], [0.172, 0.062, 0.122], [0.152, -0.020, 0.098]] },
      // Wispy extra bridge-crossing tuft for natural messy silhouette
      { r: 0.030, pts: [[0.00, 0.222, 0.045], [-0.032, 0.185, 0.158], [-0.055, 0.102, 0.194], [-0.026, 0.028, 0.182]] }
    ];
    frontLocks.forEach((l, i) => {
      const m = makeHairLock(l.pts.map(p => new THREE.Vector3(p[0], p[1], p[2])), l.r, mats.hair, segT, 6);
      hairGrp.add(m);
      hairSway.push({ mesh: m, ph: i * 0.7, amp: isShort ? 0.005 : 0.012 });
    });

    const ringCount = qKey === 'high' ? 28 : (qKey === 'medium' ? 20 : 14);
    for (let i = 0; i < ringCount; i++) {
      const ang = (i / ringCount) * Math.PI * 2;
      if (Math.cos(ang) > 0.58) continue;
      const isSide = Math.abs(Math.sin(ang)) > 0.55 && Math.cos(ang) > -0.35;
      const sx = Math.sin(ang) * (isSide ? 0.194 : 0.188);
      const sz = Math.cos(ang) * (isSide ? 0.182 : 0.205) - 0.018;
      const dropY = isShort
        ? (isSide ? (-0.01 - hRnd() * 0.03) : (-0.05 - hRnd() * 0.03))
        : (isSide ? (-0.06 - hRnd() * 0.055) : (-0.11 - hRnd() * 0.045));
      const rad = isSide ? (0.042 + hRnd() * 0.012) : (0.046 + hRnd() * 0.014);
      const pts = [
        new THREE.Vector3(sx * 0.28, 0.228 + (hRnd() - 0.5) * 0.012, sz * 0.28 - 0.01),
        new THREE.Vector3(sx * 0.94, 0.145 + (hRnd() - 0.5) * 0.02, sz * 0.96),
        new THREE.Vector3(sx * 1.12, 0.035, sz * 1.06),
        new THREE.Vector3(sx * (isSide ? 0.94 : 0.86), dropY, sz * (isSide ? 0.88 : 0.84))
      ];
      const m = makeHairLock(pts, rad, mats.hair, segT, 6);
      hairGrp.add(m);
      hairSway.push({ mesh: m, ph: i * 0.55, amp: isShort ? 0.004 : 0.008 });
    }
    [[-0.04, 0.02], [0.04, -0.02], [0.0, -0.06], [-0.08, -0.04], [0.08, -0.04]].forEach(([tx, tz], i) => {
      const m = makeHairLock([
        new THREE.Vector3(tx * 0.5, 0.232, tz * 0.5),
        new THREE.Vector3(tx * 1.3, 0.238, tz + 0.05),
        new THREE.Vector3(tx * 1.7, 0.195, tz + 0.12)
      ], 0.044, mats.hair, 6, 6);
      hairGrp.add(m);
      hairSway.push({ mesh: m, ph: i * 1.1, amp: 0.005 });
    });
  }

  const earL = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), mats.skin);
  [-1, 1].forEach(side => {
    const ear = earL.clone();
    ear.scale.set(0.42, 0.94, 0.70);
    ear.position.set(side * 0.164, -0.002, -0.012);
    head.add(ear);
  });

  // Optional wrap-around reflective tech visor (toggled in Crew Locker!)
  if (showVisor) {
    const vFrame = new THREE.Mesh(new THREE.BoxGeometry(0.245, 0.072, 0.064), mats.metalDark);
    vFrame.position.set(0, 0.014, 0.140);
    const vLens = new THREE.Mesh(new THREE.BoxGeometry(0.228, 0.056, 0.022), mats.blueSuit);
    vLens.material = new THREE.MeshStandardMaterial({
      color: lin(pal.bluePanel), roughness: 0.08, metalness: 0.85, transparent: true, opacity: 0.86
    });
    vLens.position.set(0, 0.014, 0.166);
    head.add(vFrame, vLens);
  }

  const eyeLids = [];
  [-1, 1].forEach(side => {
    const eyeGrp = new THREE.Group();
    eyeGrp.position.set(side * 0.058, 0.012, 0.132);
    const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.024, 16, 12), mats.eye);
    eyeball.rotation.y = -Math.PI / 2;
    const lidTop = new THREE.Mesh(new THREE.SphereGeometry(0.0278, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.44), mats.skin);
    lidTop.rotation.x = -0.34;
    const lidBot = new THREE.Mesh(new THREE.SphereGeometry(0.0274, 12, 8, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), mats.skin);
    lidBot.rotation.x = 0.12;
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-side * 0.030, 0.036, 0.022),
      new THREE.Vector3(0, 0.042, 0.028),
      new THREE.Vector3(side * 0.034, 0.034, 0.018)
    ]);
    const brow = new THREE.Mesh(new THREE.TubeGeometry(browCurve, 8, 0.0052, 5, false), mats.brow);
    eyeGrp.add(eyeball, lidTop, lidBot, brow);
    eyeLids.push({ lidTop, lidBot });
    head.add(eyeGrp);
  });

  // ---------- High-Detail Articulated Arms & 5-Fingered Mechanic Gloves (ALWAYS high-detail!) ----------
  const UPPER_LEN = 0.285;
  const FORE_LEN = 0.265;

  const makeArticulatedHand = (side) => {
    const wrist = new THREE.Group();
    // Rotating wrist seal + cuff ring + red quick-lock tab
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.042, 0.056, 14), mats.whiteSuit);
    collar.position.y = -0.018;
    const cuffRed = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.014, 0.018), mats.redSafety);
    cuffRed.position.set(side * 0.038, -0.014, 0.020);
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.028, 12), mats.blueSuit);
    seal.position.y = -0.050;
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.076, 0.030), isExo ? (side > 0 ? mats.metalDark : mats.skin) : mats.whiteSuit);
    palm.position.set(0, -0.094, 0.004);
    const palmGrip = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.066, 0.014), (isExo && side < 0) ? mats.skin : mats.rubber);
    palmGrip.position.set(0, -0.094, 0.016);
    const knuckles = new THREE.Mesh(new THREE.BoxGeometry(0.070, 0.020, 0.018), (isExo && side > 0) ? mats.whiteSuit : mats.metalDark);
    knuckles.position.set(0, -0.128, -0.008);
    wrist.add(collar, cuffRed, seal, palm, palmGrip, knuckles);

    // 4 Articulated fingers with 3 phalanges each (proximal + middle + distal) curling cleanly toward +Z palm side!
    const fSpecs = [
      [-0.026, 0.072, 0.0082,  0.07], // index (inward on R, outward mirrored by side)
      [-0.009, 0.078, 0.0085,  0.02], // middle
      [ 0.009, 0.074, 0.0082, -0.02], // ring
      [ 0.026, 0.060, 0.0074, -0.07]  // pinky
    ];
    const fingers = [];
    fSpecs.forEach(([fx, totalLen, rad, splay]) => {
      const fBase = new THREE.Group();
      fBase.position.set(fx * side, -0.130, 0.004);
      fBase.rotation.z = splay * side;
      const p1Len = totalLen * 0.44, p2Len = totalLen * 0.32, p3Len = totalLen * 0.24;

      const j1 = new THREE.Group();
      const m1 = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 0.92, p1Len, 8), mats.whiteSuit);
      m1.position.y = -p1Len * 0.5;
      const j2 = new THREE.Group(); j2.position.y = -p1Len;
      const m2 = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.90, rad * 0.80, p2Len, 8), mats.blueSuit);
      m2.position.y = -p2Len * 0.5;
      const j3 = new THREE.Group(); j3.position.y = -p2Len;
      const m3 = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.78, rad * 0.64, p3Len, 8), mats.rubber);
      m3.position.y = -p3Len * 0.5;

      j3.add(m3); j2.add(m2, j3); j1.add(m1, j2);
      fBase.add(j1);
      wrist.add(fBase);
      fingers.push({ j1, j2, j3 });
    });

    // Articulated opposing thumb (2 phalanges + saddle base!)
    const tBase = new THREE.Group();
    tBase.position.set(-side * 0.042, -0.088, 0.014);
    const t1 = new THREE.Group();
    const tm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.0102, 0.0092, 0.036, 8), mats.whiteSuit);
    tm1.position.y = -0.018;
    const t2 = new THREE.Group(); t2.position.y = -0.036;
    const tm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.0090, 0.0074, 0.030, 8), mats.rubber);
    tm2.position.y = -0.015;
    t2.add(tm2); t1.add(tm1, t2); tBase.add(t1);
    wrist.add(tBase);

    // Drink/tool grip anchor centered cleanly inside palm cup; cylinder runs along local +X so fingers wrap around barrel!
    const gripAnchor = new THREE.Group();
    gripAnchor.position.set(0, -0.115, 0.068);
    gripAnchor.rotation.set(0, 0, -Math.PI / 2);
    wrist.add(gripAnchor);

    // Apply smooth curl [0 = open, 1 = upright cylindrical drink grip (r=0.040m), -0.2 = wide reach]
    let curGrip = 0;
    function setGrip(target, dt = 1) {
      curGrip += (target - curGrip) * Math.min(1, dt * 10);
      const c = clamp(curGrip, -0.25, 1.0);
      fingers.forEach((f, idx) => {
        const off = idx * 0.03;
        f.j1.rotation.x = -(0.16 + Math.max(0, c) * 0.72 + Math.min(0, c) * 0.48 + off * 0.3);
        f.j2.rotation.x = -(0.20 + Math.max(0, c) * 0.88);
        f.j3.rotation.x = -(0.14 + Math.max(0, c) * 0.58);
      });
      // Opposing thumb wraps horizontally across opposite upper edge of the upright barrel!
      tBase.rotation.z = side * (-0.30 + c * 0.82);
      tBase.rotation.x = -(0.42 + c * 0.54);
      t1.rotation.z = side * (0.16 + c * 0.34);
      t2.rotation.x = -(0.22 + c * 0.70);
    }
    setGrip(0, 1);

    return { wrist, gripAnchor, setGrip, getGrip: () => curGrip };
  };

  const makeArm = (side) => {
    const sh = new THREE.Group();
    sh.position.set(side * 0.250, 0.445, 0);

    // White armored shoulder cap + slate-blue upper sleeve + red micro patch
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.092, cfg.limbSeg, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
      mats.whiteSuit
    );
    cap.scale.set(1.04, 0.88, 1.08);
    cap.rotation.z = -side * 0.36;
    cap.position.set(side * 0.012, 0.014, 0);
    const patch = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.036, 0.056), mats.redSafety);
    patch.position.set(side * 0.092, -0.025, 0); patch.rotation.z = -side * 0.32;
    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), mats.rubber);
    const upper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.054, UPPER_LEN, cfg.limbSeg),
      isExo ? (side > 0 ? mats.metal : mats.skin) : mats.blueSuit
    );
    upper.position.y = -UPPER_LEN * 0.5;
    sh.add(cap, patch, joint, upper);

    const elbow = new THREE.Group();
    elbow.position.y = -UPPER_LEN;
    const elbowPad = new THREE.Mesh(new THREE.SphereGeometry(0.054, 12, 8), (isExo && side > 0) ? mats.metal : mats.rubber);
    const fore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.044, FORE_LEN, cfg.limbSeg),
      isExo
        ? (side > 0 ? mats.whiteSuit : mats.rubber)
        : ((isScout && side < 0) ? mats.metal : (isScout ? mats.rubber : mats.blueSuit))
    );
    fore.position.y = -FORE_LEN * 0.5;
    const gauntlet = new THREE.Mesh(
      new THREE.CylinderGeometry(0.050, 0.046, 0.145, cfg.limbSeg),
      isExo
        ? (side > 0 ? mats.whiteSuit : mats.metalDark)
        : ((isScout && side < 0) ? mats.blueSuit : (isScout ? mats.metalDark : mats.whiteSuit))
    );
    gauntlet.position.y = -FORE_LEN + 0.068;
    elbow.add(elbowPad, fore, gauntlet);

    // Signature Exo hydraulic cable loops running cleanly along forearm!
    if (isExo) {
      const cab = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.056, 0.02, -0.01),
        new THREE.Vector3(side * 0.070, -0.09, -0.02),
        new THREE.Vector3(side * 0.048, -0.20, 0.00)
      ]);
      elbow.add(new THREE.Mesh(new THREE.TubeGeometry(cab, 10, 0.0085, 6, false), mats.redSafety));
    }

    // Wrist telemetry display on LEFT forearm
    if (side < 0) {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.072, 0.014), mats.metalDark);
      pad.position.set(-0.046, -FORE_LEN + 0.088, 0.018); pad.rotation.y = -0.35;
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.026, 0.050), mats.ledTeal);
      scr.position.set(-0.054, -FORE_LEN + 0.088, 0.020); scr.rotation.y = -Math.PI / 2 - 0.35;
      elbow.add(pad, scr);
    }

    const hand = makeArticulatedHand(side);
    hand.wrist.position.y = -FORE_LEN;
    elbow.add(hand.wrist);
    sh.add(elbow);

    return { sh, elbow, hand, side };
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);
  torso.add(armL.sh, armR.sh);

  // ---------- Suit-Specific Signature 3D Weapon ----------
  const weaponGrp = new THREE.Group();
  const wGlowMat = new THREE.MeshBasicMaterial({ color: lin(SUIT_LOADOUTS[suitStyle].color) });
  if (isExo) {
    // Heavy hazard-gold Rail-Gauntlet mounted directly onto cyber forearm!
    const railBody = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.24, 0.082), mats.whiteSuit);
    railBody.position.set(0.044, -0.14, 0.012);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.024, 0.22, 10), mats.metalDark);
    barrel.position.set(0.044, -0.27, 0.012);
    const coil = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.14, 0.094), wGlowMat);
    coil.position.set(0.044, -0.16, 0.012);
    weaponGrp.add(railBody, barrel, coil);
    armR.elbow.add(weaponGrp);
  } else if (isScout) {
    // Sleek Pulse Carbine gripped cleanly on right forearm/hand
    const cBody = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.078, 0.44), mats.metalDark);
    cBody.position.set(0, -0.02, -0.18);
    const cBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.30, 10), mats.metal);
    cBarrel.rotation.x = Math.PI / 2; cBarrel.position.set(0, 0.006, -0.44);
    const cRail = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.020, 0.18), mats.blueSuit);
    cRail.position.set(0, 0.046, -0.16);
    const cMag = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.092, 0.056), mats.redSafety);
    cMag.position.set(0, -0.068, -0.12); cMag.rotation.x = 0.22;
    const cTip = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 0.060), wGlowMat);
    cTip.position.set(0, 0.006, -0.56);
    weaponGrp.add(cBody, cBarrel, cRail, cMag, cTip);
    weaponGrp.position.set(0.22, 0.88, 0.02);
    weaponGrp.rotation.set(Math.PI * 0.42, 0.14, 0.08);
    body.add(weaponGrp); // hip-slung ready silhouette right at thigh/hip height!
  } else {
    // Precision Arc Welder holstered at right hip
    const wBody = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.16, 0.072), mats.metal);
    const wGrip = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.092, 0.046), mats.rubber);
    wGrip.position.set(0, -0.09, -0.02); wGrip.rotation.x = 0.35;
    const wNoz = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, 0.11, 10), mats.metalDark);
    wNoz.rotation.x = Math.PI / 2; wNoz.position.set(0, 0.03, 0.08);
    const wTip = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), wGlowMat);
    wTip.position.set(0, 0.03, 0.135);
    weaponGrp.add(wBody, wGrip, wNoz, wTip);
    weaponGrp.position.set(0.22, 0.90, 0.04);
    weaponGrp.rotation.y = 0.12;
    body.add(weaponGrp);
  }
  const powerGlow = new THREE.PointLight(SUIT_LOADOUTS[suitStyle].color, 0, 5.5);
  powerGlow.position.set(0, 1.25, 0.40);
  const powerRing = new THREE.Mesh(
    new THREE.RingGeometry(0.34, 0.54, 48),
    new THREE.MeshBasicMaterial({ color: lin(SUIT_LOADOUTS[suitStyle].color), transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
  );
  powerRing.rotation.x = -Math.PI / 2; powerRing.position.y = 0.06; powerRing.visible = false;
  const powerHalo = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 16, 12),
    new THREE.MeshBasicMaterial({ color: lin(SUIT_LOADOUTS[suitStyle].color), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  powerHalo.position.set(0, 1.15, 0.06); powerHalo.visible = false;
  root.add(powerGlow, powerRing, powerHalo);
  let powerFxT = 0;
  function triggerPowerFX() { powerFxT = 1.0; powerRing.visible = true; powerHalo.visible = true; }

  // ---------- 2-Bone Analytic Inverse Kinematics for Natural Shoulder -> Elbow -> Wrist Reach ----------
  const _shW = new THREE.Vector3(), _tgtL = new THREE.Vector3(), _dir = new THREE.Vector3();
  function solveArmIK(arm, targetWorldPos, wristEuler = null) {
    // Convert world target into torso local space so shoulder math is exact regardless of root/torso turn!
    torso.updateMatrixWorld(true);
    _shW.copy(arm.sh.position);
    _tgtL.copy(targetWorldPos);
    torso.worldToLocal(_tgtL);
    _dir.subVectors(_tgtL, _shW);

    const dist = clamp(_dir.length(), 0.14, UPPER_LEN + FORE_LEN - 0.012);
    const L1 = UPPER_LEN, L2 = FORE_LEN;
    // Law of cosines elbow bend
    const cosEl = clamp((L1 * L1 + L2 * L2 - dist * dist) / (2 * L1 * L2), -1, 1);
    const elBend = Math.PI - Math.acos(cosEl);
    const cosSh = clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1);
    const shLift = Math.acos(cosSh);

    const yaw = Math.atan2(_dir.x, _dir.z);
    const horiz = Math.hypot(_dir.x, _dir.z);
    // Angle downward from +Y -> -Y: default arm points along -Y
    const pitchFromDown = Math.atan2(horiz, -_dir.y);

    // Natural human elbow-down IK reach directly toward target world point!
    arm.sh.rotation.set(
      -(pitchFromDown - shLift * 0.58),
      yaw * 0.52,
      arm.side * (0.08 + Math.max(0, 0.25 - horiz) * 0.18)
    );
    arm.elbow.rotation.set(-elBend * 0.96, 0, 0);
    if (wristEuler) arm.hand.wrist.rotation.set(wristEuler.x, wristEuler.y, wristEuler.z);
    else arm.hand.wrist.rotation.set(0.18, 0, 0);
  }

  let camMode = 'fp'; // 'fp' | 'tp'
  let blinkTimer = 2.4, blinkProg = 0;

  function setCameraMode(mode) {
    camMode = mode === 'tp' ? 'tp' : 'fp';
    head.visible = camMode === 'tp';
    neckRing.visible = camMode === 'tp';
    neckSeal.visible = camMode === 'tp';
    neckLatch.visible = camMode === 'tp';
    shadowDisc.visible = camMode === 'tp';
  }
  setCameraMode('fp');

  let heldDrink = null;
  function attachDrink(mesh) {
    heldDrink = mesh;
    if (mesh) {
      mesh.position.set(0, 0, 0);
      mesh.rotation.set(0, 0, 0);
      armR.hand.gripAnchor.add(mesh);
    }
  }
  function releaseDrink() {
    if (heldDrink && heldDrink.parent === armR.hand.gripAnchor) {
      armR.hand.gripAnchor.remove(heldDrink);
    }
    heldDrink = null;
  }

  function update(dt, t, state = {}) {
    const speed = state.speed || 0;
    const sprinting = Boolean(state.sprinting);
    const crouching = Boolean(state.crouching);
    const grabPhase = state.grabPhase || 'idle'; // 'idle' | 'reach' | 'grab' | 'sip' | 'release'
    const drinkTargetWorld = state.drinkTargetWorld || null;

    // Breathing & subtle posture shift
    const breath = Math.sin(t * (sprinting ? 4.8 : 1.65)) * (sprinting ? 0.011 : 0.005);
    const crouchDrop = crouching ? -0.30 : 0;
    body.position.y = crouchDrop + breath * 0.4;
    torso.position.y = 1.04 + breath;

    // Blinking eyes (visible in third-person & studio)
    blinkTimer -= dt;
    if (blinkTimer <= 0 && blinkProg === 0) {
      blinkProg = 0.001;
      blinkTimer = 2.8 + ((Math.sin(t * 13.7) * 0.5 + 0.5) * 2.4);
    }
    let lidClose = 0;
    if (blinkProg > 0) {
      blinkProg += dt * 7.8;
      lidClose = blinkProg < 1 ? Math.sin(blinkProg * Math.PI) : 0;
      if (blinkProg >= 1) blinkProg = 0;
    }
    eyeLids.forEach(({ lidTop, lidBot }) => {
      lidTop.rotation.x = -0.34 + lidClose * 0.90;
      lidBot.rotation.x = 0.12 - lidClose * 0.24;
    });

    // Grounded legs animation (walk / run / crouch)
    const moving = speed > 0.25;
    const strideFreq = sprinting ? 10.2 : 6.8;
    const strideAmp = moving ? clamp(speed / (sprinting ? 7.5 : 3.8), 0.15, 1.0) * (sprinting ? 0.62 : 0.40) : 0;
    const swing = Math.sin(t * strideFreq) * strideAmp;
    const crouchKnee = crouching ? 0.68 : 0;
    const crouchHip = crouching ? -0.44 : 0;
    legL.hip.rotation.x = crouchHip + swing;
    legL.knee.rotation.x = crouchKnee + Math.max(0, -swing * 0.9);
    legR.hip.rotation.x = crouchHip - swing;
    legR.knee.rotation.x = crouchKnee + Math.max(0, swing * 0.9);

    // Subtle secondary sway on harness tab, red umbilical tubes, coat-tails, hair & Scout sensor arm
    strapSway.forEach(s => {
      s.mesh.rotation.x = s.baseRx + Math.sin(t * 2.2 + s.ph) * 0.03 + (sprinting ? 0.06 : 0);
    });
    if (sensorArm) {
      sensorArm.rotation.z = Math.sin(t * 1.4) * 0.08;
      sensorArm.rotation.y = Math.sin(t * 0.9) * 0.22;
    }
    if (powerFxT > 0) {
      powerFxT = Math.max(0, powerFxT - dt * 1.15);
      const p = 1 - powerFxT;
      powerGlow.intensity = Math.sin(powerFxT * Math.PI) * 5.2;
      powerRing.visible = true;
      powerRing.scale.setScalar(1 + p * (isExo ? 5.2 : 3.6));
      powerRing.material.opacity = (1 - p) * 0.90;
      powerHalo.visible = true;
      powerHalo.scale.setScalar(0.8 + p * 1.8);
      powerHalo.material.opacity = Math.sin(powerFxT * Math.PI) * 0.32;
      if (isExo) armR.sh.rotation.x -= Math.sin(powerFxT * Math.PI) * 0.55;
      else if (isScout) body.position.z = Math.sin(p * Math.PI) * 0.14;
    } else {
      powerGlow.intensity = 0;
      powerRing.visible = false;
      powerHalo.visible = false;
      body.position.z = 0;
    }
    hairSway.forEach(h => {
      h.mesh.rotation.z = Math.sin(t * (sprinting ? 5.5 : 1.5) + h.ph) * (h.amp + (sprinting ? 0.014 : 0));
    });

    // Arms & articulated 5-fingered hand interaction!
    if (grabPhase === 'reach' && drinkTargetWorld) {
      solveArmIK(armR, drinkTargetWorld, { x: 0.15, y: -Math.PI / 2, z: 0.0 });
      armR.hand.setGrip(-0.18, dt); // wide open reaching hand!
    } else if (grabPhase === 'grab') {
      // Forearm horizontal forward (-0.82 - 0.75 = -π/2); wrist Y = -π/2 stands gripAnchor cylinder STRAIGHT UP (+Y)!
      armR.sh.rotation.set(-0.82 + Math.sin(t * 1.8) * 0.02, -0.10, 0.14);
      armR.elbow.rotation.set(-0.75, 0, 0);
      armR.hand.wrist.rotation.set(0.0, -Math.PI / 2, 0.0);
      armR.hand.setGrip(0.95, dt); // fingers & opposing thumb snugly wrapped around upright vial!
    } else if (grabPhase === 'sip') {
      // Raise smoothly toward mouth & tilt upright vial cap BACK toward P1's mouth!
      armR.sh.rotation.set(-1.38, -0.24, 0.12);
      armR.elbow.rotation.set(-1.12, 0, 0);
      armR.hand.wrist.rotation.set(0.0, -Math.PI / 2, 0.56);
      armR.hand.setGrip(0.95, dt);
    } else if (grabPhase === 'release') {
      armR.sh.rotation.set(-0.56, -0.10, 0.20);
      armR.elbow.rotation.set(-0.68, 0, 0);
      armR.hand.wrist.rotation.set(0.18, 0, -0.6);
      armR.hand.setGrip(-0.15, dt); // fingers open naturally on release!
    } else {
      // Calm natural mechanic gait / idle swing
      const armSw = moving ? swing * 0.72 : 0;
      armR.sh.rotation.set(armSw - 0.06 + Math.sin(t * 1.3) * 0.02, 0, 0.15);
      armR.elbow.rotation.set(-0.22 - Math.max(0, -armSw * 0.4), 0, 0);
      armR.hand.wrist.rotation.set(0, 0, 0);
      armR.hand.setGrip(0.18, dt);
    }

    // Left arm balances naturally
    const lSw = moving ? -swing * 0.72 : 0;
    armL.sh.rotation.set(lSw - 0.04 + Math.sin(t * 1.1) * 0.02, 0, -0.15);
    armL.elbow.rotation.set(-0.20 - Math.max(0, -lSw * 0.4), 0, 0);
    armL.hand.wrist.rotation.set(0, 0, 0);
    armL.hand.setGrip(0.16, dt);

    // Subtle head idle motion
    head.rotation.y = Math.sin(t * 0.55) * 0.05;
    head.rotation.x = Math.sin(t * 0.85) * 0.02 + (crouching ? 0.10 : 0);
  }

  function dispose() {
    disposables.forEach(d => { try { d.dispose(); } catch (_) {} });
  }

  return {
    root, body, torso, head, armL, armR, legL, legR,
    quality: qKey,
    suitStyle,
    loadout: SUIT_LOADOUTS[suitStyle],
    setCameraMode,
    solveArmIK,
    attachDrink,
    releaseDrink,
    triggerPowerFX,
    update,
    dispose
  };
}
