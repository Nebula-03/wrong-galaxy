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

  const coreN = Math.floor(N * 0.30);
  const ringN = Math.floor(N * 0.50);
  const miniRingN = Math.floor(N * 0.03); // famous background ring galaxy peeking through Hoag's gap!
  const bgN = N - coreN - ringN - miniRingN;

  let i = 0;
  // 1. Ancient dense golden spherical core (r = 0..4.4 kpc scaled -> * 90 in world)
  for (let k = 0; k < coreN; k++, i++) {
    const r = Math.pow(Math.abs(gauss()) * 0.42, 1.35) * 3.8;
    const u = rnd() * 2 - 1, t = rnd() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    pos[3 * i] = r * s * Math.cos(t); pos[3 * i + 1] = r * u * 0.88; pos[3 * i + 2] = r * s * Math.sin(t);
    const w = rnd();
    col[3 * i] = 1.0; col[3 * i + 1] = 0.72 + 0.2 * w; col[3 * i + 2] = 0.34 + 0.2 * w;
    sz[i] = 0.06 + Math.pow(rnd(), 3.6) * 0.14;
    al[i] = clamp(0.42 + 0.58 * (1 - r / 4.2), 0.15, 0.96);
  }
  // 2. Detached luminous hot blue ring (leaving the pitch-black Empty Moat from r=4 to r=11!)
  for (let k = 0; k < ringN; k++, i++) {
    const knot = Math.floor(rnd() * 14) / 14 * Math.PI * 2;
    const a = rnd() < 0.45 ? knot + gauss() * 0.18 : rnd() * Math.PI * 2;
    const r = 13.5 + gauss() * 1.45;
    const y = gauss() * 0.38;
    pos[3 * i] = r * Math.cos(a); pos[3 * i + 1] = y; pos[3 * i + 2] = r * Math.sin(a);
    const hII = rnd() < 0.14;
    if (hII) { col[3 * i] = 1.0; col[3 * i + 1] = 0.48; col[3 * i + 2] = 0.72; }
    else { const w = rnd(); col[3 * i] = 0.52 + 0.28 * w; col[3 * i + 1] = 0.78 + 0.2 * w; col[3 * i + 2] = 1.0; }
    sz[i] = 0.085 + Math.pow(rnd(), 3.0) * 0.20;
    al[i] = clamp(0.55 + rnd() * 0.55, 0.2, 1.0);
  }
  // 3. The REAL second faint ring galaxy visible inside Hoag's Object's Empty Moat (around 1 o'clock)!
  for (let k = 0; k < miniRingN; k++, i++) {
    const a = rnd() * Math.PI * 2;
    const r = k < miniRingN * 0.35 ? rnd() * 0.3 : 0.72 + (rnd() - 0.5) * 0.18;
    pos[3 * i] = 5.4 + r * Math.cos(a); pos[3 * i + 1] = 0.1; pos[3 * i + 2] = -6.2 + r * Math.sin(a);
    col[3 * i] = 0.78; col[3 * i + 1] = 0.82; col[3 * i + 2] = 1.0;
    sz[i] = 0.045 + rnd() * 0.05; al[i] = 0.48 + rnd() * 0.3;
  }
  // 4. Deep-field distant stars
  for (let k = 0; k < bgN; k++, i++) {
    const r = 34 + rnd() * 48;
    const u = rnd() * 2 - 1, t = rnd() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    pos[3 * i] = r * s * Math.cos(t); pos[3 * i + 1] = r * u; pos[3 * i + 2] = r * s * Math.sin(t);
    const b = 0.45 + 0.55 * rnd(), warm = rnd() < 0.25;
    col[3 * i] = warm ? b : b * 0.85; col[3 * i + 1] = b * 0.92; col[3 * i + 2] = warm ? b * 0.74 : b * 1.05;
    sz[i] = 0.09 + Math.pow(rnd(), 4) * 0.14; al[i] = 0.42 + rnd() * 0.45;
  }

  const { pts, mat } = makeShaderPoints(pos, col, sz, al, 980);
  grp.add(pts);

  // Soft warm golden bulge glow
  const coreGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeGlowTex([[0, 'rgba(255,235,180,0.92)'], [0.22, 'rgba(255,186,96,0.42)'], [0.55, 'rgba(220,118,40,0.12)'], [1, 'rgba(180,80,20,0)']]),
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false
  }));
  coreGlow.scale.set(14.5, 14.5, 1);
  grp.add(coreGlow);

  // Volumetric H-II emission nebulae & dust clouds along the outer blue ring
  const nebTex = [makeCloudTexture([95, 175, 255]), makeCloudTexture([255, 95, 140]), makeCloudTexture([145, 130, 255])];
  const dustTex = makeCloudTexture([10, 12, 18]);
  for (let k = 0; k < 28; k++) {
    const a = (k / 28) * Math.PI * 2 + (rnd() - 0.5) * 0.16;
    const r = 13.5 + (rnd() - 0.5) * 1.8;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: nebTex[k % nebTex.length], blending: THREE.AdditiveBlending,
      transparent: true, depthWrite: false, opacity: 0.20 + rnd() * 0.12, fog: false
    }));
    sp.position.set(r * Math.cos(a), (rnd() - 0.5) * 0.5, r * Math.sin(a));
    sp.scale.setScalar(3.2 + rnd() * 2.8);
    sp.material.rotation = rnd() * Math.PI * 2;
    grp.add(sp);
  }
  for (let k = 0; k < 18; k++) {
    const a = rnd() * Math.PI * 2, r = 12.2 + (rnd() - 0.5) * 2.2;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: dustTex, transparent: true, depthWrite: false, opacity: 0.24 + rnd() * 0.16, fog: false
    }));
    sp.position.set(r * Math.cos(a), (rnd() - 0.5) * 0.3, r * Math.sin(a));
    sp.scale.set(2.8, 1.4, 1);
    grp.add(sp);
  }

  return {
    grp, starMat: mat,
    update(dt, pxScale) {
      if (pxScale) mat.uniforms.uPixelScale.value = pxScale;
      grp.rotation.y += dt * 0.0022;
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
