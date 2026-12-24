// Procedural detailed 3D spaceships (Pip's nimble Hoag skiff & Korra's rugged M64 twin-boom scout).
// Low polygon count (< 3,500 tris each) for 60 FPS across laptops and desktops.

import { makeHullMaps } from './textures.js';

function matStd(color, rough = 0.35, metal = 0.72, emissive = 0x000000, eInt = 0, maps = null) {
  const opts = { color, roughness: rough, metalness: metal, emissive, emissiveIntensity: eInt };
  if (maps) { opts.map = maps.map; opts.bumpMap = maps.bumpMap; opts.bumpScale = 0.06; }
  return new THREE.MeshStandardMaterial(opts);
}

export function buildPipShip() {
  const root = new THREE.Group();
  const hullMaps = makeHullMaps([216, 232, 248], 0.58);
  const wingMaps = makeHullMaps([36, 128, 192], 0.5);
  const hull = matStd(0xffffff, 0.28, 0.74, 0, 0, hullMaps);
  const trim = matStd(0xffffff, 0.32, 0.66, 0, 0, wingMaps);
  const dark = matStd(0x1a2230, 0.55, 0.6);
  const glass = new THREE.MeshStandardMaterial({
    color: 0x45c8ff, roughness: 0.08, metalness: 0.2,
    transparent: true, opacity: 0.72, emissive: 0x0e4d7a, emissiveIntensity: 0.45
  });

  // Sleek fuselage
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.95, 5.2, 8), hull);
  body.rotation.x = -Math.PI / 2;
  body.scale.set(1.15, 1.0, 0.62);
  root.add(body);

  // Rear engine block
  const tail = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.68, 1.6), dark);
  tail.position.set(0, 0, 2.2);
  root.add(tail);

  // Swept delta wings
  for (const s of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.14, 1.85), trim);
    wing.position.set(s * 1.65, -0.08, 1.35);
    wing.rotation.y = s * -0.45;
    wing.rotation.z = s * -0.08;
    root.add(wing);

    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.58, 1.15), hull);
    tip.position.set(s * 2.75, 0.12, 1.82);
    tip.rotation.z = s * -0.22;
    root.add(tip);

    // Wing nav strobe
    const nav = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 8, 8),
      new THREE.MeshBasicMaterial({ color: s < 0 ? 0xff4d6d : 0x4dffc3 })
    );
    nav.position.set(s * 2.86, 0.36, 1.6);
    root.add(nav);
  }

  // Bubble canopy
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.66, 16, 12), glass);
  canopy.scale.set(0.92, 0.66, 1.85);
  canopy.position.set(0, 0.38, -0.15);
  root.add(canopy);

  // Twin engine nozzles + glowing thrust plumes
  const plumes = [];
  for (const s of [-1, 1]) {
    const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.6, 12), dark);
    noz.rotation.x = Math.PI / 2;
    noz.position.set(s * 0.56, -0.04, 3.0);
    root.add(noz);

    const pGeo = new THREE.ConeGeometry(0.34, 3.0, 12, 1, true);
    pGeo.translate(0, 1.5, 0);
    pGeo.rotateX(Math.PI / 2); // wide glowing base at nozzle, sharp tip trailing +Z!
    const pMat = new THREE.MeshBasicMaterial({
      color: 0x5be2ff, transparent: true, opacity: 0.9,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });
    const plume = new THREE.Mesh(pGeo, pMat);
    plume.position.set(s * 0.56, -0.04, 3.3);
    root.add(plume);
    plumes.push(plume);
  }

  // Shield energy shell (flashes on power routing / storm impact)
  const shieldMat = new THREE.MeshBasicMaterial({
    color: 0x59d2ff, transparent: true, opacity: 0.0,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
  });
  const shield = new THREE.Mesh(new THREE.SphereGeometry(3.2, 20, 14), shieldMat);
  shield.scale.set(1.0, 0.58, 1.28);
  shield.position.set(0, 0, 0.45);
  root.add(shield);

  // Scanner cone projected forward during scans
  const scanGeo = new THREE.ConeGeometry(4.0, 26, 20, 1, true);
  scanGeo.translate(0, -13, 0);
  scanGeo.rotateX(-Math.PI / 2);
  const scanMat = new THREE.MeshBasicMaterial({
    color: 0x62f5c8, transparent: true, opacity: 0.0,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
  });
  const scanCone = new THREE.Mesh(scanGeo, scanMat);
  scanCone.position.set(0, 0, -2.5);
  root.add(scanCone);

  return { root, plumes, shield, shieldMat, scanCone, scanMat };
}

export function buildKorraShip() {
  const root = new THREE.Group();
  const kMaps = makeHullMaps([218, 158, 86], 0.54);
  const armor = matStd(0xffffff, 0.4, 0.64, 0, 0, kMaps);
  const frame = matStd(0x2c241e, 0.58, 0.68);
  const accent = matStd(0xf2e2c8, 0.36, 0.5);
  const glass = new THREE.MeshStandardMaterial({
    color: 0xffb35c, roughness: 0.14, metalness: 0.25,
    transparent: true, opacity: 0.78, emissive: 0x70380a, emissiveIntensity: 0.5
  });

  // Heavy central core
  const core = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.15, 5.0), frame);
  root.add(core);
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.78, 1.8), armor);
  nose.position.set(0, -0.05, -2.9);
  root.add(nose);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.52, 1.25), glass);
  visor.position.set(0, 0.52, -1.6);
  visor.rotation.x = 0.24;
  root.add(visor);

  // Twin armored outrigger booms
  const plumes = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.32, 1.6), accent);
    arm.position.set(s * 1.9, 0.0, 0.6);
    root.add(arm);

    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.76, 5.6, 10), armor);
    pod.rotation.x = Math.PI / 2;
    pod.position.set(s * 2.95, 0.0, 0.9);
    root.add(pod);

    const pGeo = new THREE.ConeGeometry(0.62, 3.8, 12, 1, true);
    pGeo.translate(0, 1.9, 0);
    pGeo.rotateX(Math.PI / 2); // wide glowing base at nozzle, sharp tip trailing +Z!
    const plume = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({
      color: 0xffa64d, transparent: true, opacity: 0.88,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    }));
    plume.position.set(s * 2.95, 0.0, 3.75);
    root.add(plume);
    plumes.push(plume);
  }

  // Beacon light so Korra stays easy to spot in storms
  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xffc66e })
  );
  beacon.position.set(0, 0.95, 0.5);
  root.add(beacon);

  return { root, plumes, beacon };
}
