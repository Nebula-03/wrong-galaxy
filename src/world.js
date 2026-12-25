// Grounded, serious Chapter 1 landmarks inside Hoag's Object & the Empty Moat.
// Zero neon rings — industrial relays, abandoned hulks, dark pitted ice/rock, and a
// real gravitational-lensing shear anomaly inspired by solar-system-4d!

import { makeRockMaps, buildAlienPlanet } from './textures.js';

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

// Soft procedural volumetric cloud texture for the Nebula Corridor & rising crash smoke
function makeNebTex(rgb) {
  const S = 128, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const ctx = cv.getContext('2d'), g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0.0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.9)`);
  g.addColorStop(0.38, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.42)`);
  g.addColorStop(1.0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; return t;
}

// Glowing Nebula Corridor with rushing small asteroids to dodge with <- / -> arrows!
export function buildNebulaCorridor() {
  const grp = new THREE.Group();
  grp.visible = false;

  const palettes = [[90, 210, 255], [255, 110, 175], [165, 110, 255], [255, 175, 95]];
  const texs = palettes.map(makeNebTex);
  const clouds = [];
  for (let i = 0; i < 34; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: texs[i % texs.length], blending: THREE.AdditiveBlending,
      transparent: true, depthWrite: false, opacity: 0.24 + Math.random() * 0.16, fog: false
    }));
    const side = (i % 2 === 0 ? -1 : 1) * (10 + Math.random() * 58);
    sp.position.set(side, (Math.random() - 0.5) * 44, -25 - Math.random() * 210);
    const s = 26 + Math.random() * 34;
    sp.scale.set(s * 1.25, s * 0.85, 1);
    grp.add(sp);
    clouds.push(sp);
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
  const rockMat = new THREE.MeshStandardMaterial({ map: maps.map, bumpMap: maps.bumpMap, bumpScale: 0.22, color: 0x7c8490, roughness: 0.9, metalness: 0.12 });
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

  // Occasional slow drifting distant space objects (tumbled hull shards / icy rocks)
  const objMat = new THREE.MeshStandardMaterial({ color: 0x6b7c8f, roughness: 0.78, metalness: 0.35, emissive: 0x101c28, emissiveIntensity: 0.3 });
  const spaceObjs = [];
  for (let i = 0; i < 8; i++) {
    const geom = i % 2 === 0 ? new THREE.OctahedronGeometry(1.4 + Math.random() * 1.6, 0) : new THREE.BoxGeometry(2.2, 0.9, 3.8);
    const om = new THREE.Mesh(geom, objMat);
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
    resetBigRock() { bigRockActive = false; bigRockProg = 0; bigRock.visible = false; bigRock.position.set(0, 0.5, -145); },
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
      const cloudSpd = 8 + k * 26;
      const rockSpd = 11 + k * 46;
      const metSpdScale = 0.22 + k * 0.85;
      meteors.material.opacity = 0.2 + k * 0.58;
      const activeRockCount = k < 0.08 ? 8 : (k < 0.45 ? 16 : rocks.length);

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
