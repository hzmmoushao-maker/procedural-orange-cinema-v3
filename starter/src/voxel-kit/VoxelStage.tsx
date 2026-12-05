import React, { createContext, useContext, useId, useLayoutEffect } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AE_EASE, AeEaseName } from '../ae-kit/aeCurves';

export interface VoxelClockContextValue {
  frame: number;
  fps: number;
}

const VoxelClockContext = createContext<VoxelClockContextValue>({ frame: 0, fps: 30 });
export const useVoxelClock = () => useContext(VoxelClockContext);

export interface VoxelCameraKeyframe {
  frame: number;
  pos: [number, number, number];
  lookAt: [number, number, number];
  fov?: number;
  ease?: AeEaseName;
}

const sampleVoxelCamera = (frame: number, keys: VoxelCameraKeyframe[]) => {
  if (keys.length === 0) {
    return { pos: [0, 8, 16] as [number, number, number], lookAt: [0, 2, 0] as [number, number, number], fov: 38 };
  }
  if (frame <= keys[0].frame) {
    return { pos: keys[0].pos, lookAt: keys[0].lookAt, fov: keys[0].fov ?? 38 };
  }
  const last = keys[keys.length - 1];
  if (frame >= last.frame) {
    return { pos: last.pos, lookAt: last.lookAt, fov: last.fov ?? 38 };
  }
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (frame >= a.frame && frame <= b.frame) {
      const span = Math.max(1e-5, b.frame - a.frame);
      const rawT = Math.max(0, Math.min(1, (frame - a.frame) / span));
      const p = AE_EASE[b.ease ?? 'cinemaSnappy'](rawT);
      const lerp = (u: number, v: number) => u + (v - u) * p;
      return {
        pos: [
          lerp(a.pos[0], b.pos[0]),
          lerp(a.pos[1], b.pos[1]),
          lerp(a.pos[2], b.pos[2]),
        ] as [number, number, number],
        lookAt: [
          lerp(a.lookAt[0], b.lookAt[0]),
          lerp(a.lookAt[1], b.lookAt[1]),
          lerp(a.lookAt[2], b.lookAt[2]),
        ] as [number, number, number],
        fov: lerp(a.fov ?? 38, b.fov ?? 38),
      };
    }
  }
  return { pos: last.pos, lookAt: last.lookAt, fov: last.fov ?? 38 };
};

const VoxelCameraController: React.FC<{ keyframes: VoxelCameraKeyframe[] }> = ({ keyframes }) => {
  const { frame } = useVoxelClock();
  const { camera } = useThree();

  useLayoutEffect(() => {
    const cam = sampleVoxelCamera(frame, keyframes);
    const driftX = Math.sin(frame * 0.04) * 0.06;
    const driftY = Math.cos(frame * 0.032) * 0.04;
    camera.position.set(cam.pos[0] + driftX, cam.pos[1] + driftY, cam.pos[2]);
    camera.lookAt(cam.lookAt[0], cam.lookAt[1], cam.lookAt[2]);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = cam.fov;
      camera.near = 0.2;
      camera.far = 220;
      camera.updateProjectionMatrix();
    }
  }, [frame, keyframes, camera]);

  return null;
};

export type VoxelLightingPreset = 'warm_atelier' | 'command_split' | 'indigo_arena';

const PRESETS: Record<
  VoxelLightingPreset,
  {
    bg: string;
    fogColor: string;
    fogNear: number;
    fogFar: number;
    hemiSky: string;
    hemiGround: string;
    hemiIntensity: number;
    keyColor: string;
    keyIntensity: number;
    keyPos: [number, number, number];
    rimColor: string;
    rimIntensity: number;
    rimPos: [number, number, number];
  }
> = {
  warm_atelier: {
    bg: '#EDE6D8',
    fogColor: '#E9E1D2',
    fogNear: 34,
    fogFar: 82,
    hemiSky: '#FFF9EE',
    hemiGround: '#CBB9A0',
    hemiIntensity: 1.05,
    keyColor: '#FFF2DC',
    keyIntensity: 2.05,
    keyPos: [18, 28, 16],
    rimColor: '#FF8547',
    rimIntensity: 0.75,
    rimPos: [-18, 12, -14],
  },
  command_split: {
    bg: '#111622',
    fogColor: '#111622',
    fogNear: 36,
    fogFar: 86,
    hemiSky: '#DCE8FF',
    hemiGround: '#1E2433',
    hemiIntensity: 0.82,
    keyColor: '#FFF0D8',
    keyIntensity: 1.95,
    keyPos: [16, 26, 18],
    rimColor: '#F25114',
    rimIntensity: 1.4,
    rimPos: [-16, 14, -10],
  },
  indigo_arena: {
    bg: '#131829',
    fogColor: '#131829',
    fogNear: 32,
    fogFar: 78,
    hemiSky: '#9BB7F0',
    hemiGround: '#171C2D',
    hemiIntensity: 0.78,
    keyColor: '#FFF5E4',
    keyIntensity: 2.1,
    keyPos: [14, 24, 18],
    rimColor: '#F25114',
    rimIntensity: 1.25,
    rimPos: [-14, 12, -12],
  },
};

export interface VoxelStageProps {
  keyframes: VoxelCameraKeyframe[];
  preset?: VoxelLightingPreset;
  shutterBlur?: boolean;
  overlay2D?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Full-Bleed @remotion/three 3D Voxel Stage (Edge-to-Edge Real 3D World + AE Camera + Optional 2D Foreground Character Layer)
 */
export const VoxelStage: React.FC<VoxelStageProps> = ({
  keyframes,
  preset = 'warm_atelier',
  shutterBlur = true,
  overlay2D,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const filterId = useId().replace(/:/g, '');
  const p = PRESETS[preset];

  // Compute 3D camera lateral/vertical speed for velocity-coupled directional whip blur
  const prev = sampleVoxelCamera(frame - 0.5, keyframes);
  const next = sampleVoxelCamera(frame + 0.5, keyframes);
  const dx = Math.abs(next.pos[0] - prev.pos[0]) + Math.abs(next.lookAt[0] - prev.lookAt[0]);
  const dy = Math.abs(next.pos[1] - prev.pos[1]) + Math.abs(next.lookAt[1] - prev.lookAt[1]);
  const blurX = shutterBlur ? Math.min(20, Math.max(0, (dx - 0.55) * 6.5)) : 0;
  const blurY = shutterBlur ? Math.min(18, Math.max(0, (dy - 0.55) * 6.5)) : 0;
  const useBlur = blurX > 1.0 || blurY > 1.0;

  return (
    <AbsoluteFill style={{ backgroundColor: p.bg, overflow: 'hidden' }}>
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <defs>
          <filter id={`vblur-${filterId}`} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur in="SourceGraphic" stdDeviation={`${blurX.toFixed(1)} ${blurY.toFixed(1)}`} />
          </filter>
        </defs>
      </svg>

      <AbsoluteFill style={{ filter: useBlur ? `url(#vblur-${filterId})` : undefined }}>
        <ThreeCanvas
          width={width}
          height={height}
          shadows
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
          }}
        >
          <VoxelClockContext.Provider value={{ frame, fps }}>
            <color attach="background" args={[p.bg]} />
            <fog attach="fog" args={[p.fogColor, p.fogNear, p.fogFar]} />

            <hemisphereLight args={[p.hemiSky, p.hemiGround, p.hemiIntensity]} />
            <directionalLight
              position={p.keyPos}
              color={p.keyColor}
              intensity={p.keyIntensity}
              castShadow
              shadow-mapSize-width={2048}
              shadow-mapSize-height={2048}
              shadow-camera-left={-26}
              shadow-camera-right={26}
              shadow-camera-top={26}
              shadow-camera-bottom={-26}
              shadow-camera-near={1}
              shadow-camera-far={90}
              shadow-bias={-0.0006}
            />
            <directionalLight position={p.rimPos} color={p.rimColor} intensity={p.rimIntensity} />

            <VoxelCameraController keyframes={keyframes} />
            {children}
          </VoxelClockContext.Provider>
        </ThreeCanvas>
      </AbsoluteFill>

      {/* Subtle Cinema Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background:
            preset === 'warm_atelier'
              ? 'radial-gradient(ellipse 80% 78% at 50% 50%, transparent 62%, rgba(28, 22, 16, 0.22) 100%)'
              : 'radial-gradient(ellipse 80% 78% at 50% 50%, transparent 56%, rgba(4, 6, 12, 0.48) 100%)',
        }}
      />

      {/* Optional 2D Foreground Character / HUD Layer (2D-over-3D depth staging) */}
      {overlay2D && <AbsoluteFill style={{ pointerEvents: 'none' }}>{overlay2D}</AbsoluteFill>}
    </AbsoluteFill>
  );
};
