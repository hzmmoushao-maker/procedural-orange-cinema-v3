import { AeEaseName } from '../ae-kit/aeCurves';
import { VoxelCameraKeyframe } from './VoxelStage';

/**
 * CINEMATIC 3D CAMERA CHOREOGRAPHY MACROS (V4.5)
 * Generates true curved 3D orbits, dramatic crane sweeps, low-angle pushes, and
 * velocity-blurred 3D whip-pans — eradicating linear left-right slideshow panning!
 */

const degToRad = (d: number) => (d * Math.PI) / 180;

/**
 * Smooth true curved orbital arc around a 3D focal point (samples curved segments so camera never cuts a flat chord)
 */
export const camOrbitArc = (opts: {
  startFrame: number;
  endFrame: number;
  center: [number, number, number];
  radius: number;
  endRadius?: number;
  startHeight: number;
  endHeight?: number;
  startAngleDeg: number;
  endAngleDeg: number;
  fov?: number;
  endFov?: number;
  steps?: number;
}): VoxelCameraKeyframe[] => {
  const {
    startFrame,
    endFrame,
    center,
    radius,
    endRadius = radius,
    startHeight,
    endHeight = startHeight,
    startAngleDeg,
    endAngleDeg,
    fov = 38,
    endFov = fov,
    steps = 6,
  } = opts;

  const keys: VoxelCameraKeyframe[] = [];
  for (let i = 0; i <= steps; i++) {
    const raw = i / steps;
    // Smooth cinema S-curve along the orbit
    const t = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
    const f = Math.round(startFrame + (endFrame - startFrame) * raw);
    const rad = degToRad(startAngleDeg + (endAngleDeg - startAngleDeg) * t);
    const r = radius + (endRadius - radius) * t;
    const h = startHeight + (endHeight - startHeight) * t;
    keys.push({
      frame: f,
      pos: [
        center[0] + Math.sin(rad) * r,
        h,
        center[2] + Math.cos(rad) * r,
      ],
      lookAt: center,
      fov: fov + (endFov - fov) * t,
      ease: 'linear',
    });
  }
  return keys;
};

/**
 * Dramatic Low-to-High Crane Reveal or High-to-Low Swoop Dive
 */
export const camCraneReveal = (opts: {
  startFrame: number;
  endFrame: number;
  fromPos: [number, number, number];
  fromLookAt: [number, number, number];
  toPos: [number, number, number];
  toLookAt: [number, number, number];
  fromFov?: number;
  toFov?: number;
  ease?: AeEaseName;
}): VoxelCameraKeyframe[] => [
  {
    frame: opts.startFrame,
    pos: opts.fromPos,
    lookAt: opts.fromLookAt,
    fov: opts.fromFov ?? 36,
  },
  {
    frame: opts.endFrame,
    pos: opts.toPos,
    lookAt: opts.toLookAt,
    fov: opts.toFov ?? 42,
    ease: opts.ease ?? 'expoOut',
  },
];

/**
 * Energetic 10-14 Frame 3D Whip-Pan (automatically activates VoxelStage directional motion blur!)
 */
export const camWhipSwipe = (opts: {
  startFrame: number;
  durationFrames?: number;
  fromPos: [number, number, number];
  fromLookAt: [number, number, number];
  toPos: [number, number, number];
  toLookAt: [number, number, number];
  fov?: number;
}): VoxelCameraKeyframe[] => [
  {
    frame: opts.startFrame,
    pos: opts.fromPos,
    lookAt: opts.fromLookAt,
    fov: opts.fov ?? 38,
  },
  {
    frame: opts.startFrame + (opts.durationFrames ?? 12),
    pos: opts.toPos,
    lookAt: opts.toLookAt,
    fov: opts.fov ?? 38,
    ease: 'aeWhip',
  },
];

/**
 * Hero Low-Angle Dolly Push-In with subtle perspective tightening
 */
export const camHeroPush = (opts: {
  startFrame: number;
  endFrame: number;
  target: [number, number, number];
  angleDeg?: number;
  startDist: number;
  endDist: number;
  startHeight: number;
  endHeight?: number;
  startFov?: number;
  endFov?: number;
  ease?: AeEaseName;
}): VoxelCameraKeyframe[] => {
  const rad = degToRad(opts.angleDeg ?? -18);
  const p0: [number, number, number] = [
    opts.target[0] + Math.sin(rad) * opts.startDist,
    opts.startHeight,
    opts.target[2] + Math.cos(rad) * opts.startDist,
  ];
  const p1: [number, number, number] = [
    opts.target[0] + Math.sin(rad) * opts.endDist,
    opts.endHeight ?? opts.startHeight * 0.85,
    opts.target[2] + Math.cos(rad) * opts.endDist,
  ];
  return [
    { frame: opts.startFrame, pos: p0, lookAt: opts.target, fov: opts.startFov ?? 40 },
    {
      frame: opts.endFrame,
      pos: p1,
      lookAt: opts.target,
      fov: opts.endFov ?? 34,
      ease: opts.ease ?? 'cinemaSnappy',
    },
  ];
};

/**
 * Merges and deduplicates consecutive camera macro keyframe arrays cleanly by frame order
 */
export const chainCameraMoves = (
  ...segments: VoxelCameraKeyframe[][]
): VoxelCameraKeyframe[] => {
  const merged = new Map<number, VoxelCameraKeyframe>();
  for (const seg of segments) {
    for (const k of seg) {
      merged.set(k.frame, k);
    }
  }
  return Array.from(merged.values()).sort((a, b) => a.frame - b.frame);
};
