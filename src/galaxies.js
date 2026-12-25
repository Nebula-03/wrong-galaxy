// Photoreal procedural galaxies matching solar-system-4d's shader quality:
// - Custom GLSL star shader (per-star color, size, brightness, crisp cores + soft halos)
// - Volumetric fbm-warped emission nebula sprites & dark dust lanes
// - Real Hoag's Object (~600M ly): golden core, dark Empty Moat, blue star ring + background ring galaxy!
// - Real M64 / Evil Eye (~17M ly): counter-rotating inner/outer disks + dramatic dark dust shear lane!

function mulberry32(seed) {
  return function () {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}
function vn2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return (hash2(xi, yi) + (hash2(xi + 1, yi) - hash2(xi, yi)) * u) +
    ((hash2(xi, yi + 1) + (hash2(xi + 1, yi + 1) - hash2(xi, yi + 1)) * u) -
     (hash2(xi, yi) + (hash2(xi + 1, yi) - hash2(xi, yi)) * u)) * v;
}
function fbm2(x, y) {
  let s = 0, a = 0.5, f = 1;
  for (let i = 0; i < 4; i++) { s += a * vn2(x * f, y * f); f *= 2.04; a *= 0.5; }
  return s;
}
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function makeCloudTexture(rgb) {
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const ctx = cv.getContext('2d'), img = ctx.createImageData(S, S), d = img.data;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = (x / S) * 2 - 1, v = (y / S) * 2 - 1;
    const fall = Math.max(0, 1 - Math.sqrt(u * u + v * v));
    const n1 = fbm2(x / S * 4.5 + 7, y / S * 4.5 + 3);
    const n2 = fbm2(x / S * 9.5 + n1 * 2.2, y / S * 9.5 - n1 * 1.8);
    const n = n1 * 0.65 + n2 * 0.35;
    const a = Math.pow(fall, 1.55) * clamp((n - 0.32) * 2.35, 0, 1);
    const i = (y * S + x) * 4;
    d[i] = Math.min(255, rgb[0] * (0.8 + 0.45 * n2));
    d[i + 1] = Math.min(255, rgb[1] * (0.8 + 0.4 * n2));
    d[i + 2] = Math.min(255, rgb[2] * (0.8 + 0.45 * n2));
    d[i + 3] = Math.round(a * 255);
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  t.encoding = THREE.sRGBEncoding;
  return t;
}

function makeGlowTex(stops) {
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const ctx = cv.getContext('2d'), g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; return t;
}

// Same crisp point shader as solar-system-4d
const STAR_VERT = `
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aAlpha;
  uniform float uPixelScale;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vColor = aColor;
    vAlpha = aAlpha;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aSize * uPixelScale / max(-mv.z, 0.35), 1.0, 12.0);
    gl_Position = projectionMatrix * mv;
  }`;
const STAR_FRAG = `
  uniform float uFade;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float halo = smoothstep(0.5, 0.0, d);
    float core = smoothstep(0.18, 0.0, d);
    vec3 col = mix(vColor, vec3(1.0), core * 0.58);
    gl_FragColor = vec4(col, (halo * halo * 0.42 + core * 0.85) * vAlpha * uFade);
  }`;

function makeShaderPoints(pos, col, size, alpha, pixelScale = 950) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  g.setAttribute('aAlpha', new THREE.BufferAttribute(alpha, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uPixelScale: { value: pixelScale }, uFade: { value: 1.0 } },
    vertexShader: STAR_VERT, fragmentShader: STAR_FRAG,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false
  });
  return { pts: new THREE.Points(g, mat), mat };
}

export function buildRealHoagObject(starCount = 26000) {
  const rnd = mulberry32(20260600);
  const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.6;
  const grp = new THREE.Group();

  const N = starCount;
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  const sz = new Float32Array(N), al = new Float32Array(N);

  const coreN = Math.floor(N * 0.25);     // tight, ancient rounded yellow core (~17k ly proportion)
  const ringN = Math.floor(N * 0.48);     // crisp young blue ring (~120k ly proportion)
  const knotN = Math.floor(N * 0.10);     // massive hot starburst clusters strung tightly along the ring
  const gapClusterN = Math.floor(N * 0.03); // faint hidden star clusters & rogue stars inside the wide dark gap
  const miniRingN = Math.floor(N * 0.04); // "photobombing" tiny background ring galaxy at ~1 o'clock!
  const hiGasN = Math.floor(N * 0.03);    // faint broad neutral hydrogen (HI) envelope outside the ring
  const bgN = N - coreN - ringN - knotN - gapClusterN - miniRingN - hiGasN;

  let i = 0;
  // 1. Tight, dense, ancient rounded yellow core (no bar, no spiral arms connecting outward!)
  for (let k = 0; k < coreN; k++, i++) {
    const r = Math.pow(Math.abs(gauss()) * 0.34, 1.38) * 2.85;
    const u = rnd() * 2 - 1, t = rnd() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    pos[3 * i] = r * s * Math.cos(t); pos[3 * i + 1] = r * u * 0.90; pos[3 * i + 2] = r * s * Math.sin(t);
    const w = rnd();
    col[3 * i] = 1.0; col[3 * i + 1] = 0.76 + 0.18 * w; col[3 * i + 2] = 0.30 + 0.18 * w;
    sz[i] = 0.068 + Math.pow(rnd(), 3.2) * 0.16;
    al[i] = clamp(0.50 + 0.50 * (1 - r / 3.1), 0.18, 1.0);
  }
  // 2. Crisp detached ring of young blue stars (wide dark gap from r=3.0 to r=12.4!)
  const knotAngles = [];
  for (let n = 0; n < 16; n++) knotAngles.push((n / 16) * Math.PI * 2 + (rnd() - 0.5) * 0.18);
  for (let k = 0; k < ringN; k++, i++) {
    const knot = knotAngles[Math.floor(rnd() * knotAngles.length)];
    const a = rnd() < 0.52 ? knot + gauss() * 0.14 : rnd() * Math.PI * 2;
    const r = 14.2 + gauss() * 1.05;
    const y = gauss() * 0.32;
    pos[3 * i] = r * Math.cos(a); pos[3 * i + 1] = y; pos[3 * i + 2] = r * Math.sin(a);
    const hII = rnd() < 0.16;
    if (hII) { col[3 * i] = 1.0; col[3 * i + 1] = 0.44; col[3 * i + 2] = 0.76; }
    else { const w = rnd(); col[3 * i] = 0.44 + 0.30 * w; col[3 * i + 1] = 0.76 + 0.22 * w; col[3 * i + 2] = 1.0; }
    sz[i] = 0.088 + Math.pow(rnd(), 2.9) * 0.20;
    al[i] = clamp(0.60 + rnd() * 0.40, 0.25, 1.0);
  }
  // 2b. Massive young hot blue/pink starburst clusters along the crisp ring
  for (let k = 0; k < knotN; k++, i++) {
    const ka = knotAngles[k % knotAngles.length];
    const kr = 14.2 + ((k % 3) - 1) * 0.52 + gauss() * 0.26;
    const a = ka + gauss() * 0.055;
    pos[3 * i] = kr * Math.cos(a); pos[3 * i + 1] = gauss() * 0.22; pos[3 * i + 2] = kr * Math.sin(a);
    const pink = rnd() < 0.38;
    col[3 * i] = pink ? 1.0 : 0.38; col[3 * i + 1] = pink ? 0.48 : 0.88; col[3 * i + 2] = 1.0;
    sz[i] = 0.105 + Math.pow(rnd(), 2.4) * 0.22;
    al[i] = clamp(0.66 + rnd() * 0.34, 0.32, 1.0);
  }
  // 2c. Wide dark gap: faint hidden star clusters tucked quietly inside (not total nothingness!)
  const gapCenters = [
    [-5.8, 0.1, 3.2], [-3.2, -0.2, -7.4], [6.8, 0.1, 4.4], [1.4, 0.2, 8.6], [-7.6, -0.1, -2.5]
  ];
  for (let k = 0; k < gapClusterN; k++, i++) {
    if (k < gapClusterN * 0.72) {
      const gc = gapCenters[k % gapCenters.length];
      pos[3 * i] = gc[0] + gauss() * 0.45;
      pos[3 * i + 1] = gc[1] + gauss() * 0.18;
      pos[3 * i + 2] = gc[2] + gauss() * 0.45;
      col[3 * i] = 0.82; col[3 * i + 1] = 0.78; col[3 * i + 2] = 0.68;
      sz[i] = 0.048 + rnd() * 0.07; al[i] = 0.26 + rnd() * 0.32;
    } else {
      const a = rnd() * Math.PI * 2, r = 4.2 + rnd() * 7.6;
      pos[3 * i] = r * Math.cos(a); pos[3 * i + 1] = gauss() * 0.35; pos[3 * i + 2] = r * Math.sin(a);
      col[3 * i] = 0.90; col[3 * i + 1] = 0.76; col[3 * i + 2] = 0.56;
      sz[i] = 0.042 + rnd() * 0.055; al[i] = 0.18 + rnd() * 0.26;
    }
  }
  // 3. The "photobombing" tiny background ring galaxy peeking through the gap at ~1 o'clock!
  const miniX = 4.8, miniZ = -7.2;
  for (let k = 0; k < miniRingN; k++, i++) {
    const a = rnd() * Math.PI * 2;
    const isCore = k < miniRingN * 0.36;
    const r = isCore ? Math.pow(rnd(), 1.35) * 0.30 : 0.84 + (rnd() - 0.5) * 0.18;
    pos[3 * i] = miniX + r * Math.cos(a); pos[3 * i + 1] = 0.12 + gauss() * 0.04; pos[3 * i + 2] = miniZ + r * Math.sin(a);
    if (isCore) { col[3 * i] = 1.0; col[3 * i + 1] = 0.78; col[3 * i + 2] = 0.36; }
    else { col[3 * i] = 0.56; col[3 * i + 1] = 0.80; col[3 * i + 2] = 1.0; }
    sz[i] = isCore ? 0.068 + rnd() * 0.075 : 0.05 + rnd() * 0.06;
    al[i] = isCore ? 0.78 + rnd() * 0.22 : 0.58 + rnd() * 0.32;
  }
  // 3b. Faint broader neutral hydrogen (HI) envelope beyond the visible blue ring
  for (let k = 0; k < hiGasN; k++, i++) {
    const a = rnd() * Math.PI * 2, r = 16.4 + rnd() * 7.8;
    pos[3 * i] = r * Math.cos(a); pos[3 * i + 1] = gauss() * 0.85; pos[3 * i + 2] = r * Math.sin(a);
    col[3 * i] = 0.34; col[3 * i + 1] = 0.52; col[3 * i + 2] = 0.88;
    sz[i] = 0.09 + rnd() * 0.14; al[i] = 0.14 + rnd() * 0.16;
  }
  // 4. Deep-field distant stars
  for (let k = 0; k < bgN; k++, i++) {
    const r = 36 + rnd() * 52;
    const u = rnd() * 2 - 1, t = rnd() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    pos[3 * i] = r * s * Math.cos(t); pos[3 * i + 1] = r * u; pos[3 * i + 2] = r * s * Math.sin(t);
    const b = 0.45 + 0.55 * rnd(), warm = rnd() < 0.25;
    col[3 * i] = warm ? b : b * 0.85; col[3 * i + 1] = b * 0.92; col[3 * i + 2] = warm ? b * 0.74 : b * 1.05;
    sz[i] = 0.09 + Math.pow(rnd(), 4) * 0.14; al[i] = 0.42 + rnd() * 0.45;
  }

  const { pts, mat } = makeShaderPoints(pos, col, sz, al, 980);
  grp.add(pts);

  // Tight warm golden bulge glow (compact so the wide dark gap pops sharply!)
  const coreGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeGlowTex([[0, 'rgba(255,244,196,0.98)'], [0.22, 'rgba(255,196,94,0.58)'], [0.55, 'rgba(224,122,36,0.12)'], [1, 'rgba(180,80,20,0)']]),
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false
  }));
  coreGlow.scale.set(11.4, 11.4, 1);
  grp.add(coreGlow);

  // Distinct warm golden core glow on the tiny "photobombing" background ring galaxy at 1 o'clock
  const miniGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeGlowTex([[0, 'rgba(255,214,122,0.92)'], [0.28, 'rgba(245,162,72,0.42)'], [0.65, 'rgba(110,165,255,0.12)'], [1, 'rgba(80,115,210,0)']]),
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false
  }));
  miniGlow.position.set(miniX, 0.12, miniZ);
  miniGlow.scale.set(1.8, 1.8, 1);
  grp.add(miniGlow);

  // Volumetric H-II emission nebulae & dust clouds hugging the crisp outer blue ring
  const nebTex = [makeCloudTexture([88, 185, 255]), makeCloudTexture([255, 86, 152]), makeCloudTexture([152, 118, 255]), makeCloudTexture([92, 232, 240])];
  const dustTex = makeCloudTexture([10, 12, 18]);
  for (let k = 0; k < 44; k++) {
    const a = (k / 44) * Math.PI * 2 + (rnd() - 0.5) * 0.12;
    const r = 14.2 + (rnd() - 0.5) * 1.4;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: nebTex[k % nebTex.length], blending: THREE.AdditiveBlending,
      transparent: true, depthWrite: false, opacity: 0.22 + rnd() * 0.15, fog: false
    }));
    sp.position.set(r * Math.cos(a), (rnd() - 0.5) * 0.5, r * Math.sin(a));
    sp.scale.setScalar(3.2 + rnd() * 2.8);
    sp.material.rotation = rnd() * Math.PI * 2;
    grp.add(sp);
  }
  // Very faint broad neutral hydrogen (HI) radio-envelope gas puffs surrounding the blue ring
  const hiTex = makeCloudTexture([58, 96, 178]);
  for (let k = 0; k < 18; k++) {
    const a = (k / 18) * Math.PI * 2 + (rnd() - 0.5) * 0.25;
    const r = 19.6 + (rnd() - 0.5) * 3.2;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: hiTex, blending: THREE.AdditiveBlending,
      transparent: true, depthWrite: false, opacity: 0.08 + rnd() * 0.05, fog: false
    }));
    sp.position.set(r * Math.cos(a), (rnd() - 0.5) * 0.8, r * Math.sin(a));
    sp.scale.setScalar(8.5 + rnd() * 4.5);
    sp.material.rotation = rnd() * Math.PI * 2;
    grp.add(sp);
  }
  for (let k = 0; k < 22; k++) {
    const a = rnd() * Math.PI * 2, r = 12.8 + (rnd() - 0.5) * 1.6;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: dustTex, transparent: true, depthWrite: false, opacity: 0.26 + rnd() * 0.16, fog: false
    }));
    sp.position.set(r * Math.cos(a), (rnd() - 0.5) * 0.3, r * Math.sin(a));
    sp.scale.set(2.8, 1.4, 1);
    grp.add(sp);
  }

  let pulseT = 0;
  return {
    grp, starMat: mat,
    update(dt, pxScale) {
      pulseT += dt;
      if (pxScale) mat.uniforms.uPixelScale.value = pxScale;
      grp.rotation.y += dt * 0.0022;
      const g = 11.1 + Math.sin(pulseT * 0.8) * 0.4;
      coreGlow.scale.set(g, g, 1);
    }
  };
}

export function buildRealM64(starCount = 24000) {
  const rnd = mulberry32(1700064);
  const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.6;
  const grp = new THREE.Group();
  const N = starCount;
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), sz = new Float32Array(N), al = new Float32Array(N);
  const innerN = Math.floor(N * 0.44), outerN = Math.floor(N * 0.42), bgN = N - innerN - outerN;

  let i = 0;
  for (let k = 0; k < innerN; k++, i++) {
    const r = Math.pow(rnd(), 1.25) * 7.2;
    const a = r * 0.42 + (k % 2) * Math.PI + gauss() * 0.4;
    pos[3 * i] = r * Math.cos(a); pos[3 * i + 1] = gauss() * 0.55 * Math.exp(-r / 5); pos[3 * i + 2] = r * Math.sin(a);
    const w = rnd(); col[3 * i] = 1.0; col[3 * i + 1] = 0.68 + 0.22 * w; col[3 * i + 2] = 0.36 + 0.18 * w;
    sz[i] = 0.06 + Math.pow(rnd(), 3.6) * 0.14; al[i] = 0.45 + rnd() * 0.5;
  }
  const { pts: innerPts, mat: m1 } = makeShaderPoints(pos.slice(0, innerN * 3), col.slice(0, innerN * 3), sz.slice(0, innerN), al.slice(0, innerN), 980);
  grp.add(innerPts);

  const oPos = new Float32Array(outerN * 3), oCol = new Float32Array(outerN * 3), oSz = new Float32Array(outerN), oAl = new Float32Array(outerN);
  for (let k = 0; k < outerN; k++) {
    const r = 7.4 + rnd() * 9.5;
    const a = -r * 0.32 + (k % 2) * Math.PI + gauss() * 0.55;
    oPos[3 * k] = r * Math.cos(a); oPos[3 * k + 1] = gauss() * 0.35; oPos[3 * k + 2] = r * Math.sin(a);
    const w = rnd(); oCol[3 * k] = 0.72 + 0.25 * w; oCol[3 * k + 1] = 0.48 + 0.2 * w; oCol[3 * k + 2] = 0.42 + 0.25 * w;
    oSz[k] = 0.055 + Math.pow(rnd(), 3.6) * 0.13; oAl[k] = 0.34 + rnd() * 0.48;
  }
  const { pts: outerPts, mat: m2 } = makeShaderPoints(oPos, oCol, oSz, oAl, 980);
  grp.add(outerPts);

  const bPos = new Float32Array(bgN * 3), bCol = new Float32Array(bgN * 3), bSz = new Float32Array(bgN), bAl = new Float32Array(bgN);
  for (let k = 0; k < bgN; k++) {
    const r = 34 + rnd() * 44, u = rnd() * 2 - 1, t = rnd() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    bPos[3 * k] = r * s * Math.cos(t); bPos[3 * k + 1] = r * u; bPos[3 * k + 2] = r * s * Math.sin(t);
    bCol[3 * k] = 0.9; bCol[3 * k + 1] = 0.85; bCol[3 * k + 2] = 0.82;
    bSz[k] = 0.08 + rnd() * 0.09; bAl[k] = 0.45 + rnd() * 0.4;
  }
  const { pts: bgPts, mat: m3 } = makeShaderPoints(bPos, bCol, bSz, bAl, 980);
  grp.add(bgPts);

  // Iconic bruising dark dust crescent + warm core glow
  const coreGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeGlowTex([[0, 'rgba(255,220,170,0.85)'], [0.28, 'rgba(220,122,60,0.34)'], [1, 'rgba(120,40,18,0)']]),
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false
  }));
  coreGlow.scale.set(14, 14, 1); grp.add(coreGlow);
  const dustTex = makeCloudTexture([18, 8, 5]);
  for (let k = 0; k < 32; k++) {
    const a = (k / 32) * Math.PI * 2, r = 7.2 + (rnd() - 0.5) * 1.4;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: dustTex, transparent: true, depthWrite: false, opacity: 0.42 + rnd() * 0.22, fog: false
    }));
    sp.position.set(r * Math.cos(a), (rnd() - 0.5) * 0.3, r * Math.sin(a));
    sp.scale.set(3.2, 1.5, 1); grp.add(sp);
  }

  return {
    grp,
    update(dt, pxScale) {
      if (pxScale) { m1.uniforms.uPixelScale.value = pxScale; m2.uniforms.uPixelScale.value = pxScale; m3.uniforms.uPixelScale.value = pxScale; }
      innerPts.rotation.y += dt * 0.03;
      outerPts.rotation.y -= dt * 0.018; // real counter-rotation!
    }
  };
}
