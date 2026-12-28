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

// Full PBR hull map set (albedo + bump + tangent-space normal + brushed wear roughness) for sculpted meshes!
export function makeHullPBRMaps(baseRgb = [38, 46, 56], seamDark = 0.56) {
  const S = 256;
  const cCv = document.createElement('canvas'); cCv.width = cCv.height = S;
  const bCv = document.createElement('canvas'); bCv.width = bCv.height = S;
  const nCv = document.createElement('canvas'); nCv.width = nCv.height = S;
  const rCv = document.createElement('canvas'); rCv.width = rCv.height = S;
  const cx = cCv.getContext('2d'), bx = bCv.getContext('2d'), rx = rCv.getContext('2d');
  cx.fillStyle = `rgb(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]})`; cx.fillRect(0, 0, S, S);
  bx.fillStyle = 'rgb(144,144,144)'; bx.fillRect(0, 0, S, S);
  rx.fillStyle = 'rgb(148,148,148)'; rx.fillRect(0, 0, S, S);

  for (let py = 0; py < 4; py++) for (let px = 0; px < 4; px++) {
    const shade = 0.88 + ((px * 7 + py * 13) % 5) * 0.045;
    cx.fillStyle = `rgb(${Math.round(baseRgb[0] * shade)},${Math.round(baseRgb[1] * shade)},${Math.round(baseRgb[2] * shade)})`;
    cx.fillRect(px * 64 + 2, py * 64 + 2, 60, 60);
    // Subtle chamfer edge highlight
    cx.strokeStyle = `rgba(255,255,255,0.08)`; cx.lineWidth = 1.5; cx.strokeRect(px * 64 + 3, py * 64 + 3, 58, 58);
    // Recessed panel seam
    cx.strokeStyle = `rgb(${Math.round(baseRgb[0] * seamDark)},${Math.round(baseRgb[1] * seamDark)},${Math.round(baseRgb[2] * seamDark)})`;
    cx.lineWidth = 2; cx.strokeRect(px * 64 + 1, py * 64 + 1, 62, 62);
    bx.strokeStyle = 'rgb(36,36,36)'; bx.lineWidth = 3; bx.strokeRect(px * 64 + 1, py * 64 + 1, 62, 62);
    rx.fillStyle = `rgb(${120 + ((px * 11 + py * 5) % 4) * 18},${120 + ((px * 11 + py * 5) % 4) * 18},${120 + ((px * 11 + py * 5) % 4) * 18})`;
    rx.fillRect(px * 64 + 2, py * 64 + 2, 60, 60);
    rx.strokeStyle = 'rgb(225,225,225)'; rx.lineWidth = 2; rx.strokeRect(px * 64 + 1, py * 64 + 1, 62, 62);
    // Corner rivets
    bx.fillStyle = 'rgb(228,228,228)';
    for (const [rvx, rvy] of [[6, 6], [58, 6], [6, 58], [58, 58]]) {
      bx.beginPath(); bx.arc(px * 64 + rvx, py * 64 + rvy, 1.9, 0, Math.PI * 2); bx.fill();
      rx.fillStyle = 'rgb(88,88,88)';
      rx.beginPath(); rx.arc(px * 64 + rvx, py * 64 + rvy, 1.8, 0, Math.PI * 2); rx.fill();
    }
  }
  // Brushed metallic micro-scratches
  for (let i = 0; i < 65; i++) {
    const x = (i * 53) % S, y = (i * 97) % S, len = 14 + (i % 5) * 8;
    cx.strokeStyle = i % 2 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.07)';
    cx.lineWidth = 1; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + len, y); cx.stroke();
    rx.strokeStyle = 'rgba(72,72,72,0.35)'; rx.beginPath(); rx.moveTo(x, y); rx.lineTo(x + len, y); rx.stroke();
  }
  // Sobel tangent-space normal map from height canvas
  const hData = bx.getImageData(0, 0, S, S).data;
  const nx = nCv.getContext('2d');
  const nImg = nx.createImageData(S, S);
  const nd = nImg.data;
  const at = (x, y) => hData[((y + S) % S * S + (x + S) % S) * 4] / 255;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * 2.4;
    const dy = (at(x, y + 1) - at(x, y - 1)) * 2.4;
    const len = Math.hypot(dx, dy, 1.0);
    const idx = (y * S + x) * 4;
    nd[idx] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
    nd[idx + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
    nd[idx + 2] = Math.round(((1.0 / len) * 0.5 + 0.5) * 255);
    nd[idx + 3] = 255;
  }
  nx.putImageData(nImg, 0, 0);
  return { map: toTex(cCv, true), bumpMap: toTex(bCv, false), normalMap: toTex(nCv, false), roughnessMap: toTex(rCv, false) };
}

// Detailed alien planet sphere (Orrin-4 in Hoag's Object, M64's ember moon, Storm plasma giant)
export function buildAlienPlanet(kind = 'orrin', radius = 44) {
  const isOrrin = kind === 'orrin';
  const W = isOrrin ? 1024 : 512, H = isOrrin ? 512 : 256;
  const cCv = document.createElement('canvas'); cCv.width = W; cCv.height = H;
  const bCv = document.createElement('canvas'); bCv.width = W; bCv.height = H;
  const cCtx = cCv.getContext('2d'), bCtx = bCv.getContext('2d');
  const ci = cCtx.createImageData(W, H), bi = bCtx.createImageData(W, H);
  const cd = ci.data, bd = bi.data;

  // Separate crisp swirling cloud layer for Orrin-4 (animated independently!)
  let clCv = null, clCtx = null, clImg = null, cld = null;
  if (isOrrin) {
    clCv = document.createElement('canvas'); clCv.width = W; clCv.height = H;
    clCtx = clCv.getContext('2d');
    clImg = clCtx.createImageData(W, H);
    cld = clImg.data;
  }

  for (let y = 0; y < H; y++) {
    const phi = (y / (H - 1)) * Math.PI, sy = Math.sin(phi), ny = Math.cos(phi);
    const absLat = Math.abs(ny);
    for (let x = 0; x < W; x++) {
      const lon = (x / W) * Math.PI * 2, nx = sy * Math.cos(lon), nz = sy * Math.sin(lon);
      let r = 128, g = 128, b = 128, bump = 128;
      if (isOrrin) {
        // Upgraded Orrin-4: deep abyssal indigo oceans, glowing turquoise shallows,
        // terraced violet-slate continents, crisp ridge lines, snowcaps & independent storm clouds!
        const warp = fbm3(nx * 1.9 + 4.2, ny * 1.9 - 1.1, nz * 1.9 + 2.6, 3);
        const cont = fbm3(nx * 2.5 + warp * 0.65, ny * 2.5 - 0.7, nz * 2.5 + warp * 0.55, 5);
        const ridge = 1.0 - Math.abs(fbm3(nx * 7.5 + 1.2, ny * 7.5, nz * 7.5 - 2.1, 4) * 2.0 - 1.0);
        const det = fbm3(nx * 14.0, ny * 14.0 + 1.3, nz * 14.0, 3);
        const elev = cont + (det - 0.5) * 0.16;
        if (elev < 0.505) {
          const d = clamp((0.505 - elev) / 0.22, 0, 1);
          const reef = clamp(1.0 - (0.505 - elev) / 0.045, 0, 1);
          r = mix(18, 4, d) + reef * 22;
          g = mix(108, 22, d) + reef * 92;
          b = mix(178, 74, d) + reef * 70;
          bump = 104 + reef * 14;
        } else {
          const h = clamp((elev - 0.505) / 0.26, 0, 1);
          const m = Math.pow(ridge, 2.2) * h;
          r = mix(42, 134, h) + m * 68;
          g = mix(78, 128, h) + m * 54;
          b = mix(118, 186, h) + m * 46;
          if (h > 0.74) {
            const snow = clamp((h - 0.74) / 0.18, 0, 1);
            r = mix(r, 226, snow * 0.85); g = mix(g, 238, snow * 0.85); b = mix(b, 255, snow * 0.85);
          }
          bump = clamp(136 + h * 86 + m * 55, 0, 255);
        }
        if (absLat > 0.82) {
          const ice = clamp((absLat - 0.82 + (det - 0.5) * 0.08) / 0.10, 0, 1);
          r = mix(r, 222, ice); g = mix(g, 238, ice); b = mix(b, 255, ice);
          bump = mix(bump, 148, ice * 0.5);
        }
        // Flowing multi-scale cloud swirls on separate layer
        const cw = fbm3(nx * 2.6 + 5.1, ny * 3.8 - 1.2, nz * 2.6 - 2.4, 3);
        const cn = fbm3(nx * 4.8 + cw * 1.4, ny * 6.2, nz * 4.8 - cw * 1.1, 4);
        const ca = clamp((cn - 0.49) / 0.26, 0, 1);
        const ciIdx = (y * W + x) * 4;
        cld[ciIdx] = Math.round(mix(196, 246, ca));
        cld[ciIdx + 1] = Math.round(mix(222, 250, ca));
        cld[ciIdx + 2] = 255;
        cld[ciIdx + 3] = Math.round(Math.pow(ca, 1.35) * 218);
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
    new THREE.SphereGeometry(radius, isOrrin ? 96 : 64, isOrrin ? 64 : 48),
    new THREE.MeshStandardMaterial({
      map: toTex(cCv, true), bumpMap: toTex(bCv, false),
      bumpScale: kind === 'm64' ? 1.4 : (isOrrin ? 1.05 : 0.7), roughness: isOrrin ? 0.48 : 0.82, metalness: isOrrin ? 0.08 : 0.04
    })
  );
  grp.add(sphere);

  let clouds = null;
  if (isOrrin && clCv) {
    clCtx.putImageData(clImg, 0, 0);
    clouds = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.012, 64, 48),
      new THREE.MeshStandardMaterial({
        map: toTex(clCv, true), transparent: true, opacity: 0.92, depthWrite: false, roughness: 0.9
      })
    );
    grp.add(clouds);
  }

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
    new THREE.SphereGeometry(radius * (isOrrin ? 1.042 : 1.028), 48, 32),
    new THREE.ShaderMaterial({
      uniforms: { uCol: { value: new THREE.Vector3(...atmoCol) } },
      vertexShader: `varying vec3 vN; varying vec3 vV; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 uCol; varying vec3 vN; varying vec3 vV; void main() { float r = pow(max(1.0 - clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), 0.0), 2.5); gl_FragColor = vec4(uCol * r * 1.15, 1.0); }`,
      blending: THREE.AdditiveBlending, transparent: true, depthWrite: false
    })
  );
  grp.add(atmo);

  return { grp, sphere, clouds };
}

// =====================================================================
// HIGH-DEFINITION MQ-01 INTERCEPTOR PBR TEXTURES (inspired by ref video)
// =====================================================================
function makeRepeatTex(cv, isColor, rx = 1, ry = 1) {
  const t = new THREE.CanvasTexture(cv);
  if (isColor) t.encoding = THREE.sRGBEncoding;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 4;
  return t;
}

// 1. Dark gunmetal hexagonal carbon-armor tiling (albedo + bump + roughness)
export function makeHexArmorMaps(rx = 2, ry = 2) {
  const S = 512;
  const cCv = document.createElement('canvas'); cCv.width = cCv.height = S;
  const bCv = document.createElement('canvas'); bCv.width = bCv.height = S;
  const rCv = document.createElement('canvas'); rCv.width = rCv.height = S;
  const cc = cCv.getContext('2d'), bc = bCv.getContext('2d'), rc = rCv.getContext('2d');

  // Base metallic gunmetal plate with fine brushed grain
  cc.fillStyle = '#2d3138'; cc.fillRect(0, 0, S, S);
  bc.fillStyle = '#888888'; bc.fillRect(0, 0, S, S);
  rc.fillStyle = '#707070'; rc.fillRect(0, 0, S, S);
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * S, y = Math.random() * S, w = 24 + Math.random() * 90;
    const v = 38 + Math.floor(Math.random() * 24);
    cc.fillStyle = `rgba(${v},${v + 2},${v + 5},0.16)`;
    cc.fillRect(x, y, w, 1 + Math.random() * 2);
  }

  // Seamless flat-top hexagonal cell grid (8 cols x 9 rows)
  const cols = 8, rows = 8;
  const dx = S / cols, dy = S / rows;
  const rad = dx * 0.56;
  const drawHex = (ctx, cx, cy, r) => {
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (Math.PI / 3) * k;
      const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  };

  for (let row = -1; row <= rows + 1; row++) {
    for (let col = -1; col <= cols + 1; col++) {
      const cx = col * dx + (row & 1 ? dx * 0.5 : 0);
      const cy = row * dy;
      const shade = 38 + Math.floor(hash3(col + 31, row + 17, 1) * 18);
      // Slight per-tile metallic sheen variation
      drawHex(cc, cx, cy, rad * 0.87);
      cc.fillStyle = `rgb(${shade},${shade + 2},${shade + 5})`;
      cc.fill();
      cc.strokeStyle = 'rgba(176,188,204,0.62)';
      cc.lineWidth = 3.2;
      cc.stroke();

      // Inner dark carbon bevel ring
      drawHex(cc, cx, cy, rad * 0.94);
      cc.strokeStyle = 'rgba(20,24,28,0.85)';
      cc.lineWidth = 1.6;
      cc.stroke();

      // Bump: recessed dark seam, crisp raised bevel rim, flat plate interior
      drawHex(bc, cx, cy, rad * 0.87);
      bc.fillStyle = `rgb(${150 + Math.floor(hash3(col, row, 2) * 18)},${150},${150})`;
      bc.fill();
      bc.strokeStyle = '#ffffff';
      bc.lineWidth = 2.8;
      bc.stroke();
      drawHex(bc, cx, cy, rad * 0.95);
      bc.strokeStyle = '#222222';
      bc.lineWidth = 2.0;
      bc.stroke();

      // Roughness: gleaming bright seams (low rough = dark), satin centers
      drawHex(rc, cx, cy, rad * 0.87);
      const rv = 112 + Math.floor(hash3(col, row, 3) * 34);
      rc.fillStyle = `rgb(${rv},${rv},${rv})`;
      rc.fill();
      rc.strokeStyle = '#383838';
      rc.lineWidth = 3.4;
      rc.stroke();
    }
  }

  // Subtle grime & edge wear specks
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * S, y = Math.random() * S, r = 0.7 + Math.random() * 2.2;
    cc.fillStyle = Math.random() > 0.45 ? 'rgba(12,14,18,0.22)' : 'rgba(175,186,198,0.14)';
    cc.beginPath(); cc.arc(x, y, r, 0, Math.PI * 2); cc.fill();
  }

  return {
    map: makeRepeatTex(cCv, true, rx, ry),
    bumpMap: makeRepeatTex(bCv, false, rx, ry),
    roughnessMap: makeRepeatTex(rCv, false, rx, ry)
  };
}

// 2. Intricate hull greeble / micro-circuit panel plating (flanks, dorsal bay, belly)
export function makeHullGreebleMaps(rx = 1, ry = 1) {
  const S = 512;
  const cCv = document.createElement('canvas'); cCv.width = cCv.height = S;
  const bCv = document.createElement('canvas'); bCv.width = bCv.height = S;
  const cc = cCv.getContext('2d'), bc = bCv.getContext('2d');

  cc.fillStyle = '#232830'; cc.fillRect(0, 0, S, S);
  bc.fillStyle = '#555555'; bc.fillRect(0, 0, S, S);

  // Layered stepped armor plates + panel seams + micro-vents
  for (let i = 0; i < 58; i++) {
    const x = Math.floor(hash3(i, 1, 7) * 16) * 32;
    const y = Math.floor(hash3(i, 2, 9) * 16) * 32;
    const w = (1 + Math.floor(hash3(i, 3, 5) * 4)) * 32;
    const h = (1 + Math.floor(hash3(i, 4, 3) * 3)) * 32;
    const v = 34 + Math.floor(hash3(i, 5, 2) * 34);
    cc.fillStyle = `rgb(${v},${v + 3},${v + 7})`;
    cc.fillRect(x + 2, y + 2, w - 4, h - 4);
    cc.strokeStyle = 'rgba(12,15,20,0.92)'; cc.lineWidth = 2.5;
    cc.strokeRect(x + 2, y + 2, w - 4, h - 4);
    cc.strokeStyle = 'rgba(165,180,196,0.28)'; cc.lineWidth = 1;
    cc.strokeRect(x + 4, y + 4, w - 8, h - 8);

    const bv = 110 + Math.floor(hash3(i, 6, 4) * 120);
    bc.fillStyle = `rgb(${bv},${bv},${bv})`;
    bc.fillRect(x + 3, y + 3, w - 6, h - 6);
    bc.strokeStyle = '#181818'; bc.lineWidth = 2.5;
    bc.strokeRect(x + 2, y + 2, w - 4, h - 4);

    if (i % 4 === 0 && w >= 64) {
      for (let k = 6; k < w - 10; k += 8) {
        cc.fillStyle = '#12161b'; cc.fillRect(x + k, y + 10, 4, h - 20);
        bc.fillStyle = '#181818'; bc.fillRect(x + k, y + 10, 4, h - 20);
      }
    }
    if (i % 11 === 0) {
      // Faint cyan micro-circuit trace
      cc.strokeStyle = 'rgba(98,245,220,0.55)'; cc.lineWidth = 1.6;
      cc.beginPath(); cc.moveTo(x + 8, y + h / 2); cc.lineTo(x + w - 8, y + h / 2); cc.stroke();
    }
  }
  return {
    map: makeRepeatTex(cCv, true, rx, ry),
    bumpMap: makeRepeatTex(bCv, false, rx, ry)
  };
}

// 3. Signature diamond-quilted dark espresso leather (pilot & co-pilot chairs!)
export function makeQuiltedLeatherMaps(rx = 1, ry = 1) {
  const S = 256;
  const cCv = document.createElement('canvas'); cCv.width = cCv.height = S;
  const bCv = document.createElement('canvas'); bCv.width = bCv.height = S;
  const cc = cCv.getContext('2d'), bc = bCv.getContext('2d');

  cc.fillStyle = '#402c22'; cc.fillRect(0, 0, S, S);
  bc.fillStyle = '#d4d4d4'; bc.fillRect(0, 0, S, S);

  const step = 32;
  // Soft puffy pillow shading inside each diamond
  for (let y = -step; y <= S + step; y += step) {
    for (let x = -step; x <= S + step; x += step) {
      const cx = x + step * 0.5, cy = y + step * 0.5;
      const g = cc.createRadialGradient(cx - 2, cy - 3, 2, cx, cy, step * 0.6);
      g.addColorStop(0, '#5a3d2e');
      g.addColorStop(1, '#2a1b14');
      cc.fillStyle = g;
      cc.beginPath();
      cc.moveTo(cx, cy - step * 0.5); cc.lineTo(cx + step * 0.5, cy);
      cc.lineTo(cx, cy + step * 0.5); cc.lineTo(cx - step * 0.5, cy);
      cc.closePath(); cc.fill();

      const bg = bc.createRadialGradient(cx, cy, 1, cx, cy, step * 0.52);
      bg.addColorStop(0, '#ffffff');
      bg.addColorStop(1, '#202020');
      bc.fillStyle = bg;
      bc.beginPath();
      bc.moveTo(cx, cy - step * 0.5); bc.lineTo(cx + step * 0.5, cy);
      bc.lineTo(cx, cy + step * 0.5); bc.lineTo(cx - step * 0.5, cy);
      bc.closePath(); bc.fill();
    }
  }
  // Crisp stitching lines
  cc.strokeStyle = 'rgba(20,12,8,0.85)'; cc.lineWidth = 2;
  for (let i = -S; i <= S * 2; i += step) {
    cc.beginPath(); cc.moveTo(i, 0); cc.lineTo(i + S, S); cc.stroke();
    cc.beginPath(); cc.moveTo(i, S); cc.lineTo(i + S, 0); cc.stroke();
  }
  return {
    map: makeRepeatTex(cCv, true, rx, ry),
    bumpMap: makeRepeatTex(bCv, false, rx, ry)
  };
}

// 4. Braided armored conduit cables running beneath the cockpit canopy sill
export function makeBraidedCableMaps(rx = 12, ry = 1) {
  const S = 128;
  const cCv = document.createElement('canvas'); cCv.width = cCv.height = S;
  const bCv = document.createElement('canvas'); bCv.width = bCv.height = S;
  const cc = cCv.getContext('2d'), bc = bCv.getContext('2d');
  cc.fillStyle = '#181c22'; cc.fillRect(0, 0, S, S);
  bc.fillStyle = '#303030'; bc.fillRect(0, 0, S, S);
  for (let i = -S; i < S * 2; i += 16) {
    cc.strokeStyle = '#606875'; cc.lineWidth = 6;
    cc.beginPath(); cc.moveTo(i, 0); cc.lineTo(i + S, S); cc.stroke();
    cc.strokeStyle = '#101318'; cc.lineWidth = 2;
    cc.beginPath(); cc.moveTo(i + 4, 0); cc.lineTo(i + S + 4, S); cc.stroke();
    bc.strokeStyle = '#e8e8e8'; bc.lineWidth = 6;
    bc.beginPath(); bc.moveTo(i, 0); bc.lineTo(i + S, S); bc.stroke();
  }
  return {
    map: makeRepeatTex(cCv, true, rx, ry),
    bumpMap: makeRepeatTex(bCv, false, rx, ry)
  };
}

// 5. Blue backlit structural lattice truss visible behind braided cables
export function makeBlueTrussTex(rx = 8) {
  const W = 256, H = 96;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  c.fillStyle = '#070b12'; c.fillRect(0, 0, W, H);
  // Subtle cobalt-blue glow behind the dark diagonal girders
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0a1938'); g.addColorStop(0.5, '#1d58c8'); g.addColorStop(1, '#09152e');
  c.fillStyle = g; c.fillRect(0, 12, W, H - 24);
  c.strokeStyle = '#0d1117'; c.lineWidth = 10;
  for (let x = -H; x < W + H; x += 48) {
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x + H, H); c.stroke();
    c.beginPath(); c.moveTo(x + H, 0); c.lineTo(x, H); c.stroke();
  }
  c.fillStyle = '#0d1117'; c.fillRect(0, 0, W, 12); c.fillRect(0, H - 12, W, 12);
  return makeRepeatTex(cv, true, rx, 1);
}

// 6. Dark metallic grated deck floor (bridge interior!)
export function makeDeckGrateMaps(rx = 4, ry = 4) {
  const S = 256;
  const cCv = document.createElement('canvas'); cCv.width = cCv.height = S;
  const bCv = document.createElement('canvas'); bCv.width = bCv.height = S;
  const cc = cCv.getContext('2d'), bc = bCv.getContext('2d');
  cc.fillStyle = '#1b1f26'; cc.fillRect(0, 0, S, S);
  bc.fillStyle = '#404040'; bc.fillRect(0, 0, S, S);
  const tiles = 2, sz = S / tiles;
  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const x = tx * sz, y = ty * sz;
      cc.fillStyle = '#252a32'; cc.fillRect(x + 6, y + 6, sz - 12, sz - 12);
      cc.strokeStyle = '#4b5563'; cc.lineWidth = 3; cc.strokeRect(x + 6, y + 6, sz - 12, sz - 12);
      bc.fillStyle = '#c8c8c8'; bc.fillRect(x + 8, y + 8, sz - 16, sz - 16);
      // Inner recessed corner bolts & cross ribs
      cc.strokeStyle = '#13161c'; cc.lineWidth = 3;
      cc.beginPath(); cc.moveTo(x + 14, y + sz / 2); cc.lineTo(x + sz - 14, y + sz / 2); cc.stroke();
      cc.beginPath(); cc.moveTo(x + sz / 2, y + 14); cc.lineTo(x + sz / 2, y + sz - 14); cc.stroke();
    }
  }
  return {
    map: makeRepeatTex(cCv, true, rx, ry),
    bumpMap: makeRepeatTex(bCv, false, rx, ry)
  };
}

// 7. Ultra-crisp white-rimmed blue holographic console texture (matching frames 09/11/13!)
export function makeCockpitConsoleTex(variant = 0) {
  const W = 512, H = 192;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  c.fillStyle = '#181e27'; c.fillRect(0, 0, W, H);

  // Outer glowing white bezel frame
  c.strokeStyle = 'rgba(235,244,255,0.92)'; c.lineWidth = 5;
  c.strokeRect(8, 8, W - 16, H - 16);

  // Helper glowing screen card
  const screen = (x, y, w, h) => {
    c.fillStyle = '#071426'; c.fillRect(x, y, w, h);
    c.strokeStyle = 'rgba(220,238,255,0.85)'; c.lineWidth = 3; c.strokeRect(x, y, w, h);
    c.strokeStyle = 'rgba(92,168,255,0.45)'; c.lineWidth = 1.5; c.strokeRect(x + 4, y + 4, w - 8, h - 8);
  };

  if (variant === 0) {
    // Left screen: 75% ring + radial radar + node flow
    screen(20, 22, 130, 148);
    c.strokeStyle = '#7dbaff'; c.lineWidth = 5;
    c.beginPath(); c.arc(108, 56, 20, -Math.PI / 2, Math.PI * 1.15); c.stroke();
    c.fillStyle = '#d4e8ff'; c.font = 'bold 13px monospace'; c.fillText('75%', 96, 61);
    c.strokeStyle = '#5fa4ff'; c.lineWidth = 2;
    c.beginPath(); c.arc(62, 122, 34, 0, Math.PI * 2); c.stroke();
    c.setLineDash([4, 4]); c.beginPath(); c.arc(62, 122, 22, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
    // Keypad block
    c.fillStyle = '#1f252f'; c.fillRect(160, 22, 82, 148);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) {
      c.fillStyle = (r === 0 && k === 2) ? '#55b6ff' : '#2f3745';
      c.fillRect(168 + k * 23, 86 + r * 18, 17, 13);
    }
    // Middle node schematic
    screen(254, 22, 118, 148);
    c.strokeStyle = '#8cc2ff'; c.lineWidth = 2.5;
    c.strokeRect(272, 46, 36, 18); c.strokeRect(326, 98, 30, 22);
    c.beginPath(); c.moveTo(308, 55); c.lineTo(326, 55); c.lineTo(326, 109); c.stroke();
    // Equalizer bar panel
    screen(384, 22, 108, 148);
    const vals = [42, 86, 64, 108, 76, 92, 54, 72];
    vals.forEach((vh, idx) => {
      c.fillStyle = '#9dd0ff';
      c.fillRect(396 + idx * 11, 152 - vh, 7, vh);
    });
  } else {
    // Right console: equalizer + circular scope + RCS-02 grid
    screen(20, 22, 150, 148);
    const bars = [55, 92, 112, 70, 104, 88, 118, 62, 95, 76];
    bars.forEach((vh, idx) => {
      c.fillStyle = idx % 3 === 0 ? '#79f2e2' : '#96c8ff';
      c.fillRect(32 + idx * 13, 152 - vh, 8, vh);
    });
    screen(182, 22, 174, 82);
    c.strokeStyle = '#80c4ff'; c.lineWidth = 2;
    c.beginPath(); c.arc(312, 62, 28, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(312, 62, 16, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 16; i++) {
      c.fillStyle = '#70b8ff';
      const h = 14 + Math.sin(i * 1.1) * 14;
      c.fillRect(194 + i * 5, 78 - h, 3, h);
    }
    // Lower keypad
    for (let r = 0; r < 2; r++) for (let k = 0; k < 8; k++) {
      c.fillStyle = '#2d3542'; c.fillRect(184 + k * 21, 118 + r * 24, 16, 18);
    }
    screen(368, 22, 124, 148);
    c.fillStyle = '#c8e4ff'; c.font = 'bold 14px monospace'; c.fillText('RCS-02', 398, 46);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) {
      c.fillStyle = (r + k) % 2 === 0 ? '#78baff' : '#263954';
      c.fillRect(386 + k * 32, 62 + r * 24, 22, 16);
    }
  }
  const t = new THREE.CanvasTexture(cv);
  t.encoding = THREE.sRGBEncoding;
  t.anisotropy = 4;
  return t;
}

// 8. Detailed Blade Server / Power Distribution Rack (status LEDs, vents, breaker toggles)
export function makeServerRackTex() {
  const W = 256, H = 512;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  c.fillStyle = '#0c1016'; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#2c3848'; c.lineWidth = 4; c.strokeRect(4, 4, W - 8, H - 8);
  for (let y = 16; y < H - 24; y += 44) {
    c.fillStyle = '#151c26'; c.fillRect(14, y, W - 28, 36);
    c.strokeStyle = '#263242'; c.lineWidth = 2; c.strokeRect(14, y, W - 28, 36);
    // Horizontal ventilation slots
    for (let vx = 24; vx < 126; vx += 8) {
      c.fillStyle = '#080b10'; c.fillRect(vx, y + 8, 4, 20);
    }
    // Colored LED status indicator array
    for (let k = 0; k < 6; k++) {
      const r = hash3(y, k, 11);
      c.fillStyle = r > 0.72 ? '#ffb454' : (r > 0.25 ? '#48f0cc' : '#304458');
      c.beginPath(); c.arc(148 + k * 14, y + 18, 3.6, 0, Math.PI * 2); c.fill();
    }
    // Tiny label bar
    c.fillStyle = '#223042'; c.fillRect(142, y + 26, 86, 4);
  }
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t;
}

// 9. Crisp Dual-Pane Outpost Listening Computer Screen (M64 telemetry + scrolling prime spectrum)
export function makeOutpostTerminalTex() {
  const W = 512, H = 256;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  c.fillStyle = '#051018'; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#3ecfb4'; c.lineWidth = 4; c.strokeRect(6, 6, W - 12, H - 12);
  // Left spectrogram / waveform window
  c.fillStyle = '#081a24'; c.fillRect(18, 22, 290, 148);
  c.strokeStyle = '#2f6a78'; c.lineWidth = 2; c.strokeRect(18, 22, 290, 148);
  c.strokeStyle = '#62f5c8'; c.lineWidth = 2.4; c.beginPath();
  for (let x = 24; x < 302; x += 4) {
    const p = Math.sin(x * 0.08) * 32 * (0.4 + 0.6 * Math.pow(Math.abs(Math.sin(x * 0.025)), 2));
    if (x === 24) c.moveTo(x, 96 + p); else c.lineTo(x, 96 + p);
  }
  c.stroke();
  c.fillStyle = '#9cf5da'; c.font = 'bold 14px monospace';
  c.fillText('M64 ARRAY · PRIME LOCK 2·3·5·7·11', 26, 42);
  // Right telemetry readout
  c.fillStyle = '#081a24'; c.fillRect(322, 22, 172, 212);
  c.strokeStyle = '#2f6a78'; c.strokeRect(322, 22, 172, 212);
  const lines = [
    ['HAB PRESS', '101.4 kPa', '#62f5c8'],
    ['EXT TEMP', '-138 °C', '#ffb469'],
    ['STORM', 'QUIET', '#62f5c8'],
    ['RV-04', 'DEAD', '#ff7070'],
    ['MQ-01', 'STANDBY', '#7cc8ff'],
    ['SIGNAL', 'LIVE TX', '#c79eff']
  ];
  lines.forEach(([k, v, col], i) => {
    c.fillStyle = '#7e9bb0'; c.font = '12px monospace'; c.fillText(k, 334, 52 + i * 30);
    c.fillStyle = col; c.font = 'bold 13px monospace'; c.fillText(v, 412, 52 + i * 30);
  });
  // Bottom log bar
  c.fillStyle = '#0b1e28'; c.fillRect(18, 184, 290, 50);
  c.fillStyle = '#c79eff'; c.font = '13px monospace';
  c.fillText('> REC #419: BEARING 042.7°', 28, 206);
  c.fillStyle = '#7cc8ff'; c.fillText('> DIST: 17.0 Mly · M64', 28, 226);
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t;
}

// 10. Mechanical illuminated keyboard & controller switch bank
export function makeControllerPadTex() {
  const W = 256, H = 96;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  c.fillStyle = '#11161e'; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#334254'; c.lineWidth = 3; c.strokeRect(3, 3, W - 6, H - 6);
  for (let r = 0; r < 3; r++) for (let k = 0; k < 10; k++) {
    const col = (r === 0 && k >= 7) ? '#ffaa52' : ((r === 1 && k % 4 === 0) ? '#48e6c8' : '#26303d');
    c.fillStyle = col; c.fillRect(12 + k * 23, 14 + r * 24, 18, 18);
  }
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t;
}

// 11. Matte anodized dark slate aerospace aluminum (NASA / ISS Cupola cockpit finish — smooth, clean, realistic!)
export function makeMatteAeroMaps(rx = 1, ry = 1) {
  const S = 512;
  const cCv = document.createElement('canvas'); cCv.width = cCv.height = S;
  const bCv = document.createElement('canvas'); bCv.width = bCv.height = S;
  const cc = cCv.getContext('2d'), bc = bCv.getContext('2d');

  // Deep smooth matte slate-charcoal base
  cc.fillStyle = '#1b2027'; cc.fillRect(0, 0, S, S);
  bc.fillStyle = '#808080'; bc.fillRect(0, 0, S, S);

  // Fine powder-coat aluminum micro-grain (no busy lines!)
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * S, y = Math.random() * S;
    const v = 22 + Math.floor(Math.random() * 18);
    cc.fillStyle = `rgba(${v},${v + 4},${v + 9},0.28)`;
    cc.fillRect(x, y, 2, 2);
    const bv = 120 + Math.floor(Math.random() * 18);
    bc.fillStyle = `rgb(${bv},${bv},${bv})`;
    bc.fillRect(x, y, 2, 2);
  }

  // Soft machined panel seams (very subtle, real aerospace fit!)
  cc.strokeStyle = 'rgba(10,12,16,0.72)'; cc.lineWidth = 2.5;
  bc.strokeStyle = '#383838'; bc.lineWidth = 2.5;
  [256].forEach(p => {
    cc.beginPath(); cc.moveTo(0, p); cc.lineTo(S, p); cc.moveTo(p, 0); cc.lineTo(p, S); cc.stroke();
    bc.beginPath(); bc.moveTo(0, p); bc.lineTo(S, p); bc.moveTo(p, 0); bc.lineTo(p, S); bc.stroke();
  });
  cc.strokeStyle = 'rgba(145,160,178,0.14)'; cc.lineWidth = 1;
  cc.beginPath(); cc.moveTo(0, 258); cc.lineTo(S, 258); cc.moveTo(258, 0); cc.lineTo(258, S); cc.stroke();

  // Tiny recessed stainless corner hex bolts
  [[20, 20], [236, 20], [276, 20], [492, 20], [20, 236], [236, 236], [276, 236], [492, 236],
   [20, 276], [236, 276], [276, 276], [492, 276], [20, 492], [236, 492], [276, 492], [492, 492]].forEach(([bx, by]) => {
    cc.fillStyle = '#3d4652'; cc.beginPath(); cc.arc(bx, by, 3.2, 0, Math.PI * 2); cc.fill();
    cc.fillStyle = '#0f1217'; cc.beginPath(); cc.arc(bx, by, 1.4, 0, Math.PI * 2); cc.fill();
    bc.fillStyle = '#303030'; bc.beginPath(); bc.arc(bx, by, 3.2, 0, Math.PI * 2); bc.fill();
  });

  return {
    map: makeRepeatTex(cCv, true, rx, ry),
    bumpMap: makeRepeatTex(bCv, false, rx, ry)
  };
}
