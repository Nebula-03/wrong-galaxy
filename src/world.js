// Grounded, serious Chapter 1 landmarks inside Hoag's Object & the Empty Moat.
// Zero neon rings — industrial relays, abandoned hulks, dark pitted ice/rock, and a
// real gravitational-lensing shear anomaly inspired by solar-system-4d!

import { makeRockMaps, buildAlienPlanet } from './textures.js?v=18';

export function buildBuoy07() {
  const grp = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x7b8591, roughness: 0.65, metalness: 0.65 });
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 16, 8), metal);
  grp.add(mast);
  for (let i = 0; i < 4; i++) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(8, 0.25, 0.35), metal);
    arm.position.y = -4 + i * 2.6; arm.rotation.y = (i % 2) * Math.PI / 2;
    grp.add(arm);
  }
  const dish = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.2, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xbac4ce, side: THREE.DoubleSide, roughness: 0.5 }));
  dish.position.set(0, 8.2, 0); dish.rotation.x = Math.PI * 0.72;
  grp.add(dish);
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xffaa44 });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.65, 10, 8), beaconMat);
  beacon.position.y = 9.4;
  grp.add(beacon);
  return {
    grp,
    update(t) {
      grp.rotation.y = t * 0.08;
      beaconMat.color.setHex(Math.sin(t * 2.8) > 0.3 ? 0xffb454 : 0x3b2208);
    }
  };
}

function makeStrobeSprite(hexStr, size = 14) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const ctx = cv.getContext('2d'), g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0.0, 'rgba(255,255,255,1)');
  g.addColorStop(0.22, hexStr);
  g.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }));
  s.scale.set(size, size, 1);
  return s;
}

export function buildDerelictWreck(label = 'wreck') {
  const grp = new THREE.Group();
  const isProbe = label === 'probe';
  const rust = new THREE.MeshStandardMaterial({ color: isProbe ? 0xb4c2d0 : 0x8a7060, roughness: 0.72, metalness: 0.45, emissive: isProbe ? 0x10282c : 0x1c120d, emissiveIntensity: 0.45 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x384048, roughness: 0.72, metalness: 0.55 });
  if (isProbe) {
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(2.8, 0), rust);
    const dish = new THREE.Mesh(new THREE.ConeGeometry(3.6, 1.1, 18, 1, true), new THREE.MeshStandardMaterial({ color: 0xd0d8e0, side: THREE.DoubleSide }));
    dish.position.set(0, 2.2, -1.2); dish.rotation.x = -0.9;
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.14, 2.2), new THREE.MeshStandardMaterial({ color: 0x1f4d70, roughness: 0.35, metalness: 0.7 }));
    p1.position.set(6.2, -0.4, 0); p1.rotation.z = -0.22;
    const p2 = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.14, 2.2), dark);
    p2.position.set(-4.8, 0.8, 0.5); p2.rotation.set(0.3, 0.2, 0.45);
    grp.add(core, dish, p1, p2);
  } else {
    const hull = new THREE.Mesh(new THREE.BoxGeometry(11, 5.2, 18), rust);
    const keel = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.2, 15, 8), dark);
    keel.rotation.x = Math.PI / 2; keel.position.set(4.5, -2.5, 2);
    const broken = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 9), dark);
    broken.position.set(-6, 3.5, -4); broken.rotation.set(0.4, 0.5, 0.2);
    grp.add(hull, keel, broken);
  }
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 8), new THREE.MeshBasicMaterial({ color: isProbe ? 0x62f5c8 : 0xff9455 }));
  led.position.set(0, 4.6, 0);
  const strobe = makeStrobeSprite(isProbe ? 'rgba(98,245,200,0.85)' : 'rgba(255,148,72,0.9)', isProbe ? 18 : 26);
  strobe.position.set(0, 4.6, 0);
  const hullLight = new THREE.PointLight(isProbe ? 0x62f5c8 : 0xff9455, 1.4, 48);
  hullLight.position.set(0, 5.5, 4);
  grp.add(led, strobe, hullLight);
  return {
    grp, led,
    update(t) {
      grp.rotation.x = Math.sin(t * 0.14) * 0.18;
      grp.rotation.z = Math.cos(t * 0.11) * 0.22;
      const on = Math.sin(t * 3.4) > -0.15;
      led.visible = on;
      strobe.material.opacity = on ? 0.92 : 0.22;
      const s = isProbe ? (on ? 20 : 10) : (on ? 28 : 13);
      strobe.scale.set(s, s, 1);
    }
  };
}

export function buildIceDustPocket(center, count = 48) {
  const grp = new THREE.Group();
  grp.position.copy(center);
  const maps = makeRockMaps('storm');
  const geo = new THREE.DodecahedronGeometry(1, 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const s = 0.8 + 0.34 * Math.sin(x * 3.7 + y * 2.3) * Math.cos(z * 4.1 - x * 1.9);
    p.setXYZ(i, x * s, y * s, z * s);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ map: maps.map, bumpMap: maps.bumpMap, bumpScale: 0.28, color: 0x687280, roughness: 0.92, metalness: 0.08 });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  const dummy = new THREE.Object3D();
  const rocks = [];
  for (let i = 0; i < count; i++) {
    const rx = (Math.random() - 0.5) * 145;
    const ry = (Math.random() - 0.5) * 75;
    const rz = (Math.random() - 0.5) * 145;
    const s = 2.0 + Math.pow(Math.random(), 2.2) * 8.5;
    rocks.push({ x: center.x + rx, y: center.y + ry, z: center.z + rz, r: s });
    dummy.position.set(rx, ry, rz);
    dummy.rotation.set(Math.random() * 6, Math.random() * 6, 0);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  grp.add(mesh);
  return { grp, rocks };
}

// Gravitational-lensing shear anomaly (inspired by solar-system-4d's Sgr A* shader!)
export function buildMoatAnomaly(radius = 28) {
  const grp = new THREE.Group();
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uTime; varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.2;
        float r = length(p);
        float sh = smoothstep(0.32, 0.36, r);
        float pr = (r - 0.36) / 0.032;
        float photon = exp(-pr * pr) * 1.35;
        float ba = (length(vec2(p.x * 0.92, abs(p.y) - 0.05)) - 0.58) / 0.09;
        float backArch = exp(-ba * ba) * smoothstep(0.0, 0.25, abs(p.y));
        float fb = p.y / (0.042 + 0.02 * abs(p.x));
        float frontBand = exp(-fb * fb) * smoothstep(1.38, 0.32, abs(p.x));
        float swirl = 0.78 + 0.22 * sin(atan(p.y, p.x) * 5.0 + r * 14.0 - uTime * 2.1);
        float doppler = 0.6 + 0.45 * clamp(-p.x, -1.0, 1.0);
        vec3 col = mix(vec3(0.45, 0.68, 1.0), vec3(1.0, 0.88, 0.68), clamp(doppler * 0.75, 0.0, 1.0)) * (frontBand + backArch * 0.72) * swirl + vec3(0.92, 0.96, 1.0) * photon;
        float a = clamp((1.0 - sh) + max(max(col.r, col.g), col.b), 0.0, 1.0);
        if (a < 0.01) discard;
        gl_FragColor = vec4(col * (r < 0.33 ? 0.0 : 1.0), a);
      }`,
    transparent: true, depthWrite: false, fog: false
  });
  const card = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2.6, radius * 2.6), mat);
  grp.add(card);
  return {
    grp,
    update(t, camera) {
      mat.uniforms.uTime.value = t;
      card.quaternion.copy(camera.quaternion);
    }
  };
}

export function buildOrrin4() {
  return buildAlienPlanet('orrin', 92);
}

// Noise helpers for volumetric billowing nebula clouds & dark dust pillars (inspired by nebula_ref.mp4!)
function nHash2(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function nVal2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return (nHash2(xi, yi) * (1 - u) + nHash2(xi + 1, yi) * u) * (1 - v) +
         (nHash2(xi, yi + 1) * (1 - u) + nHash2(xi + 1, yi + 1) * u) * v;
}
function nFbm2(x, y) {
  let s = 0, a = 0.5, f = 1;
  for (let i = 0; i < 4; i++) { s += a * nVal2(x * f, y * f); f *= 2.05; a *= 0.5; }
  return s;
}

// Soft domain-warped billowing nebula / dark dust pillar texture
function makeNebTex(rgb, seed = 0, darkPillar = false) {
  const S = 192, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const ctx = cv.getContext('2d'), img = ctx.createImageData(S, S), d = img.data;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = (x / S) * 2 - 1, v = (y / S) * 2 - 1;
    const fall = Math.max(0, 1 - Math.sqrt(u * u + v * v));
    const q1 = nFbm2(x / S * 3.4 + seed * 3.1, y / S * 3.4 - seed * 1.7);
    const q2 = nFbm2(x / S * 6.8 + q1 * 2.1, y / S * 6.8 - q1 * 1.9);
    const rim = darkPillar ? Math.max(0, 1 - Math.abs(q2 - 0.52) * 5.2) : q2;
    const alpha = Math.pow(fall, darkPillar ? 1.35 : 1.55) * Math.min(1, Math.max(0, (q1 * 0.68 + q2 * 0.32 - (darkPillar ? 0.34 : 0.28)) * 2.45));
    const i = (y * S + x) * 4;
    if (darkPillar) {
      d[i] = Math.min(255, rgb[0] + rim * 145);
      d[i + 1] = Math.min(255, rgb[1] + rim * 78);
      d[i + 2] = Math.min(255, rgb[2] + rim * 195);
    } else {
      d[i] = Math.min(255, rgb[0] * (0.68 + 0.55 * rim));
      d[i + 1] = Math.min(255, rgb[1] * (0.68 + 0.5 * rim));
      d[i + 2] = Math.min(255, rgb[2] * (0.72 + 0.52 * rim));
    }
    d[i + 3] = Math.round(alpha * 255);
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; return t;
}

// Crisp bright pinpoint star with classic 4-point diffraction spikes (exact nebula_ref.mp4 signature!)
function makeSpikeStarTex(rgbStr = 'rgba(205,225,255,1)') {
  const S = 128, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const c = cv.getContext('2d'), h = S / 2;
  const g = c.createRadialGradient(h, h, 0, h, h, h * 0.65);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.12, rgbStr);
  g.addColorStop(0.42, rgbStr.replace(/,1\)$/, ',0.24)'));
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, S, S);
  c.strokeStyle = rgbStr.replace(/,1\)$/, ',0.85)');
  c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(h, 4); c.lineTo(h, S - 4); c.moveTo(4, h); c.lineTo(S - 4, h); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 1.1;
  c.beginPath(); c.moveTo(h, 14); c.lineTo(h, S - 14); c.moveTo(14, h); c.lineTo(S - 14, h); c.stroke();
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; return t;
}

// Pitch-black deep-space starfield with distant twinkling/blinking circular pinpoint stars (zero blue wash!)
export function buildDeepBlinkingStars(count = 2400) {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const sz = new Float32Array(count);
  const base = new Float32Array(count);
  const phase = new Float32Array(count);
  const speed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const r = 4600 + Math.random() * 1800;
    const u = Math.random() * 2 - 1;
    const t = Math.random() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    pos[3 * i] = r * s * Math.cos(t);
    pos[3 * i + 1] = r * u;
    pos[3 * i + 2] = r * s * Math.sin(t);
    const tint = Math.random();
    if (tint < 0.16) { col[3 * i] = 1.0; col[3 * i + 1] = 0.88; col[3 * i + 2] = 0.72; }
    else if (tint < 0.24) { col[3 * i] = 0.84; col[3 * i + 1] = 0.92; col[3 * i + 2] = 1.0; }
    else { col[3 * i] = 0.96; col[3 * i + 1] = 0.96; col[3 * i + 2] = 0.98; }
    sz[i] = Math.random() < 0.08 ? 3.2 + Math.random() * 2.4 : 1.1 + Math.random() * 1.9;
    base[i] = 0.35 + Math.pow(Math.random(), 1.8) * 0.65;
    phase[i] = Math.random() * Math.PI * 2;
    // ~42% of stars blink distinctly from afar; the rest stay gently steady
    speed[i] = Math.random() < 0.42 ? 1.4 + Math.random() * 3.4 : 0.0;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aCol', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
  geo.setAttribute('aBase', new THREE.BufferAttribute(base, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
  geo.setAttribute('aSpeed', new THREE.BufferAttribute(speed, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) } },
    vertexShader: `
      attribute vec3 aCol; attribute float aSize; attribute float aBase; attribute float aPhase; attribute float aSpeed;
      uniform float uTime; uniform float uRatio;
      varying vec3 vCol; varying float vA;
      void main() {
        float blink = aSpeed > 0.0 ? mix(0.22, 1.0, pow(0.5 + 0.5 * sin(uTime * aSpeed + aPhase), 2.2)) : 1.0;
        vCol = aCol;
        vA = aBase * blink;
        gl_PointSize = aSize * uRatio;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying vec3 vCol; varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float glow = smoothstep(0.5, 0.0, d);
        float core = smoothstep(0.18, 0.0, d);
        gl_FragColor = vec4(vCol * (glow * 0.5 + core * 0.85), glow * vA);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  return {
    pts,
    update(t, centerPos) {
      mat.uniforms.uTime.value = t;
      if (centerPos) pts.position.copy(centerPos);
    }
  };
}

// Far-away looming volumetric nebula visible straight ahead inside Hoag's Object (0 -> 3500 m approach!)
export function buildDistantStormNebula() {
  const grp = new THREE.Group();
  const violetTex = makeNebTex([126, 72, 235], 1.2, false);
  const blueTex   = makeNebTex([92, 168, 255], 3.4, false);
  const roseTex   = makeNebTex([224, 72, 152], 5.1, false);
  const goldTex   = makeNebTex([248, 184, 108], 7.3, false);
  const pillarTex = makeNebTex([8, 4, 16], 2.7, true);
  const texs = [violetTex, blueTex, roseTex, goldTex];

  // Layered subtle luminous emission glow mass (moody, not blown-out white!)
  for (let i = 0; i < 16; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: texs[i % texs.length], blending: THREE.AdditiveBlending,
      transparent: true, depthWrite: false, opacity: 0.08 + (i % 3) * 0.028, fog: false
    }));
    const ang = (i / 20) * Math.PI * 2;
    const rad = i < 4 ? 40 + i * 28 : 130 + (i % 5) * 78;
    sp.position.set(Math.cos(ang) * rad * 1.4, Math.sin(ang) * rad * 0.65, -i * 10);
    const sz = i < 4 ? 480 : 340 + (i % 4) * 110;
    sp.scale.set(sz * 1.35, sz * 0.9, 1);
    sp.material.rotation = (i * 0.9) % (Math.PI * 2);
    grp.add(sp);
  }
  // Dramatic opaque dark billowing dust pillars silhouetted across the glowing nebula core
  for (let i = 0; i < 8; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: pillarTex, transparent: true, depthWrite: false, opacity: 0.62, fog: false
    }));
    sp.position.set((i - 3.5) * 115, ((i % 2) ? 1 : -1) * 58, 35 + i * 6);
    sp.scale.set(290 + (i % 3) * 80, 210 + (i % 2) * 75, 1);
    sp.material.rotation = i * 1.1;
    grp.add(sp);
  }
  // Classic 4-point diffraction spike stars shining inside the distant nebula
  const sBlue = makeSpikeStarTex('rgba(162,210,255,1)');
  const sGold = makeSpikeStarTex('rgba(255,212,138,1)');
  const sRose = makeSpikeStarTex('rgba(255,152,225,1)');
  const sArr = [sBlue, sGold, sRose];
  const spikes = [];
  for (let i = 0; i < 12; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: sArr[i % 3], blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false
    }));
    sp.position.set((Math.random() - 0.5) * 780, (Math.random() - 0.5) * 340, 60 + Math.random() * 80);
    const base = 75 + Math.random() * 90;
    sp.scale.set(base, base, 1);
    grp.add(sp);
    spikes.push({ sp, base, ph: Math.random() * 6.28 });
  }
  return {
    grp,
    update(t) {
      if (!grp.visible) return;
      grp.rotation.z = Math.sin(t * 0.04) * 0.06;
      for (const s of spikes) {
        const k = s.base * (0.88 + 0.16 * Math.sin(t * 1.8 + s.ph));
        s.sp.scale.set(k, k, 1);
      }
    }
  };
}

// 360° Volumetric Nebula Sky Dome shader (matches nebula_ref.mp4: deep indigo void,
// violet/magenta/electric-blue clouds, warm golden shockwave ridges & dark opaque dust pillars!)
const NEB_DOME_VERT = `varying vec3 vDir; void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const NEB_DOME_FRAG = `
  uniform float uTime;
  uniform float uFade;
  varying vec3 vDir;
  float h3(vec3 p) { p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float vn3(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z
    );
  }
  float fbm(vec3 p) {
    float s = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { s += a * vn3(p); p *= 2.07; a *= 0.5; }
    return s;
  }
  void main() {
    vec3 d = normalize(vDir);
    vec3 p = d * 2.6 + vec3(0.0, 0.0, uTime * 0.035);
    float q = fbm(p);
    float r = fbm(p + vec3(q * 1.9, -q * 1.5, q * 1.2) + vec3(1.7, 9.2, 4.3));
    float fil = fbm(p * 2.2 + vec3(r * 1.4, -r * 1.1, uTime * 0.025));

    // Sweeping luminous ionization arc across the forward dome (signature curve from video!)
    float arcDist = abs(length(d.xy - vec2(0.18, -0.06)) - 0.58 + (q - 0.5) * 0.24);
    float arc = exp(-arcDist * arcDist * 18.0);
    float ridge = smoothstep(0.46, 0.66, fil) * smoothstep(0.84, 0.62, fil);

    vec3 deepVoid = vec3(0.0, 0.0, 0.0);
    vec3 violet   = vec3(0.09, 0.035, 0.22);
    vec3 elecBlue = vec3(0.07, 0.16, 0.36);
    vec3 magenta  = vec3(0.24, 0.045, 0.16);
    vec3 amber    = vec3(0.32, 0.18, 0.07);

    vec3 col = deepVoid;
    col += violet   * smoothstep(0.42, 0.88, q) * 0.42;
    col += magenta  * smoothstep(0.54, 0.92, r) * 0.34;
    col += elecBlue * (arc * 0.28 + smoothstep(0.66, 0.96, fil) * 0.22);
    col += amber    * ridge * (0.12 + arc * 0.28);

    // Rich dark opaque billowing dust pillars silhouetted right in front of the glowing clouds!
    float dust = smoothstep(0.44, 0.72, fbm(p * 1.65 + vec3(3.1, -2.4, 5.2) + q * 0.8));
    col = mix(col, vec3(0.0, 0.0, 0.0), dust * 0.94);

    // Stronger highlight compression so space stays deep, realistic & velvety (never bright pastel white!)
    col = col / (1.0 + col * 1.25);

    // Tiny, sparse, crisp circular pinpoint stars (zero chunky square confetti!)
    vec3 sc = d * 240.0;
    vec3 ci = floor(sc);
    vec3 cf = fract(sc) - 0.5;
    float rnd = h3(ci);
    float sd = length(cf - (vec3(h3(ci + 7.1), h3(ci + 13.7), h3(ci + 29.3)) - 0.5) * 0.5);
    float starMask = smoothstep(0.992, 0.999, rnd);
    float starGlow = pow(smoothstep(0.11, 0.0, sd), 2.2) * starMask;
    col += mix(vec3(0.75, 0.86, 1.0), vec3(1.0, 0.84, 0.66), h3(ci + 3.7)) * starGlow * 0.92 * (1.0 - dust * 0.85);

    gl_FragColor = vec4(col, uFade);
  }`;

// Glowing Volumetric Nebula Corridor with dark dust pillars, 4-point spike stars & dodgeable asteroids!
export function buildNebulaCorridor() {
  const grp = new THREE.Group();
  grp.visible = false;

  // Full 360° volumetric nebula sky dome enveloping the cockpit inside the storm
  const domeMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uFade: { value: 0 } },
    vertexShader: NEB_DOME_VERT, fragmentShader: NEB_DOME_FRAG,
    side: THREE.BackSide, transparent: true, depthWrite: false, fog: false
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(285, 40, 28), domeMat);
  grp.add(dome);

  const palettes = [[72, 42, 148], [56, 108, 178], [148, 42, 102], [178, 118, 56]];
  const texs = palettes.map((c, idx) => makeNebTex(c, idx * 2.1 + 1, false));
  const darkPillarTex = makeNebTex([6, 3, 12], 4.2, true);

  const clouds = [];
  for (let i = 0; i < 30; i++) {
    const isDark = i % 3 === 0;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: isDark ? darkPillarTex : texs[i % texs.length],
      blending: isDark ? THREE.NormalBlending : THREE.AdditiveBlending,
      transparent: true, depthWrite: false, opacity: isDark ? 0.84 : 0.03 + Math.random() * 0.03, fog: false
    }));
    const side = (i % 2 === 0 ? -1 : 1) * (10 + Math.random() * 58);
    sp.position.set(side, (Math.random() - 0.5) * 44, -25 - Math.random() * 210);
    const s = 30 + Math.random() * 36;
    sp.scale.set(s * 1.35, s * 0.9, 1);
    sp.material.rotation = Math.random() * Math.PI * 2;
    grp.add(sp);
    clouds.push(sp);
  }

  // Crisp glowing 4-point diffraction spike stars drifting past inside the nebula
  const spkTexs = [
    makeSpikeStarTex('rgba(162,212,255,1)'),
    makeSpikeStarTex('rgba(255,208,132,1)'),
    makeSpikeStarTex('rgba(235,148,255,1)')
  ];
  const spkStars = [];
  for (let i = 0; i < 14; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: spkTexs[i % 3], blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.52, fog: false
    }));
    sp.position.set((Math.random() - 0.5) * 110, (Math.random() - 0.5) * 55, -25 - Math.random() * 210);
    const sz = 4.5 + Math.random() * 6.5;
    sp.scale.set(sz, sz, 1);
    grp.add(sp);
    spkStars.push(sp);
  }

  // Rushing small dodgeable asteroids flying past the canopy!
  const maps = makeRockMaps('storm');
  const rockGeo = new THREE.DodecahedronGeometry(1, 1);
  const p = rockGeo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 0.82 + 0.3 * Math.sin(x * 4 + y * 2) * Math.cos(z * 3.5);
    p.setXYZ(i, x * k, y * k, z * k);
  }
  rockGeo.computeVertexNormals();
  const rockMat = new THREE.MeshStandardMaterial({ map: maps.map, bumpMap: maps.bumpMap, bumpScale: 0.24, color: 0x525864, roughness: 0.92, metalness: 0.12 });
  const count = 26;
  const rocks = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(rockGeo, rockMat);
    const s = 1.15 + Math.random() * 2.2;
    m.scale.setScalar(s);
    m.position.set((Math.random() - 0.5) * 48, (Math.random() - 0.5) * 20, -45 - Math.random() * 200);
    grp.add(m);
    rocks.push({ m, r: s, rx: (Math.random() - 0.5) * 1.6, ry: (Math.random() - 0.5) * 1.6, hitCd: 0 });
  }

  // Fast glowing meteor shower streaks zipping across the nebula clouds!
  const metCount = 44;
  const metPos = new Float32Array(metCount * 6);
  const metData = [];
  for (let i = 0; i < metCount; i++) {
    metData.push({
      x: (Math.random() - 0.5) * 120,
      y: (Math.random() - 0.5) * 60,
      z: -25 - Math.random() * 220,
      len: 10 + Math.random() * 14,
      spd: 95 + Math.random() * 75
    });
  }
  const metGeo = new THREE.BufferGeometry();
  metGeo.setAttribute('position', new THREE.BufferAttribute(metPos, 3));
  const meteors = new THREE.LineSegments(metGeo, new THREE.LineBasicMaterial({
    color: 0xffd7a8, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false
  }));
  grp.add(meteors);

  // Occasional dark weathered rocky / metallic debris shards drifting past (no bright flat white shapes!)
  const objMat = new THREE.MeshStandardMaterial({ map: maps.map, bumpMap: maps.bumpMap, bumpScale: 0.28, color: 0x353944, roughness: 0.92, metalness: 0.28 });
  const spaceObjs = [];
  for (let i = 0; i < 8; i++) {
    const geom = rockGeo;
    const om = new THREE.Mesh(geom, objMat);
    const sx = 1.0 + Math.random() * 1.4;
    om.scale.set(sx * (i % 2 === 0 ? 1.5 : 0.8), sx * 0.65, sx * 1.15);
    const side = (i % 2 === 0 ? -1 : 1) * (14 + Math.random() * 26);
    om.position.set(side, (Math.random() - 0.5) * 18, -55 - i * 26);
    grp.add(om);
    spaceObjs.push({ m: om, rx: (Math.random() - 0.5) * 0.35, ry: (Math.random() - 0.5) * 0.35 });
  }

  // Massive final boulder triggered at 4350 m -> slams windshield at 4400 m -> crash into P2's planet!
  const bigRockGeo = new THREE.DodecahedronGeometry(1, 2);
  const bp = bigRockGeo.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i);
    const k = 0.8 + 0.34 * Math.sin(x * 3.1 + y * 2.7) * Math.cos(z * 2.9);
    bp.setXYZ(i, x * k, y * k, z * k);
  }
  bigRockGeo.computeVertexNormals();
  const bigRock = new THREE.Mesh(
    bigRockGeo,
    new THREE.MeshStandardMaterial({ map: maps.map, bumpMap: maps.bumpMap, bumpScale: 0.45, color: 0x8b827c, roughness: 0.88, metalness: 0.14, emissive: 0x24140e, emissiveIntensity: 0.35 })
  );
  bigRock.scale.set(9.5, 8.2, 9.5);
  bigRock.position.set(0, 0.5, -145);
  bigRock.visible = false;
  grp.add(bigRock);

  let bigRockActive = false, bigRockProg = 0;

  return {
    grp,
    resetBigRock() { bigRockActive = false; bigRockProg = 0; bigRock.visible = false; bigRock.position.set(0, 0.5, -145); domeMat.uniforms.uFade.value = 0; },
    triggerBigRock() { if (!bigRockActive) { bigRockActive = true; bigRockProg = 0; bigRock.visible = true; bigRock.position.set(0, 0.5, -145); } },
    bigRockHit() { return bigRockActive && bigRockProg >= 1; },
    update(dt, active, dodgeX, dodgeY = 0, onHit, intensity = 1, rockProgress = null) {
      grp.visible = active;
      if (!active) return;
      if (bigRockActive) {
        bigRockProg = rockProgress !== null ? Math.max(0, Math.min(1, rockProgress)) : Math.min(1, bigRockProg + dt * 0.68);
        bigRock.position.set(dodgeX * 0.72, dodgeY * 0.72 + (1 - bigRockProg) * 0.8, -145 + bigRockProg * 141);
        bigRock.rotation.x += dt * 1.4;
        bigRock.rotation.y += dt * 1.1;
      }
      const k = Math.max(0, Math.min(1, intensity));
      domeMat.uniforms.uTime.value += dt * (0.65 + k * 2.1);
      domeMat.uniforms.uFade.value = Math.min(0.72, domeMat.uniforms.uFade.value + dt * 0.40);
      const cloudSpd = 8 + k * 26;
      const rockSpd = 11 + k * 46;
      const metSpdScale = 0.22 + k * 0.85;
      meteors.material.opacity = 0.2 + k * 0.58;
      const activeRockCount = k < 0.08 ? 8 : (k < 0.45 ? 16 : rocks.length);

      for (const ss of spkStars) {
        ss.position.z += (cloudSpd * 0.75) * dt;
        if (ss.position.z > 20) {
          ss.position.z = -215 - Math.random() * 35;
          ss.position.x = (Math.random() - 0.5) * 110 + dodgeX * 0.2;
          ss.position.y = (Math.random() - 0.5) * 55 + dodgeY * 0.2;
        }
      }

      for (const sp of clouds) {
        sp.position.z += cloudSpd * dt;
        if (sp.position.z > 20) {
          sp.position.z = -210 - Math.random() * 35;
          sp.position.x = (Math.random() < 0.5 ? -1 : 1) * (10 + Math.random() * 58) + dodgeX * 0.15;
        }
      }
      for (const so of spaceObjs) {
        so.m.position.z += (9 + k * 18) * dt;
        so.m.rotation.x += so.rx * dt;
        so.m.rotation.y += so.ry * dt;
        if (so.m.position.z > 18) {
          so.m.position.z = -210 - Math.random() * 35;
          so.m.position.x = (Math.random() < 0.5 ? -1 : 1) * (14 + Math.random() * 28);
          so.m.position.y = (Math.random() - 0.5) * 18;
        }
      }
      // Update meteor streaks (calm gentle glide -> intense storm streaks!)
      for (let i = 0; i < metCount; i++) {
        const md = metData[i];
        md.z += md.spd * metSpdScale * dt;
        md.y -= md.spd * metSpdScale * 0.12 * dt;
        if (md.z > 20) {
          md.z = -220 - Math.random() * 40;
          md.x = (Math.random() - 0.5) * 120 + dodgeX * 0.3;
          md.y = 20 + (Math.random() - 0.5) * 45;
        }
        const idx = i * 6;
        metPos[idx] = md.x; metPos[idx + 1] = md.y; metPos[idx + 2] = md.z;
        metPos[idx + 3] = md.x - 1.2; metPos[idx + 4] = md.y + 1.8; metPos[idx + 5] = md.z - md.len * (0.45 + k * 0.65);
      }
      metGeo.attributes.position.needsUpdate = true;
      for (let i = 0; i < rocks.length; i++) {
        const rk = rocks[i];
        rk.m.visible = i < activeRockCount;
        if (!rk.m.visible) continue;
        rk.m.position.z += rockSpd * dt;
        rk.m.rotation.x += rk.rx * (0.35 + k * 0.75) * dt;
        rk.m.rotation.y += rk.ry * (0.35 + k * 0.75) * dt;
        if (rk.hitCd > 0) rk.hitCd -= dt;
        // Local 4-way collision check against player's canopy lane (dodgeX, dodgeY)
        if (k > 0.05 && rk.hitCd <= 0 && Math.abs(rk.m.position.z) < 3.6 && Math.abs(rk.m.position.x - dodgeX) < rk.r + 2.2 && Math.abs(rk.m.position.y - dodgeY) < rk.r + 2.4) {
          rk.hitCd = 1.2;
          rk.m.position.z = -205 - Math.random() * 40;
          if (onHit) onHit();
        }
        if (rk.m.position.z > 14) {
          rk.m.position.z = -210 - Math.random() * 35;
          rk.m.position.x = k < 0.08
            ? (Math.random() < 0.5 ? -1 : 1) * (12 + Math.random() * 24)
            : dodgeX + (Math.random() - 0.5) * 44;
          rk.m.position.y = dodgeY + (Math.random() - 0.5) * 20;
        }
      }
    }
  };
}

// Cinematic 3D Crash-Landing Scene on P2's Scorched Ember Planet (seen behind the cracked canopy!)
export function buildCrashLandingScene() {
  const grp = new THREE.Group();
  grp.visible = false;

  // Scorched dark rocky planetary ground
  const gMaps = makeRockMaps('rust');
  const groundGeo = new THREE.PlaneGeometry(340, 340, 40, 40);
  const gp = groundGeo.attributes.position;
  for (let i = 0; i < gp.count; i++) {
    const x = gp.getX(i), y = gp.getY(i);
    const bump = Math.sin(x * 0.08) * Math.cos(y * 0.07) * 2.8 + Math.sin(x * 0.22 + y * 0.17) * 0.8;
    gp.setZ(i, bump + Math.max(0, (Math.abs(x) - 22) * 0.09));
  }
  groundGeo.computeVertexNormals();
  const ground = new THREE.Mesh(groundGeo, new THREE.MeshStandardMaterial({
    map: gMaps.map, bumpMap: gMaps.bumpMap, bumpScale: 0.45, color: 0x3b2c25, roughness: 0.96, metalness: 0.06
  }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -5.2, -90);
  grp.add(ground);

  // Scattered jagged boulders framing the ridge
  const bGeo = new THREE.DodecahedronGeometry(1, 1);
  const bMat = new THREE.MeshStandardMaterial({ map: gMaps.map, bumpMap: gMaps.bumpMap, color: 0x332620, roughness: 0.95 });
  for (let i = 0; i < 20; i++) {
    const b = new THREE.Mesh(bGeo, bMat);
    const s = 1.6 + Math.random() * 4.5;
    b.scale.set(s * 1.2, s * 0.72, s);
    b.position.set((i % 2 === 0 ? -1 : 1) * (10 + Math.random() * 45), -4.2, -16 - Math.random() * 90);
    b.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    grp.add(b);
  }

  // Sputtering glowing amber emergency flare resting on the ground ahead
  const flareLight = new THREE.PointLight(0xff8c38, 3.8, 52);
  flareLight.position.set(-4.2, -3.5, -18);
  const flareSprite = makeStrobeSprite('rgba(255,148,58,0.95)', 7.5);
  flareSprite.position.set(-4.2, -3.8, -18);
  grp.add(flareLight, flareSprite);

  // Rising soft drifting smoke plumes curling past the canopy
  const smokeTex = makeNebTex([125, 118, 128]);
  const smokes = [];
  for (let i = 0; i < 14; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: smokeTex, transparent: true, depthWrite: false, opacity: 0.16 + Math.random() * 0.14
    }));
    sp.position.set((Math.random() - 0.5) * 18, -3.5 + i * 1.1, -13 - Math.random() * 14);
    const s = 5 + Math.random() * 6; sp.scale.set(s, s * 0.85, 1);
    grp.add(sp);
    smokes.push({ sp, speed: 1.4 + Math.random() * 1.2, drift: (Math.random() - 0.5) * 1.1 });
  }

  // Real 3D Figure of P2 stepping clearly through the smoke right up to your windshield!
  const p2 = new THREE.Group();
  const suitMat = new THREE.MeshStandardMaterial({ color: 0x45352d, roughness: 0.72, metalness: 0.28, emissive: 0x1a100b, emissiveIntensity: 0.55 });
  const trimMat = new THREE.MeshBasicMaterial({ color: 0xffb866 });
  const visorMat = new THREE.MeshBasicMaterial({ color: 0xffd28a });
  const torso = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.0, 0.8), suitMat);
  torso.position.y = 2.65;
  const chestStrip = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.08), trimMat);
  chestStrip.position.set(0, 2.95, 0.42);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.60, 16, 12), suitMat);
  head.position.y = 4.2;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.28, 0.28), visorMat);
  visor.position.set(0, 4.22, 0.48);
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.44, 1.75, 0.5), suitMat); legL.position.set(-0.38, 0.88, 0);
  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.44, 1.75, 0.5), suitMat); legR.position.set(0.38, 0.88, 0);
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.55, 0.38), suitMat); armL.position.set(-0.96, 2.6, 0); armL.rotation.z = 0.14;
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.55, 0.38), suitMat); armR.position.set(0.96, 2.8, 0.38); armR.rotation.x = -0.88;
  const torchGlow = makeStrobeSprite('rgba(255,198,108,0.95)', 4.2);
  torchGlow.position.set(0.96, 3.3, 1.0);
  const torchLight = new THREE.PointLight(0xffb866, 3.8, 30);
  torchLight.position.set(0.96, 3.4, 1.5);
  const rimLight = new THREE.PointLight(0xffa452, 2.2, 18);
  rimLight.position.set(-0.6, 4.4, 1.8);
  p2.add(torso, chestStrip, head, visor, legL, legR, armL, armR, torchGlow, torchLight, rimLight);
  p2.scale.setScalar(1.22);
  p2.position.set(2.0, -3.0, -28);
  grp.add(p2);

  let walkProg = 0, walkDelay = 0;
  return {
    grp,
    reset() { walkProg = 0; walkDelay = 0; p2.position.set(2.0, -3.0, -28); },
    update(dt, t) {
      if (!grp.visible) return;
      // Sputtering flare flicker
      flareLight.intensity = 2.8 + Math.sin(t * 14) * 0.8 + Math.cos(t * 23) * 0.4;
      flareSprite.scale.setScalar(6.8 + Math.sin(t * 16) * 0.8);
      // Drifting smoke plumes
      for (const sm of smokes) {
        sm.sp.position.y += sm.speed * dt;
        sm.sp.position.x += sm.drift * dt;
        if (sm.sp.position.y > 14) {
          sm.sp.position.y = -4.2;
          sm.sp.position.x = (Math.random() - 0.5) * 18;
        }
      }
      // Pause briefly while Kael's eyes are shut, then rush clearly up right in front of the cracked glass!
      walkDelay += dt;
      if (walkDelay > 1.4) {
        walkProg = Math.min(1, walkProg + dt * 0.24);
      }
      const z = -28 + walkProg * 18.2; // rushes cleanly to z = -9.8 right above the center dash!
      const bob = walkProg < 1 && walkDelay > 1.4 ? Math.abs(Math.sin(t * 6.2)) * 0.2 : 0;
      p2.position.set(2.0 - walkProg * 1.45, -3.0 + walkProg * 0.9 + bob, z);
      const stride = walkProg < 1 && walkDelay > 1.4 ? Math.sin(t * 6.2) * 0.46 : 0;
      legL.rotation.x = stride;
      legR.rotation.x = -stride;
      armL.rotation.x = -stride * 0.7;
    }
  };
}
