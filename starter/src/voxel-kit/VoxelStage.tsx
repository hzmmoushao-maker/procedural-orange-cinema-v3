import React, { createContext, useContext, useId, useLayoutEffect } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AE_EASE, AeEaseName, smoothNoise1D } from '../ae-kit/aeCurves';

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
    return {
      pos: [0, 8, 16] as [number, number, number],
      lookAt: [0, 2, 0] as [number, number, number],
      fov: 38,
    };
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
    const driftX = smoothNoise1D(frame * 0.024, 1) * 0.085;
    const driftY = smoothNoise1D(frame * 0.021, 7) * 0.055;
    const driftZ = smoothNoise1D(frame * 0.018, 13) * 0.035;
    camera.position.set(cam.pos[0] + driftX, cam.pos[1] + driftY, cam.pos[2] + driftZ);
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

export type VoxelLightingPreset =
  | 'warm_atelier'
  | 'command_split'
  | 'indigo_arena'
  | 'golden_sunset_rooftop'
  | 'blueprint_lab';

interface PresetLightingSpec {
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
  bounceColor: string;
  bounceIntensity: number;
}

const PRESETS: Record<VoxelLightingPreset, PresetLightingSpec> = {
  warm_atelier: {
    bg: '#EDE6D8',
    fogColor: '#E9E1D2',
    fogNear: 36,
    fogFar: 88,
    hemiSky: '#FFF9EE',
    hemiGround: '#D2C0A8',
    hemiIntensity: 1.12,
    keyColor: '#FFF2DC',
    keyIntensity: 2.05,
    keyPos: [18, 28, 16],
    rimColor: '#FF8547',
    rimIntensity: 0.78,
    rimPos: [-18, 12, -14],
    bounceColor: '#DCE8FF',
    bounceIntensity: 0.45,
  },
  command_split: {
    bg: '#141A28',
    fogColor: '#141A28',
    fogNear: 36,
    fogFar: 90,
    hemiSky: '#DCE8FF',
    hemiGround: '#2A3348',
    hemiIntensity: 1.0,
    keyColor: '#FFF0D8',
    keyIntensity: 2.0,
    keyPos: [16, 26, 18],
    rimColor: '#F25114',
    rimIntensity: 1.35,
    rimPos: [-16, 14, -10],
    bounceColor: '#6C84B3',
    bounceIntensity: 0.58,
  },
  indigo_arena: {
    bg: '#161C30',
    fogColor: '#161C30',
    fogNear: 34,
    fogFar: 84,
    hemiSky: '#AEC4F5',
    hemiGround: '#232B42',
    hemiIntensity: 0.96,
    keyColor: '#FFF5E4',
    keyIntensity: 2.15,
    keyPos: [14, 24, 18],
    rimColor: '#F25114',
    rimIntensity: 1.25,
    rimPos: [-14, 12, -12],
    bounceColor: '#7692C8',
    bounceIntensity: 0.55,
  },
  golden_sunset_rooftop: {
    bg: '#261D2E',
    fogColor: '#302235',
    fogNear: 34,
    fogFar: 86,
    hemiSky: '#FFD2A6',
    hemiGround: '#3E2D47',
    hemiIntensity: 1.05,
    keyColor: '#FFC98B',
    keyIntensity: 2.25,
    keyPos: [24, 18, 14],
    rimColor: '#FF6B2B',
    rimIntensity: 1.4,
    rimPos: [-20, 14, -12],
    bounceColor: '#9088C2',
    bounceIntensity: 0.55,
  },
  blueprint_lab: {
    bg: '#0E1726',
    fogColor: '#0E1726',
    fogNear: 34,
    fogFar: 86,
    hemiSky: '#B8D4FA',
    hemiGround: '#1A2740',
    hemiIntensity: 0.98,
    keyColor: '#F5F9FF',
    keyIntensity: 2.05,
    keyPos: [15, 28, 16],
    rimColor: '#F25114',
    rimIntensity: 1.45,
    rimPos: [-16, 12, -10],
    bounceColor: '#4F77B5',
    bounceIntensity: 0.62,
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
 * Full-Bleed @remotion/three 3D Voxel Stage (V4.5: Multi-Light Bounce Fill — Zero Crushed Black Wall Voids!)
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
            toneMappingExposure: 1.08,
          }}
        >
          <VoxelClockContext.Provider value={{ frame, fps }}>
            <color attach="background" args={[p.bg]} />
            <fog attach="fog" args={[p.fogColor, p.fogNear, p.fogFar]} />

            {/* Soft 3-point + Rear Bounce Lighting (keeps dark rooms richly readable, zero pitch-black voids!) */}
            <hemisphereLight args={[p.hemiSky, p.hemiGround, p.hemiIntensity]} />
            <directionalLight
              position={p.keyPos}
              color={p.keyColor}
              intensity={p.keyIntensity}
              castShadow
              shadow-mapSize-width={2048}
              shadow-mapSize-height={2048}
              shadow-camera-left={-28}
              shadow-camera-right={28}
              shadow-camera-top={28}
              shadow-camera-bottom={-28}
              shadow-camera-near={1}
              shadow-camera-far={95}
              shadow-bias={-0.0006}
            />
            <directionalLight position={p.rimPos} color={p.rimColor} intensity={p.rimIntensity} />
            <directionalLight position={[0, 8, 22]} color={p.bounceColor} intensity={p.bounceIntensity} />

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
              : 'radial-gradient(ellipse 80% 78% at 50% 50%, transparent 56%, rgba(4, 6, 12, 0.44) 100%)',
        }}
      />

      {/* Optional 2D Foreground Character / HUD Layer (2D-over-3D depth staging) */}
      {overlay2D && <AbsoluteFill style={{ pointerEvents: 'none' }}>{overlay2D}</AbsoluteFill>}
    </AbsoluteFill>
  );
};
