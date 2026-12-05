import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { aeSpring } from '../ae-kit/aeCurves';
import { useVoxelClock } from './VoxelStage';

export interface VoxelText3DProps {
  text: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  voxelSize?: number;
  depth?: number;
  frontColor?: string;
  sideColor?: string;
  emissiveColor?: string;
  emissiveIntensity?: number;
  popStartFrame?: number;
  exitStartFrame?: number;
  fontSizePx?: number;
}

interface GlyphVoxel {
  x: number;
  y: number;
  colNorm: number;
}

const rasterCache = new Map<string, { cells: GlyphVoxel[]; cols: number; rows: number }>();

const rasterizeTextToVoxels = (text: string, fontSizePx: number) => {
  const key = `${text}__${fontSizePx}`;
  const cached = rasterCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const fontSpec = `900 ${fontSizePx}px "DingTalkJinBuTi", "PingFang SC", "Hiragino Sans GB", sans-serif`;
  ctx.font = fontSpec;
  const measured = Math.ceil(ctx.measureText(text).width) + 8;
  const w = Math.max(16, measured);
  const h = Math.ceil(fontSizePx * 1.28);
  canvas.width = w;
  canvas.height = h;

  ctx.clearRect(0, 0, w, h);
  ctx.font = fontSpec;
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillText(text, w / 2, h / 2 + 1);

  const img = ctx.getImageData(0, 0, w, h).data;
  const cells: GlyphVoxel[] = [];
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const alpha = img[(py * w + px) * 4 + 3];
      if (alpha > 112) {
        cells.push({
          x: px - w / 2,
          y: h / 2 - py,
          colNorm: px / w,
        });
      }
    }
  }
  const out = { cells, cols: w, rows: h };
  rasterCache.set(key, out);
  return out;
};

const cubeGeo = new THREE.BoxGeometry(0.96, 0.96, 1.0);

/**
 * Real 3D Sculpted Voxel Typography
 * Extrudes any Chinese/English string into real 3D shadow-casting voxel blocks!
 */
export const VoxelText3D: React.FC<VoxelText3DProps> = ({
  text,
  position,
  rotation = [0, 0, 0],
  voxelSize = 0.16,
  depth = 2.6,
  frontColor = '#FFF7EA',
  sideColor = '#D9430B',
  emissiveColor = '#F25114',
  emissiveIntensity = 0.18,
  popStartFrame = 0,
  exitStartFrame,
  fontSizePx = 22,
}) => {
  const { frame, fps } = useVoxelClock();
  const frontRef = useRef<THREE.InstancedMesh>(null);
  const backRef = useRef<THREE.InstancedMesh>(null);

  const { cells } = useMemo(() => rasterizeTextToVoxels(text, fontSizePx), [text, fontSizePx]);

  const frontMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: frontColor,
        roughness: 0.36,
        metalness: 0.08,
        emissive: new THREE.Color(emissiveColor),
        emissiveIntensity,
      }),
    [frontColor, emissiveColor, emissiveIntensity]
  );

  const backMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: sideColor,
        roughness: 0.52,
        metalness: 0.14,
      }),
    [sideColor]
  );

  useLayoutEffect(() => {
    const fMesh = frontRef.current;
    const bMesh = backRef.current;
    if (!fMesh || !bMesh) return;
    const dummy = new THREE.Object3D();

    for (let i = 0; i < cells.length; i++) {
      const c = cells[i];
      const staggerDelay = c.colNorm * 9;
      const enterP = aeSpring(frame, fps, popStartFrame + staggerDelay, 'snappy');
      const exitP =
        exitStartFrame !== undefined
          ? aeSpring(frame, fps, exitStartFrame + staggerDelay * 0.6, 'snappy')
          : 0;
      const p = Math.max(0, enterP * (1 - exitP));
      const s = Math.max(0.0001, p);
      const liftY = (1 - enterP) * -1.4 + exitP * 2.2;

      // Front lit voxel cap
      dummy.position.set(c.x * voxelSize, c.y * voxelSize + liftY, (depth * 0.5) * voxelSize);
      dummy.scale.set(voxelSize * s, voxelSize * s, voxelSize * 0.65 * s);
      dummy.updateMatrix();
      fMesh.setMatrixAt(i, dummy.matrix);

      // Deep 3D extruded bevel body behind
      dummy.position.set(c.x * voxelSize, c.y * voxelSize + liftY, -0.15 * voxelSize);
      dummy.scale.set(voxelSize * 1.02 * s, voxelSize * 1.02 * s, voxelSize * depth * s);
      dummy.updateMatrix();
      bMesh.setMatrixAt(i, dummy.matrix);
    }
    fMesh.instanceMatrix.needsUpdate = true;
    bMesh.instanceMatrix.needsUpdate = true;
  }, [cells, frame, fps, popStartFrame, exitStartFrame, voxelSize, depth]);

  if (cells.length === 0) return null;

  return (
    <group position={position} rotation={rotation}>
      <instancedMesh
        ref={frontRef}
        args={[cubeGeo, frontMat, cells.length]}
        castShadow
        receiveShadow
        frustumCulled={false}
      />
      <instancedMesh
        ref={backRef}
        args={[cubeGeo, backMat, cells.length]}
        castShadow
        receiveShadow
        frustumCulled={false}
      />
    </group>
  );
};
