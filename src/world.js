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
