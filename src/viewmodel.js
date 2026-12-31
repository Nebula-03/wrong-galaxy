// First-Person Foreground Viewmodel Rig (100% procedural Three.js r128)
// Attach directly to camera so equipped tools (Scout Rifle, Violet Vial, Aux Energy Cell, Hull Patch)
// are visibly held in the player's foreground with inertial walk sway, look lag, sprint cant & recoil!

function makeMuzzleSprite() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const ctx = cv.getContext('2d'), g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0.0, 'rgba(255,255,255,1)');
  g.addColorStop(0.28, 'rgba(98,245,220,0.9)');
  g.addColorStop(0.65, 'rgba(52,180,255,0.28)');
  g.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(cv);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({
    map: t, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false
  }));
  s.scale.set(0.28, 0.28, 1);
  return s;
}

export function buildViewmodelRig() {
  const root = new THREE.Group();
  root.position.set(0, 0, 0);

  // Subtle dedicated key light so foreground tools stay readable in dark corridors & space!
  const vmKey = new THREE.PointLight(0x88bae0, 0.28, 2.2);
  vmKey.position.set(0.25, 0.25, -0.15);
  root.add(vmKey);

  const matteDark = new THREE.MeshStandardMaterial({ color: 0x0f1318, roughness: 0.48, metalness: 0.62 });
  const brushedMat = new THREE.MeshStandardMaterial({ color: 0x4d5764, roughness: 0.34, metalness: 0.80 });
  const gripMat = new THREE.MeshStandardMaterial({ color: 0x0b0d11, roughness: 0.86, metalness: 0.14 });
  const cyanGlow = new THREE.MeshBasicMaterial({ color: 0x3ed4be });
  const amberGlow = new THREE.MeshBasicMaterial({ color: 0xffb469 });

  // ---------- 1. Plasma-Pulse Scout Rifle ----------
  const rifle = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.095, 0.38), matteDark);
  body.position.set(0, 0, -0.06);
  const shroud = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.064, 0.24), matteDark);
  shroud.position.set(0, 0.015, -0.34);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.017, 0.32, 10), brushedMat);
  barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.018, -0.44);
  const muzzleBrake = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.048, 0.055), brushedMat);
  muzzleBrake.position.set(0, 0.018, -0.58);
  // Glowing cyan plasma capacitor pack (blooms crisply!)
  const cellPack = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.088, 0.095), matteDark);
  cellPack.position.set(0, -0.068, -0.10); cellPack.rotation.x = 0.18;
  const cellStripL = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.056, 0.056), cyanGlow);
  cellStripL.position.set(-0.025, -0.068, -0.10); cellStripL.rotation.x = 0.18;
  const cellStripR = cellStripL.clone(); cellStripR.position.x = 0.025;
  // Holo-optic rail sight
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.018, 0.16), brushedMat);
  rail.position.set(0, 0.056, -0.08);
  const opticFrame = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.036, 0.046), matteDark);
  opticFrame.position.set(0, 0.082, -0.07);
  const opticDot = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 8, 8), cyanGlow);
  opticDot.position.set(0, 0.084, -0.07);
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.11, 0.052), gripMat);
  grip.position.set(0, -0.085, 0.07); grip.rotation.x = 0.34;
  // Muzzle flash sprite + brief light
  const muzzleSp = makeMuzzleSprite();
  muzzleSp.position.set(0, 0.02, -0.64);
  muzzleSp.visible = false;
  const muzzleLight = new THREE.PointLight(0x7afce8, 0, 5.5);
  muzzleLight.position.set(0, 0.04, -0.64);
  rifle.add(body, shroud, barrel, muzzleBrake, cellPack, cellStripL, cellStripR, rail, opticFrame, opticDot, grip, muzzleSp, muzzleLight);
  rifle.visible = false;

  // ---------- 2. Glowing Violet Recovery Vial (Act I!) ----------
  const vial = new THREE.Group();
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.034, 0.040, 0.115, 16),
    new THREE.MeshStandardMaterial({ color: 0xd9b8ff, transparent: true, opacity: 0.42, roughness: 0.12, metalness: 0.18 })
  );
  const liquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.034, 0.082, 14),
    new THREE.MeshBasicMaterial({ color: 0xbf6aff })
  );
  liquid.position.y = -0.01;
  const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.026, 12), new THREE.MeshStandardMaterial({ color: 0x453258, roughness: 0.5, metalness: 0.6 }));
  cork.position.y = 0.068;
  const vLight = new THREE.PointLight(0xb258ff, 0, 1.8);
  vial.add(glass, liquid, cork, vLight);
  vial.visible = false;

  // ---------- 3. Aux D-He³ Energy Cell (carried from Bay 02 -> Reactor!) ----------
  const cell = new THREE.Group();
  const cCore = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.18, 14), new THREE.MeshBasicMaterial({ color: 0x52f2d8 }));
  const cCapT = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.032, 14), brushedMat); cCapT.position.y = 0.095;
  const cCapB = cCapT.clone(); cCapB.position.y = -0.095;
  const cRib = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.022, 14), matteDark);
  const cLed = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.012, 0.018), amberGlow); cLed.position.set(0, 0.095, 0.044);
  const cLight = new THREE.PointLight(0x52f2d8, 0, 1.8);
  cell.add(cCore, cCapT, cCapB, cRib, cLed, cLight);
  cell.rotation.set(0.18, -0.22, -0.14);
  cell.visible = false;

  // ---------- 4. Hull Patch Repair Kit ----------
  const patch = new THREE.Group();
  const pCase = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.095, 0.055), matteDark);
  const pTrim = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.016, 0.062), brushedMat); pTrim.position.y = 0.048;
  const pStrip = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.018, 0.008), amberGlow); pStrip.position.set(0, 0, 0.029);
  const pStripV = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.056, 0.008), amberGlow); pStripV.position.set(0, 0, 0.029);
  patch.add(pCase, pTrim, pStrip, pStripV);
  patch.visible = false;

  root.add(rifle, vial, cell, patch);

  let activeTool = 'none';
  let drawProg = 0;
  let drinkAnimT = 0;
  let recoil = 0;
  let flashT = 0;
  let swayX = 0, swayY = 0, aimBlend = 0;

  const baseOffsets = {
    rifle: { x: 0.24, y: -0.20, z: -0.36, rx: 0.0, ry: 0.03, rz: 0.0 },
    vial:  { x: 0.22, y: -0.17, z: -0.44, rx: -0.12, ry: 0.0, rz: 0.16 },
    cell:  { x: 0.24, y: -0.21, z: -0.42, rx: 0.12, ry: -0.22, rz: -0.16 },
    patch: { x: 0.23, y: -0.20, z: -0.42, rx: -0.15, ry: -0.35, rz: 0.08 }
  };

  return {
    root,
    getTool: () => activeTool,
    setTool(name = 'none') {
      if (name === activeTool) return;
      activeTool = name;
      drawProg = 0;
      if (name === 'vial') drinkAnimT = 0;
      rifle.visible = name === 'rifle';
      vial.visible = name === 'vial';
      cell.visible = name === 'cell';
      patch.visible = name === 'patch';
      vLight.intensity = name === 'vial' ? 1.15 : 0;
      cLight.intensity = name === 'cell' ? 0.95 : 0;
    },
    triggerRecoil(strength = 1.0) {
      recoil = Math.min(1.4, recoil + 0.85 * strength);
      flashT = 0.065;
      muzzleSp.visible = true;
      muzzleSp.rotation.z = Math.random() * Math.PI * 2;
      muzzleLight.intensity = 3.2;
    },
    update(dt, t, { speedRatio = 0, sprinting = false, crouching = false, lookDX = 0, lookDY = 0, drinking = false, aiming = false } = {}) {
      if (activeTool === 'none') return;
      drawProg = Math.min(1, drawProg + dt * 5.2);
      const drawEase = 1 - Math.pow(1 - drawProg, 3);
      aimBlend += (((aiming && activeTool === 'rifle') ? 1 : 0) - aimBlend) * Math.min(1, dt * 12);
      recoil *= Math.pow(0.002, dt);
      if (flashT > 0) {
        flashT -= dt;
        if (flashT <= 0) { muzzleSp.visible = false; muzzleLight.intensity = 0; }
      }

      // Smooth inertial mouse-look lag (tightened while aiming down sights!)
      const lagScale = 1 - aimBlend * 0.65;
      const tgtSwayX = Math.max(-0.045, Math.min(0.045, -lookDX * 0.0009 * lagScale));
      const tgtSwayY = Math.max(-0.035, Math.min(0.035,  lookDY * 0.0008 * lagScale));
      swayX += (tgtSwayX - swayX) * Math.min(1, dt * 10);
      swayY += (tgtSwayY - swayY) * Math.min(1, dt * 10);

      const moveAmt = Math.max(0, Math.min(1, speedRatio));
      const bobScale = 1 - aimBlend * 0.80;
      const bobFreq = sprinting ? 11.2 : 7.6;
      const bobAmp = moveAmt * (sprinting ? 0.022 : 0.012) * bobScale;
      const bx = Math.cos(t * bobFreq * 0.5) * bobAmp + Math.sin(t * 1.4) * 0.002 * bobScale;
      const by = Math.abs(Math.sin(t * bobFreq)) * bobAmp * 1.2 + Math.cos(t * 1.6) * 0.002 * bobScale;

      const off = baseOffsets[activeTool] || baseOffsets.rifle;
      const obj = activeTool === 'rifle' ? rifle : (activeTool === 'vial' ? vial : (activeTool === 'cell' ? cell : patch));
      const drawDrop = (1 - drawEase) * -0.22;
      const sprintTilt = sprinting ? -0.18 : 0;
      const crouchDrop = crouching ? -0.022 : 0;

      if (activeTool === 'vial' && drinking) {
        // Smooth 2-stage animation: grab from Muque toward foreground -> raise & tilt to sip -> lower!
        drinkAnimT = Math.min(2.6, drinkAnimT + dt);
        const pGrab = Math.min(1, drinkAnimT / 0.65);
        const eGrab = 1 - Math.pow(1 - pGrab, 3);
        const pSip = Math.max(0, Math.min(1, (drinkAnimT - 0.65) / 1.55));
        const eSip = Math.sin(pSip * Math.PI);
        obj.position.set(
          0.26 * (1 - eGrab) + 0.07 * eGrab - eSip * 0.03,
          -0.28 * (1 - eGrab) + (-0.15) * eGrab + eSip * 0.14,
          -0.78 * (1 - eGrab) + (-0.42) * eGrab + eSip * 0.08
        );
        obj.rotation.set(
          -0.10 - eSip * 1.12,
          0.12 * eGrab,
          0.10 + eSip * 0.24
        );
        liquid.scale.y = Math.max(0.08, 1 - Math.max(0, (drinkAnimT - 0.75) / 1.25));
      } else {
        liquid.scale.y = 1;
        const ax = activeTool === 'rifle' ? off.x + (0.0 - off.x) * aimBlend : off.x;
        const ay = activeTool === 'rifle' ? off.y + (-0.105 - off.y) * aimBlend : off.y;
        const az = activeTool === 'rifle' ? off.z + (-0.25 - off.z) * aimBlend : off.z;
        obj.position.set(
          ax + bx + swayX,
          ay - by + swayY + drawDrop + crouchDrop,
          az + recoil * (0.085 - aimBlend * 0.03)
        );
        obj.rotation.set(
          off.rx * (1 - aimBlend) + recoil * (0.14 - aimBlend * 0.05) + (sprinting && aimBlend < 0.2 ? -0.10 : 0),
          off.ry * (1 - aimBlend) + swayX * 1.2,
          off.rz * (1 - aimBlend) + sprintTilt * (1 - aimBlend) - bx * 1.4
        );
      }
      if (activeTool === 'vial') {
        vLight.intensity = 0.95 + Math.sin(t * 5.2) * 0.22;
      }
    }
  };
}
