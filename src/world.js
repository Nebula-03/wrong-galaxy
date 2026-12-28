// Grounded, serious Chapter 1 landmarks inside Hoag's Object & the Empty Moat.
// Zero neon rings — industrial relays, abandoned hulks, dark pitted ice/rock, and a
// real gravitational-lensing shear anomaly inspired by solar-system-4d!

import { makeRockMaps, makeHullPBRMaps, makeBraidedCableMaps, buildAlienPlanet } from './textures.js?v=19';

function makeParabolicDish(radius = 3.2, depth = 1.1, segs = 28) {
  const pts = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    pts.push(new THREE.Vector2(Math.max(0.08, t * radius), t * t * depth));
  }
  return new THREE.LatheGeometry(pts, segs);
}

function makeSolarWing(w = 6.4, h = 1.8, frameMat, cellMat) {
  const g = new THREE.Group();
  const panel = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, h), cellMat);
  g.add(panel);
  [-h / 2, h / 2].forEach(z => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.14, 0.10), frameMat);
    rail.position.z = z; g.add(rail);
  });
  for (let i = -2; i <= 2; i++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.12, h + 0.10), frameMat);
    rib.position.x = (i / 2) * (w * 0.45); g.add(rib);
  }
  return g;
}

function makeSolarCellTex() {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128;
  const c = cv.getContext('2d');
  c.fillStyle = '#0e2848'; c.fillRect(0, 0, 256, 128);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 8; x++) {
    const shade = 0.85 + ((x * 3 + y * 5) % 4) * 0.08;
    c.fillStyle = `rgb(${Math.round(18 * shade)},${Math.round(62 * shade)},${Math.round(118 * shade)})`;
    c.fillRect(x * 32 + 2, y * 32 + 2, 28, 28);
  }
  c.strokeStyle = 'rgba(135,195,255,0.45)'; c.lineWidth = 1.5;
  for (let x = 0; x <= 256; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 128); c.stroke(); }
  for (let y = 0; y <= 128; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; return t;
}

export function buildBuoy07() {
  const grp = new THREE.Group();
  const hullPBR = makeHullPBRMaps([118, 128, 140], 0.48);
  const cableMaps = makeBraidedCableMaps(6, 1);
  const metal = new THREE.MeshStandardMaterial({
    map: hullPBR.map, normalMap: hullPBR.normalMap, normalScale: new THREE.Vector2(0.7, 0.7),
    roughnessMap: hullPBR.roughnessMap, roughness: 0.62, metalness: 0.76
  });
  const dark = new THREE.MeshStandardMaterial({ color: 0x262e38, roughness: 0.56, metalness: 0.8 });
  const accent = new THREE.MeshStandardMaterial({ color: 0xd4964c, roughness: 0.42, metalness: 0.65 });
  const pipeMat = new THREE.MeshStandardMaterial({ map: cableMaps.map, bumpMap: cableMaps.bumpMap, roughness: 0.6, metalness: 0.35 });
  const cellMat = new THREE.MeshStandardMaterial({ map: makeSolarCellTex(), roughness: 0.25, metalness: 0.75 });

  const coreMast = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 15.5, 8), dark);
  grp.add(coreMast);
  [-5.5, -2.0, 1.5, 5.0].forEach(y => {
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.55, 8), metal);
    collar.position.y = y; grp.add(collar);
    const band = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.08, 6, 16), accent);
    band.rotation.x = Math.PI / 2; band.position.y = y; grp.add(band);
  });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 12.2, 6), metal);
    leg.position.set(Math.cos(a) * 1.05, -0.5, Math.sin(a) * 1.05);
    grp.add(leg);
    if (i % 2 === 0) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 10.5, 8), pipeMat);
      pipe.position.set(Math.cos(a + 0.78) * 0.76, -0.8, Math.sin(a + 0.78) * 0.76);
      grp.add(pipe);
    }
  }
  [-1, 1].forEach(side => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.2, 8), metal);
    arm.rotation.z = Math.PI / 2; arm.position.set(side * 1.85, -0.2, 0);
    const wing = makeSolarWing(5.6, 1.9, dark, cellMat);
    wing.position.set(side * 5.6, -0.2, 0); wing.rotation.x = 0.25;
    grp.add(arm, wing);
  });
  const dishGrp = new THREE.Group();
  dishGrp.position.set(0, 7.6, 0); dishGrp.rotation.x = -0.52;
  const dish = new THREE.Mesh(makeParabolicDish(3.4, 1.15, 32), new THREE.MeshStandardMaterial({
    map: hullPBR.map, normalMap: hullPBR.normalMap, color: 0xc8d2dc, side: THREE.DoubleSide, roughness: 0.45, metalness: 0.65
  }));
  const dishRim = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.09, 8, 32), accent);
  dishRim.rotation.x = Math.PI / 2; dishRim.position.y = 1.15;
  const feedHorn = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.34, 0.75, 12), dark);
  feedHorn.position.set(0, 2.45, 0);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.8, 6), metal);
    strut.position.set(Math.cos(a) * 1.25, 1.55, Math.sin(a) * 1.25);
    strut.lookAt(0, 2.45, 0); strut.rotateX(Math.PI / 2);
    dishGrp.add(strut);
  }
  dishGrp.add(dish, dishRim, feedHorn);
  grp.add(dishGrp);
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xffaa44 });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), beaconMat);
  beacon.position.y = 10.6;
  const strobeTop = makeStrobeSprite('rgba(255,172,72,0.9)', 11);
  strobeTop.position.y = 10.6;
  const beaconBot = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), beaconMat);
  beaconBot.position.y = -7.8;
  grp.add(beacon, strobeTop, beaconBot);
  return {
    grp,
    update(t) {
      grp.rotation.y = t * 0.08;
      const on = Math.sin(t * 2.8) > 0.25;
      beaconMat.color.setHex(on ? 0xffb85c : 0x3b2208);
      strobeTop.material.opacity = on ? 0.92 : 0.16;
      const s = on ? 12.5 : 6.0;
      strobeTop.scale.set(s, s, 1);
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
  const hullPBR = makeHullPBRMaps(isProbe ? [168, 182, 196] : [132, 104, 88], 0.45);
  const rust = new THREE.MeshStandardMaterial({
    map: hullPBR.map, normalMap: hullPBR.normalMap, normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: hullPBR.roughnessMap, roughness: 0.72, metalness: 0.58,
    emissive: isProbe ? 0x0c2026 : 0x160e09, emissiveIntensity: 0.35
  });
  const dark = new THREE.MeshStandardMaterial({
    map: hullPBR.map, normalMap: hullPBR.normalMap, color: 0x2c343e, roughness: 0.65, metalness: 0.68
  });
  const foilMat = new THREE.MeshStandardMaterial({ color: 0xd4a44a, roughness: 0.30, metalness: 0.90 });
  const cellMat = new THREE.MeshStandardMaterial({ map: makeSolarCellTex(), roughness: 0.25, metalness: 0.72 });
  if (isProbe) {
    const busPts = [
      new THREE.Vector2(0.05, -2.6), new THREE.Vector2(1.4, -2.4), new THREE.Vector2(2.3, -1.2),
      new THREE.Vector2(2.3, 1.0), new THREE.Vector2(1.5, 2.1), new THREE.Vector2(0.05, 2.3)
    ];
    const core = new THREE.Mesh(new THREE.LatheGeometry(busPts, 8), rust);
    const thermalRing = new THREE.Mesh(new THREE.CylinderGeometry(2.38, 2.38, 1.4, 8), foilMat);
    const dishGrp = new THREE.Group(); dishGrp.position.set(0, 2.2, -0.4); dishGrp.rotation.x = -0.65;
    const dish = new THREE.Mesh(makeParabolicDish(3.6, 1.25, 28), new THREE.MeshStandardMaterial({ color: 0xd2dce6, side: THREE.DoubleSide, roughness: 0.42, metalness: 0.65 }));
    const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 0.9, 10), dark); horn.position.y = 2.2;
    dishGrp.add(dish, horn);
    const w1 = makeSolarWing(7.4, 2.1, dark, cellMat); w1.position.set(5.8, -0.2, 0); w1.rotation.z = -0.18;
    const w2 = makeSolarWing(4.4, 1.8, dark, cellMat); w2.position.set(-4.3, 0.6, 0.4); w2.rotation.set(0.28, 0.2, 0.42);
    const magBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 9.5, 6), dark);
    magBoom.position.set(0, -5.8, 0);
    grp.add(core, thermalRing, dishGrp, w1, w2, magBoom);
  } else {
    const hull = new THREE.Mesh(new THREE.BoxGeometry(10.8, 4.8, 17.6), rust);
    const spine = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.3, 16.0), dark); spine.position.y = 1.9;
    const nose = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 4.6, 5.2, 8), rust);
    nose.rotation.x = Math.PI / 2; nose.position.set(0, -0.1, -11.0);
    const bridgeWin = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.85, 0.3), new THREE.MeshStandardMaterial({ color: 0x162430, roughness: 0.15, metalness: 0.8 }));
    bridgeWin.position.set(0, 2.2, -7.8);
    for (let r = -2; r <= 2; r++) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(11.4, 5.4, 0.45), dark);
      rib.position.set(0, 0, r * 3.1); grp.add(rib);
    }
    [-1, 1].forEach(side => {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.1, 12.0, 12), dark);
      pod.rotation.x = Math.PI / 2; pod.position.set(side * 6.4, -1.6, 3.2);
      const bell = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 2.2, 2.4, 12, 1, true), foilMat);
      bell.rotation.x = Math.PI / 2; bell.position.set(side * 6.4, -1.6, 10.2);
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 13.5, 8), foilMat);
      pipe.rotation.x = Math.PI / 2; pipe.position.set(side * 5.2, 0.9, 1.5);
      grp.add(pod, bell, pipe);
    });
    const brokenWing = makeSolarWing(7.2, 2.6, dark, cellMat);
    brokenWing.position.set(-7.6, 3.8, -3.5); brokenWing.rotation.set(0.35, 0.48, 0.22);
    grp.add(hull, spine, nose, bridgeWin, brokenWing);
  }
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.65, 10, 8), new THREE.MeshBasicMaterial({ color: isProbe ? 0x62f5c8 : 0xff9455 }));
  led.position.set(0, 4.6, 0);
  const strobe = makeStrobeSprite(isProbe ? 'rgba(98,245,200,0.85)' : 'rgba(255,148,72,0.9)', isProbe ? 18 : 26);
  strobe.position.set(0, 4.6, 0);
  const hullLight = new THREE.PointLight(isProbe ? 0x62f5c8 : 0xff9455, 1.6, 52);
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
  uniform float uFlash;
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

    // Volumetric lightning flashes illuminating the dark cloud walls & ridges during 4100-4350 m!
    vec3 boltGlow = vec3(0.42, 0.56, 1.0) * (1.0 - dust * 0.45) * (0.25 + arc * 1.2 + ridge * 0.9) * uFlash;
    col += boltGlow;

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
    uniforms: { uTime: { value: 0 }, uFade: { value: 0 }, uFlash: { value: 0 } },
    vertexShader: NEB_DOME_VERT, fragmentShader: NEB_DOME_FRAG,
    side: THREE.BackSide, transparent: true, depthWrite: false, fog: false
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(285, 40, 28), domeMat);
  grp.add(dome);

  // Parallax 3D H-II glowing star-nursery clusters flanking the in-galaxy flight path!
  const nurseryGroup = new THREE.Group();
  const nTexA = makeNebTex([192, 62, 138], 2.4, false);
  const nTexB = makeNebTex([66, 148, 255], 5.7, false);
  const nTexC = makeNebTex([118, 66, 224], 8.1, false);
  const nurseries = [];
  for (let i = 0; i < 12; i++) {
    const ng = new THREE.Group();
    const side = (i % 2 === 0 ? -1 : 1) * (36 + (i % 3) * 26);
    ng.position.set(side, (Math.random() - 0.5) * 48, -35 - i * 24);
    const core = new THREE.Sprite(new THREE.SpriteMaterial({
      map: [nTexA, nTexB, nTexC][i % 3], blending: THREE.AdditiveBlending,
      transparent: true, depthWrite: false, opacity: 0.24, fog: false
    }));
    core.scale.set(26 + (i % 3) * 10, 20 + (i % 2) * 8, 1);
    ng.add(core);
    const np = new Float32Array(28 * 3);
    for (let j = 0; j < 28; j++) {
      np[j * 3] = (Math.random() - 0.5) * 16;
      np[j * 3 + 1] = (Math.random() - 0.5) * 12;
      np[j * 3 + 2] = (Math.random() - 0.5) * 16;
    }
    const nGeo = new THREE.BufferGeometry(); nGeo.setAttribute('position', new THREE.BufferAttribute(np, 3));
    ng.add(new THREE.Points(nGeo, new THREE.PointsMaterial({ map: makeStrobeSprite('rgba(255,255,255,1)', 1).material.map, color: i % 2 ? 0xaad8ff : 0xffb8e0, size: 1.5, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })));
    nurseryGroup.add(ng);
    nurseries.push(ng);
  }
  grp.add(nurseryGroup);

  // Distant passing ring-star streams sweeping along both flanks of Hoag's Object!
  const streamCount = 360;
  const streamPos = new Float32Array(streamCount * 3);
  const streamCol = new Float32Array(streamCount * 3);
  for (let i = 0; i < streamCount; i++) {
    const flank = i % 2 === 0 ? -1 : 1;
    streamPos[i * 3] = flank * (44 + Math.random() * 85);
    streamPos[i * 3 + 1] = (Math.random() - 0.5) * 70;
    streamPos[i * 3 + 2] = -20 - Math.random() * 260;
    const warm = Math.random() < 0.25;
    streamCol[i * 3] = warm ? 1.0 : 0.62;
    streamCol[i * 3 + 1] = warm ? 0.82 : 0.80;
    streamCol[i * 3 + 2] = warm ? 0.58 : 1.0;
  }
  const streamGeo = new THREE.BufferGeometry();
  streamGeo.setAttribute('position', new THREE.BufferAttribute(streamPos, 3));
  streamGeo.setAttribute('color', new THREE.BufferAttribute(streamCol, 3));
  const streamPts = new THREE.Points(streamGeo, new THREE.PointsMaterial({
    map: makeStrobeSprite('rgba(255,255,255,1)', 1).material.map, vertexColors: true, size: 2.1, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending, depthWrite: false
  }));
  grp.add(streamPts);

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

  let bigRockActive = false, bigRockProg = 0, domeFlash = 0;

  return {
    grp,
    flashDome(strength = 1.0) { domeFlash = Math.min(1.6, Math.max(domeFlash, strength)); },
    resetBigRock() { bigRockActive = false; bigRockProg = 0; bigRock.visible = false; bigRock.position.set(0, 0.5, -145); domeMat.uniforms.uFade.value = 0; domeFlash = 0; domeMat.uniforms.uFlash.value = 0; },
    triggerBigRock() { if (!bigRockActive) { bigRockActive = true; bigRockProg = 0; bigRock.visible = true; bigRock.position.set(0, 0.5, -145); } },
    bigRockHit() { return bigRockActive && bigRockProg >= 1; },
    update(dt, active, dodgeX, dodgeY = 0, onHit, intensity = 1, rockProgress = null) {
      grp.visible = active;
      if (!active) return;
      domeFlash = Math.max(0, domeFlash - dt * 2.8);
      domeMat.uniforms.uFlash.value = domeFlash;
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

      for (const ng of nurseries) {
        ng.position.z += (cloudSpd * 0.52) * dt;
        ng.rotation.z += dt * 0.08;
        if (ng.position.z > 28) ng.position.z = -260 - Math.random() * 40;
      }
      for (let i = 0; i < streamCount; i++) {
        streamPos[i * 3 + 2] += (cloudSpd * 0.9) * dt;
        if (streamPos[i * 3 + 2] > 24) streamPos[i * 3 + 2] = -255 - Math.random() * 30;
      }
      streamGeo.attributes.position.needsUpdate = true;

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

  // Canonical Chapter II sculpted 3D model of Muque (P2): silver-white bob hair, gothic blue-cross crown,
  // starry black/cobalt cosmic coat & lathed crimson-lined bell skirt, gold buttons, worried anime face!
  const makeCosmicDressTex = () => {
    const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S;
    const c = cv.getContext('2d');
    c.fillStyle = '#070914'; c.fillRect(0, 0, S, S);
    for (let i = 0; i < 20; i++) {
      const x = Math.random() * S, y = Math.random() * S, r = 55 + Math.random() * 105;
      const g = c.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, i % 3 === 0 ? 'rgba(42,92,255,0.28)' : 'rgba(22,48,148,0.24)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 220; i++) {
      const x = Math.random() * S, y = Math.random() * S;
      const big = Math.random() > 0.90;
      const r = big ? 2.4 + Math.random() * 2.0 : 0.7 + Math.random() * 1.1;
      c.fillStyle = Math.random() > 0.3 ? 'rgba(110,185,255,0.95)' : 'rgba(235,245,255,0.95)';
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = 'rgba(18,22,36,0.92)'; c.fillRect(0, S - 36, S, 36);
    c.strokeStyle = 'rgba(92,145,255,0.45)'; c.lineWidth = 2;
    for (let x = 0; x < S; x += 22) { c.beginPath(); c.arc(x + 11, S - 18, 9, 0, Math.PI, true); c.stroke(); }
    const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  };
  const makeWorriedMuqueFace = () => {
    const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S;
    const c = cv.getContext('2d');
    c.fillStyle = '#eee6ea'; c.fillRect(0, 0, S, S);
    const g = c.createRadialGradient(S / 2, S * 0.56, 20, S / 2, S * 0.52, S * 0.55);
    g.addColorStop(0, 'rgba(255,248,252,0.2)'); g.addColorStop(1, 'rgba(165,168,204,0.34)');
    c.fillStyle = g; c.fillRect(0, 0, S, S);
    [-1, 1].forEach(side => {
      const cx = S / 2 + side * 44, cy = 128;
      c.strokeStyle = '#181926'; c.lineWidth = 7; c.lineCap = 'round';
      c.beginPath(); c.moveTo(cx - 26, cy - 4); c.quadraticCurveTo(cx, cy - 22, cx + 26, cy - 4); c.stroke();
      const eg = c.createRadialGradient(cx, cy + 2, 2, cx, cy + 2, 18);
      eg.addColorStop(0, '#d8f6ff'); eg.addColorStop(0.45, '#3b7cff'); eg.addColorStop(1, '#122064');
      c.fillStyle = eg; c.beginPath(); c.ellipse(cx, cy + 2, 18, 14, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(cx - 5, cy - 3, 4.2, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#8b92a8'; c.lineWidth = 3.0;
      c.beginPath(); c.moveTo(cx - side * 24, cy - 30); c.quadraticCurveTo(cx, cy - 26, cx + side * 24, cy - 20); c.stroke();
    });
    const mx = S / 2 - 48, my = 158;
    c.strokeStyle = '#1a1e30'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(mx, my - 8); c.lineTo(mx, my + 8); c.moveTo(mx - 6, my - 2); c.lineTo(mx + 6, my - 2); c.stroke();
    c.fillStyle = 'rgba(130,122,144,0.45)'; c.beginPath(); c.moveTo(S / 2, 152); c.lineTo(S / 2 - 4, 168); c.lineTo(S / 2 + 2, 168); c.fill();
    c.strokeStyle = '#8f5e6e'; c.lineWidth = 2.6;
    c.fillStyle = '#5a2c3c'; c.beginPath(); c.ellipse(S / 2, 195, 11, 5.5, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; return t;
  };

  const p2 = new THREE.Group();
  const dressMat = new THREE.MeshStandardMaterial({ map: makeCosmicDressTex(), roughness: 0.42, metalness: 0.24, side: THREE.DoubleSide });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0x720a18, roughness: 0.72, metalness: 0.08, side: THREE.DoubleSide });
  const gloveMat = new THREE.MeshStandardMaterial({ color: 0x11131d, roughness: 0.54, metalness: 0.24 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xdcb056, roughness: 0.26, metalness: 0.88 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xcab8c0, roughness: 0.85, metalness: 0.0 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0xaab6ce, emissive: 0x243b84, emissiveIntensity: 0.05, roughness: 0.72, metalness: 0.04 });
  const crownMat = new THREE.MeshStandardMaterial({ color: 0x181c2c, roughness: 0.32, metalness: 0.80 });
  const crossBlue = new THREE.MeshBasicMaterial({ color: 0x4ca6ff });

  const makeLeg = (lx) => {
    const lGrp = new THREE.Group(); lGrp.position.set(lx, 1.05, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.088, 0.28, 12), skinMat); thigh.position.y = -0.14;
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 10), gloveMat); knee.position.y = -0.32;
    const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.062, 0.72, 14), gloveMat); boot.position.y = -0.68;
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.24), gloveMat); sole.position.set(0, -1.03, 0.05);
    lGrp.add(thigh, knee, boot, sole);
    return lGrp;
  };
  const legL = makeLeg(-0.15), legR = makeLeg(0.15);

  const skirtPts = [
    new THREE.Vector2(0.20, 0.42), new THREE.Vector2(0.32, 0.20),
    new THREE.Vector2(0.54, -0.05), new THREE.Vector2(0.78, -0.36)
  ];
  const skirtOuter = new THREE.Mesh(new THREE.LatheGeometry(skirtPts, 32), dressMat); skirtOuter.position.y = 1.06;
  const skirtInner = new THREE.Mesh(new THREE.LatheGeometry(skirtPts.map(v => new THREE.Vector2(v.x * 0.96, v.y)), 28), crimsonMat); skirtInner.position.y = 1.04;
  p2.add(legL, legR, skirtOuter, skirtInner);

  const torso = new THREE.Group(); torso.position.set(0, 1.54, 0);
  const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.19, 0.34, 18), gloveMat); waist.position.y = -0.10;
  const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.23, 0.36, 18), dressMat); jacket.position.y = 0.18;
  const trimBot = new THREE.Mesh(new THREE.TorusGeometry(0.238, 0.016, 8, 26), crimsonMat);
  trimBot.rotation.x = Math.PI / 2; trimBot.position.y = 0.02;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.14, 0.14, 14), gloveMat); collar.position.y = 0.39;
  const collarTrim = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.012, 6, 18), crossBlue);
  collarTrim.rotation.x = Math.PI / 2; collarTrim.position.y = 0.43;
  torso.add(waist, jacket, trimBot, collar, collarTrim);
  [-0.095, 0.095].forEach(bx => {
    for (let r = 0; r < 4; r++) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), goldMat);
      btn.position.set(bx, 0.07 + r * 0.082, 0.258);
      torso.add(btn);
    }
  });

  const head = new THREE.Group(); head.position.set(0, 0.62, 0);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.070, 0.082, 0.16, 12), skinMat); neck.position.y = -0.22;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.214, 24, 20), skinMat); skull.scale.set(0.95, 1.04, 0.96);
  const faceShell = new THREE.Mesh(
    new THREE.SphereGeometry(0.219, 22, 18, Math.PI * 0.26, Math.PI * 0.48, Math.PI * 0.24, Math.PI * 0.52),
    new THREE.MeshBasicMaterial({ map: makeWorriedMuqueFace(), transparent: true })
  );
  faceShell.scale.set(0.95, 1.04, 0.96);
  const hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.240, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.50), hairMat);
  hairTop.position.set(0, 0.055, -0.045);
  const hairBack = new THREE.Mesh(new THREE.CylinderGeometry(0.236, 0.282, 0.35, 20, 1, false, Math.PI * 0.62, Math.PI * 0.76), hairMat);
  hairBack.position.set(0, -0.06, -0.02);
  [-1, 1].forEach(side => {
    const lock = new THREE.Mesh(new THREE.CylinderGeometry(0.060, 0.028, 0.36, 10), hairMat);
    lock.position.set(side * 0.198, -0.05, 0.04); lock.rotation.set(0.06, 0, side * 0.08);
    const bang = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.012, 0.15, 8), hairMat);
    bang.position.set(side * 0.095, 0.145, 0.188); bang.rotation.set(0.28, 0, side * 0.25);
    head.add(lock, bang);
  });
  const crownBase = new THREE.Mesh(new THREE.TorusGeometry(0.178, 0.022, 8, 24), crownMat);
  crownBase.rotation.x = Math.PI / 2; crownBase.position.set(0, 0.232, -0.01);
  head.add(crownBase);
  for (let k = 0; k < 5; k++) {
    const a = -0.95 + k * 0.475;
    const px = Math.sin(a) * 0.178, pz = Math.cos(a) * 0.178 - 0.01;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.10, 4), crownMat); spike.position.set(px, 0.278, pz);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.090, 0.015), crossBlue); crossV.position.set(px, 0.352, pz);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.015, 0.015), crossBlue); crossH.position.set(px, 0.364, pz);
    head.add(spike, crossV, crossH);
  }
  const crownGlow = makeStrobeSprite('rgba(64,148,255,0.48)', 0.56); crownGlow.position.set(0, 0.36, 0.04);
  head.add(neck, skull, faceShell, hairTop, hairBack, crownGlow);
  torso.add(head);

  const makeArm = (side) => {
    const aGrp = new THREE.Group(); aGrp.position.set(side * 0.32, 0.28, 0);
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.128, 16, 12), dressMat);
    puff.scale.set(0.95, 1.22, 0.95); puff.position.set(0, -0.06, 0);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.32, 12), dressMat); upper.position.y = -0.22;
    const redCuff = new THREE.Mesh(new THREE.TorusGeometry(0.074, 0.013, 6, 14), crimsonMat);
    redCuff.rotation.x = Math.PI / 2; redCuff.position.y = -0.38;
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.30, 12), gloveMat); forearm.position.y = -0.52;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), gloveMat); hand.position.set(0, -0.68, 0.02);
    aGrp.add(puff, upper, redCuff, forearm, hand);
    return aGrp;
  };
  const armL = makeArm(-1), armR = makeArm(1);
  armR.rotation.x = -0.92;
  const torchShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.42, 8), gloveMat);
  torchShaft.rotation.x = Math.PI / 2; torchShaft.position.set(0, -0.70, 0.14);
  const torchGlow = makeStrobeSprite('rgba(255,186,92,0.88)', 1.25); torchGlow.position.set(0, -0.72, 0.36);
  const torchLight = new THREE.PointLight(0xffb05c, 1.15, 16); torchLight.position.set(0, -0.55, 0.55);
  armR.add(torchShaft, torchGlow, torchLight);
  torso.add(armL, armR);
  const faceRim = new THREE.PointLight(0x6da6f0, 0.68, 10); faceRim.position.set(-0.35, 2.65, 1.35);
  const warmKey = new THREE.PointLight(0xffa452, 0.62, 12); warmKey.position.set(0.55, 2.05, 1.6);
  p2.add(torso, faceRim, warmKey);
  p2.scale.setScalar(1.92);
  p2.position.set(2.2, -3.4, -27);
  grp.add(p2);

  const skidDust = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeNebTex([168, 134, 112], 3.1, false), transparent: true, depthWrite: false, opacity: 0.0
  }));
  skidDust.position.set(0.6, -2.5, -10.5); skidDust.scale.set(5.5, 2.8, 1);
  grp.add(skidDust);

  let walkProg = 0, walkDelay = 0;
  return {
    grp,
    reset() {
      walkProg = 0; walkDelay = 0;
      p2.position.set(2.2, -3.4, -27);
      torso.rotation.set(0, 0, 0);
      head.rotation.set(0, 0, 0);
      skidDust.material.opacity = 0;
    },
    update(dt, t) {
      if (!grp.visible) return;
      flareLight.intensity = 2.8 + Math.sin(t * 14) * 0.8 + Math.cos(t * 23) * 0.4;
      flareSprite.scale.setScalar(6.8 + Math.sin(t * 16) * 0.8);
      for (const sm of smokes) {
        sm.sp.position.y += sm.speed * dt;
        sm.sp.position.x += sm.drift * dt;
        if (sm.sp.position.y > 14) { sm.sp.position.y = -4.2; sm.sp.position.x = (Math.random() - 0.5) * 18; }
      }
      walkDelay += dt;
      if (walkDelay > 1.35) walkProg = Math.min(1, walkProg + dt * 0.34);
      const easeOut = 1 - Math.pow(1 - walkProg, 2.4);
      const z = -27 + easeOut * 17.2; // rushes cleanly to z = -9.8 right above the center dash!
      const sprinting = walkDelay > 1.35 && walkProg < 0.82;
      const skidding = walkProg >= 0.82 && walkProg < 1.0;
      const bob = sprinting ? Math.abs(Math.sin(t * 9.5)) * 0.24 : Math.sin(t * 2.2) * 0.03;
      p2.position.set(2.2 - easeOut * 1.85, -3.4 + easeOut * 0.65 + bob, z);
      const stride = sprinting ? Math.sin(t * 9.5) * 0.62 : (skidding ? 0.38 : 0);
      legL.rotation.x = stride;
      legR.rotation.x = skidding ? -0.45 : -stride;
      const targetLean = sprinting ? 0.26 : (skidding ? -0.20 : 0.09);
      torso.rotation.x += (targetLean - torso.rotation.x) * Math.min(1, dt * 8);
      armL.rotation.x = sprinting ? -stride * 0.85 : (skidding ? -0.42 : -0.18);
      armR.rotation.x = sprinting ? -0.78 + stride * 0.25 : -1.02 + Math.sin(t * 2.6) * 0.04;
      const dustTarget = skidding ? 0.55 : 0.0;
      skidDust.material.opacity += (dustTarget - skidDust.material.opacity) * Math.min(1, dt * 3.5);
      head.rotation.y = Math.sin(t * 1.3) * 0.09 - 0.04;
      head.rotation.x = walkProg >= 0.82 ? -0.08 + Math.sin(t * 1.8) * 0.03 : -0.14;
      head.rotation.z = walkProg >= 0.9 ? 0.06 * Math.sin(t * 0.9) : 0;
    }
  };
}
