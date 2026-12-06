import * as THREE from 'three';

const bevelCache = new Map<string, THREE.BufferGeometry>();
let pebbleGeoSingleton: THREE.SphereGeometry | null = null;

/**
 * Chamfered Architectural Block Geometry — crisp beveled edges catch real studio specular rim light
 * instead of harsh raw Minecraft BoxGeometry corners.
 */
export const getBevelBoxGeometry = (
  w: number,
  h: number,
  d: number,
  bevel = 0.045,
  segments = 2
): THREE.BufferGeometry => {
  const key = `${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}_${bevel.toFixed(3)}_${segments}`;
  const cached = bevelCache.get(key);
  if (cached) return cached;

  const b = Math.min(bevel, w * 0.25, h * 0.25, d * 0.25);
  const hw = Math.max(0.01, w * 0.5 - b);
  const hh = Math.max(0.01, h * 0.5 - b);

  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.lineTo(hw, hh);
  shape.lineTo(-hw, hh);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, d - b * 2),
    bevelEnabled: true,
    bevelSegments: segments,
    steps: 1,
    bevelSize: b,
    bevelThickness: b,
  });
  geo.center();
  bevelCache.set(key, geo);
  return geo;
};

/**
 * Smooth Architectural Ceramic River-Pebble Geometry (scale non-uniformly per instance)
 */
export const getPebbleGeometry = (): THREE.SphereGeometry => {
  if (!pebbleGeoSingleton) {
    pebbleGeoSingleton = new THREE.SphereGeometry(1, 20, 14);
  }
  return pebbleGeoSingleton;
};
