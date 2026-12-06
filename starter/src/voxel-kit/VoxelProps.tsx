import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { VoxelBuilder, VoxelGrid } from './VoxelGrid';
import { getVoxelMaterial, VoxelMaterialId } from './voxelTextures';
import { useVoxelClock } from './VoxelStage';

/**
 * HIGH-DENSITY COMPOSABLE 3D VOXEL PROP PREFABS (V4.5)
 * Lets any script dress a 3D world to MagicaVoxel / Octopath HD-2D richness
 * in a few clean declarative lines — zero sparse empty walls!
 */

export const VoxelBookshelf: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
}> = ({ position, rotationY = 0, scale = 1 }) => {
  const voxels = useMemo(() => {
    const b = new VoxelBuilder();
    // Outer oak frame (width 3.6, height 4.6, depth 1.2)
    b.slab(-1.7, 2.3, 0, 0.35, 4.6, 1.2, 'oak_dark');
    b.slab(1.7, 2.3, 0, 0.35, 4.6, 1.2, 'oak_dark');
    b.slab(0, 4.65, 0, 3.85, 0.32, 1.32, 'oak_plank');
    b.slab(0, 0.2, 0, 3.8, 0.4, 1.25, 'oak_dark');
    b.slab(0, 2.3, -0.52, 3.4, 4.4, 0.18, 'oak_dark');
    // 3 packed shelves of colorful pixel books + shelf dividers
    for (const sy of [1.0, 2.25, 3.5]) {
      b.slab(0, sy - 0.55, 0, 3.25, 0.18, 1.12, 'oak_plank');
      b.add(-0.95, sy, 0.08, 'book_spine_row', 1.15, 0.92, 0.85);
      b.add(0.18, sy, 0.08, 'book_spine_row', 1.05, 0.96, 0.85);
      b.add(1.15, sy, 0.08, 'book_spine_row', 0.85, 0.86, 0.85);
    }
    // Top decorative Blaze Orange box & brass trophy accent
    b.add(-0.9, 5.1, 0.05, 'paper_stack', 0.9, 0.55, 0.8);
    b.add(0.85, 5.12, 0.05, 'blaze_orange', 0.65, 0.65, 0.65);
    return b.list;
  }, []);

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <VoxelGrid voxels={voxels} />
    </group>
  );
};

export const VoxelPlant: React.FC<{
  position: [number, number, number];
  scale?: number;
}> = ({ position, scale = 1 }) => {
  const { frame } = useVoxelClock();
  const sway = Math.sin(frame * 0.07 + position[0] * 1.3) * 0.045;

  const potVoxels = useMemo(() => {
    const b = new VoxelBuilder();
    b.slab(0, 0.55, 0, 1.15, 1.1, 1.15, 'terracotta_pot');
    b.slab(0, 1.16, 0, 1.32, 0.22, 1.32, 'terracotta_pot');
    b.slab(0, 1.24, 0, 1.05, 0.12, 1.05, 'oak_dark');
    return b.list;
  }, []);

  const leafVoxels = useMemo(() => {
    const b = new VoxelBuilder();
    b.slab(0, 0.5, 0, 0.28, 1.0, 0.28, 'oak_dark');
    b.add(0, 1.15, 0, 'foliage_pixel', 1.35, 0.72, 1.35);
    b.add(-0.42, 1.68, 0.25, 'foliage_pixel', 0.82, 0.65, 0.82);
    b.add(0.45, 1.62, -0.22, 'foliage_pixel', 0.88, 0.72, 0.88);
    b.add(0.02, 2.08, 0.02, 'foliage_pixel', 0.92, 0.62, 0.92);
    return b.list;
  }, []);

  return (
    <group position={position} scale={scale}>
      <VoxelGrid voxels={potVoxels} />
      <group position={[0, 1.15, 0]} rotation={[0, 0, sway]}>
        <VoxelGrid voxels={leafVoxels} />
      </group>
    </group>
  );
};

export const VoxelHangingLamp: React.FC<{
  position: [number, number, number];
  cordHeight?: number;
  lightIntensity?: number;
  lightColor?: string;
  showBeam?: boolean;
}> = ({
  position,
  cordHeight = 3.2,
  lightIntensity = 12,
  lightColor = '#FFE4B5',
  showBeam = true,
}) => {
  const voxels = useMemo(() => {
    const b = new VoxelBuilder();
    b.slab(0, cordHeight * 0.5 + 0.5, 0, 0.14, cordHeight, 0.14, 'slate_dark');
    b.slab(0, 0.45, 0, 1.55, 0.34, 1.55, 'brass_trim');
    b.slab(0, 0.18, 0, 1.82, 0.26, 1.82, 'slate_dark');
    b.slab(0, -0.05, 0, 0.95, 0.28, 0.95, 'warm_lamp_glow');
    return b.list;
  }, [cordHeight]);

  return (
    <group position={position}>
      <VoxelGrid voxels={voxels} castShadow={false} />
      <pointLight position={[0, -0.6, 0]} color={lightColor} intensity={lightIntensity} distance={16} />
      {showBeam && (
        <mesh position={[0, -3.1, 0]}>
          <coneGeometry args={[2.9, 5.8, 16, 1, true]} />
          <meshBasicMaterial
            color={lightColor}
            transparent
            opacity={0.075}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
};

export const VoxelServerRack: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  status?: 'ok' | 'warn' | 'error';
  scale?: number;
}> = ({ position, rotationY = 0, status = 'ok', scale = 1 }) => {
  const { frame } = useVoxelClock();
  const blinkOn = Math.floor((frame + position[0] * 3) / 8) % 2 === 0;
  const beaconMat: VoxelMaterialId =
    status === 'error'
      ? blinkOn
        ? 'crimson_alert'
        : 'slate_dark'
      : status === 'warn'
      ? blinkOn
        ? 'orange_glow'
        : 'amber_gold'
      : 'emerald_ok';

  const voxels = useMemo(() => {
    const b = new VoxelBuilder();
    b.slab(0, 2.4, 0, 2.1, 4.8, 1.8, 'slate_dark');
    b.slab(0, 2.4, 0.88, 1.82, 4.3, 0.18, 'server_rack_front');
    b.slab(0, 4.92, 0, 2.2, 0.24, 1.9, 'steel_panel');
    b.slab(-0.98, 2.4, 0.92, 0.12, 4.4, 0.14, 'blaze_orange');
    return b.list;
  }, []);

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <VoxelGrid voxels={voxels} />
      <mesh position={[0.68, 4.55, 0.98]}>
        <boxGeometry args={[0.32, 0.24, 0.18]} />
        <primitive object={getVoxelMaterial(beaconMat)} attach="material" />
      </mesh>
    </group>
  );
};

export const VoxelWorkstation: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  status?: 'ok' | 'busy' | 'error';
  scale?: number;
}> = ({ position, rotationY = 0, status = 'ok', scale = 1 }) => {
  const screenMat: VoxelMaterialId =
    status === 'error' ? 'crt_error' : status === 'busy' ? 'crt_orange' : 'crt_screen';
  const lampMat: VoxelMaterialId =
    status === 'error' ? 'crimson_alert' : status === 'busy' ? 'orange_glow' : 'emerald_ok';

  const voxels = useMemo(() => {
    const b = new VoxelBuilder();
    // Rich oak desk + frame legs
    b.slab(0, 1.2, 0, 4.2, 0.34, 2.1, 'oak_plank');
    b.slab(-1.85, 0.55, -0.8, 0.36, 1.1, 0.36, 'oak_dark');
    b.slab(1.85, 0.55, -0.8, 0.36, 1.1, 0.36, 'oak_dark');
    b.slab(-1.85, 0.55, 0.8, 0.36, 1.1, 0.36, 'oak_dark');
    b.slab(1.85, 0.55, 0.8, 0.36, 1.1, 0.36, 'oak_dark');
    // Dual monitor stand & pixel screens
    b.slab(-0.45, 2.02, -0.42, 1.55, 1.15, 0.35, screenMat);
    b.slab(0.95, 1.92, -0.35, 1.05, 0.95, 0.32, status === 'error' ? 'crt_error' : 'crt_orange');
    // Keyboard + coffee mug + papers
    b.slab(-0.2, 1.44, 0.42, 1.6, 0.14, 0.52, 'slate_dark');
    b.add(-1.55, 1.72, 0.15, 'paper_stack', 0.85, 0.72, 0.85);
    b.add(1.62, 1.58, 0.48, 'blaze_orange', 0.34, 0.42, 0.34);
    // Desk status lamp
    b.slab(1.75, 2.25, -0.78, 0.16, 1.85, 0.16, 'steel_panel');
    b.add(1.75, 3.2, -0.78, lampMat, 0.55, 0.48, 0.55);
    return b.list;
  }, [screenMat, lampMat]);

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <VoxelGrid voxels={voxels} />
    </group>
  );
};

export const VoxelCrateStack: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  accent?: VoxelMaterialId;
}> = ({ position, rotationY = 0, accent = 'blaze_orange' }) => {
  const voxels = useMemo(() => {
    const b = new VoxelBuilder();
    b.add(-0.6, 0.5, 0, 'oak_plank', 1.1, 1.0, 1.1);
    b.add(0.62, 0.5, 0.12, 'oak_dark', 1.05, 1.0, 1.05);
    b.add(-0.15, 1.48, 0.05, accent, 0.96, 0.96, 0.96);
    b.add(0.7, 1.38, 0.15, 'paper_stack', 0.78, 0.74, 0.78);
    return b.list;
  }, [accent]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <VoxelGrid voxels={voxels} />
    </group>
  );
};

export const VoxelWallFrame: React.FC<{
  position: [number, number, number];
  width?: number;
  height?: number;
  mat?: VoxelMaterialId;
}> = ({ position, width = 4.2, height = 2.8, mat = 'chalkboard' }) => {
  const voxels = useMemo(() => {
    const b = new VoxelBuilder();
    b.slab(0, 0, 0, width, height, 0.24, mat);
    b.slab(0, height * 0.5 + 0.14, 0.05, width + 0.4, 0.24, 0.34, 'brass_trim');
    b.slab(0, -height * 0.5 - 0.14, 0.05, width + 0.4, 0.24, 0.34, 'brass_trim');
    b.slab(-width * 0.5 - 0.14, 0, 0.05, 0.24, height + 0.4, 0.34, 'brass_trim');
    b.slab(width * 0.5 + 0.14, 0, 0.05, 0.24, height + 0.4, 0.34, 'brass_trim');
    return b.list;
  }, [width, height, mat]);

  return (
    <group position={position}>
      <VoxelGrid voxels={voxels} castShadow={false} />
    </group>
  );
};

/**
 * Volumetric Angled Sunbeam / Tyndall God-Ray Plane (Octopath HD-2D studio atmosphere!)
 */
export const VoxelGodRay: React.FC<{
  position: [number, number, number];
  rotationZ?: number;
  rotationY?: number;
  width?: number;
  height?: number;
  color?: string;
  opacity?: number;
}> = ({
  position,
  rotationZ = -0.32,
  rotationY = 0,
  width = 4.8,
  height = 14,
  color = '#FFF2CF',
  opacity = 0.095,
}) => {
  const { frame } = useVoxelClock();
  const pulse = opacity * (0.9 + 0.1 * Math.sin(frame * 0.05 + position[0]));
  return (
    <mesh position={position} rotation={[0, rotationY, rotationZ]}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={pulse}
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
};

const particleGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);

/**
 * Atmospheric Drifting 3D Pixel Dust Motes / Blaze Orange Sparks
 */
export const VoxelFloatingParticles: React.FC<{
  count?: number;
  bounds?: [number, number, number];
  center?: [number, number, number];
  color?: string;
}> = ({
  count = 42,
  bounds = [24, 10, 18],
  center = [0, 5.2, -3],
  color = '#FF9C66',
}) => {
  const { frame } = useVoxelClock();
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const seeds = useMemo(() => {
    const out: Array<{ x: number; y: number; z: number; sp: number; ph: number; sc: number }> = [];
    for (let i = 0; i < count; i++) {
      const h1 = Math.sin(i * 78.233 + 1.1) * 43758.5453;
      const h2 = Math.sin(i * 45.164 + 7.7) * 43758.5453;
      const h3 = Math.sin(i * 93.719 + 3.3) * 43758.5453;
      const f = (v: number) => v - Math.floor(v);
      out.push({
        x: (f(h1) - 0.5) * bounds[0],
        y: (f(h2) - 0.5) * bounds[1],
        z: (f(h3) - 0.5) * bounds[2],
        sp: 0.018 + f(h1 + h2) * 0.025,
        ph: f(h2 + h3) * Math.PI * 2,
        sc: 0.65 + f(h1 + h3) * 0.9,
      });
    }
    return out;
  }, [count, bounds]);

  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
      }),
    [color]
  );

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i];
      const yCycle = ((s.y + frame * s.sp + bounds[1] * 0.5) % bounds[1]) - bounds[1] * 0.5;
      dummy.position.set(
        center[0] + s.x + Math.sin(frame * 0.04 + s.ph) * 0.35,
        center[1] + yCycle,
        center[2] + s.z
      );
      dummy.rotation.set(frame * 0.03 + s.ph, frame * 0.04, 0);
      dummy.scale.setScalar(s.sc);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [frame, seeds, center, bounds]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[particleGeo, mat, seeds.length]}
      frustumCulled={false}
    />
  );
};
