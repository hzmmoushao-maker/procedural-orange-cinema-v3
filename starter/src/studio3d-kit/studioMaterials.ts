import * as THREE from 'three';

/**
 * V5.1 ARCHITECTURAL STUDIO 3D MATERIAL LIBRARY
 * Strict 85 / 12 / 3 Visual Constitution applied to 3D:
 * - 85%+ calm matte museum plaster / warm limestone / deep obsidian concrete
 * - ~12% architectural travertine, graphite, brushed titanium & smoked bronze
 * - Strictly 1 Blaze Orange (#F25114) focal accent per shot
 * - Smooth LinearMipmapLinearFilter micro-grain (ZERO NearestFilter Minecraft pixel flicker!)
 */
export type StudioMaterialId =
  | 'plaster_light'
  | 'limestone_floor'
  | 'travertine'
  | 'warm_concrete'
  | 'graphite_matte'
  | 'obsidian_floor'
  | 'obsidian_matte'
  | 'navy_floor'
  | 'titanium_brushed'
  | 'smoked_bronze'
  | 'warm_slit'
  | 'blaze_orange'
  | 'blaze_emissive'
  | 'crimson_alert';

const grainTexCache = new Map<string, THREE.CanvasTexture>();
const matCache = new Map<StudioMaterialId, THREE.MeshStandardMaterial>();

export const getArchitecturalGrainTexture = (
  baseHex: string,
  variance = 5,
  repeat = 16,
  seed = 11
): THREE.CanvasTexture => {
  const key = `${baseHex}_${variance}_${repeat}_${seed}`;
  const cached = grainTexCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const base = new THREE.Color(baseHex);
  const r0 = Math.round(base.r * 255);
  const g0 = Math.round(base.g * 255);
  const b0 = Math.round(base.b * 255);
  const img = ctx.createImageData(256, 256);

  for (let i = 0; i < 256 * 256; i++) {
    const n = (Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453) % 1;
    const d = Math.round((n - 0.5) * 2 * variance);
    const idx = i * 4;
    img.data[idx] = Math.max(0, Math.min(255, r0 + d));
    img.data[idx + 1] = Math.max(0, Math.min(255, g0 + d));
    img.data[idx + 2] = Math.max(0, Math.min(255, b0 + d));
    img.data[idx + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;

  grainTexCache.set(key, tex);
  return tex;
};

export const getStudioMaterial = (id: StudioMaterialId): THREE.MeshStandardMaterial => {
  const cached = matCache.get(id);
  if (cached) return cached;

  let mat: THREE.MeshStandardMaterial;
  switch (id) {
    case 'plaster_light':
      mat = new THREE.MeshStandardMaterial({ color: '#EFEAE0', roughness: 0.92, metalness: 0.01 });
      break;
    case 'limestone_floor':
      mat = new THREE.MeshStandardMaterial({
        map: getArchitecturalGrainTexture('#EAE4D8', 5, 18, 3),
        roughness: 0.86,
        metalness: 0.02,
      });
      break;
    case 'travertine':
      mat = new THREE.MeshStandardMaterial({ color: '#E3DCCF', roughness: 0.74, metalness: 0.04 });
      break;
    case 'warm_concrete':
      mat = new THREE.MeshStandardMaterial({ color: '#C6BEB0', roughness: 0.82, metalness: 0.05 });
      break;
    case 'graphite_matte':
      mat = new THREE.MeshStandardMaterial({ color: '#222631', roughness: 0.46, metalness: 0.2 });
      break;
    case 'obsidian_floor':
      mat = new THREE.MeshStandardMaterial({
        map: getArchitecturalGrainTexture('#11141B', 4, 20, 29),
        roughness: 0.78,
        metalness: 0.08,
      });
      break;
    case 'obsidian_matte':
      mat = new THREE.MeshStandardMaterial({ color: '#181C25', roughness: 0.72, metalness: 0.14 });
      break;
    case 'navy_floor':
      mat = new THREE.MeshStandardMaterial({
        map: getArchitecturalGrainTexture('#101724', 4, 20, 41),
        roughness: 0.78,
        metalness: 0.1,
      });
      break;
    case 'titanium_brushed':
      mat = new THREE.MeshStandardMaterial({ color: '#8E96A4', roughness: 0.28, metalness: 0.68 });
      break;
    case 'smoked_bronze':
      mat = new THREE.MeshStandardMaterial({ color: '#39332D', roughness: 0.44, metalness: 0.36 });
      break;
    case 'warm_slit':
      mat = new THREE.MeshStandardMaterial({
        color: '#B59B78',
        emissive: '#9C7E58',
        emissiveIntensity: 0.22,
        roughness: 0.5,
      });
      break;
    case 'blaze_orange':
      mat = new THREE.MeshStandardMaterial({ color: '#F25114', roughness: 0.36, metalness: 0.08 });
      break;
    case 'blaze_emissive':
      mat = new THREE.MeshStandardMaterial({
        color: '#F25114',
        emissive: '#F25114',
        emissiveIntensity: 1.15,
        roughness: 0.24,
        metalness: 0.08,
      });
      break;
    case 'crimson_alert':
      mat = new THREE.MeshStandardMaterial({
        color: '#E11D48',
        emissive: '#E11D48',
        emissiveIntensity: 1.1,
        roughness: 0.28,
        metalness: 0.1,
      });
      break;
  }

  matCache.set(id, mat);
  return mat;
};
