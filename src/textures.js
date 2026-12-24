// Seamless 3D-sampled procedural PBR maps (color + bump) for asteroids, alien planets, and brushed ship hulls.
// Zero external image files — runs fast and offline on any PC.

function hash3(x, y, z) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123;
  return s - Math.floor(s);
}
function vn3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const a00 = hash3(xi, yi, zi), a10 = hash3(xi + 1, yi, zi);
  const a01 = hash3(xi, yi + 1, zi), a11 = hash3(xi + 1, yi + 1, zi);
  const b00 = hash3(xi, yi, zi + 1), b10 = hash3(xi + 1, yi, zi + 1);
  const b01 = hash3(xi, yi + 1, zi + 1), b11 = hash3(xi + 1, yi + 1, zi + 1);
  const x00 = a00 + (a10 - a00) * u, x10 = a01 + (a11 - a01) * u;
  const x01 = b00 + (b10 - b00) * u, x11 = b01 + (b11 - b01) * u;
  return (x00 + (x10 - x00) * v) + ((x01 + (x11 - x01) * v) - (x00 + (x10 - x00) * v)) * w;
}
function fbm3(x, y, z, oct = 4) {
  let s = 0, a = 0.5, f = 1;
  for (let i = 0; i < oct; i++) { s += a * vn3(x * f, y * f, z * f); f *= 2.04; a *= 0.5; }
  return s;
}
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * clamp(t, 0, 1);

function toTex(cv, isColor = true) {
  const t = new THREE.CanvasTexture(cv);
  if (isColor) t.encoding = THREE.sRGBEncoding;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  return t;
}

// Rugged pitted asteroid rock maps (color + bump)
export function makeRockMaps(palette = 'rust') {
  const W = 256, H = 128;
  const cCv = document.createElement('canvas'); cCv.width = W; cCv.height = H;
  const bCv = document.createElement('canvas'); bCv.width = W; bCv.height = H;
  const cCtx = cCv.getContext('2d'), bCtx = bCv.getContext('2d');
  const ci = cCtx.createImageData(W, H), bi = bCtx.createImageData(W, H);
  const cd = ci.data, bd = bi.data;

  // Deterministic pits/craters
  const pits = [];
  for (let i = 0; i < 26; i++) {
    const u = Math.sin(i * 19.3) * 0.9, t = i * 2.4, s = Math.sqrt(Math.max(0, 1 - u * u));
    pits.push([s * Math.cos(t), u, s * Math.sin(t), 0.12 + (i % 5) * 0.04]);
  }
  const base = palette === 'storm' ? [92, 68, 76] : [110, 86, 72];
  for (let y = 0; y < H; y++) {
    const phi = (y / (H - 1)) * Math.PI, sy = Math.sin(phi), ny = Math.cos(phi);
    for (let x = 0; x < W; x++) {
      const lon = (x / W) * Math.PI * 2, nx = sy * Math.cos(lon), nz = sy * Math.sin(lon);
      const n = fbm3(nx * 4.5 + 1.2, ny * 4.5, nz * 4.5 - 2.1, 4);
      const fine = fbm3(nx * 14, ny * 14 + 3, nz * 14, 3);
      let pit = 0;
      for (const p of pits) {
        const d = Math.hypot(nx - p[0], ny - p[1], nz - p[2]);
        if (d < p[3] * 1.35) {
          const q = d / p[3];
          pit += q < 1 ? -(1 - q * q) * 0.45 : 0;
          pit += Math.exp(-Math.pow((q - 1) / 0.18, 2)) * 0.25;
        }
      }
      const shade = clamp(0.45 + (n - 0.5) * 0.65 + (fine - 0.5) * 0.35 + pit * 0.4, 0.14, 1.12);
      const i = (y * W + x) * 4;
      cd[i] = clamp(base[0] * shade + (fine - 0.5) * 20, 0, 255);
      cd[i + 1] = clamp(base[1] * shade + (n - 0.5) * 14, 0, 255);
      cd[i + 2] = clamp(base[2] * shade, 0, 255);
      cd[i + 3] = 255;
      const b = clamp(128 + (n - 0.5) * 95 + (fine - 0.5) * 75 + pit * 150, 0, 255);
      bd[i] = bd[i + 1] = bd[i + 2] = b; bd[i + 3] = 255;
    }
  }
  cCtx.putImageData(ci, 0, 0); bCtx.putImageData(bi, 0, 0);
  return { map: toTex(cCv, true), bumpMap: toTex(bCv, false) };
}

// Brushed sci-fi hull plating texture (panel lines + subtle rivets + wear)
export function makeHullMaps(baseRgb = [205, 222, 238], seamDark = 0.65) {
  const S = 256;
  const cCv = document.createElement('canvas'); cCv.width = cCv.height = S;
  const bCv = document.createElement('canvas'); bCv.width = bCv.height = S;
  const cx = cCv.getContext('2d'), bx = bCv.getContext('2d');
  cx.fillStyle = `rgb(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]})`;
  cx.fillRect(0, 0, S, S);
  bx.fillStyle = 'rgb(140,140,140)'; bx.fillRect(0, 0, S, S);
  // Subtle panel variation
  for (let py = 0; py < 4; py++) for (let px = 0; px < 4; px++) {
    const shade = 0.9 + ((px * 7 + py * 13) % 5) * 0.04;
    cx.fillStyle = `rgb(${Math.round(baseRgb[0] * shade)},${Math.round(baseRgb[1] * shade)},${Math.round(baseRgb[2] * shade)})`;
    cx.fillRect(px * 64 + 2, py * 64 + 2, 60, 60);
    // Panel seam
    cx.strokeStyle = `rgb(${Math.round(baseRgb[0] * seamDark)},${Math.round(baseRgb[1] * seamDark)},${Math.round(baseRgb[2] * seamDark)})`;
    cx.lineWidth = 2; cx.strokeRect(px * 64 + 1, py * 64 + 1, 62, 62);
    bx.strokeStyle = 'rgb(50,50,50)'; bx.lineWidth = 3; bx.strokeRect(px * 64 + 1, py * 64 + 1, 62, 62);
    // Rivet dots
    bx.fillStyle = 'rgb(215,215,215)';
    for (const [rx, ry] of [[6, 6], [58, 6], [6, 58], [58, 58]]) {
      bx.beginPath(); bx.arc(px * 64 + rx, py * 64 + ry, 1.8, 0, Math.PI * 2); bx.fill();
    }
  }
  return { map: toTex(cCv, true), bumpMap: toTex(bCv, false) };
}

// Detailed alien planet sphere (Orrin-4 in Hoag's Object, M64's ember moon, Storm plasma giant)
export function buildAlienPlanet(kind = 'orrin', radius = 44) {
  const W = 512, H = 256;
  const cCv = document.createElement('canvas'); cCv.width = W; cCv.height = H;
  const bCv = document.createElement('canvas'); bCv.width = W; bCv.height = H;
  const cCtx = cCv.getContext('2d'), bCtx = bCv.getContext('2d');
  const ci = cCtx.createImageData(W, H), bi = bCtx.createImageData(W, H);
  const cd = ci.data, bd = bi.data;

  for (let y = 0; y < H; y++) {
    const phi = (y / (H - 1)) * Math.PI, sy = Math.sin(phi), ny = Math.cos(phi);
    const absLat = Math.abs(ny);
    for (let x = 0; x < W; x++) {
      const lon = (x / W) * Math.PI * 2, nx = sy * Math.cos(lon), nz = sy * Math.sin(lon);
      let r = 128, g = 128, b = 128, bump = 128;
      if (kind === 'orrin') {
        // Pip's twilight homeworld: bioluminescent teal-indigo seas, violet-silver continents & bright clouds!
        const cont = fbm3(nx * 2.4 + 2.1, ny * 2.4 - 0.8, nz * 2.4 + 3.4, 5);
        const det = fbm3(nx * 8.0, ny * 8.0 + 1, nz * 8.0, 3);
        const elev = cont + (det - 0.5) * 0.2;
        if (elev < 0.5) {
          const d = clamp((0.5 - elev) / 0.22, 0, 1);
          r = mix(24, 6, d); g = mix(118, 32, d); b = mix(178, 86, d);
          bump = 112;
        } else {
          const h = clamp((elev - 0.5) / 0.26, 0, 1);
          r = mix(62, 168, h); g = mix(94, 152, h); b = mix(128, 210, h);
          bump = 132 + h * 118;
        }
        const cl = clamp((fbm3(nx * 4.5 + 7, ny * 4.5, nz * 4.5 - 3, 4) - 0.54) / 0.22, 0, 1);
        r = mix(r, 224, cl * 0.72); g = mix(g, 240, cl * 0.72); b = mix(b, 255, cl * 0.72);
        if (absLat > 0.84) { const ice = clamp((absLat - 0.84) / 0.1, 0, 1); r = mix(r, 228, ice); g = mix(g, 240, ice); b = mix(b, 255, ice); }
      } else if (kind === 'm64') {
        // Scorched dusty amber world with cracked lava ridges & dark soot canyons
        const n = fbm3(nx * 3.2 + 5, ny * 3.2, nz * 3.2 + 1, 5);
        const f = fbm3(nx * 10, ny * 10, nz * 10, 3);
        const lava = Math.pow(clamp(1 - Math.abs(Math.sin(nx * 9 + n * 4) * Math.sin(nz * 8 + ny * 6)), 0, 1), 10);
        r = mix(82, 186, n) + lava * 130;
        g = mix(42, 108, n) + lava * 62;
        b = mix(28, 62, n);
        bump = clamp(128 + (n - 0.5) * 110 + (f - 0.5) * 65 - lava * 70, 0, 255);
      } else if (kind === 'ngc474') {
        // Silvery ash-teal tidal graveyard world with ancient ring scars
        const n = fbm3(nx * 3.4, ny * 3.4 + 2, nz * 3.4, 5);
        const scars = 0.5 + 0.5 * Math.sin(ny * 14 + n * 3.2);
        r = mix(76, 168, n * 0.7 + scars * 0.3); g = mix(106, 198, n * 0.7 + scars * 0.3); b = mix(128, 214, n);
        bump = clamp(128 + (n - 0.5) * 120, 0, 255);
      } else if (kind === 'jelly') {
        // Stripped cobalt-ice rogue world swept by white plasma clouds
        const n = fbm3(nx * 2.8 + 4, ny * 5.2, nz * 2.8, 5);
        const streak = clamp((fbm3(nx * 6.5, ny * 3.5, nz * 6.5, 4) - 0.5) / 0.28, 0, 1);
        r = mix(28, 128, n); g = mix(98, 192, n); b = mix(164, 245, n);
        r = mix(r, 232, streak * 0.6); g = mix(g, 246, streak * 0.6); b = mix(b, 255, streak * 0.6);
        bump = clamp(128 + (n - 0.5) * 70, 0, 255);
      } else if (kind === 'perseus') {
        // Deep violet resonant giant with glowing magenta atmospheric bands
        const w = fbm3(nx * 3.0, ny * 7.2, nz * 3.0, 5);
        const band = 0.5 + 0.5 * Math.sin(ny * 15 + w * 4.2);
        r = mix(74, 178, band); g = mix(42, 92, band); b = mix(142, 232, 1 - band * 0.35);
        bump = 128 + (band - 0.5) * 36;
      } else if (kind === 'earth') {
        // Pale blue marble: real-feeling deep oceans, green-ochre continents, white cloud swirls & polar caps
        const cont = fbm3(nx * 2.6 + 1.4, ny * 2.6 - 0.5, nz * 2.6 + 2.2, 5);
        const det = fbm3(nx * 8.5, ny * 8.5, nz * 8.5, 3);
        const elev = cont + (det - 0.5) * 0.22;
        if (elev < 0.51) {
          const d = clamp((0.51 - elev) / 0.24, 0, 1);
          r = mix(24, 8, d); g = mix(112, 38, d); b = mix(184, 98, d);
          bump = 112;
        } else {
          const h = clamp((elev - 0.51) / 0.26, 0, 1);
          r = mix(54, 168, h); g = mix(122, 148, h); b = mix(52, 98, h);
          bump = 134 + h * 112;
        }
        const cl = clamp((fbm3(nx * 4.6 + 6, ny * 4.6, nz * 4.6 - 2, 4) - 0.53) / 0.22, 0, 1);
        r = mix(r, 240, cl * 0.78); g = mix(g, 246, cl * 0.78); b = mix(b, 255, cl * 0.78);
        if (absLat > 0.85) { const ice = clamp((absLat - 0.85) / 0.09, 0, 1); r = mix(r, 238, ice); g = mix(g, 245, ice); b = mix(b, 255, ice); }
      } else if (kind === 'mars') {
        const n = fbm3(nx * 3.0 + 3, ny * 3.0, nz * 3.0 - 1, 5);
        r = mix(128, 214, n); g = mix(64, 118, n); b = mix(42, 74, n);
        if (absLat > 0.88) { r = mix(r, 236, 0.75); g = mix(g, 228, 0.75); b = mix(b, 224, 0.75); }
        bump = clamp(128 + (n - 0.5) * 120, 0, 255);
      } else if (kind === 'venus') {
        const w = fbm3(nx * 3.0, ny * 5.0, nz * 3.0, 5);
        const band = 0.5 + 0.5 * Math.sin(ny * 10 + w * 4.0);
        r = mix(194, 238, band); g = mix(158, 204, band); b = mix(98, 138, band);
        bump = 128 + (band - 0.5) * 28;
      } else if (kind === 'jupiter') {
        const w = fbm3(nx * 3.4, ny * 9.0, nz * 3.4, 5);
        const band = 0.5 + 0.5 * Math.sin(ny * 18 + w * 3.6);
        r = mix(158, 226, band); g = mix(108, 188, band); b = mix(78, 146, band);
        const spot = Math.hypot((nx - 0.45) * 1.4, (ny + 0.25) * 2.8, nz - 0.82);
        if (spot < 0.28) { const t = 1 - spot / 0.28; r = mix(r, 202, t * 0.8); g = mix(g, 76, t * 0.8); b = mix(b, 52, t * 0.8); }
        bump = 128 + (band - 0.5) * 24;
      } else {
        // Storm gas giant: churning crimson, magenta & indigo cyclone bands
        const w = fbm3(nx * 3.2, ny * 6.5, nz * 3.2, 5);
        const band = 0.5 + 0.5 * Math.sin(ny * 12 + w * 4.5);
        r = mix(132, 228, band); g = mix(36, 98, band); b = mix(92, 168, 1 - band * 0.5);
        bump = 128 + (band - 0.5) * 40;
      }
      const i = (y * W + x) * 4;
      cd[i] = clamp(r, 0, 255); cd[i + 1] = clamp(g, 0, 255); cd[i + 2] = clamp(b, 0, 255); cd[i + 3] = 255;
      bd[i] = bd[i + 1] = bd[i + 2] = clamp(bump, 0, 255); bd[i + 3] = 255;
    }
  }
  cCtx.putImageData(ci, 0, 0); bCtx.putImageData(bi, 0, 0);

  const grp = new THREE.Group();
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 64, 48),
    new THREE.MeshStandardMaterial({
      map: toTex(cCv, true), bumpMap: toTex(bCv, false),
      bumpScale: kind === 'm64' ? 1.4 : 0.7, roughness: kind === 'orrin' ? 0.55 : 0.82, metalness: 0.04
    })
  );
  grp.add(sphere);

  // Atmospheric Fresnel rim glow
  const atmoCols = {
    orrin: [0.35, 0.78, 1.0],
    m64: [1.0, 0.52, 0.24],
    ngc474: [0.62, 0.88, 0.96],
    jelly: [0.42, 0.86, 1.0],
    perseus: [0.78, 0.46, 1.0],
    earth: [0.36, 0.76, 1.0],
    mars: [0.95, 0.54, 0.34],
    venus: [1.0, 0.82, 0.48],
    jupiter: [0.96, 0.74, 0.52],
    storm: [1.0, 0.36, 0.72]
  };
  const atmoCol = atmoCols[kind] || atmoCols.storm;
  const atmo = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.028, 48, 32),
    new THREE.ShaderMaterial({
      uniforms: { uCol: { value: new THREE.Vector3(...atmoCol) } },
      vertexShader: `varying vec3 vN; varying vec3 vV; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 uCol; varying vec3 vN; varying vec3 vV; void main() { float r = pow(max(1.0 - clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), 0.0), 2.8); gl_FragColor = vec4(uCol * r * 1.0, 1.0); }`,
      blending: THREE.AdditiveBlending, transparent: true, depthWrite: false
    })
  );
  grp.add(atmo);

  return { grp, sphere };
}
