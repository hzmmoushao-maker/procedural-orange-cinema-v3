import React, { createContext, useContext, useId, useLayoutEffect } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AE_EASE, AeEaseName, smoothNoise1D } from '../ae-kit/aeCurves';

export interface Studio3DClockValue {
  frame: number;
  fps: number;
}

const Studio3DClockContext = createContext<Studio3DClockValue>({ frame: 0, fps: 30 });
export const useStudio3DClock = () => useContext(Studio3DClockContext);

export const Studio3DClockProvider: React.FC<{
  frame: number;
  fps: number;
  children: React.ReactNode;
}> = ({ frame, fps, children }) => (
  <Studio3DClockContext.Provider value={{ frame, fps }}>{children}</Studio3DClockContext.Provider>
);

export interface Studio3DCameraKeyframe {
  frame: number;
  pos: [number, number, number];
  lookAt: [number, number, number];
  fov?: number;
  ease?: AeEaseName;
}

const sampleStudioCamera = (frame: number, keys: Studio3DCameraKeyframe[]) => {
  if (keys.length === 0) {
    return {
      pos: [0, 5, 14] as [number, number, number],
      lookAt: [0, 2, 0] as [number, number, number],
      fov: 36,
    };
  }
  if (frame <= keys[0].frame) {
    return { pos: keys[0].pos, lookAt: keys[0].lookAt, fov: keys[0].fov ?? 36 };
  }
  const last = keys[keys.length - 1];
  if (frame >= last.frame) {
    return { pos: last.pos, lookAt: last.lookAt, fov: last.fov ?? 36 };
  }
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (frame >= a.frame && frame <= b.frame) {
      const span = Math.max(1e-5, b.frame - a.frame);
      const rawT = Math.max(0, Math.min(1, (frame - a.frame) / span));
      const p = AE_EASE[b.ease ?? 'aeBrake'](rawT);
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
        fov: lerp(a.fov ?? 36, b.fov ?? 36),
      };
    }
  }
  return { pos: last.pos, lookAt: last.lookAt, fov: last.fov ?? 36 };
};

const StudioCameraController: React.FC<{
  keyframes: Studio3DCameraKeyframe[];
  handheldDrift: number;
}> = ({ keyframes, handheldDrift }) => {
  const { frame } = useStudio3DClock();
  const { camera } = useThree();

  useLayoutEffect(() => {
    const cam = sampleStudioCamera(frame, keyframes);
    const dx = smoothNoise1D(frame * 0.022, 2) * 0.065 * handheldDrift;
    const dy = smoothNoise1D(frame * 0.019, 9) * 0.045 * handheldDrift;
    const dz = smoothNoise1D(frame * 0.017, 17) * 0.03 * handheldDrift;
    camera.position.set(cam.pos[0] + dx, cam.pos[1] + dy, cam.pos[2] + dz);
    camera.lookAt(cam.lookAt[0], cam.lookAt[1], cam.lookAt[2]);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = cam.fov;
      camera.near = 0.2;
      camera.far = 220;
      camera.updateProjectionMatrix();
    }
  }, [frame, keyframes, handheldDrift, camera]);

  return null;
};

export type Studio3DPreset =
  | 'gallery_daylight'
  | 'obsidian_darkroom'
  | 'warm_limestone'
  | 'architectural_navy';

interface StudioLightSpec {
  bg: string;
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
  exposure: number;
  isLight: boolean;
}

const STUDIO_PRESETS: Record<Studio3DPreset, StudioLightSpec> = {
  gallery_daylight: {
    bg: '#EFEAE0',
    fogNear: 22,
    fogFar: 60,
    hemiSky: '#FFFDF8',
    hemiGround: '#D6CDC0',
    hemiIntensity: 1.15,
    keyColor: '#FFF6E8',
    keyIntensity: 2.1,
    keyPos: [16, 26, 14],
    rimColor: '#DCE6F5',
    rimIntensity: 0.48,
    rimPos: [-14, 10, -10],
    bounceColor: '#F5EFE4',
    bounceIntensity: 0.35,
    exposure: 1.04,
    isLight: true,
  },
  warm_limestone: {
    bg: '#E8E1D4',
    fogNear: 20,
    fogFar: 56,
    hemiSky: '#FFF9EE',
    hemiGround: '#CBBFA9',
    hemiIntensity: 1.08,
    keyColor: '#FFEED4',
    keyIntensity: 2.2,
    keyPos: [18, 24, 12],
    rimColor: '#F28B50',
    rimIntensity: 0.45,
    rimPos: [-16, 12, -12],
    bounceColor: '#E5ECF8',
    bounceIntensity: 0.32,
    exposure: 1.04,
    isLight: true,
  },
  obsidian_darkroom: {
    bg: '#0B0D12',
    fogNear: 18,
    fogFar: 50,
    hemiSky: '#CBD6EC',
    hemiGround: '#151924',
    hemiIntensity: 0.82,
    keyColor: '#FFF4E6',
    keyIntensity: 2.2,
    keyPos: [14, 24, 16],
    rimColor: '#F25114',
    rimIntensity: 0.92,
    rimPos: [-16, 12, -10],
    bounceColor: '#6E82AD',
    bounceIntensity: 0.48,
    exposure: 1.06,
    isLight: false,
  },
  architectural_navy: {
    bg: '#0D1422',
    fogNear: 18,
    fogFar: 52,
    hemiSky: '#BDD2F5',
    hemiGround: '#162033',
    hemiIntensity: 0.88,
    keyColor: '#F4F7FF',
    keyIntensity: 2.15,
    keyPos: [15, 26, 15],
    rimColor: '#F25114',
    rimIntensity: 0.98,
    rimPos: [-16, 12, -10],
    bounceColor: '#5678B0',
    bounceIntensity: 0.52,
    exposure: 1.06,
    isLight: false,
  },
};

export interface StudioStage3DProps {
  keyframes: Studio3DCameraKeyframe[];
  preset?: Studio3DPreset;
  handheldDrift?: number;
  shutterBlur?: boolean;
  vignette?: boolean;
  overlay2D?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * V5.1 Architectural Studio Monochrome 3D Stage
 * Museum-grade Tadao Ando / Dieter Rams cyclorama & darkroom 3D vessel that seamlessly
 * matches V5.0 2D Editorial typography & 85/12/3 Blaze Orange discipline.
 */
export const StudioStage3D: React.FC<StudioStage3DProps> = ({
  keyframes,
  preset = 'gallery_daylight',
  handheldDrift = 1,
  shutterBlur = true,
  vignette = true,
  overlay2D,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const filterId = useId().replace(/:/g, '');
  const p = STUDIO_PRESETS[preset];

  const prev = sampleStudioCamera(frame - 0.5, keyframes);
  const next = sampleStudioCamera(frame + 0.5, keyframes);
  const dx = Math.abs(next.pos[0] - prev.pos[0]) + Math.abs(next.lookAt[0] - prev.lookAt[0]);
  const dy = Math.abs(next.pos[1] - prev.pos[1]) + Math.abs(next.lookAt[1] - prev.lookAt[1]);
  const blurX = shutterBlur ? Math.min(20, Math.max(0, (dx - 0.55) * 6.5)) : 0;
  const blurY = shutterBlur ? Math.min(18, Math.max(0, (dy - 0.55) * 6.5)) : 0;
  const useBlur = blurX > 1.0 || blurY > 1.0;

  return (
    <AbsoluteFill style={{ backgroundColor: p.bg, overflow: 'hidden' }}>
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <defs>
          <filter id={`s3dblur-${filterId}`} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur in="SourceGraphic" stdDeviation={`${blurX.toFixed(1)} ${blurY.toFixed(1)}`} />
          </filter>
        </defs>
      </svg>

      <AbsoluteFill style={{ filter: useBlur ? `url(#s3dblur-${filterId})` : undefined }}>
        <ThreeCanvas
          width={width}
          height={height}
          shadows
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: p.exposure,
          }}
        >
          <Studio3DClockProvider frame={frame} fps={fps}>
            <color attach="background" args={[p.bg]} />
            <fog attach="fog" args={[p.bg, p.fogNear, p.fogFar]} />

            <hemisphereLight args={[p.hemiSky, p.hemiGround, p.hemiIntensity]} />
            <directionalLight
              position={p.keyPos}
              color={p.keyColor}
              intensity={p.keyIntensity}
              castShadow
              shadow-mapSize-width={2048}
              shadow-mapSize-height={2048}
              shadow-camera-left={-24}
              shadow-camera-right={24}
              shadow-camera-top={24}
              shadow-camera-bottom={-24}
              shadow-camera-near={1}
              shadow-camera-far={90}
              shadow-bias={-0.0004}
            />
            <directionalLight position={p.rimPos} color={p.rimColor} intensity={p.rimIntensity} />
            <directionalLight position={[0, 8, 20]} color={p.bounceColor} intensity={p.bounceIntensity} />

            <StudioCameraController keyframes={keyframes} handheldDrift={handheldDrift} />
            {children}
          </Studio3DClockProvider>
        </ThreeCanvas>
      </AbsoluteFill>

      {vignette && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background: p.isLight
              ? 'radial-gradient(ellipse 82% 80% at 50% 50%, transparent 66%, rgba(28, 24, 18, 0.14) 100%)'
              : 'radial-gradient(ellipse 80% 78% at 50% 50%, transparent 56%, rgba(4, 6, 10, 0.46) 100%)',
          }}
        />
      )}

      {overlay2D && <AbsoluteFill style={{ pointerEvents: 'none' }}>{overlay2D}</AbsoluteFill>}
    </AbsoluteFill>
  );
};
