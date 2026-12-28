// Real 3D interactive cockpit for the RV-04 deep-rim survey tug.
// Proportioned so ALL 6 physical switches, BOTH live CRT MFDs, the animated flight stick,
// and the sliding throttle lever fit cleanly inside the lower viewport on any aspect ratio!

import { makeHullMaps, makeHullPBRMaps, makeDeckGrateMaps, makeBraidedCableMaps } from './textures.js?v=19';

export const SWITCH_DEFS = [
  { id: 'bus',  key: '1', label: 'BUS',  color: 0x62f5c8, tip: 'Main Power Bus' },
  { id: 'cool', key: '2', label: 'COOL', color: 0x5be2ff, tip: 'Coolant Pump' },
  { id: 'drv',  key: '3', label: 'DRV',  color: 0xffb469, tip: 'Main Drive' },
  { id: 'com',  key: '4', label: 'COM',  color: 0xa8d4ff, tip: 'Radio / RDF Dish' },
  { id: 'lgt',  key: '5', label: 'LGT',  color: 0xfff0b8, tip: 'Hull Floodlights' },
  { id: 'shnt', key: '6', label: 'SHNT', color: 0xff6b7a, tip: 'Patch / Emg. Shunt' }
];

function makeLabelPlate(text, w = 0.082, h = 0.025) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 80;
  const c = cv.getContext('2d');
  c.fillStyle = '#0a0f14'; c.fillRect(0, 0, 256, 80);
  c.strokeStyle = '#405160'; c.lineWidth = 4; c.strokeRect(2, 2, 252, 76);
  c.fillStyle = '#dce7f0'; c.font = 'bold 40px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, 128, 42);
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
}

export function buildCockpit() {
  const root = new THREE.Group();
  const metalPBR = makeHullPBRMaps([38, 46, 56], 0.52);
  const deckMaps = makeDeckGrateMaps(3, 2);
  const cableMaps = makeBraidedCableMaps(8, 1);
  const dashMat = new THREE.MeshStandardMaterial({
    map: metalPBR.map, normalMap: metalPBR.normalMap, normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: metalPBR.roughnessMap, roughness: 0.88, metalness: 0.32
  });
  const deckMat = new THREE.MeshStandardMaterial({
    map: deckMaps.map, bumpMap: deckMaps.bumpMap, bumpScale: 0.02, roughness: 0.84, metalness: 0.34
  });
  const strutMat = new THREE.MeshStandardMaterial({
    map: metalPBR.map, normalMap: metalPBR.normalMap, color: 0x202832, roughness: 0.80, metalness: 0.38
  });
  const cableMat = new THREE.MeshStandardMaterial({
    map: cableMaps.map, bumpMap: cableMaps.bumpMap, bumpScale: 0.015, roughness: 0.78, metalness: 0.25
  });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0x9e7e4e, roughness: 0.56, metalness: 0.58 });
  const gripMat = new THREE.MeshStandardMaterial({ color: 0x161b22, roughness: 0.84, metalness: 0.20 });
  const gloveMat = new THREE.MeshStandardMaterial({ color: 0x141820, roughness: 0.88, metalness: 0.10 });
  const gloveTrim = new THREE.MeshStandardMaterial({ color: 0xa8723e, roughness: 0.65, metalness: 0.24 });

  // Cabin dome lights (warm calm teal-blue normal, pulsing red emergency, dim amber blackout)
  const cabinLight = new THREE.PointLight(0x7ca6bf, 0.52, 3.8);
  cabinLight.position.set(0, 0.45, -0.15);
  const panelLight = new THREE.PointLight(0x52829c, 0.32, 2.2);
  panelLight.position.set(0, -0.08, -0.60);
  root.add(cabinLight, panelLight);

  // Main recessed instrument backing panel with chamfered bevel frame (zero occlusion!)
  const dashBack = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.30, 0.042), strutMat);
  dashBack.position.set(0, -0.25, -0.77);
  dashBack.rotation.x = -0.10;
  root.add(dashBack);

  const trimTop = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.022, 0.068), dashMat);
  trimTop.position.set(0, -0.095, -0.76);
  trimTop.rotation.x = -0.10;
  root.add(trimTop);

  // Side armored cheek plates + exposed braided conduit pipes along both flanks
  [-1, 1].forEach(side => {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.36), dashMat);
    cheek.position.set(side * 0.80, -0.34, -0.74);
    cheek.rotation.set(0.08, -side * 0.22, 0);
    root.add(cheek);
    const pipeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.72, -0.36, -0.45),
      new THREE.Vector3(side * 0.70, -0.34, -0.66),
      new THREE.Vector3(side * 0.62, -0.31, -0.75)
    ]);
    const pipe = new THREE.Mesh(new THREE.TubeGeometry(pipeCurve, 12, 0.015, 8, false), cableMat);
    root.add(pipe);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.03, 10), brassMat);
    collar.rotation.x = Math.PI / 2; collar.position.set(side * 0.70, -0.34, -0.64);
    root.add(collar);
  });

  // Lower console body sitting strictly BELOW both CRTs and all 6 switches
  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.24, 0.42), dashMat);
  dash.position.set(0, -0.49, -0.90);
  dash.rotation.x = 0.06;
  root.add(dash);

  const lip = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.032, 0.24), strutMat);
  lip.position.set(0, -0.37, -0.88);
  root.add(lip);

  // Grated metallic lower deck plate
  const floor = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 1.1), deckMat);
  floor.position.set(0, -0.52, -0.55);
  root.add(floor);

  // Heavy industrial canopy frame struts — riveted double-beam profile solidly anchored into deck plates
  const strutDefs = [
    { pos: [-0.88, 0.14, -0.78], rot: [0.16, 0, -0.18], size: [0.072, 1.38, 0.088] },
    { pos: [ 0.88, 0.14, -0.78], rot: [0.16, 0,  0.18], size: [0.072, 1.38, 0.088] },
    { pos: [ 0,    0.72, -0.68], rot: [0.22, 0,  0],     size: [1.88,  0.078, 0.105] },
    { pos: [-0.52, 0.22, -0.84], rot: [0.08, 0, -0.14], size: [0.032, 1.12, 0.044] },
    { pos: [ 0.52, 0.22, -0.84], rot: [0.08, 0,  0.14], size: [0.032, 1.12, 0.044] }
  ];
  strutDefs.forEach(d => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...d.size), strutMat);
    m.position.set(...d.pos); m.rotation.set(...d.rot);
    root.add(m);
  });
  // Overhead conduit runs along inner upper canopy bar
  const topPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.56, 8), cableMat);
  topPipe.rotation.z = Math.PI / 2; topPipe.position.set(0, 0.67, -0.66);
  root.add(topPipe);

  // Subtle top warning annunciator strip + CLICKABLE physical 3D SOS DISTRESS BUTTON!
  const warnMat = new THREE.MeshBasicMaterial({ color: 0x203538 });
  const warnBar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.018, 0.02), warnMat);
  warnBar.position.set(-0.07, -0.175, -0.71);
  root.add(warnBar);

  const sosBtnMat = new THREE.MeshStandardMaterial({ color: 0x5c3688, emissive: 0x2b124a, emissiveIntensity: 0.7, roughness: 0.35, metalness: 0.4 });
  const sosBtn = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.042, 0.030), sosBtnMat);
  sosBtn.position.set(0.22, -0.172, -0.70);
  const sosPlate = makeLabelPlate('T:SOS', 0.105, 0.024);
  sosPlate.position.set(0.22, -0.172, -0.684);
  const sosHit = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.068, 0.06), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  sosHit.position.set(0.22, -0.172, -0.695);
  sosHit.userData = { action: 'sos', tip: 'T · Transmit SOS Distress Call' };
  root.add(sosBtn, sosPlate, sosHit);

  // ---------- 6 Clickable Physical 3D Breaker Switches (dead-center on console!) ----------
  const switches = {};
  const clickables = [sosHit];
  SWITCH_DEFS.forEach((def, idx) => {
    const x = -0.25 + idx * 0.10;
    const grp = new THREE.Group();
    grp.position.set(x, -0.245, -0.69);
    grp.rotation.x = -0.16;

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.084, 0.086, 0.022), strutMat);
    grp.add(base);
    // Subtle metallic side switch-guards
    [-0.036, 0.036].forEach(gx => {
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.056, 0.028), brassMat);
      guard.position.set(gx, 0.0, 0.020);
      grp.add(guard);
    });

    const lbl = makeLabelPlate(`${def.key}:${def.label}`, 0.084, 0.023);
    lbl.position.set(0, -0.056, 0.012);
    grp.add(lbl);

    const ledMat = new THREE.MeshBasicMaterial({ color: 0x1a1e24 });
    const led = new THREE.Mesh(new THREE.CircleGeometry(0.011, 12), ledMat);
    led.position.set(0, 0.027, 0.013);
    grp.add(led);

    // Flipping physical toggle lever
    const pivot = new THREE.Group();
    pivot.position.set(0, -0.008, 0.012);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.044, 8), new THREE.MeshStandardMaterial({ color: 0xc2cdd8, roughness: 0.3, metalness: 0.85 }));
    stem.rotation.x = Math.PI / 2; stem.position.z = 0.022;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), gripMat);
    tip.position.z = 0.044;
    pivot.add(stem, tip);
    pivot.rotation.x = 0.58; // OFF = down
    grp.add(pivot);

    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.13, 0.08), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    hit.userData = { switchId: def.id, tip: `${def.key} · ${def.tip}` };
    grp.add(hit);
    clickables.push(hit);

    root.add(grp);
    switches[def.id] = { def, pivot, ledMat, on: false };
  });

  // ---------- Helper: Articulated Gloved Pilot Hand gripping flight controls ----------
  function buildGlovedHand(side = 1) {
    const h = new THREE.Group();
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.025, 0.09, 12), gloveMat);
    cuff.rotation.x = Math.PI * 0.40; cuff.position.set(side * 0.01, -0.028, 0.072);
    const wristRing = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.004, 6, 14), gloveTrim);
    wristRing.position.set(side * 0.01, -0.016, 0.042);
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.032, 0.058), gloveMat);
    palm.position.set(0, 0.0, 0.012);
    // Articulated curled fingers wrapping cleanly around the grip
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.006, 0.040, 6), gloveMat);
      f.rotation.x = Math.PI * 0.48;
      f.position.set(-0.019 + i * 0.0125, -0.010, -0.020);
      h.add(f);
    }
    const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.007, 0.034, 6), gloveMat);
    thumb.rotation.set(0.3, 0, side * 0.75);
    thumb.position.set(-side * 0.032, 0.012, -0.005);
    h.add(cuff, wristRing, palm, thumb);
    return h;
  }

  // ---------- Animated 3D Flight Stick + Gloved Right Hand (right foreground!) ----------
  const stickPivot = new THREE.Group();
  stickPivot.position.set(0.28, -0.45, -0.48);
  const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.078, 0.062, 16), gripMat);
  const bootRing = new THREE.Mesh(new THREE.TorusGeometry(0.076, 0.007, 6, 16), brassMat);
  bootRing.rotation.x = Math.PI / 2; bootRing.position.y = -0.024;
  stickPivot.add(boot, bootRing);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.021, 0.21, 12), gripMat);
  shaft.position.set(0, 0.12, 0);
  stickPivot.add(shaft);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.078, 0.062), gripMat);
  head.position.set(0, 0.23, 0.01); head.rotation.x = -0.18;
  stickPivot.add(head);
  const triggerBtn = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff5c5c }));
  triggerBtn.position.set(0, 0.255, -0.026);
  const rightHand = buildGlovedHand(1);
  rightHand.position.set(0.012, 0.215, 0.022);
  rightHand.rotation.set(0.22, -0.12, -0.15);
  stickPivot.add(triggerBtn, rightHand);
  root.add(stickPivot);

  // ---------- Animated 3D Throttle Lever + Gloved Left Hand (left foreground!) ----------
  const thrTrack = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.028, 0.25), strutMat);
  thrTrack.position.set(-0.34, -0.37, -0.48);
  const thrSlot = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.030, 0.20), gripMat);
  thrSlot.position.set(-0.34, -0.368, -0.48);
  root.add(thrTrack, thrSlot);
  const thrPivot = new THREE.Group();
  thrPivot.position.set(-0.34, -0.36, -0.48);
  const thrArm = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.13, 0.022), brassMat);
  thrArm.position.y = 0.065;
  const thrGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.12, 14), gripMat);
  thrGrip.rotation.z = Math.PI / 2; thrGrip.position.y = 0.13;
  const leftHand = buildGlovedHand(-1);
  leftHand.position.set(-0.008, 0.145, 0.022);
  leftHand.rotation.set(0.32, 0.10, 0.08);
  thrPivot.add(thrArm, thrGrip, leftHand);
  root.add(thrPivot);

  // ---------- 2 Live Canvas-Rendered CRT MFD Screens (fully inside viewport!) ----------
  const sysCv = document.createElement('canvas'); sysCv.width = 320; sysCv.height = 240;
  const sysCtx = sysCv.getContext('2d');
  const sysTex = new THREE.CanvasTexture(sysCv); sysTex.encoding = THREE.sRGBEncoding;
  const sysMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.24), new THREE.MeshBasicMaterial({ map: sysTex }));
  sysMesh.position.set(-0.52, -0.225, -0.72);
  sysMesh.rotation.set(-0.10, 0.20, 0);
  root.add(sysMesh);

  const rdfCv = document.createElement('canvas'); rdfCv.width = 320; rdfCv.height = 240;
  const rdfCtx = rdfCv.getContext('2d');
  const rdfTex = new THREE.CanvasTexture(rdfCv); rdfTex.encoding = THREE.sRGBEncoding;
  const rdfMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.24), new THREE.MeshBasicMaterial({ map: rdfTex }));
  rdfMesh.position.set(0.52, -0.225, -0.72);
  rdfMesh.rotation.set(-0.10, -0.20, 0);
  root.add(rdfMesh);

  for (const m of [sysMesh, rdfMesh]) {
    const bez = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.27, 0.02), strutMat);
    bez.position.copy(m.position); bez.position.z -= 0.012; bez.rotation.copy(m.rotation);
    root.add(bez);
  }

  let mfdTick = 0;
  function drawMFDs(tel, now) {
    if (mfdTick++ % 3 !== 0) return;

    const c = sysCtx;
    c.fillStyle = tel.bus ? '#071112' : '#030405';
    c.fillRect(0, 0, 320, 240);
    c.strokeStyle = tel.warn ? '#ff5555' : (tel.bus ? '#3fa88c' : '#263438');
    c.lineWidth = 4; c.strokeRect(4, 4, 312, 232);
    if (!tel.bus) {
      c.fillStyle = '#536c70'; c.font = 'bold 20px monospace'; c.textAlign = 'center';
      c.fillText('NO BUS POWER', 160, 114);
      c.font = '14px monospace'; c.fillText('FLIP [1:BUS] TO BOOT', 160, 144);
    } else {
      c.textAlign = 'left'; c.font = 'bold 15px monospace';
      c.fillStyle = tel.warn ? '#ff6a6a' : '#72e3c1';
      c.fillText('RV-04 · SYSTEMS', 16, 28);
      c.fillStyle = '#9bb2b8'; c.font = '12px monospace';
      c.fillText(`ACT ${tel.act}/5 · SPD ${Math.round(tel.speed)}`, 188, 28);
      const rows = [
        ['FUEL', tel.fuel, '#ffb469'],
        ['O2  ', tel.o2,   '#63d8ff'],
        ['HEAT', tel.heat, tel.heat > 75 ? '#ff5252' : '#ffd27a'],
        ['HULL', tel.hull, tel.hull < 40 ? '#ff5252' : '#62f5c8'],
        ['BATT', tel.batt, '#9ee6cf']
      ];
      rows.forEach(([lbl, val, col], idx) => {
        const y = 62 + idx * 28;
        c.fillStyle = '#b9cbd2'; c.font = 'bold 13px monospace'; c.fillText(lbl, 16, y);
        c.fillStyle = '#142428'; c.fillRect(62, y - 12, 185, 14);
        c.fillStyle = col; c.fillRect(62, y - 12, 185 * Math.max(0, Math.min(1, val / 100)), 14);
        c.fillStyle = '#ecf4ff'; c.fillText(`${Math.round(val)}%`, 256, y);
      });
      c.fillStyle = tel.warnText ? '#ff6b6b' : '#75bfa8';
      c.font = 'bold 13px monospace';
      c.fillText(tel.warnText || (tel.gyroDrift ? 'GYRO DRIFT: TRIM MANUAL' : 'STATUS: NOMINAL'), 16, 214);
    }
    sysTex.needsUpdate = true;

    const r = rdfCtx;
    r.fillStyle = tel.bus && tel.com ? '#061016' : '#030405';
    r.fillRect(0, 0, 320, 240);
    r.strokeStyle = tel.bus && tel.com ? '#4a8cb8' : '#263438';
    r.lineWidth = 4; r.strokeRect(4, 4, 312, 232);
    if (!tel.bus || !tel.com) {
      r.fillStyle = '#536d7c'; r.font = 'bold 19px monospace'; r.textAlign = 'center';
      r.fillText(!tel.bus ? 'BUS OFFLINE' : 'COMMS OFFLINE', 160, 114);
      r.font = '14px monospace'; r.fillText(!tel.bus ? 'FLIP [1:BUS]' : 'FLIP [4:COM] FOR RDF', 160, 144);
    } else {
      const cx = 132, cy = 122, rad = 84;
      r.strokeStyle = 'rgba(99, 198, 255, 0.25)'; r.lineWidth = 1.5;
      [0.35, 0.68, 1.0].forEach(k => { r.beginPath(); r.arc(cx, cy, rad * k, 0, Math.PI * 2); r.stroke(); });
      r.beginPath(); r.moveTo(cx - rad, cy); r.lineTo(cx + rad, cy); r.moveTo(cx, cy - rad); r.lineTo(cx, cy + rad); r.stroke();
      const sw = (now * 0.0022) % (Math.PI * 2);
      r.strokeStyle = 'rgba(98, 245, 200, 0.58)'; r.lineWidth = 2;
      r.beginPath(); r.moveTo(cx, cy); r.lineTo(cx + Math.cos(sw) * rad, cy + Math.sin(sw) * rad); r.stroke();

      const blips = tel.blips || [];
      let maxD = 520;
      blips.forEach(b => { const dd = Math.hypot(b.rx, b.rz); if (dd * 1.15 > maxD) maxD = dd * 1.15; });

      // Subtle dashed bearing line directly to active objective blip!
      const tgt = blips.find(b => b.target);
      if (tgt) {
        const td = Math.min(1, Math.hypot(tgt.rx, tgt.rz) / maxD);
        const tang = Math.atan2(tgt.rz, tgt.rx);
        r.save();
        r.setLineDash([4, 4]);
        r.strokeStyle = 'rgba(98, 245, 200, 0.78)'; r.lineWidth = 1.6;
        r.beginPath(); r.moveTo(cx, cy); r.lineTo(cx + Math.cos(tang) * td * rad, cy + Math.sin(tang) * td * rad); r.stroke();
        r.restore();
      }

      blips.forEach(b => {
        const d = Math.min(0.98, Math.hypot(b.rx, b.rz) / maxD);
        const ang = Math.atan2(b.rz, b.rx);
        const bx = cx + Math.cos(ang) * d * rad;
        const by = cy + Math.sin(ang) * d * rad;
        r.fillStyle = b.color || '#ffd27a';
        r.beginPath(); r.arc(bx, by, b.target ? 5.5 : (b.big ? 4.5 : 3.2), 0, Math.PI * 2); r.fill();
        if (b.target) {
          r.strokeStyle = '#ffffff'; r.lineWidth = 1.2;
          r.beginPath(); r.arc(bx, by, 8.5, 0, Math.PI * 2); r.stroke();
        }
        if (b.tag) {
          r.fillStyle = b.target ? '#62f5c8' : '#dceeff';
          r.font = b.target ? 'bold 10px monospace' : '10px monospace';
          r.textAlign = 'left';
          r.fillText(b.tag, bx + 7, by + 3);
        }
      });

      r.textAlign = 'left'; r.fillStyle = '#8ad8ff'; r.font = 'bold 12px monospace';
      r.fillText('SIG LOCK', 234, 34);
      r.fillStyle = '#12222c'; r.fillRect(240, 44, 22, 124);
      const sh = 124 * Math.max(0, Math.min(1, tel.signalAlign || 0));
      r.fillStyle = tel.signalAlign > 0.78 ? '#62f5c8' : '#ffb469';
      r.fillRect(240, 168 - sh, 22, sh);
      r.fillStyle = '#ecf4ff'; r.font = 'bold 12px monospace';
      r.fillText(`${Math.round((tel.signalAlign || 0) * 100)}%`, 236, 188);
      r.fillStyle = '#89b4cf'; r.font = '9.5px monospace';
      r.fillText(`R:${Math.round(maxD)}m`, 230, 206);
      r.fillStyle = '#ffb469';
      r.fillText('[T] SOS P2', 228, 222);
    }
    rdfTex.needsUpdate = true;
  }

  function update(dt, stateMap, pitchInput, yawInput, throttle, tel, now) {
    Object.values(switches).forEach(s => {
      const target = s.on ? -0.58 : 0.58;
      s.pivot.rotation.x += (target - s.pivot.rotation.x) * Math.min(1, dt * 14);
      s.ledMat.color.setHex(s.on ? s.def.color : 0x1a1e24);
    });
    stickPivot.rotation.x += (pitchInput * 0.28 - stickPivot.rotation.x) * Math.min(1, dt * 11);
    stickPivot.rotation.z += (-yawInput * 0.30 - stickPivot.rotation.z) * Math.min(1, dt * 11);
    thrPivot.rotation.x += (-throttle * 0.55 - thrPivot.rotation.x) * Math.min(1, dt * 10);

    if (tel.blackout) {
      cabinLight.color.setHex(0xb86a24); cabinLight.intensity = 0.32;
      warnMat.color.setHex(0x663010);
    } else if (tel.warn) {
      const p = 0.45 + 0.55 * Math.sin(now * 0.011);
      cabinLight.color.setHex(0xff3838); cabinLight.intensity = 0.35 + p * 0.85;
      warnMat.color.setHex(p > 0.5 ? 0xff4444 : 0x3a0c0c);
    } else if (tel.bus) {
      cabinLight.color.setHex(0x7ca6bf); cabinLight.intensity = 0.42;
      warnMat.color.setHex(0x224a44);
    } else {
      cabinLight.color.setHex(0x4a5560); cabinLight.intensity = 0.16;
      warnMat.color.setHex(0x1a1c20);
    }

    if (tel.sosBusy) {
      const sp = 0.5 + 0.5 * Math.sin(now * 0.022);
      sosBtnMat.color.setHex(sp > 0.5 ? 0xd8a8ff : 0x6b3a9c);
      sosBtnMat.emissive.setHex(sp > 0.5 ? 0x9944ff : 0x220c3b);
      sosBtn.position.z = -0.706;
    } else {
      sosBtnMat.color.setHex(tel.p2Decoded ? 0x2e8f76 : 0x5c3688);
      sosBtnMat.emissive.setHex(tel.p2Decoded ? 0x10473a : 0x2b124a);
      sosBtn.position.z = -0.70;
    }

    drawMFDs(tel, now);
  }

  return { root, switches, clickables, update };
}

export function buildExteriorTug() {
  const grp = new THREE.Group();
  const hullMaps = makeHullMaps([142, 148, 154], 0.58);
  const hull = new THREE.MeshStandardMaterial({ map: hullMaps.map, bumpMap: hullMaps.bumpMap, bumpScale: 0.08, roughness: 0.62, metalness: 0.55 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x252c33, roughness: 0.7, metalness: 0.6 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x4ca6cc, roughness: 0.12, metalness: 0.25, transparent: true, opacity: 0.78 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.2, 5.8), hull);
  grp.add(body);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 2.1), hull);
  cab.position.set(0, 0.45, -3.5);
  grp.add(cab);
  const win = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.75, 0.25), glass);
  win.position.set(0, 0.65, -4.5);
  grp.add(win);

  for (const s of [-1, 1]) {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.72, 4.2, 10), dark);
    pod.rotation.x = Math.PI / 2; pod.position.set(s * 2.25, -0.1, 1.2);
    grp.add(pod);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 1.4), dark);
    fin.position.set(s * 3.1, 0.45, 0.5);
    grp.add(fin);
  }
  const dish = new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.38, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xc8d2da, side: THREE.DoubleSide }));
  dish.position.set(0, 1.65, -0.5); dish.rotation.x = Math.PI * 0.65;
  grp.add(dish);

  const plumes = [];
  for (const s of [-1, 1]) {
    const pg = new THREE.ConeGeometry(0.48, 3.2, 12, 1, true);
    pg.translate(0, 1.6, 0); pg.rotateX(Math.PI / 2);
    const pm = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ color: 0x7fd4ff, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    pm.position.set(s * 2.25, -0.1, 3.3);
    grp.add(pm); plumes.push(pm);
  }
  return { grp, plumes };
}
