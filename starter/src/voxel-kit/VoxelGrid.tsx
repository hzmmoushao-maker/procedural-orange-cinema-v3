import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getVoxelMaterial, VoxelMaterialId } from './voxelTextures';

export interface VoxelInstance {
  x: number;
  y: number;
  z: number;
  mat: VoxelMaterialId;
  sx?: number;
  sy?: number;
  sz?: number;
}

/**
 * Clean declarative voxel builder helpers so every script authors
 * expansive, full-bleed 3D voxel worlds in 40 lines — zero raw mesh boilerplate!
 */
export class VoxelBuilder {
  public list: VoxelInstance[] = [];

  add(x: number, y: number, z: number, mat: VoxelMaterialId, sx = 1, sy = 1, sz = 1) {
    this.list.push({ x, y, z, mat, sx, sy, sz });
    return this;
  }

  box(
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number,
    mat: VoxelMaterialId
  ) {
    for (let x = x0; x <= x1; x++) {
      for (let y = y0; y <= y1; y++) {
        for (let z = z0; z <= z1; z++) {
          this.list.push({ x, y, z, mat });
        }
      }
    }
    return this;
  }

  /**
   * Single scaled slab (tiled cleanly by material repeat or large solid architectural mass)
   */
  slab(
    cx: number,
    cy: number,
    cz: number,
    sx: number,
    sy: number,
    sz: number,
    mat: VoxelMaterialId
  ) {
    this.list.push({ x: cx, y: cy, z: cz, sx, sy, sz, mat });
    return this;
  }

  /**
   * Checkerboard or alternating tile floor extending edge-to-edge
   */
  floor(
    x0: number,
    x1: number,
    z0: number,
    z1: number,
    y: number,
    matA: VoxelMaterialId,
    matB?: VoxelMaterialId
  ) {
    for (let x = x0; x <= x1; x++) {
      for (let z = z0; z <= z1; z++) {
        const useB = matB && ((x + z) & 1) === 1;
        this.list.push({ x, y, z, mat: useB ? matB : matA });
      }
    }
    return this;
  }
}

const unitBoxGeo = new THREE.BoxGeometry(0.992, 0.992, 0.992);

const MaterialBatch: React.FC<{
  matId: VoxelMaterialId;
  items: VoxelInstance[];
  castShadow?: boolean;
  receiveShadow?: boolean;
}> = ({ matId, items, castShadow = true, receiveShadow = true }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const material = useMemo(() => getVoxelMaterial(matId), [matId]);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      dummy.position.set(it.x, it.y, it.z);
      dummy.scale.set(it.sx ?? 1, it.sy ?? 1, it.sz ?? 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <instancedMesh
      ref={meshRef}
      args={[unitBoxGeo, material, items.length]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
      frustumCulled={false}
    />
  );
};

export interface VoxelGridProps {
  voxels: VoxelInstance[];
  position?: [number, number, number];
  scale?: [number, number, number] | number;
  castShadow?: boolean;
  receiveShadow?: boolean;
}

/**
 * Material-batched 3D Voxel InstancedMesh Group (blazing fast & shadow-casting)
 */
export const VoxelGrid: React.FC<VoxelGridProps> = ({
  voxels,
  position = [0, 0, 0],
  scale = 1,
  castShadow = true,
  receiveShadow = true,
}) => {
  const batches = useMemo(() => {
    const map = new Map<VoxelMaterialId, VoxelInstance[]>();
    for (const v of voxels) {
      const arr = map.get(v.mat);
      if (arr) arr.push(v);
      else map.set(v.mat, [v]);
    }
    return Array.from(map.entries());
  }, [voxels]);

  const sc: [number, number, number] =
    typeof scale === 'number' ? [scale, scale, scale] : scale;

  return (
    <group position={position} scale={sc}>
      {batches.map(([matId, items]) => (
        <MaterialBatch
          key={matId}
          matId={matId}
          items={items}
          castShadow={castShadow && matId !== 'glass_teal'}
          receiveShadow={receiveShadow}
        />
      ))}
    </group>
  );
};

/**
 * Animated tiled floor plane with crisp pixel repeat (ensures 100% edge-to-edge horizon fill
 * beyond even ultra-wide crane shots without blowing up voxel count!)
 */
export const InfiniteVoxelFloor: React.FC<{
  y?: number;
  size?: number;
  matId: VoxelMaterialId;
}> = ({ y = -0.5, size = 120, matId }) => {
  const mat = useMemo(() => {
    const base = getVoxelMaterial(matId).clone();
    if (base.map) {
      const t = base.map.clone();
      t.repeat.set(size, size);
      t.needsUpdate = true;
      base.map = t;
    }
    return base;
  }, [matId, size]);

  return (
    <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[size, size]} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
};
