// Self-contained Three.js r128 Post-Processing Pipeline (100% offline, zero CDN)
// Implements EffectComposer, RenderPass, and multi-mip separable Gaussian UnrealBloomPass
// tuned for dark high-contrast sci-fi cockpits (glowing CRTs, exhausts & stars without washing out slate!)

const FULLSCREEN_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const HIGHPASS_FRAG = `
  uniform sampler2D tDiffuse;
  uniform float uThreshold;
  uniform float uSmooth;
  varying vec2 vUv;
  void main() {
    vec4 texel = texture2D(tDiffuse, vUv);
    float luma = dot(texel.rgb, vec3(0.2126, 0.7152, 0.0722));
    float soft = clamp((luma - uThreshold + uSmooth) / max(0.0001, 2.0 * uSmooth), 0.0, 1.0);
    soft = soft * soft * (3.0 - 2.0 * soft);
    float alpha = max(step(uThreshold, luma), soft);
    gl_FragColor = vec4(texel.rgb * alpha, 1.0);
  }
`;

const BLUR_FRAG = `
  uniform sampler2D tDiffuse;
  uniform vec2 uDir;
  uniform vec2 uTexSize;
  varying vec2 vUv;
  void main() {
    vec2 stepUv = uDir / uTexSize;
    vec3 sum = texture2D(tDiffuse, vUv).rgb * 0.227027;
    sum += texture2D(tDiffuse, vUv + stepUv * 1.384615).rgb * 0.316216;
    sum += texture2D(tDiffuse, vUv - stepUv * 1.384615).rgb * 0.316216;
    sum += texture2D(tDiffuse, vUv + stepUv * 3.230769).rgb * 0.070270;
    sum += texture2D(tDiffuse, vUv - stepUv * 3.230769).rgb * 0.070270;
    gl_FragColor = vec4(sum, 1.0);
  }
`;

const COMPOSITE_FRAG = `
  uniform sampler2D tBase;
  uniform sampler2D tBloom0;
  uniform sampler2D tBloom1;
  uniform sampler2D tBloom2;
  uniform sampler2D tBloom3;
  uniform sampler2D tBloom4;
  uniform float uStrength;
  uniform float uRadius;
  uniform float uExposure;
  varying vec2 vUv;

  vec3 acesFilm(vec3 x) {
    float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  void main() {
    vec3 base = texture2D(tBase, vUv).rgb;
    float f = 1.0;
    vec3 bloom =
      texture2D(tBloom0, vUv).rgb * mix(1.0, 0.30, uRadius) +
      texture2D(tBloom1, vUv).rgb * mix(0.60, 0.55, uRadius) +
      texture2D(tBloom2, vUv).rgb * mix(0.42, 0.72, uRadius) +
      texture2D(tBloom3, vUv).rgb * mix(0.26, 0.85, uRadius) +
      texture2D(tBloom4, vUv).rgb * mix(0.16, 0.95, uRadius);
    vec3 col = base + bloom * (uStrength * 0.42 * f);
    // Subtle ACES filmic rolloff + clean linear-to-sRGB output
    col = acesFilm(col * uExposure);
    col = pow(max(col, vec3(0.0)), vec3(1.0 / 2.2));
    gl_FragColor = vec4(col, 1.0);
  }
`;

function createRT(w, h, type) {
  return new THREE.WebGLRenderTarget(Math.max(2, w), Math.max(2, h), {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    type,
    depthBuffer: true,
    stencilBuffer: false
  });
}

function createFSQuad() {
  const geo = new THREE.PlaneGeometry(2, 2);
  const mesh = new THREE.Mesh(geo, null);
  const sc = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  sc.add(mesh);
  return { sc, cam, mesh };
}

export class RenderPass {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;
    this.enabled = true;
    this.clear = true;
    this.needsSwap = false;
  }
  setSize() {}
  render(renderer, writeBuffer, readBuffer) {
    renderer.setRenderTarget(this.renderToScreen ? null : readBuffer);
    if (this.clear) renderer.clear();
    renderer.render(this.scene, this.camera);
  }
}

export class UnrealBloomPass {
  constructor(resolution, strength = 0.55, radius = 0.45, threshold = 0.62) {
    this.enabled = true;
    this.needsSwap = true;
    this.renderToScreen = false;
    this.strength = strength;
    this.radius = radius;
    this.threshold = threshold;
    this.exposure = 1.08;
    this.nMips = 5;
    this.rtType = THREE.UnsignedByteType;
    this.quad = createFSQuad();
    this.rtH = [];
    this.rtV = [];
    this.brightRT = null;

    this.brightMat = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: null },
        uThreshold: { value: threshold },
        uSmooth: { value: 0.18 }
      },
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: HIGHPASS_FRAG,
      depthTest: false, depthWrite: false
    });

    this.blurMat = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: null },
        uDir: { value: new THREE.Vector2(1, 0) },
        uTexSize: { value: new THREE.Vector2(256, 256) }
      },
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: BLUR_FRAG,
      depthTest: false, depthWrite: false
    });

    this.compMat = new THREE.ShaderMaterial({
      uniforms: {
        tBase: { value: null },
        tBloom0: { value: null },
        tBloom1: { value: null },
        tBloom2: { value: null },
        tBloom3: { value: null },
        tBloom4: { value: null },
        uStrength: { value: strength },
        uRadius: { value: radius },
        uExposure: { value: 1.08 }
      },
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: COMPOSITE_FRAG,
      depthTest: false, depthWrite: false
    });

    this.setSize(resolution?.x || window.innerWidth, resolution?.y || window.innerHeight);
  }

  _disposeRTs() {
    if (this.brightRT) this.brightRT.dispose();
    this.rtH.forEach(r => r.dispose());
    this.rtV.forEach(r => r.dispose());
    this.rtH = [];
    this.rtV = [];
  }

  setSize(w, h) {
    this._disposeRTs();
    let rw = Math.max(2, Math.floor(w / 2));
    let rh = Math.max(2, Math.floor(h / 2));
    this.brightRT = createRT(rw, rh, this.rtType);
    this.brightRT.depthBuffer = false;
    for (let i = 0; i < this.nMips; i++) {
      const a = createRT(rw, rh, this.rtType); a.depthBuffer = false;
      const b = createRT(rw, rh, this.rtType); b.depthBuffer = false;
      this.rtH.push(a);
      this.rtV.push(b);
      rw = Math.max(2, Math.floor(rw / 2));
      rh = Math.max(2, Math.floor(rh / 2));
    }
  }

  render(renderer, writeBuffer, readBuffer) {
    if (!this.brightRT) return;
    // 1. High-pass luminance extract
    this.brightMat.uniforms.tDiffuse.value = readBuffer.texture;
    this.brightMat.uniforms.uThreshold.value = this.threshold;
    this.quad.mesh.material = this.brightMat;
    renderer.setRenderTarget(this.brightRT);
    renderer.clear();
    renderer.render(this.quad.sc, this.quad.cam);

    // 2. Separable Gaussian blur down 5 mip levels
    let input = this.brightRT;
    for (let i = 0; i < this.nMips; i++) {
      const w = this.rtH[i].width, h = this.rtH[i].height;
      this.blurMat.uniforms.uTexSize.value.set(w, h);
      this.blurMat.uniforms.uDir.value.set(1.0, 0.0);
      this.blurMat.uniforms.tDiffuse.value = input.texture;
      this.quad.mesh.material = this.blurMat;
      renderer.setRenderTarget(this.rtH[i]);
      renderer.render(this.quad.sc, this.quad.cam);

      this.blurMat.uniforms.uDir.value.set(0.0, 1.0);
      this.blurMat.uniforms.tDiffuse.value = this.rtH[i].texture;
      renderer.setRenderTarget(this.rtV[i]);
      renderer.render(this.quad.sc, this.quad.cam);
      input = this.rtV[i];
    }

    // 3. Composite crisp base + glowing bloom pyramid -> screen or writeBuffer
    this.compMat.uniforms.tBase.value = readBuffer.texture;
    for (let i = 0; i < this.nMips; i++) {
      this.compMat.uniforms[`tBloom${i}`].value = this.rtV[i].texture;
    }
    this.compMat.uniforms.uStrength.value = this.strength;
    this.compMat.uniforms.uRadius.value = this.radius;
    this.compMat.uniforms.uExposure.value = this.exposure;
    this.quad.mesh.material = this.compMat;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    renderer.render(this.quad.sc, this.quad.cam);
  }
}

export class EffectComposer {
  constructor(renderer) {
    this.renderer = renderer;
    this.passes = [];
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    this.rtType = (renderer.capabilities?.isWebGL2) ? THREE.HalfFloatType : THREE.UnsignedByteType;
    this.enabled = true;
    const sz = renderer.getSize(new THREE.Vector2());
    const w = Math.max(2, Math.floor(sz.x * this.pixelRatio));
    const h = Math.max(2, Math.floor(sz.y * this.pixelRatio));
    this.readBuffer = createRT(w, h, this.rtType);
    this.writeBuffer = createRT(w, h, this.rtType);
  }

  addPass(pass) {
    if (pass.rtType !== undefined && this.rtType !== pass.rtType) {
      pass.rtType = this.rtType;
      const sz = this.renderer.getSize(new THREE.Vector2());
      pass.setSize(Math.floor(sz.x * this.pixelRatio), Math.floor(sz.y * this.pixelRatio));
    }
    this.passes.push(pass);
  }

  setPixelRatio(pr) {
    this.pixelRatio = Math.min(pr || 1, 1.5);
  }

  setSize(w, h) {
    const rw = Math.max(2, Math.floor(w * this.pixelRatio));
    const rh = Math.max(2, Math.floor(h * this.pixelRatio));
    this.readBuffer.setSize(rw, rh);
    this.writeBuffer.setSize(rw, rh);
    this.passes.forEach(p => p.setSize(rw, rh));
  }

  render() {
    if (!this.enabled || !this.passes.length) return;
    // Save renderer toneMapping/encoding so composer handles linear->ACES->sRGB ONCE cleanly!
    const prevTM = this.renderer.toneMapping;
    const prevEnc = this.renderer.outputEncoding;
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.outputEncoding = THREE.LinearEncoding;

    const lastIdx = this.passes.length - 1;
    let swapped = false;
    try {
      for (let i = 0; i <= lastIdx; i++) {
        const pass = this.passes[i];
        if (!pass.enabled) continue;
        pass.renderToScreen = (i === lastIdx);
        pass.render(this.renderer, this.writeBuffer, this.readBuffer);
        if (pass.needsSwap) {
          const tmp = this.readBuffer;
          this.readBuffer = this.writeBuffer;
          this.writeBuffer = tmp;
          swapped = !swapped;
        }
      }
    } catch (_) {
      this.enabled = false;
      this.renderer.setRenderTarget(null);
    } finally {
      this.renderer.toneMapping = prevTM;
      this.renderer.outputEncoding = prevEnc;
    }
    if (swapped) {
      const tmp = this.readBuffer;
      this.readBuffer = this.writeBuffer;
      this.writeBuffer = tmp;
    }
  }
}

// Calibrated subtle procedural PMREMGenerator environment map for dark sci-fi metallic cockpits
export function buildSciFiEnvMap(renderer, intensity = 1.0) {
  if (!THREE.PMREMGenerator) return null;
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader?.();
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x04070d);

  const mkStrip = (w, h, col, px, py, pz) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(intensity), side: THREE.DoubleSide })
    );
    m.position.set(px, py, pz);
    m.lookAt(0, 0, 0);
    envScene.add(m);
  };
  // Soft cool starlight bounce across bezels & canopy glass (no harsh whitewash!)
  mkStrip(36, 7, 0x4f6f90, 0, 14, -14);
  // Subtle warm amber fill from console/outpost side
  mkStrip(18, 6, 0x4a311c, 16, 4, 10);
  // Faint mint-cyan instrument glow from MFDs/vents
  mkStrip(18, 6, 0x184246, -16, 3, -10);
  // Soft dim rear bulkhead reflection
  mkStrip(22, 6, 0x18212c, 0, 5, 18);

  const tex = pmrem.fromScene(envScene, 0.055).texture;
  pmrem.dispose();
  return tex;
}

// Clean PCFSoftShadowMap activator for crisp, subtle sci-fi cockpit & surface shadows
export function enableSoftShadows(renderer, lights = []) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  lights.forEach(l => {
    if (!l) return;
    l.castShadow = true;
    if (l.shadow) {
      l.shadow.mapSize.width = 1024;
      l.shadow.mapSize.height = 1024;
      l.shadow.bias = -0.0008;
      l.shadow.normalBias = 0.03;
      if (l.isDirectionalLight && l.shadow.camera) {
        l.shadow.camera.near = 0.5;
        l.shadow.camera.far = 120;
        const s = 32;
        l.shadow.camera.left = -s; l.shadow.camera.right = s;
        l.shadow.camera.top = s; l.shadow.camera.bottom = -s;
      }
    }
  });
}
