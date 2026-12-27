import { makeRockMaps } from './textures.js';

// Cinematic VFX: warp-speed starfield streaks, textured instanced asteroids,
// impact spark bursts, storm lightning arcs, and glowing objective rings.

export class SpeedDust {
  constructor(count) {
    this.count = count;
    const pos = new Float32Array(count * 6); // line segment per streak
    this.seeds = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 180;
      const y = (Math.random() - 0.5) * 110;
      const z = -Math.random() * 240;
      this.seeds[i * 3] = x; this.seeds[i * 3 + 1] = y; this.seeds[i * 3 + 2] = z;
      pos[i * 6] = x; pos[i * 6 + 1] = y; pos[i * 6 + 2] = z;
      pos[i * 6 + 3] = x; pos[i * 6 + 4] = y; pos[i * 6 + 5] = z;
    }
    this.geo = new THREE.BufferGeometry();
    this.attr = new THREE.BufferAttribute(pos, 3);
    this.attr.setUsage(THREE.DynamicDrawUsage);
    this.geo.setAttribute('position', this.attr);
    this.mat = new THREE.LineBasicMaterial({
      color: 0xaee6ff, transparent: true, opacity: 0.55,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    this.obj = new THREE.LineSegments(this.geo, this.mat);
  }

  update(dt, speed, warpFactor, colorHex) {
    const arr = this.attr.array;
    const streak = 0.6 + speed * 0.08 + warpFactor * 38.0;
    const dz = (18 + speed * 1.45 + warpFactor * 260) * dt;
    if (colorHex !== undefined) this.mat.color.setHex(colorHex);
    this.mat.opacity = 0.25 + warpFactor * 0.68;
    for (let i = 0; i < this.count; i++) {
      let z = this.seeds[i * 3 + 2] + dz;
      if (z > 40) {
        z = -200 - Math.random() * 40;
        this.seeds[i * 3] = (Math.random() - 0.5) * (warpFactor > 0.2 ? 95 : 180);
        this.seeds[i * 3 + 1] = (Math.random() - 0.5) * (warpFactor > 0.2 ? 75 : 110);
      }
      this.seeds[i * 3 + 2] = z;
      const x = this.seeds[i * 3], y = this.seeds[i * 3 + 1];
      arr[i * 6] = x; arr[i * 6 + 1] = y; arr[i * 6 + 2] = z;
      arr[i * 6 + 3] = x; arr[i * 6 + 4] = y; arr[i * 6 + 5] = z - streak;
    }
    this.attr.needsUpdate = true;
  }
}

export class WarpTunnel {
  constructor() {
    const geo = new THREE.CylinderGeometry(28, 28, 320, 32, 1, true);
    geo.rotateX(Math.PI / 2);
    this.mat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uIntensity: { value: 0 } },
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform float uTime; uniform float uIntensity;
        varying vec2 vUv;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        void main() {
          float ang = vUv.x * 48.0;
          float id = floor(ang);
          float h = hash(vec2(id, 3.7));
          float streak = smoothstep(0.45, 0.0, abs(fract(ang) - 0.5));
          float wave = fract(vUv.y * 3.0 - uTime * (2.6 + h * 3.0) + h * 6.0);
          float pulse = smoothstep(0.0, 0.15, wave) * smoothstep(0.85, 0.15, wave);
          float edge = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
          vec3 col = mix(vec3(0.25, 0.62, 1.0), vec3(0.95, 0.98, 1.0), h);
          float a = streak * pulse * edge * uIntensity * 0.95;
          gl_FragColor = vec4(col * a, a);
        }`,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide
    });
    this.obj = new THREE.Mesh(geo, this.mat);
    this.obj.visible = false;
  }

  update(dt, intensity) {
    this.mat.uniforms.uTime.value += dt;
    this.mat.uniforms.uIntensity.value = intensity;
    this.obj.visible = intensity > 0.01;
    this.obj.rotation.z += dt * 0.65 * intensity;
  }
}

export class DebrisField {
  constructor(count) {
    this.count = count;
    const geo = new THREE.DodecahedronGeometry(1, 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
      const lump = 0.72 + 0.38 * (Math.sin(vx * 3.8 + vy * 2.9) * 0.5 + 0.5) * (Math.cos(vz * 4.1 - vx * 2.2) * 0.5 + 0.5);
      pos.setXYZ(i, vx * lump, vy * lump * 0.84, vz * lump * 1.08);
    }
    geo.computeVertexNormals();
    this.rustMaps = makeRockMaps('rust');
    this.stormMaps = makeRockMaps('storm');
    const mat = new THREE.MeshStandardMaterial({
      map: this.rustMaps.map, bumpMap: this.rustMaps.bumpMap, bumpScale: 0.25,
      roughness: 0.94, metalness: 0.08
    });
    this.mesh = new THREE.InstancedMesh(geo, mat, count);
    this.items = [];
    this.dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      this.items.push({
        x: (Math.random() - 0.5) * 190,
        y: (Math.random() - 0.5) * 95,
        z: -Math.random() * 290,
        s: 0.65 + Math.pow(Math.random(), 2.4) * 3.1,
        rx: Math.random() * 6, ry: Math.random() * 6,
        vrx: (Math.random() - 0.5) * 1.4, vry: (Math.random() - 0.5) * 1.4
      });
    }
    this.mesh.visible = false;
  }

  setStyle(style) {
    const m = style === 'storm' ? this.stormMaps : this.rustMaps;
    this.mesh.material.map = m.map;
    this.mesh.material.bumpMap = m.bumpMap;
    this.mesh.material.needsUpdate = true;
  }

  resetAhead() {
    for (const it of this.items) {
      if (it.z > -70) it.z = -90 - Math.random() * 200;
    }
  }

  update(dt, speed, colorHex, shipPos, onHit) {
    if (!this.mesh.visible) return;
    if (colorHex !== undefined) this.mesh.material.color.setHex(colorHex);
    const dz = speed * dt;
    for (let i = 0; i < this.count; i++) {
      const it = this.items[i];
      it.z += dz;
      it.rx += it.vrx * dt;
      it.ry += it.vry * dt;
      if (it.z > 32) {
        it.z = -250 - Math.random() * 40;
        it.x = (Math.random() - 0.5) * 165;
        it.y = (Math.random() - 0.5) * 80;
      }
      if (shipPos && onHit) {
        const dx = it.x - shipPos.x, dy = it.y - shipPos.y, ddz = it.z - shipPos.z;
        const rad = it.s + 2.1;
        if (dx * dx + dy * dy + ddz * ddz < rad * rad) {
          onHit(it);
          it.z = -260;
        }
      }
      this.dummy.position.set(it.x, it.y, it.z);
      this.dummy.rotation.set(it.rx, it.ry, 0);
      this.dummy.scale.setScalar(it.s);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

export class StormLightning {
  constructor() {
    this.bolts = [];
    for (let i = 0; i < 4; i++) {
      const arr = new Float32Array(12 * 3);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      const mat = new THREE.LineBasicMaterial({ color: 0xffe0ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending });
      const line = new THREE.Line(geo, mat);
      line.visible = false;
      this.bolts.push({ line, mat, arr, life: 0 });
    }
    this.cd = 0.6;
  }

  update(dt, active, onFlash) {
    if (!active) {
      this.bolts.forEach(b => { b.line.visible = false; });
      return;
    }
    this.cd -= dt;
    if (this.cd <= 0) {
      this.cd = 0.35 + Math.random() * 1.1;
      const b = this.bolts.find(x => x.life <= 0);
      if (b) {
        b.life = 0.22;
        b.line.visible = true;
        let x = (Math.random() - 0.5) * 90;
        let y = 35 + Math.random() * 20;
        let z = -35 - Math.random() * 90;
        for (let i = 0; i < 12; i++) {
          b.arr[i * 3] = x; b.arr[i * 3 + 1] = y; b.arr[i * 3 + 2] = z;
          x += (Math.random() - 0.5) * 14;
          y -= 6 + Math.random() * 4;
          z += (Math.random() - 0.5) * 10;
        }
        b.line.geometry.attributes.position.needsUpdate = true;
        if (onFlash) onFlash();
      }
    }
    this.bolts.forEach(b => {
      if (b.life > 0) {
        b.life -= dt;
        b.mat.opacity = Math.max(0, b.life / 0.22);
        if (b.life <= 0) b.line.visible = false;
      }
    });
  }
}

export class ImpactSparks {
  constructor(count = 48) {
    this.count = count;
    this.pos = new Float32Array(count * 3);
    this.vel = Array.from({ length: count }, () => ({ x: 0, y: 0, z: 0, life: 0 }));
    this.geo = new THREE.BufferGeometry();
    this.attr = new THREE.BufferAttribute(this.pos, 3);
    this.attr.setUsage(THREE.DynamicDrawUsage);
    this.geo.setAttribute('position', this.attr);
    const sCv = document.createElement('canvas'); sCv.width = sCv.height = 32;
    const sCx = sCv.getContext('2d'), sg = sCx.createRadialGradient(16, 16, 0, 16, 16, 16);
    sg.addColorStop(0, 'rgba(255,240,190,1)'); sg.addColorStop(0.35, 'rgba(255,180,90,0.65)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
    sCx.fillStyle = sg; sCx.fillRect(0, 0, 32, 32);
    this.mat = new THREE.PointsMaterial({ map: new THREE.CanvasTexture(sCv), color: 0xffd27a, size: 0.95, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false });
    this.obj = new THREE.Points(this.geo, this.mat);
  }

  burst(x, y, z) {
    for (let i = 0; i < this.count; i++) {
      const v = this.vel[i];
      v.life = 0.35 + Math.random() * 0.45;
      this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z;
      v.x = (Math.random() - 0.5) * 32;
      v.y = (Math.random() - 0.5) * 28;
      v.z = 8 + Math.random() * 26;
    }
    this.attr.needsUpdate = true;
  }

  update(dt) {
    let any = false;
    for (let i = 0; i < this.count; i++) {
      const v = this.vel[i];
      if (v.life <= 0) { this.pos[i * 3 + 2] = -9999; continue; }
      any = true;
      v.life -= dt;
      this.pos[i * 3] += v.x * dt;
      this.pos[i * 3 + 1] += v.y * dt;
      this.pos[i * 3 + 2] += v.z * dt;
    }
    if (any) this.attr.needsUpdate = true;
  }
}

export function makeRingGate(color = 0x60e0ff, radius = 9.5) {
  const geo = new THREE.TorusGeometry(radius, 0.35, 10, 48);
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending });
  return new THREE.Mesh(geo, mat);
}
