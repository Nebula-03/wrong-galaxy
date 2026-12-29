// Deterministic High-Detail Procedural Character Module for P2 (Spacecraft Officer)
// Fixed P2_SPEC + seeded PRNG (mulberry32) guarantees identical face, hair, proportions & costume across reloads.
// Zero external dependencies — offline Three.js r128 PBR materials with procedural normal, roughness & AO maps.
// Quality tiers: 'high' | 'medium' | 'low' (Low keeps full facial readability & core silhouette intact).

export const P2_SPEC = Object.freeze({
  id: 'P2_CREW_V1',
  seed: 20261229,
  height: 1.72,
  headScale: [0.92, 1.05, 0.96],
  palette: Object.freeze({
    navyFabric:   '#141c2e',
    navyDeep:     '#0c111d',
    charcoal:     '#1d222a',
    steel:        '#586676',
    steelDark:    '#2c343f',
    rubber:       '#14171c',
    crimson:      '#7c1e2e', // one restrained accent color
    cyanLed:      '#6ad4ef', // soft ship-bay indicator LEDs
    amberTorch:   '#ffae5c',
    skinBase:     '#cfaeb0',
    skinShadow:   '#8f6a72',
    skinBlush:    '#be7f86',
    hairBase:     '#bcc8d8',
    hairDark:     '#6d7c94',
    hairHighlight:'#dfe8f5',
    eyeIrisOuter: '#14306e',
    eyeIrisMid:   '#2d6ee0',
    eyeIrisInner: '#98e0ff'
  }),
  tiers: Object.freeze({
    high: Object.freeze({
      texSize: 512, faceSize: 1024, headSegW: 64, headSegH: 48,
      limbSeg: 18, hairLocks: 38, hairWidthMul: 1.0, fingersPerHand: 5,
      fullGear: true, fineStitching: true, clothSubdiv: 10
    }),
    medium: Object.freeze({
      texSize: 512, faceSize: 512, headSegW: 44, headSegH: 32,
      limbSeg: 14, hairLocks: 24, hairWidthMul: 1.16, fingersPerHand: 3,
      fullGear: true, fineStitching: true, clothSubdiv: 6
    }),
    low: Object.freeze({
      texSize: 256, faceSize: 512, headSegW: 32, headSegH: 24,
      limbSeg: 10, hairLocks: 18, hairWidthMul: 1.38, fingersPerHand: 1,
      fullGear: false, fineStitching: false, clothSubdiv: 4
    })
  })
});

function mulberry32(seed) {
  let a = seed | 0;
  return function () {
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

function heightCanvasToNormal(hCv, strength = 2.2) {
  const W = hCv.width, H = hCv.height;
  const hData = hCv.getContext('2d').getImageData(0, 0, W, H).data;
  const { cv, ctx } = makeCanvas(W, H);
  const img = ctx.createImageData(W, H);
  const d = img.data;
  const sample = (x, y) => hData[(((y + H) % H) * W + ((x + W) % W)) * 4] / 255;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dx = (sample(x + 1, y) - sample(x - 1, y)) * strength;
      const dy = (sample(x, y + 1) - sample(x, y - 1)) * strength;
      const len = Math.hypot(dx, dy, 1.0);
      const i = (y * W + x) * 4;
      d[i]     = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      d[i + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      d[i + 2] = Math.round(((1.0 / len) * 0.5 + 0.5) * 255);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return toTex(cv, false);
}

// ---------- Deterministic PBR Texture Builders ----------
function makeTechFabricPBR(S, seed, fineStitch = true) {
  const rnd = mulberry32(seed);
  const { cv: cCv, ctx: cx } = makeCanvas(S);
  const { cv: hCv, ctx: hx } = makeCanvas(S);
  const { cv: rCv, ctx: rx } = makeCanvas(S);

  cx.fillStyle = P2_SPEC.palette.navyFabric; cx.fillRect(0, 0, S, S);
  hx.fillStyle = '#808080'; hx.fillRect(0, 0, S, S);
  rx.fillStyle = '#cfcfcf'; rx.fillRect(0, 0, S, S); // rough woven fabric (~0.81)

  // Tight ripstop / diagonal ballistic weave
  const step = Math.max(4, Math.floor(S / 64));
  for (let y = 0; y < S; y += step) {
    for (let x = 0; x < S; x += step) {
      const diag = ((x + y) / step) % 2 === 0;
      const j = (rnd() - 0.5) * 8;
      cx.fillStyle = diag
        ? `rgb(${21 + j},${29 + j},${48 + j})`
        : `rgb(${15 + j},${21 + j},${36 + j})`;
      cx.fillRect(x, y, step, step);
      hx.fillStyle = diag ? '#969696' : '#6c6c6c';
      hx.fillRect(x, y, step - 1, step - 1);
    }
  }
  // Subtle fabric fold / creasing AO streaks
  for (let i = 0; i < 16; i++) {
    const x = rnd() * S, y = rnd() * S, w = S * (0.18 + rnd() * 0.25);
    const g = cx.createLinearGradient(x, y, x + w, y + w * 0.4);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.5, 'rgba(4,6,12,0.28)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    cx.fillStyle = g; cx.fillRect(0, 0, S, S);
    const hg = hx.createLinearGradient(x, y, x + w, y + w * 0.4);
    hg.addColorStop(0, 'rgba(128,128,128,0)');
    hg.addColorStop(0.5, 'rgba(70,70,70,0.4)');
    hg.addColorStop(1, 'rgba(128,128,128,0)');
    hx.fillStyle = hg; hx.fillRect(0, 0, S, S);
  }
  // Reinforced panel seams + crisp stitching ticks
  if (fineStitch) {
    const seams = [S * 0.25, S * 0.75];
    seams.forEach(sx => {
      cx.strokeStyle = 'rgba(6,8,14,0.8)'; cx.lineWidth = Math.max(2, S / 160);
      cx.beginPath(); cx.moveTo(sx, 0); cx.lineTo(sx, S); cx.stroke();
      hx.strokeStyle = '#2c2c2c'; hx.lineWidth = Math.max(2, S / 160);
      hx.beginPath(); hx.moveTo(sx, 0); hx.lineTo(sx, S); hx.stroke();
      cx.strokeStyle = 'rgba(110,130,160,0.34)'; cx.lineWidth = Math.max(1, S / 320);
      cx.setLineDash([Math.max(3, S / 70), Math.max(3, S / 85)]);
      cx.beginPath(); cx.moveTo(sx - 5, 0); cx.lineTo(sx - 5, S); cx.stroke();
      cx.beginPath(); cx.moveTo(sx + 5, 0); cx.lineTo(sx + 5, S); cx.stroke();
      cx.setLineDash([]);
    });
    // Subtle micro wear along seams
    rx.fillStyle = 'rgba(155,155,155,0.28)';
    seams.forEach(sx => rx.fillRect(sx - 8, 0, 16, S));
  }

  return {
    map: toTex(cCv, true),
    normalMap: heightCanvasToNormal(hCv, 2.0),
    roughnessMap: toTex(rCv, false)
  };
}

function makeArmorMetalPBR(S, seed) {
  const rnd = mulberry32(seed);
  const { cv: cCv, ctx: cx } = makeCanvas(S);
  const { cv: hCv, ctx: hx } = makeCanvas(S);
  const { cv: rCv, ctx: rx } = makeCanvas(S);

  cx.fillStyle = P2_SPEC.palette.steel; cx.fillRect(0, 0, S, S);
  hx.fillStyle = '#888888'; hx.fillRect(0, 0, S, S);
  rx.fillStyle = '#727272'; rx.fillRect(0, 0, S, S); // brushed metallic (~0.45)

  // Directional brushed grain
  for (let i = 0; i < S * 2; i++) {
    const y = rnd() * S, x = rnd() * S, len = S * (0.08 + rnd() * 0.25);
    const a = 0.04 + rnd() * 0.08;
    cx.strokeStyle = rnd() > 0.5 ? `rgba(220,235,250,${a})` : `rgba(18,22,28,${a})`;
    cx.lineWidth = 1; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + len, y); cx.stroke();
    rx.strokeStyle = rnd() > 0.5 ? 'rgba(150,150,150,0.25)' : 'rgba(65,65,65,0.25)';
    rx.beginPath(); rx.moveTo(x, y); rx.lineTo(x + len, y); rx.stroke();
  }
  // Panel divisions + beveled edge highlights + hex fasteners
  const pad = Math.max(4, S * 0.03);
  cx.strokeStyle = '#1f252e'; cx.lineWidth = Math.max(2, S / 128);
  cx.strokeRect(pad, pad, S - pad * 2, S - pad * 2);
  cx.strokeStyle = 'rgba(205,220,240,0.22)'; cx.lineWidth = Math.max(1.5, S / 200);
  cx.strokeRect(pad + 3, pad + 3, S - pad * 2 - 6, S - pad * 2 - 6);
  hx.strokeStyle = '#303030'; hx.lineWidth = Math.max(2, S / 110);
  hx.strokeRect(pad, pad, S - pad * 2, S - pad * 2);

  // Subtle corner edge-wear brightening
  const rivets = [[pad + 10, pad + 10], [S - pad - 10, pad + 10], [pad + 10, S - pad - 10], [S - pad - 10, S - pad - 10]];
  rivets.forEach(([x, y]) => {
    hx.fillStyle = '#353535'; hx.beginPath(); hx.arc(x, y, Math.max(3, S / 70), 0, Math.PI * 2); hx.fill();
    hx.fillStyle = '#d4d4d4'; hx.beginPath(); hx.arc(x, y, Math.max(1.8, S / 115), 0, Math.PI * 2); hx.fill();
    cx.fillStyle = '#2d3540'; cx.beginPath(); cx.arc(x, y, Math.max(2.5, S / 85), 0, Math.PI * 2); cx.fill();
    cx.fillStyle = '#8fa0b2'; cx.beginPath(); cx.arc(x - 0.6, y - 0.6, Math.max(1.2, S / 150), 0, Math.PI * 2); cx.fill();
  });

  // Fine scuff scratches
  for (let i = 0; i < 18; i++) {
    const x = rnd() * S, y = rnd() * S, ang = rnd() * Math.PI, len = S * (0.04 + rnd() * 0.08);
    cx.strokeStyle = 'rgba(210,224,238,0.16)'; cx.lineWidth = 1;
    cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); cx.stroke();
    rx.strokeStyle = 'rgba(42,42,42,0.5)'; rx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); rx.stroke();
  }

  return {
    map: toTex(cCv, true),
    normalMap: heightCanvasToNormal(hCv, 2.4),
    roughnessMap: toTex(rCv, false)
  };
}

function makeRubberJointPBR(S) {
  const { cv: cCv, ctx: cx } = makeCanvas(S);
  const { cv: hCv, ctx: hx } = makeCanvas(S);
  cx.fillStyle = P2_SPEC.palette.rubber; cx.fillRect(0, 0, S, S);
  hx.fillStyle = '#808080'; hx.fillRect(0, 0, S, S);
  const ribs = 14;
  for (let i = 0; i < ribs; i++) {
    const y0 = (i / ribs) * S, h = S / ribs;
    const g = hx.createLinearGradient(0, y0, 0, y0 + h);
    g.addColorStop(0.0, '#2a2a2a');
    g.addColorStop(0.5, '#eaeaea');
    g.addColorStop(1.0, '#2a2a2a');
    hx.fillStyle = g; hx.fillRect(0, y0, S, h);
    const cg = cx.createLinearGradient(0, y0, 0, y0 + h);
    cg.addColorStop(0.0, '#0a0c10');
    cg.addColorStop(0.5, '#252a32');
    cg.addColorStop(1.0, '#0a0c10');
    cx.fillStyle = cg; cx.fillRect(0, y0, S, h);
  }
  return { map: toTex(cCv, true), normalMap: heightCanvasToNormal(hCv, 3.0) };
}

function makeHairStrandPBR(S, seed) {
  const rnd = mulberry32(seed);
  const { cv: cCv, ctx: cx } = makeCanvas(S);
  const { cv: hCv, ctx: hx } = makeCanvas(S);
  cx.fillStyle = P2_SPEC.palette.hairBase; cx.fillRect(0, 0, S, S);
  hx.fillStyle = '#808080'; hx.fillRect(0, 0, S, S);

  // Root-to-tip shading gradient for believable hair volume
  const grad = cx.createLinearGradient(0, 0, 0, S);
  grad.addColorStop(0.0, '#6c7b92');
  grad.addColorStop(0.28, '#b8c5d8');
  grad.addColorStop(0.52, '#d8e3f2');
  grad.addColorStop(0.82, '#a7b5ca');
  grad.addColorStop(1.0, '#728099');
  cx.fillStyle = grad; cx.fillRect(0, 0, S, S);

  for (let i = 0; i < Math.floor(S * 1.1); i++) {
    const x = rnd() * S;
    const lw = 1 + rnd() * 2.2;
    const bright = rnd() > 0.45;
    cx.strokeStyle = bright ? 'rgba(232,240,252,0.22)' : 'rgba(62,74,96,0.28)';
    cx.lineWidth = lw;
    cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x + (rnd() - 0.5) * 6, S); cx.stroke();
    hx.strokeStyle = bright ? 'rgba(220,220,220,0.4)' : 'rgba(40,40,40,0.4)';
    hx.lineWidth = lw;
    hx.beginPath(); hx.moveTo(x, 0); hx.lineTo(x + (rnd() - 0.5) * 6, S); hx.stroke();
  }
  const hMap = toTex(cCv, true);
  const hNorm = heightCanvasToNormal(hCv, 1.35);
  // Three.js TubeGeometry runs U along the strand length — rotate -90° so streaks & root-to-tip gradient flow DOWN each lock!
  [hMap, hNorm].forEach(t => { t.center.set(0.5, 0.5); t.rotation = -Math.PI / 2; });
  return { map: hMap, normalMap: hNorm };
}

function makeEyeIrisTex(S = 256, seed = 77) {
  const rnd = mulberry32(seed);
  const { cv, ctx: c } = makeCanvas(S);
  const h = S / 2;
  // Clean off-white sclera base (NOT glowing white!)
  const sg = c.createRadialGradient(h, h, S * 0.16, h, h, S * 0.5);
  sg.addColorStop(0.0, '#dde3eb');
  sg.addColorStop(0.75, '#c8d0dc');
  sg.addColorStop(1.0, '#8e96a6');
  c.fillStyle = sg; c.fillRect(0, 0, S, S);

  const r = S * 0.31;
  // Crisp dark limbal ring
  const ig = c.createRadialGradient(h, h, r * 0.25, h, h, r);
  ig.addColorStop(0.0, '#070b18');
  ig.addColorStop(0.32, '#10214e');
  ig.addColorStop(0.58, P2_SPEC.palette.eyeIrisMid);
  ig.addColorStop(0.84, '#183a88');
  ig.addColorStop(1.0, '#0a142d');
  c.fillStyle = ig; c.beginPath(); c.arc(h, h, r, 0, Math.PI * 2); c.fill();

  // Radial iris fibers
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2 + (rnd() - 0.5) * 0.05;
    c.strokeStyle = rnd() > 0.38 ? 'rgba(138,216,255,0.42)' : 'rgba(16,38,96,0.52)';
    c.lineWidth = 1.2 + rnd() * 1.4;
    c.beginPath();
    c.moveTo(h + Math.cos(a) * r * 0.30, h + Math.sin(a) * r * 0.30);
    c.lineTo(h + Math.cos(a) * r * (0.78 + rnd() * 0.16), h + Math.sin(a) * r * (0.78 + rnd() * 0.16));
    c.stroke();
  }
  // Luminous lower crescent bounce inside iris
  const cg = c.createRadialGradient(h, h + r * 0.42, 1, h, h + r * 0.42, r * 0.55);
  cg.addColorStop(0, 'rgba(155,228,255,0.72)');
  cg.addColorStop(1, 'rgba(40,120,255,0)');
  c.fillStyle = cg; c.beginPath(); c.arc(h, h, r * 0.92, 0, Math.PI * 2); c.fill();

  // Deep crisp pupil
  c.fillStyle = '#050811';
  c.beginPath(); c.arc(h, h, r * 0.36, 0, Math.PI * 2); c.fill();

  // Subtle upper eyelid cast shadow across top of iris/sclera
  const topSh = c.createLinearGradient(0, h - r, 0, h + r * 0.1);
  topSh.addColorStop(0, 'rgba(8,10,20,0.62)');
  topSh.addColorStop(1, 'rgba(8,10,20,0)');
  c.fillStyle = topSh; c.beginPath(); c.arc(h, h, r * 1.25, 0, Math.PI * 2); c.fill();

  // Dual sharp natural specular catchlights
  c.fillStyle = 'rgba(255,255,255,0.92)';
  c.beginPath(); c.ellipse(h - r * 0.34, h - r * 0.32, r * 0.15, r * 0.11, -0.4, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(215,240,255,0.72)';
  c.beginPath(); c.arc(h + r * 0.28, h + r * 0.26, r * 0.075, 0, Math.PI * 2); c.fill();

  const t = new THREE.CanvasTexture(cv);
  t.encoding = THREE.sRGBEncoding;
  t.needsUpdate = true;
  return t;
}

// High-res lit PBR skin + facial plane contour shading + natural expression (NO flat white sticker!)
// Mapped cleanly onto our sculpted SphereGeometry front hemisphere (u=0.5, v=0.5 -> +Z center of face!).
function makeFacePBR(S, seed) {
  const rnd = mulberry32(seed);
  const { cv: cCv, ctx: cx } = makeCanvas(S);
  const { cv: hCv, ctx: hx } = makeCanvas(S);

  // Base warm-cool natural porcelain skin (luminance controlled so key/rim sculpt planes cleanly!)
  cx.fillStyle = '#c4a29c'; cx.fillRect(0, 0, S, S);
  hx.fillStyle = '#808080'; hx.fillRect(0, 0, S, S);

  // Remember: SphereGeometry maps theta=0..2PI along u (x), and +Z lies at u = 0.25!
  // We'll place the sculpted face centered right at u = 0.25 by rotating the geometry -PI/2 OR painting at x = S*0.5 with rotation.y = -Math.PI/2.
  // We rotate our head meshes so u=0.5 is ALWAYS dead-center front (+Z)!
  const cx0 = S * 0.5, cy0 = S * 0.5;

  // Soft cheek, forehead, nose-bridge, temple & jawline contour gradients (subtle AO & plane separation)
  const addRad = (ctx, x, y, rx, ry, inner, outer) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, rx * 0.05, 0, 0, rx);
    g.addColorStop(0, inner); g.addColorStop(1, outer);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };

  // Soft cheek, forehead, nose-bridge, temple & jawline contour gradients (gentle natural AO, zero bruised dimples!)
  addRad(cx, cx0, cy0 - S * 0.095, S * 0.13, S * 0.075, 'rgba(218,192,190,0.40)', 'rgba(218,192,190,0)');
  addRad(cx, cx0 - S * 0.165, cy0 + S * 0.055, S * 0.10, S * 0.13, 'rgba(98,72,82,0.28)', 'rgba(98,72,82,0)');
  addRad(cx, cx0 + S * 0.165, cy0 + S * 0.055, S * 0.10, S * 0.13, 'rgba(98,72,82,0.28)', 'rgba(98,72,82,0)');
  addRad(cx, cx0 - S * 0.145, cy0 - S * 0.06, S * 0.08, S * 0.10, 'rgba(104,76,88,0.22)', 'rgba(104,76,88,0)');
  addRad(cx, cx0 + S * 0.145, cy0 - S * 0.06, S * 0.08, S * 0.10, 'rgba(104,76,88,0.22)', 'rgba(104,76,88,0)');
  addRad(cx, cx0, cy0 + S * 0.195, S * 0.15, S * 0.08, 'rgba(84,60,72,0.42)', 'rgba(84,60,72,0)');
  // Subtle natural cheek warmth
  addRad(cx, cx0 - S * 0.092, cy0 + S * 0.048, S * 0.052, S * 0.032, 'rgba(188,108,118,0.32)', 'rgba(188,108,118,0)');
  addRad(cx, cx0 + S * 0.092, cy0 + S * 0.048, S * 0.052, S * 0.032, 'rgba(188,108,118,0.32)', 'rgba(188,108,118,0)');
  // Cheekbone highlights
  addRad(cx, cx0 - S * 0.086, cy0 + S * 0.022, S * 0.038, S * 0.020, 'rgba(228,200,200,0.38)', 'rgba(228,200,200,0)');
  addRad(cx, cx0 + S * 0.086, cy0 + S * 0.022, S * 0.038, S * 0.020, 'rgba(228,200,200,0.38)', 'rgba(228,200,200,0)');

  // Eye socket ambient occlusion shading (recessed orbitals make the eyes sit INSIDE the skull!)
  [-1, 1].forEach(side => {
    const ex = cx0 + side * S * 0.072, ey = cy0 - S * 0.012;
    addRad(cx, ex, ey, S * 0.056, S * 0.042, 'rgba(76,54,70,0.56)', 'rgba(76,54,70,0)');
    addRad(hx, ex, ey, S * 0.052, S * 0.038, 'rgba(38,38,38,0.62)', 'rgba(128,128,128,0)');
    // Subtle lower-lid crease & tiny tear-duct shadow
    cx.strokeStyle = 'rgba(92,64,78,0.44)'; cx.lineWidth = Math.max(1.5, S / 360);
    cx.beginPath();
    cx.moveTo(ex - side * S * 0.030, ey + S * 0.022);
    cx.quadraticCurveTo(ex, ey + S * 0.029, ex + side * S * 0.032, ey + S * 0.018);
    cx.stroke();
    // Delicate upper eyelid crease line (double-eyelid realism!)
    cx.strokeStyle = 'rgba(62,42,56,0.58)'; cx.lineWidth = Math.max(1.6, S / 300);
    cx.beginPath();
    cx.moveTo(ex - side * S * 0.032, ey - S * 0.018);
    cx.quadraticCurveTo(ex, ey - S * 0.030, ex + side * S * 0.035, ey - S * 0.014);
    cx.stroke();
  });

  // Sculpted nose bridge highlight, side shadows & soft nostril shadow
  addRad(cx, cx0 - S * 0.016, cy0 + S * 0.028, S * 0.014, S * 0.048, 'rgba(116,86,96,0.34)', 'rgba(116,86,96,0)');
  addRad(cx, cx0 + S * 0.016, cy0 + S * 0.028, S * 0.014, S * 0.048, 'rgba(116,86,96,0.34)', 'rgba(116,86,96,0)');
  addRad(cx, cx0, cy0 + S * 0.032, S * 0.010, S * 0.044, 'rgba(232,210,210,0.40)', 'rgba(232,210,210,0)');
  addRad(cx, cx0, cy0 + S * 0.068, S * 0.022, S * 0.012, 'rgba(98,68,78,0.45)', 'rgba(98,68,78,0)');
  // Tiny subtle nostrils
  cx.fillStyle = 'rgba(74,46,56,0.58)';
  [-1, 1].forEach(s => {
    cx.beginPath(); cx.ellipse(cx0 + s * S * 0.012, cy0 + S * 0.066, S * 0.0055, S * 0.0032, s * 0.35, 0, Math.PI * 2); cx.fill();
  });

  // Philtrum shadow & finely shaped calm, determined lips
  addRad(cx, cx0, cy0 + S * 0.088, S * 0.009, S * 0.018, 'rgba(112,82,92,0.28)', 'rgba(112,82,92,0)');
  // Upper lip cupid's bow
  cx.fillStyle = '#9b5e66';
  cx.beginPath();
  cx.moveTo(cx0 - S * 0.036, cy0 + S * 0.111);
  cx.quadraticCurveTo(cx0 - S * 0.014, cy0 + S * 0.102, cx0, cy0 + S * 0.106);
  cx.quadraticCurveTo(cx0 + S * 0.014, cy0 + S * 0.102, cx0 + S * 0.036, cy0 + S * 0.111);
  cx.quadraticCurveTo(cx0, cy0 + S * 0.115, cx0 - S * 0.036, cy0 + S * 0.111);
  cx.fill();
  // Clean calm mouth seam line (no puckered 'O'!)
  cx.strokeStyle = '#532933'; cx.lineWidth = Math.max(1.8, S / 280);
  cx.beginPath();
  cx.moveTo(cx0 - S * 0.036, cy0 + S * 0.111);
  cx.quadraticCurveTo(cx0, cy0 + S * 0.1145, cx0 + S * 0.036, cy0 + S * 0.111);
  cx.stroke();
  // Lower lip fullness + subtle specular highlight
  cx.fillStyle = '#b47279';
  cx.beginPath();
  cx.moveTo(cx0 - S * 0.030, cy0 + S * 0.114);
  cx.quadraticCurveTo(cx0, cy0 + S * 0.129, cx0 + S * 0.030, cy0 + S * 0.114);
  cx.quadraticCurveTo(cx0, cy0 + S * 0.118, cx0 - S * 0.030, cy0 + S * 0.114);
  cx.fill();
  addRad(cx, cx0, cy0 + S * 0.120, S * 0.017, S * 0.0045, 'rgba(235,205,205,0.40)', 'rgba(235,205,205,0)');
  // Subtle chin shadow beneath lower lip
  addRad(cx, cx0, cy0 + S * 0.135, S * 0.025, S * 0.008, 'rgba(104,76,84,0.32)', 'rgba(104,76,84,0)');

  // Subtle fine skin pore micro-variation (no plastic sheen!)
  for (let i = 0; i < Math.floor(S * 3.5); i++) {
    const px = cx0 + (rnd() - 0.5) * S * 0.42;
    const py = cy0 + (rnd() - 0.5) * S * 0.42;
    cx.fillStyle = rnd() > 0.5 ? 'rgba(255,240,242,0.035)' : 'rgba(90,64,74,0.045)';
    cx.fillRect(px, py, 2, 2);
    hx.fillStyle = rnd() > 0.5 ? 'rgba(155,155,155,0.16)' : 'rgba(100,100,100,0.16)';
    hx.fillRect(px, py, 2, 2);
  }

  // Subtle restrained character-identity emblem (tiny muted dark-steel reticle dot beneath right eye, original!)
  const mx = cx0 - S * 0.088, my = cy0 + S * 0.042;
  cx.strokeStyle = 'rgba(42,50,68,0.68)'; cx.lineWidth = Math.max(1.4, S / 360);
  cx.beginPath(); cx.moveTo(mx, my - S * 0.010); cx.lineTo(mx, my + S * 0.010);
  cx.moveTo(mx - S * 0.007, my - S * 0.002); cx.lineTo(mx + S * 0.007, my - S * 0.002); cx.stroke();

  return {
    map: toTex(cCv, true),
    normalMap: heightCanvasToNormal(hCv, 1.8)
  };
}

function makeContactShadowTex() {
  const { cv, ctx: c } = makeCanvas(128);
  const g = c.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0.0, 'rgba(0,0,0,0.68)');
  g.addColorStop(0.45, 'rgba(0,0,0,0.34)');
  g.addColorStop(1.0, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv);
  return t;
}

function makeTorchGlowTex() {
  const { cv, ctx: c } = makeCanvas(96);
  const g = c.createRadialGradient(48, 48, 0, 48, 48, 48);
  g.addColorStop(0.0, 'rgba(255,232,190,1)');
  g.addColorStop(0.24, 'rgba(255,172,88,0.68)');
  g.addColorStop(0.60, 'rgba(220,112,38,0.16)');
  g.addColorStop(1.0, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, 96, 96);
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding;
  return t;
}

// Sculpt real facial planes onto a sphere (cheekbones, jaw taper, chin, eye sockets, brow ridge, nose!)
function createSculptedHeadGeo(segW, segH) {
  const geo = new THREE.SphereGeometry(0.185, segW, segH);
  geo.rotateY(-Math.PI / 2); // centers u=0.5 cleanly on +Z!
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const nx = x / 0.185, ny = y / 0.185, nz = z / 0.185;

    // Natural poised officer head proportions: slimmer cheeks, defined jawline, crisp cranium
    x *= 0.84;
    y *= 1.07;
    z *= nz < 0 ? 1.04 : 0.94;

    if (nz > 0) {
      // Smooth sculpted oval-to-V jawline (clean transition from cheekbones to chin, zero pinched dimples!)
      const jawT = smoothstep(-0.02, -0.94, ny);
      x *= 1.0 - Math.pow(jawT, 1.02) * 0.42;

      if (ny < -0.52) {
        const chin = Math.exp(-Math.pow(nx / 0.25, 2) - Math.pow((ny + 0.80) / 0.18, 2));
        z += chin * 0.020;
        y -= chin * 0.010;
      }
      if (ny < -0.70) {
        // Tuck underside of jaw smoothly back toward neck
        z -= smoothstep(-0.70, -1.0, ny) * 0.062;
      }
      // Subtle smooth cheekbones
      const cheek = Math.exp(-Math.pow((Math.abs(nx) - 0.42) / 0.26, 2) - Math.pow((ny + 0.08) / 0.22, 2));
      x += Math.sign(nx) * cheek * 0.006;
      z += cheek * 0.010;

      // Subtle brow ridge
      const brow = Math.exp(-Math.pow(nx / 0.56, 2) - Math.pow((ny - 0.24) / 0.12, 2));
      z += brow * 0.011;

      // Recessed orbital eye sockets (so 3D eyeballs sit naturally INSIDE!)
      const sock = Math.exp(-Math.pow((Math.abs(nx) - 0.36) / 0.22, 2) - Math.pow((ny - 0.06) / 0.16, 2));
      z -= sock * 0.020;

      // Subtle nose bridge & crisp tip
      const noseBridge = Math.exp(-Math.pow(nx / 0.10, 2) - Math.pow((ny + 0.16) / 0.24, 2)) * smoothstep(0.18, -0.10, ny);
      const noseTip = Math.exp(-Math.pow(nx / 0.095, 2) - Math.pow((ny + 0.30) / 0.095, 2));
      z += noseBridge * 0.015 + noseTip * 0.026;

      // Gentle lip mound contour
      const lips = Math.exp(-Math.pow(nx / 0.23, 2) - Math.pow((ny + 0.56) / 0.11, 2));
      z += lips * 0.011;
    }
    p.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

// Create a tapered curved hair strand lock using custom radius profile along CatmullRomCurve3
function makeHairLock(points, baseRad, mat, tubularSegs = 10, radialSegs = 6) {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, tubularSegs, 1.0, radialSegs, false);
  const p = geo.attributes.position;
  const ring = radialSegs + 1;
  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    const center = curve.getPointAt(t);
    // Swells slightly mid-length, tapers smoothly to a fine feathered tip!
    const taper = baseRad * Math.sin(clamp(t, 0.04, 0.99) * Math.PI * 0.72 + 0.28) * (1.0 - Math.pow(t, 2.2) * 0.88);
    for (let j = 0; j < ring; j++) {
      const idx = i * ring + j;
      const vx = p.getX(idx) - center.x;
      const vy = p.getY(idx) - center.y;
      const vz = p.getZ(idx) - center.z;
      p.setXYZ(idx, center.x + vx * taper * 1.18, center.y + vy * taper * 0.76, center.z + vz * taper);
    }
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

// ---------- Main Builder ----------
export function buildP2Character(quality = 'high') {
  const qKey = P2_SPEC.tiers[quality] ? quality : 'high';
  const cfg = P2_SPEC.tiers[qKey];
  const rnd = mulberry32(P2_SPEC.seed);

  const fabricPBR = makeTechFabricPBR(cfg.texSize, P2_SPEC.seed + 11, cfg.fineStitching);
  const steelPBR  = makeArmorMetalPBR(cfg.texSize, P2_SPEC.seed + 23);
  const rubberPBR = makeRubberJointPBR(Math.min(256, cfg.texSize));
  const hairPBR   = makeHairStrandPBR(cfg.texSize, P2_SPEC.seed + 37);
  const facePBR   = makeFacePBR(cfg.faceSize, P2_SPEC.seed + 53);
  const eyeTex    = makeEyeIrisTex(cfg.texSize >= 512 ? 256 : 128, P2_SPEC.seed + 71);

  // Distinct visibly-different physical materials (fabric rough/soft, metal crisp reflections, rubber matte, glass subtle sheen)
  // Colors converted from sRGB -> linear so ACESFilmic + sRGBEncoding renders true deep navy & burgundy crimson (zero pink wash!)
  const fabricMat = new THREE.MeshStandardMaterial({
    map: fabricPBR.map, normalMap: fabricPBR.normalMap, normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: fabricPBR.roughnessMap, roughness: 0.86, metalness: 0.08, side: THREE.DoubleSide
  });
  const charcoalMat = new THREE.MeshStandardMaterial({
    map: fabricPBR.map, normalMap: fabricPBR.normalMap, normalScale: new THREE.Vector2(0.65, 0.65),
    color: lin('#5b6472'), roughness: 0.84, metalness: 0.12
  });
  const steelMat = new THREE.MeshStandardMaterial({
    map: steelPBR.map, normalMap: steelPBR.normalMap, normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: steelPBR.roughnessMap, roughness: 0.44, metalness: 0.78
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    map: steelPBR.map, normalMap: steelPBR.normalMap, color: lin('#596574'),
    roughness: 0.46, metalness: 0.74
  });
  const rubberMat = new THREE.MeshStandardMaterial({
    map: rubberPBR.map, normalMap: rubberPBR.normalMap, normalScale: new THREE.Vector2(1.0, 1.0),
    roughness: 0.92, metalness: 0.04
  });
  const crimsonMat = new THREE.MeshStandardMaterial({
    color: lin(P2_SPEC.palette.crimson), roughness: 0.72, metalness: 0.08, side: THREE.DoubleSide
  });
  const strapMat = new THREE.MeshStandardMaterial({
    color: lin('#1b2029'), roughness: 0.88, metalness: 0.06
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: lin('#7ab8cf'), roughness: 0.12, metalness: 0.25, transparent: true, opacity: 0.48
  });
  const ledCyanMat = new THREE.MeshBasicMaterial({ color: lin(P2_SPEC.palette.cyanLed) });
  const skinMat = new THREE.MeshStandardMaterial({
    color: lin('#c4a29c'), roughness: 0.78, metalness: 0.0
  });
  const faceMat = new THREE.MeshStandardMaterial({
    map: facePBR.map, normalMap: facePBR.normalMap, normalScale: new THREE.Vector2(0.75, 0.75),
    roughness: 0.76, metalness: 0.0
  });
  const hairMat = new THREE.MeshStandardMaterial({
    map: hairPBR.map, normalMap: hairPBR.normalMap, normalScale: new THREE.Vector2(0.85, 0.85),
    color: lin('#b0bed6'), roughness: 0.56, metalness: 0.10, side: THREE.DoubleSide
  });
  const hairCapMat = new THREE.MeshStandardMaterial({
    color: lin('#7c8ca6'), roughness: 0.66, metalness: 0.06
  });
  const lashMat = new THREE.MeshStandardMaterial({ color: lin('#141720'), roughness: 0.85, metalness: 0.0 });
  const browMat = new THREE.MeshStandardMaterial({ color: lin('#5b6a80'), roughness: 0.75, metalness: 0.0 });
  const eyeMat  = new THREE.MeshStandardMaterial({ map: eyeTex, roughness: 0.14, metalness: 0.06 });

  const root = new THREE.Group();
  root.userData.quality = qKey;

  // Ground contact shadow disc (eliminates floating toy look!)
  const shadowDisc = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 0.92),
    new THREE.MeshBasicMaterial({ map: makeContactShadowTex(), transparent: true, depthWrite: false })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.01;
  root.add(shadowDisc);

  const body = new THREE.Group();
  root.add(body);

  // ---------- Articulated Legs & Engineered Spacecraft Crew Boots ----------
  const makeLeg = (side) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.132, 0.93, 0);

    // Fitted navy technical trousers (upper thigh tapered naturally)
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.070, 0.40, cfg.limbSeg), fabricMat);
    thigh.position.y = -0.20;
    hip.add(thigh);

    // Thigh harness strap + muted-steel reinforced armor plate
    if (cfg.fullGear) {
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.011, 6, cfg.limbSeg), strapMat);
      strap.rotation.x = Math.PI / 2; strap.position.y = -0.17;
      const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.024, 0.016), steelMat);
      buckle.position.set(side * 0.078, -0.17, 0.02);
      const tPlate = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.14, 0.022), darkSteelMat);
      tPlate.position.set(side * 0.074, -0.23, 0.01);
      hip.add(strap, buckle, tPlate);
    }

    // Flexible ribbed knee joint + flush curved steel knee guard (zero hover gap!)
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.068, cfg.limbSeg, 10), rubberMat);
    knee.position.y = -0.41;
    const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.102, 0.036), darkSteelMat);
    kneePad.position.set(0, -0.41, 0.044); kneePad.rotation.x = 0.06;
    hip.add(knee, kneePad);

    // Shin / engineered calf boot (flush armor!)
    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.056, 0.42, cfg.limbSeg), charcoalMat);
    calf.position.y = -0.63;
    const shinPlate = new THREE.Mesh(new THREE.BoxGeometry(0.080, 0.24, 0.028), steelMat);
    shinPlate.position.set(0, -0.64, 0.040);
    const bootUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.058, 0.16, cfg.limbSeg), rubberMat);
    bootUpper.position.y = -0.82;
    const ankleStrap = new THREE.Mesh(new THREE.TorusGeometry(0.063, 0.011, 6, cfg.limbSeg), strapMat);
    ankleStrap.rotation.x = Math.PI / 2; ankleStrap.position.y = -0.80;
    const crimStripe = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.014, 0.010), crimsonMat);
    crimStripe.position.set(0, -0.525, 0.054);

    // Sculpted lugged boot foot + steel toe cap + heel counter (sealed sole/upper seam!)
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.048, 0.235), rubberMat);
    sole.position.set(0, -0.892, 0.048);
    const instep = new THREE.Mesh(new THREE.BoxGeometry(0.102, 0.068, 0.175), charcoalMat);
    instep.position.set(0, -0.858, 0.038); instep.rotation.x = 0.10;
    const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.055, cfg.limbSeg, 8), darkSteelMat);
    toeCap.scale.set(1.02, 0.58, 1.15); toeCap.position.set(0, -0.862, 0.125);
    const heel = new THREE.Mesh(new THREE.BoxGeometry(0.108, 0.066, 0.082), darkSteelMat);
    heel.position.set(0, -0.866, -0.04);

    hip.add(calf, shinPlate, bootUpper, ankleStrap, crimStripe, sole, instep, toeCap, heel);
    return hip;
  };
  const legL = makeLeg(-1), legR = makeLeg(1);
  body.add(legL, legR);

  // ---------- Pelvis, Utility Belt & Tailored Asymmetrical Flight Coat-Tails ----------
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.198, 0.19, cfg.limbSeg), fabricMat);
  pelvis.scale.set(1.14, 1.0, 0.80);
  pelvis.position.set(0, 0.955, 0);
  body.add(pelvis);

  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.164, 0.024, 8, cfg.limbSeg + 8), strapMat);
  belt.scale.set(1.06, 0.80, 1.0);
  belt.rotation.x = Math.PI / 2; belt.position.set(0, 1.032, 0);
  const beltBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.050, 0.024), steelMat);
  beltBuckle.position.set(0, 1.032, 0.140);
  const beltLed = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.009, 0.010), ledCyanMat);
  beltLed.position.set(0, 1.032, 0.154);
  body.add(belt, beltBuckle, beltLed);

  // Hard-shell utility belt pouches
  if (cfg.fullGear) {
    [[-0.175, 0.04], [0.175, 0.04], [-0.12, -0.12], [0.12, -0.12]].forEach(([px, pz], idx) => {
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.095, 0.052), idx < 2 ? charcoalMat : darkSteelMat);
      pouch.position.set(px, 0.985, pz);
      pouch.rotation.y = Math.atan2(px, pz);
      const flap = new THREE.Mesh(new THREE.BoxGeometry(0.070, 0.028, 0.056), crimsonMat);
      flap.position.set(px, 1.025, pz); flap.rotation.y = pouch.rotation.y;
      body.add(pouch, flap);
    });
  }

  // Layered split flight coat-tails (dramatic silhouette nod with practical crew tailoring, animated sway!)
  const coatSway = [];
  const makeCoatPanel = (angle, wTop, wBot, len, sideSign = 0) => {
    const pGrp = new THREE.Group();
    pGrp.position.set(Math.sin(angle) * 0.156, 1.015, Math.cos(angle) * 0.118);
    pGrp.rotation.y = angle;
    const shape = new THREE.Shape();
    shape.moveTo(-wTop / 2, 0);
    shape.lineTo(wTop / 2, 0);
    shape.lineTo(wBot / 2, -len);
    shape.lineTo(sideSign * 0.02, -len - 0.035);
    shape.lineTo(-wBot / 2, -len);
    shape.closePath();
    const outer = new THREE.Mesh(new THREE.ShapeGeometry(shape, cfg.clothSubdiv), fabricMat);
    const inner = new THREE.Mesh(new THREE.ShapeGeometry(shape, cfg.clothSubdiv), crimsonMat);
    inner.position.z = -0.004;
    // Crisp crimson edge trim seated strictly inside the V-cut bottom contour (zero protruding tip in Side view!)
    const segLenL = Math.hypot(wBot / 2 + sideSign * 0.02, 0.035) - 0.012;
    const hemL = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.02, segLenL), 0.010, 0.008), crimsonMat);
    hemL.position.set((-wBot / 2 + sideSign * 0.02) * 0.5, -len - 0.016, -0.001);
    hemL.rotation.z = Math.atan2(-0.035, wBot / 2 + sideSign * 0.02);
    const segLenR = Math.hypot(wBot / 2 - sideSign * 0.02, 0.035) - 0.012;
    const hemR = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.02, segLenR), 0.010, 0.008), crimsonMat);
    hemR.position.set((wBot / 2 + sideSign * 0.02) * 0.5, -len - 0.016, -0.001);
    hemR.rotation.z = Math.atan2(0.035, wBot / 2 - sideSign * 0.02);
    pGrp.add(outer, inner, hemL, hemR);
    pGrp.rotation.x = 0.09; // smooth tailored drape flush from belt!
    body.add(pGrp);
    coatSway.push({ grp: pGrp, baseRx: 0.09, ph: angle * 1.3 });
  };
  makeCoatPanel(Math.PI, 0.28, 0.42, 0.46, 0);         // rear panel
  makeCoatPanel(Math.PI * 0.66, 0.18, 0.29, 0.42, 1);  // left-rear flank
  makeCoatPanel(-Math.PI * 0.66, 0.18, 0.29, 0.42, -1);// right-rear flank

  // ---------- Engineered Torso, Layered Officer Jacket, Harness & Life-Support Pack ----------
  const torso = new THREE.Group();
  torso.position.set(0, 1.04, 0);
  body.add(torso);

  // Fitted ribbed undersuit waist
  const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.130, 0.22, cfg.limbSeg), rubberMat);
  waist.scale.set(1.06, 1.0, 0.78);
  waist.position.y = 0.11;
  torso.add(waist);

  // Smooth contoured sculpted officer jacket (LatheGeometry chest -> waist — zero flat shelf or waist ledge!)
  const tProf = [
    new THREE.Vector2(0.148, -0.02),
    new THREE.Vector2(0.142, 0.06),
    new THREE.Vector2(0.140, 0.14),
    new THREE.Vector2(0.156, 0.24),
    new THREE.Vector2(0.188, 0.34),
    new THREE.Vector2(0.194, 0.42),
    new THREE.Vector2(0.138, 0.465),
    new THREE.Vector2(0.088, 0.478)
  ];
  const chest = new THREE.Mesh(new THREE.LatheGeometry(tProf, cfg.limbSeg + 8), fabricMat);
  chest.scale.set(1.08, 1.0, 0.80);
  torso.add(chest);

  const crimPiping = new THREE.Mesh(new THREE.TorusGeometry(0.156, 0.0085, 6, cfg.limbSeg + 8), crimsonMat);
  crimPiping.scale.set(1.08, 0.81, 1.0);
  crimPiping.rotation.x = Math.PI / 2; crimPiping.position.y = 0.24;
  torso.add(crimPiping);

  // Flush contoured brushed steel chest clasps & shoulder harness straps hugging torso curve!
  [-0.070, 0.070].forEach((sx, si) => {
    for (let r = 0; r < 3; r++) {
      const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.013, 0.014), steelMat);
      clasp.position.set(sx * 0.90, 0.275 + r * 0.048, 0.140 + (r === 1 ? 0.008 : 0.002));
      torso.add(clasp);
    }
    const hCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 1.48, 0.42, -0.105),
      new THREE.Vector3(sx * 1.38, 0.465, 0.00),
      new THREE.Vector3(sx * 1.24, 0.36, 0.136),
      new THREE.Vector3(sx * 1.06, 0.22, 0.122),
      new THREE.Vector3(sx * 0.98, 0.04, 0.108)
    ]);
    torso.add(new THREE.Mesh(new THREE.TubeGeometry(hCurve, 14, 0.012, 6, false), strapMat));
    if (si === 0) {
      const badge = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.024, 0.014), darkSteelMat);
      badge.position.set(-0.095, 0.382, 0.142);
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.007, 0.008), ledCyanMat);
      led.position.set(-0.095, 0.382, 0.150);
      torso.add(badge, led);
    }
  });

  // Tall tailored mandarin collar + flush muted-crimson rim (zero sliver peeking behind jawline!)
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.100, 0.095, cfg.limbSeg), charcoalMat);
  collar.position.y = 0.485;
  const collarRim = new THREE.Mesh(new THREE.TorusGeometry(0.074, 0.0052, 6, cfg.limbSeg + 4), crimsonMat);
  collarRim.rotation.x = Math.PI / 2; collarRim.position.y = 0.524;
  const collarLatch = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.020, 0.016), steelMat);
  collarLatch.position.set(0, 0.49, 0.088);
  torso.add(collar, collarRim, collarLatch);

  // Rear sculpted spacecraft crew life-support / comm pack (looks awesome in Side & Back views!)
  const pack = new THREE.Group();
  pack.position.set(0, 0.31, -0.175);
  const packBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.105), darkSteelMat);
  const packShell = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.20, 0.038), steelMat);
  packShell.position.z = -0.048;
  const packStrip = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.014, 0.012), ledCyanMat);
  packStrip.position.set(0, 0.08, -0.068);
  const canisterL = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.24, 12), charcoalMat);
  canisterL.position.set(-0.095, -0.01, -0.035);
  const canisterR = canisterL.clone(); canisterR.position.x = 0.095;
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.007, 0.26, 6), steelMat);
  ant.position.set(0.115, 0.24, -0.068); ant.rotation.z = -0.10;
  const antTip = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 6), ledCyanMat);
  antTip.position.set(0.128, 0.365, -0.068);
  pack.add(packBody, packShell, packStrip, canisterL, canisterR, ant, antTip);
  torso.add(pack);

  // ---------- Sculpted Neck, Head, Face Planes, Real Eyes, Blinking Lids & Layered Hair ----------
  const head = new THREE.Group();
  head.position.set(0, 0.635, 0.006);
  head.scale.setScalar(0.86); // proportional adult spacecraft officer head-to-body ratio!
  torso.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.068, 0.145, cfg.limbSeg), skinMat);
  neck.position.set(0, -0.165, -0.012);
  head.add(neck);

  // Sculpted head mesh with jaw/chin/cheekbones/brow/sockets/nose/lips!
  const skull = new THREE.Mesh(createSculptedHeadGeo(cfg.headSegW, cfg.headSegH), faceMat);
  head.add(skull);

  // Ears + sleek compact crew comm earpiece (left ear) with tiny soft cyan indicator
  [-1, 1].forEach(side => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.030, 10, 8), skinMat);
    ear.scale.set(0.40, 0.90, 0.65);
    ear.position.set(side * 0.154, -0.005, -0.016);
    head.add(ear);
  });
  const earComm = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.042, 0.030), steelMat);
  earComm.position.set(-0.162, 0.002, -0.012);
  const earLed = new THREE.Mesh(new THREE.SphereGeometry(0.005, 6, 6), ledCyanMat);
  earLed.position.set(-0.173, 0.012, -0.004);
  const micBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.070, 6), darkSteelMat);
  micBoom.rotation.set(0.42, 0.28, Math.PI * 0.36);
  micBoom.position.set(-0.118, -0.040, 0.068);
  head.add(earComm, earLed, micBoom);

  // Real 3D Layered Eyes (recessed eyeballs, iris/pupil texture, upper/lower blinking eyelids, lashes & brows!)
  const eyeLids = [];
  [-1, 1].forEach(side => {
    const ex = side * 0.058, ey = 0.010, ez = 0.138;
    const eyeGrp = new THREE.Group();
    eyeGrp.position.set(ex, ey, ez);

    const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.0255, 18, 14), eyeMat);
    eyeball.rotation.y = -Math.PI / 2; // iris faces cleanly +Z!
    eyeGrp.add(eyeball);

    // Subtle cornea glass specular sheen layer
    const cornea = new THREE.Mesh(
      new THREE.SphereGeometry(0.0268, 14, 10),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.04, metalness: 0.05, transparent: true, opacity: 0.12 })
    );
    eyeGrp.add(cornea);

    // Animated upper & lower eyelids (close cleanly over eyeballs during blinking!)
    const lidTop = new THREE.Mesh(
      new THREE.SphereGeometry(0.0295, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.44),
      skinMat
    );
    lidTop.rotation.x = -0.35; // resting open position exposing sharp irises
    const lidBot = new THREE.Mesh(
      new THREE.SphereGeometry(0.0290, 14, 8, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38),
      skinMat
    );
    lidBot.rotation.x = 0.14;
    eyeGrp.add(lidTop, lidBot);
    eyeLids.push({ lidTop, lidBot });

    // Sculpted upper eyelash arc + delicate curved worried/focused eyebrows
    const lashCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-side * 0.028, 0.008, 0.022),
      new THREE.Vector3(0, 0.017, 0.029),
      new THREE.Vector3(side * 0.032, 0.006, 0.020)
    ]);
    const lash = new THREE.Mesh(new THREE.TubeGeometry(lashCurve, 8, 0.0038, 5, false), lashMat);
    eyeGrp.add(lash);

    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-side * 0.030, 0.039, 0.021),
      new THREE.Vector3(0, 0.045, 0.029),
      new THREE.Vector3(side * 0.034, 0.040, 0.019)
    ]);
    const brow = new THREE.Mesh(new THREE.TubeGeometry(browCurve, 8, 0.0038, 5, false), browMat);
    eyeGrp.add(brow);

    head.add(eyeGrp);
  });

  // Smooth inner scalp volume tucked cleanly behind bangs (zero pale gap on Low LOD!)
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.180, cfg.limbSeg + 8, 16, 0, Math.PI * 2, 0, Math.PI * 0.48),
    hairCapMat
  );
  hairCap.scale.set(0.86, 0.98, 0.97);
  hairCap.position.set(0, 0.042, -0.028);
  head.add(hairCap);

  const hairSway = [];
  const totalLocks = cfg.hairLocks;
  const wMul = cfg.hairWidthMul || 1.0;
  for (let i = 0; i < totalLocks; i++) {
    const t = i / totalLocks;
    const ang = t * Math.PI * 2;
    const isFront = Math.cos(ang) > 0.62;
    const isSide = Math.abs(Math.sin(ang)) > 0.55 && Math.cos(ang) > -0.3;
    // Keep front eyes & brows clearly framed with zero outer bang tip overlap!
    if (isFront) {
      const side = Math.sin(ang) >= 0 ? 1 : -1;
      const sx = Math.sin(ang) * 0.140;
      const pts = [
        new THREE.Vector3(0.01 * side, 0.214, 0.052),
        new THREE.Vector3(sx * 0.72, 0.168, 0.150 + rnd() * 0.012),
        new THREE.Vector3(sx * 0.98, 0.098 + rnd() * 0.020, 0.160),
        new THREE.Vector3(sx * 1.18, 0.058 - rnd() * 0.020, 0.132)
      ];
      const lock = makeHairLock(pts, (0.022 + rnd() * 0.008) * wMul, hairMat, qKey === 'high' ? 10 : 7, 6);
      head.add(lock);
      hairSway.push({ mesh: lock, baseRz: 0, ph: i * 0.7, amp: 0.014 });
    } else if (isSide) {
      const side = Math.sin(ang) >= 0 ? 1 : -1;
      const sx = Math.sin(ang) * 0.172;
      const sz = Math.cos(ang) * 0.168 - 0.015;
      const len = 0.24 + rnd() * 0.08;
      const pts = [
        new THREE.Vector3(sx * 0.35, 0.214, sz * 0.35),
        new THREE.Vector3(sx * 0.95, 0.11, sz * 0.95),
        new THREE.Vector3(sx * 1.10, -0.02, sz * 0.96),
        new THREE.Vector3(sx * 0.90 + side * 0.01, -len + 0.08, sz * 0.85)
      ];
      const lock = makeHairLock(pts, (0.032 + rnd() * 0.011) * wMul, hairMat, qKey === 'high' ? 10 : 7, 6);
      head.add(lock);
      hairSway.push({ mesh: lock, baseRz: 0, ph: i * 0.9, amp: 0.020 });
    } else {
      // Back layered feathered volume (shortened slightly so zero clip into backpack!)
      const sx = Math.sin(ang) * 0.170;
      const sz = Math.cos(ang) * 0.184 - 0.020;
      const len = 0.21 + rnd() * 0.05;
      const pts = [
        new THREE.Vector3(sx * 0.32, 0.21, sz * 0.30),
        new THREE.Vector3(sx * 0.95, 0.10, sz * 0.98),
        new THREE.Vector3(sx * 1.05, -0.04, sz * 1.05),
        new THREE.Vector3(sx * 0.90, -len + 0.08, sz * 0.88)
      ];
      const lock = makeHairLock(pts, (0.036 + rnd() * 0.011) * wMul, hairMat, qKey === 'high' ? 10 : 7, 6);
      head.add(lock);
      hairSway.push({ mesh: lock, baseRz: 0, ph: i * 0.6, amp: 0.016 });
    }
  }

  // Sleek slim metallic officer headband arc tucked snugly inside outer hair locks (zero dark triangle peek!)
  const bandArc = new THREE.Mesh(
    new THREE.TorusGeometry(0.156, 0.0075, 6, 26, Math.PI * 1.08),
    darkSteelMat
  );
  bandArc.rotation.set(0.18, 0, Math.PI * 0.96);
  bandArc.position.set(0, 0.102, 0.004);
  head.add(bandArc);

  // ---------- Articulated Arms, Pauldrons & 5-Fingered Gloved Hands ----------
  const makeHand = (side) => {
    const h = new THREE.Group();
    const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.031, 0.045, 10), rubberMat);
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.062, 0.024), charcoalMat);
    palm.position.set(0, -0.046, 0.004);
    h.add(wrist, palm);

    if (cfg.fingersPerHand >= 5) {
      // Full 5 articulated gloved fingers (thumb + index/middle/ring/pinky with 2 phalanges each!)
      const fingerSpecs = [
        [-0.021, 0.052, 0.0068, 0.08],
        [-0.007, 0.060, 0.0072, 0.02],
        [ 0.008, 0.056, 0.0070, -0.02],
        [ 0.021, 0.046, 0.0062, -0.06]
      ];
      fingerSpecs.forEach(([fx, len, r, splay]) => {
        const fGrp = new THREE.Group();
        fGrp.position.set(fx, -0.074, 0.006);
        fGrp.rotation.z = splay;
        const p1 = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.9, len * 0.56, 6), rubberMat);
        p1.position.y = -len * 0.28; p1.rotation.x = side > 0 ? 0.55 : 0.25;
        const p2 = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.88, r * 0.72, len * 0.48, 6), charcoalMat);
        p2.position.set(0, -len * 0.62, side > 0 ? 0.018 : 0.008);
        p2.rotation.x = side > 0 ? 0.95 : 0.42;
        fGrp.add(p1, p2);
        h.add(fGrp);
      });
      const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.0078, 0.0066, 0.042, 6), rubberMat);
      thumb.position.set(-side * 0.032, -0.044, 0.016);
      thumb.rotation.set(0.32, 0, side * 0.65);
      h.add(thumb);
    } else if (cfg.fingersPerHand >= 3) {
      const fBlock = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.046, 0.018), rubberMat);
      fBlock.position.set(0, -0.095, 0.012); fBlock.rotation.x = 0.4;
      const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.0078, 0.0066, 0.038, 6), rubberMat);
      thumb.position.set(-side * 0.030, -0.046, 0.014); thumb.rotation.z = side * 0.6;
      h.add(fBlock, thumb);
    } else {
      const mitt = new THREE.Mesh(new THREE.BoxGeometry(0.050, 0.052, 0.022), rubberMat);
      mitt.position.set(0, -0.092, 0.010); mitt.rotation.x = 0.35;
      h.add(mitt);
    }
    return h;
  };

  const makeArm = (side) => {
    const sh = new THREE.Group();
    sh.position.set(side * 0.235, 0.405, 0);

    // Armored shoulder pauldron with muted-crimson trim line
    const pauldron = new THREE.Mesh(
      new THREE.SphereGeometry(0.088, cfg.limbSeg, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
      darkSteelMat
    );
    pauldron.scale.set(1.05, 0.85, 1.12);
    pauldron.rotation.z = -side * 0.32;
    pauldron.position.set(side * 0.015, 0.018, 0);
    const pEdge = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.014, 0.13), crimsonMat);
    pEdge.position.set(side * 0.068, -0.02, 0); pEdge.rotation.z = -side * 0.32;

    const shoulderJoint = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), rubberMat);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.046, 0.26, cfg.limbSeg), fabricMat);
    upper.position.y = -0.14;
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 8), rubberMat);
    elbow.position.y = -0.28;
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.24, cfg.limbSeg), charcoalMat);
    forearm.position.y = -0.40;
    const bracer = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.042, 0.15, cfg.limbSeg), steelMat);
    bracer.position.y = -0.41;
    const cuffRim = new THREE.Mesh(new THREE.TorusGeometry(0.043, 0.0065, 6, 14), crimsonMat);
    cuffRim.rotation.x = Math.PI / 2; cuffRim.position.y = -0.49;

    // Tiny soft cyan wrist telemetry readout tucked snug on LEFT forearm cuff
    if (side < 0) {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.066, 0.010), glassMat);
      pad.position.set(-0.036, -0.41, 0.018); pad.rotation.y = -0.35;
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.008, 0.006), ledCyanMat);
      strip.position.set(-0.038, -0.39, 0.022); strip.rotation.y = -0.35;
      sh.add(pad, strip);
    }

    const hand = makeHand(side);
    hand.position.y = -0.525;
    sh.add(pauldron, pEdge, shoulderJoint, upper, elbow, forearm, bracer, cuffRim, hand);
    return sh;
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);
  torso.add(armL, armR);

  // Grounded handheld searchlight torch (muted steel barrel + glass lens + subtle amber emitter)
  const torchGrp = new THREE.Group();
  torchGrp.position.set(0, -0.60, 0.045);
  torchGrp.rotation.x = Math.PI * 0.48;
  const tBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.24, 12), darkSteelMat);
  const tCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.024, 0.055, 12), steelMat);
  tCollar.position.y = 0.125;
  const tLens = new THREE.Mesh(new THREE.CircleGeometry(0.026, 12), glassMat);
  tLens.rotation.x = -Math.PI / 2; tLens.position.y = 0.154;
  const tBulb = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), new THREE.MeshBasicMaterial({ color: P2_SPEC.palette.amberTorch }));
  tBulb.position.y = 0.148;
  const torchGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeTorchGlowTex(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.78
  }));
  torchGlow.position.set(0, 0.18, 0); torchGlow.scale.set(0.45, 0.45, 1);
  torchGrp.add(tBarrel, tCollar, tLens, tBulb, torchGlow);
  armR.add(torchGrp);

  // Subtle calibrated light attached to torch (kept low to never blow out her face!)
  const torchLight = new THREE.PointLight(0xffb468, 0.95, 12);
  torchLight.position.set(0, 0.28, 0);
  torchGrp.add(torchLight);

  // Animation state (deterministic blink schedule, breathing, head tracking, cloth sway)
  let blinkTimer = 1.8;
  let blinkProg = 0;

  function setTorchVisible(v) {
    torchGrp.visible = !!v;
  }

  function update(dt, t, state = {}) {
    const sprinting = !!state.sprinting;
    const skidding = !!state.skidding;
    const speaking = !!state.speaking;
    const showTorch = state.showTorch !== undefined ? state.showTorch : true;
    torchGrp.visible = showTorch;

    // Gentle natural breathing
    const breathRate = sprinting ? 5.2 : 1.7;
    const breathAmp = sprinting ? 0.012 : 0.006;
    torso.position.y = 1.04 + Math.sin(t * breathRate) * breathAmp;

    // Natural randomized blinking (eyelids lower smoothly then pop open)
    blinkTimer -= dt;
    if (blinkTimer <= 0 && blinkProg === 0) {
      blinkProg = 0.001;
      blinkTimer = 2.6 + ((Math.sin(t * 17.3) * 0.5 + 0.5) * 2.4);
    }
    let lidClose = 0;
    if (blinkProg > 0) {
      blinkProg += dt * 7.5;
      lidClose = blinkProg < 1 ? Math.sin(blinkProg * Math.PI) : 0;
      if (blinkProg >= 1) blinkProg = 0;
    }
    eyeLids.forEach(({ lidTop, lidBot }) => {
      lidTop.rotation.x = -0.35 + lidClose * 0.92;
      lidBot.rotation.x = 0.14 - lidClose * 0.26;
    });

    // Legs & arms animation (sprint -> skid stop -> calm poised idle)
    const stride = sprinting ? Math.sin(t * 9.5) * 0.56 : (skidding ? 0.34 : 0);
    legL.rotation.x = stride;
    legR.rotation.x = skidding ? -0.42 : -stride;
    const targetLean = sprinting ? 0.22 : (skidding ? -0.14 : Math.sin(t * 0.9) * 0.015 + 0.02);
    torso.rotation.x += (targetLean - torso.rotation.x) * Math.min(1, dt * 8);

    const idleArmR = -0.78 + Math.sin(t * 1.4) * 0.025;
    const idleArmL = -0.18 + Math.sin(t * 1.1) * 0.03;
    armL.rotation.x = sprinting ? -stride * 0.8 : (skidding ? -0.45 : idleArmL);
    armL.rotation.z = -0.15 - Math.sin(t * 1.0) * 0.02;
    armR.rotation.x = sprinting ? -0.68 + stride * 0.22 : (showTorch ? idleArmR : -0.12 + Math.sin(t * 1.2) * 0.02);
    armR.rotation.z = 0.14;

    // Restrained natural head micro-motion & worried tracking
    const headBaseY = speaking ? Math.sin(t * 1.5) * 0.09 - 0.03 : Math.sin(t * 0.65) * 0.06;
    const headBaseX = sprinting ? -0.14 : (speaking ? -0.05 + Math.sin(t * 2.1) * 0.025 : -0.02 + Math.sin(t * 0.85) * 0.018);
    head.rotation.y += (headBaseY - head.rotation.y) * Math.min(1, dt * 5);
    head.rotation.x += (headBaseX - head.rotation.x) * Math.min(1, dt * 5);
    head.rotation.z = Math.sin(t * 0.72) * 0.025;

    // Subtle secondary cloth & hair motion
    const wind = sprinting ? 0.22 : (skidding ? 0.14 : 0.028);
    coatSway.forEach(c => {
      c.grp.rotation.x = c.baseRx + wind * 0.9 + Math.sin(t * (sprinting ? 7.5 : 1.4) + c.ph) * wind * 0.45;
    });
    hairSway.forEach(h => {
      h.mesh.rotation.z = h.baseRz + Math.sin(t * (sprinting ? 6.5 : 1.6) + h.ph) * (h.amp + (sprinting ? 0.022 : 0));
    });

    // Subtle equipment light life
    if (showTorch) {
      torchLight.intensity = 0.88 + Math.sin(t * 6.5) * 0.12;
      torchGlow.scale.setScalar(0.42 + Math.sin(t * 8.2) * 0.04);
    }
  }

  return {
    root, torso, head, armL, armR, legL, legR, torchGrp,
    quality: qKey,
    setTorchVisible,
    update
  };
}
