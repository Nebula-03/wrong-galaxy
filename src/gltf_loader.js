// Minimal offline binary glTF 2.0 (.glb) loader for Three.js r128 (zero CDN, zero build step).
// Supports embedded PBR metallic-roughness materials, baseColor/normal/metallicRoughness/emissive maps,
// triangle/indexed meshes, and seamless fallback when no .glb file is configured in assets/models.json.

const COMP_TYPED = {
  5120: Int8Array,
  5121: Uint8Array,
  5122: Int16Array,
  5123: Uint16Array,
  5125: Uint32Array,
  5126: Float32Array
};
const TYPE_SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 };

function readAccessor(gltf, binStart, buffer, accessorIdx) {
  const acc = gltf.accessors[accessorIdx];
  const bv = gltf.bufferViews[acc.bufferView];
  const byteOffset = binStart + (bv.byteOffset || 0) + (acc.byteOffset || 0);
  const Typed = COMP_TYPED[acc.componentType];
  const itemSize = TYPE_SIZE[acc.type];
  const count = acc.count;
  const stride = bv.byteStride || 0;
  if (!stride || stride === Typed.BYTES_PER_ELEMENT * itemSize) {
    return { array: new Typed(buffer, byteOffset, count * itemSize), itemSize };
  }
  const out = new Typed(count * itemSize);
  const dv = new DataView(buffer);
  for (let i = 0; i < count; i++) {
    const base = byteOffset + i * stride;
    for (let k = 0; k < itemSize; k++) {
      const off = base + k * Typed.BYTES_PER_ELEMENT;
      if (acc.componentType === 5126) out[i * itemSize + k] = dv.getFloat32(off, true);
      else if (acc.componentType === 5125) out[i * itemSize + k] = dv.getUint32(off, true);
      else if (acc.componentType === 5123) out[i * itemSize + k] = dv.getUint16(off, true);
      else if (acc.componentType === 5121) out[i * itemSize + k] = dv.getUint8(off);
      else if (acc.componentType === 5122) out[i * itemSize + k] = dv.getInt16(off, true);
      else out[i * itemSize + k] = dv.getInt8(off);
    }
  }
  return { array: out, itemSize };
}

function loadEmbeddedImage(gltf, binStart, buffer, imageIdx) {
  return new Promise((resolve) => {
    const img = gltf.images?.[imageIdx];
    if (!img || img.bufferView === undefined) { resolve(null); return; }
    const bv = gltf.bufferViews[img.bufferView];
    const slice = buffer.slice(binStart + (bv.byteOffset || 0), binStart + (bv.byteOffset || 0) + bv.byteLength);
    const url = URL.createObjectURL(new Blob([slice], { type: img.mimeType || 'image/png' }));
    const el = new Image();
    el.onload = () => { URL.revokeObjectURL(url); resolve(el); };
    el.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
    el.src = url;
  });
}

async function parseGLB(buffer) {
  if (buffer.byteLength < 20) throw new Error('GLB too short');
  const dv = new DataView(buffer);
  const magic = dv.getUint32(0, true);
  if (magic !== 0x46546C67) throw new Error('Not a binary glTF (.glb) file');
  const jsonLen = dv.getUint32(12, true);
  const jsonType = dv.getUint32(16, true);
  if (jsonType !== 0x4E4F534A) throw new Error('Missing JSON chunk');
  const jsonBytes = new Uint8Array(buffer, 20, jsonLen);
  const gltf = JSON.parse(new TextDecoder().decode(jsonBytes));
  const binHeader = 20 + jsonLen;
  if (binHeader + 8 > buffer.byteLength) throw new Error('Missing BIN chunk');
  const binStart = binHeader + 8;

  // Load embedded textures once
  const texPromises = (gltf.textures || []).map(async (tx) => {
    const imgEl = await loadEmbeddedImage(gltf, binStart, buffer, tx.source);
    if (!imgEl) return null;
    const t = new THREE.Texture(imgEl);
    t.flipY = false;
    t.needsUpdate = true;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  });
  const loadedTex = await Promise.all(texPromises);

  const materials = (gltf.materials || []).map((m) => {
    const pbr = m.pbrMetallicRoughness || {};
    const bc = pbr.baseColorFactor || [1, 1, 1, 1];
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(bc[0], bc[1], bc[2]),
      metalness: pbr.metallicFactor ?? 0.08,
      roughness: pbr.roughnessFactor ?? 0.72,
      transparent: m.alphaMode === 'BLEND' || bc[3] < 0.99,
      opacity: bc[3]
    });
    if (pbr.baseColorTexture && loadedTex[pbr.baseColorTexture.index]) {
      const t = loadedTex[pbr.baseColorTexture.index].clone();
      t.encoding = THREE.sRGBEncoding; t.needsUpdate = true;
      mat.map = t;
    }
    if (pbr.metallicRoughnessTexture && loadedTex[pbr.metallicRoughnessTexture.index]) {
      mat.metalnessMap = loadedTex[pbr.metallicRoughnessTexture.index];
      mat.roughnessMap = loadedTex[pbr.metallicRoughnessTexture.index];
    }
    if (m.normalTexture && loadedTex[m.normalTexture.index]) {
      mat.normalMap = loadedTex[m.normalTexture.index];
    }
    if (m.emissiveTexture && loadedTex[m.emissiveTexture.index]) {
      const t = loadedTex[m.emissiveTexture.index].clone();
      t.encoding = THREE.sRGBEncoding; t.needsUpdate = true;
      mat.emissiveMap = t;
      mat.emissive = new THREE.Color(1, 1, 1);
    } else if (m.emissiveFactor) {
      mat.emissive = new THREE.Color(...m.emissiveFactor);
    }
    return mat;
  });

  const root = new THREE.Group();
  const buildNode = (nodeIdx) => {
    const nd = gltf.nodes[nodeIdx];
    const g = new THREE.Group();
    if (nd.translation) g.position.set(...nd.translation);
    if (nd.rotation) g.quaternion.set(...nd.rotation);
    if (nd.scale) g.scale.set(...nd.scale);
    if (nd.mesh !== undefined) {
      const meshDef = gltf.meshes[nd.mesh];
      for (const prim of meshDef.primitives || []) {
        const geo = new THREE.BufferGeometry();
        if (prim.attributes.POSITION !== undefined) {
          const { array, itemSize } = readAccessor(gltf, binStart, buffer, prim.attributes.POSITION);
          geo.setAttribute('position', new THREE.BufferAttribute(array, itemSize));
        }
        if (prim.attributes.NORMAL !== undefined) {
          const { array, itemSize } = readAccessor(gltf, binStart, buffer, prim.attributes.NORMAL);
          geo.setAttribute('normal', new THREE.BufferAttribute(array, itemSize));
        }
        if (prim.attributes.TEXCOORD_0 !== undefined) {
          const { array, itemSize } = readAccessor(gltf, binStart, buffer, prim.attributes.TEXCOORD_0);
          geo.setAttribute('uv', new THREE.BufferAttribute(array, itemSize));
        }
        if (prim.indices !== undefined) {
          const { array } = readAccessor(gltf, binStart, buffer, prim.indices);
          geo.setIndex(new THREE.BufferAttribute(array, 1));
        }
        if (!geo.attributes.normal) geo.computeVertexNormals();
        const mat = prim.material !== undefined ? materials[prim.material] : new THREE.MeshStandardMaterial({ color: 0xbac4d0, roughness: 0.75 });
        g.add(new THREE.Mesh(geo, mat));
      }
    }
    for (const childIdx of nd.children || []) g.add(buildNode(childIdx));
    return g;
  };
  const sceneIdx = gltf.scene ?? 0;
  for (const nIdx of (gltf.scenes?.[sceneIdx]?.nodes || [])) root.add(buildNode(nIdx));
  return root;
}

// Cleanly checks assets/models.json first so missing .glb files NEVER emit a 404 console error!
export async function loadPlanetGLBIfPresent(targetGroup, radius = 92) {
  try {
    const manifestRes = await fetch('assets/models.json', { cache: 'no-store' });
    if (!manifestRes.ok) return null;
    const manifest = await manifestRes.json();
    const candidate = manifest?.orrin4 || manifest?.planet || null;
    if (!candidate) return null;
    const res = await fetch(candidate);
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    const model = await parseGLB(buf);
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const s = (radius * 2) / maxDim;
    model.scale.setScalar(s);
    model.position.sub(center.multiplyScalar(s));
    targetGroup.add(model);
    return model;
  } catch (_) {
    return null;
  }
}
