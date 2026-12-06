import React, { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { continueRender, delayRender, staticFile } from 'remotion';
import { aeSpring } from '../ae-kit/aeCurves';
import { useVoxelClock } from './VoxelStage';

interface LoadedSprite {
  tex: THREE.Texture;
  aspect: number;
}

const spriteTexCache = new Map<string, LoadedSprite>();
const spritePromiseCache = new Map<string, Promise<LoadedSprite>>();

const preloadOneSprite = (src: string): Promise<LoadedSprite> => {
  const existing = spriteTexCache.get(src);
  if (existing) return Promise.resolve(existing);
  const inflight = spritePromiseCache.get(src);
  if (inflight) return inflight;

  const p = new Promise<LoadedSprite>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const tex = new THREE.Texture(img);
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      tex.generateMipmaps = false;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      const aspect = img.naturalHeight > 0 ? img.naturalWidth / img.naturalHeight : 0.72;
      const result = { tex, aspect };
      spriteTexCache.set(src, result);
      resolve(result);
    };
    img.onerror = (err) => reject(err);
    img.src = staticFile(src);
  });
  spritePromiseCache.set(src, p);
  return p;
};

/**
 * Call OUTSIDE <ThreeCanvas> (e.g. in MainFilm) so every pixel sprite texture is 100%
 * loaded synchronously BEFORE the first WebGL frame renders!
 */
export const useVoxelSprites = (srcs: string[]): boolean => {
  const key = srcs.join('|');
  const allCached = srcs.every((s) => spriteTexCache.has(s));
  const [ready, setReady] = useState(allCached);

  useEffect(() => {
    if (srcs.every((s) => spriteTexCache.has(s))) {
      setReady(true);
      return;
    }
    const handle = delayRender(`Preloading voxel sprites: ${key}`);
    Promise.all(srcs.map((s) => preloadOneSprite(s)))
      .then(() => {
        setReady(true);
        continueRender(handle);
      })
      .catch(() => {
        setReady(true);
        continueRender(handle);
      });
  }, [key]);

  return ready;
};

const tagTexCache = new Map<string, { tex: THREE.CanvasTexture; aspect: number }>();

const getPixelTagTexture = (text: string, bg: string, fg: string, border: string) => {
  const key = `${text}|${bg}|${fg}|${border}`;
  const existing = tagTexCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const font = '800 34px "DingTalkJinBuTi", "Inter", "PingFang SC", sans-serif';
  ctx.font = font;
  const tw = Math.ceil(ctx.measureText(text).width);
  const w = Math.max(120, tw + 44);
  const h = 64;
  canvas.width = w;
  canvas.height = h;

  ctx.fillStyle = border;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = bg;
  ctx.fillRect(5, 5, w - 10, h - 10);

  ctx.font = font;
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + 1);

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  const res = { tex, aspect: w / h };
  tagTexCache.set(key, res);
  return res;
};

export type PixelActorAnim = 'idle' | 'hop' | 'sprint' | 'panic' | 'cheer';

export interface PixelActorPoseBeat {
  startFrame: number;
  src: string;
  anim?: PixelActorAnim;
  flipX?: boolean;
  tag?: string;
  tagBorder?: string;
}

export interface PixelActor3DProps {
  /** Single sprite path (or fallback if poses provided) */
  src?: string;
  /** Beat-reactive pose switcher: swaps sprite/expression/anim with squash-stretch pop on spoken beats! */
  poses?: PixelActorPoseBeat[];
  position: [number, number, number];
  height?: number;
  flipX?: boolean;
  rotationY?: number;
  anim?: PixelActorAnim;
  animPhase?: number;
  popStartFrame?: number;
  tag?: string;
  tagBg?: string;
  tagFg?: string;
  tagBorder?: string;
  tagVisibleFrom?: number;
}

/**
 * HD-2D Pixel Art Sprite Billboard grounded in 3D Voxel Space (V4.5: Beat-Reactive Multi-Pose Acting + Squash-Stretch Pop!)
 */
export const PixelActor3D: React.FC<PixelActor3DProps> = ({
  src,
  poses,
  position,
  height = 2.6,
  flipX = false,
  rotationY = 0,
  anim = 'idle',
  animPhase = 0,
  popStartFrame,
  tag,
  tagBg = '#14171F',
  tagFg = '#FFF7EA',
  tagBorder = '#F25114',
  tagVisibleFrom = 0,
}) => {
  const { frame, fps } = useVoxelClock();

  // Resolve active pose beat if poses[] supplied
  const activePose = useMemo(() => {
    if (!poses || poses.length === 0) return null;
    let chosen = poses[0];
    for (const p of poses) {
      if (frame >= p.startFrame) chosen = p;
    }
    return chosen;
  }, [poses, frame]);

  const activeSrc = activePose?.src ?? src ?? '';
  const activeAnim = activePose?.anim ?? anim;
  const activeFlipX = activePose?.flipX ?? flipX;
  const activeTag = activePose?.tag !== undefined ? activePose.tag : tag;
  const activeTagBorder = activePose?.tagBorder ?? tagBorder;

  const [loaded, setLoaded] = useState<LoadedSprite | null>(() =>
    activeSrc ? spriteTexCache.get(activeSrc) ?? null : null
  );

  useEffect(() => {
    if (!activeSrc) return;
    const cached = spriteTexCache.get(activeSrc);
    if (cached) {
      setLoaded(cached);
      return;
    }
    preloadOneSprite(activeSrc).then(setLoaded).catch(() => {});
  }, [activeSrc]);

  const tagObj = useMemo(() => {
    if (!activeTag) return null;
    return getPixelTagTexture(activeTag, tagBg, tagFg, activeTagBorder);
  }, [activeTag, tagBg, tagFg, activeTagBorder]);

  if (!loaded) return null;

  const popScale =
    popStartFrame !== undefined ? aeSpring(frame, fps, popStartFrame, 'bouncy') : 1;
  if (popScale <= 0.01) return null;

  // Squash-and-stretch micro-pop when switching between pose beats
  const switchDt = activePose ? Math.max(0, frame - activePose.startFrame) : 99;
  const switchPulse =
    switchDt < 10 ? Math.sin((switchDt / 10) * Math.PI) * 0.13 : 0;

  const t = frame * 0.22 + animPhase;
  let bobY = 0;
  let tiltZ = 0;
  let squashX = 1 + switchPulse;
  let squashY = 1 - switchPulse * 0.72;

  if (activeAnim === 'idle') {
    bobY = Math.abs(Math.sin(t * 0.55)) * 0.08;
    const breathe = 1 + Math.sin(t * 1.1) * 0.022;
    squashY *= breathe;
    squashX /= breathe;
  } else if (activeAnim === 'hop') {
    const h = Math.abs(Math.sin(t * 1.45));
    bobY = h * 0.52;
    squashY *= 0.92 + h * 0.14;
    squashX *= 1.08 - h * 0.1;
  } else if (activeAnim === 'cheer') {
    const h = Math.abs(Math.sin(t * 1.9));
    bobY = h * 0.65;
    tiltZ = Math.sin(t * 1.9) * 0.09;
    squashY *= 0.9 + h * 0.18;
    squashX *= 1.1 - h * 0.12;
  } else if (activeAnim === 'sprint') {
    bobY = Math.abs(Math.sin(t * 2.4)) * 0.34;
    tiltZ = Math.sin(t * 2.4) * 0.14;
  } else if (activeAnim === 'panic') {
    bobY = Math.abs(Math.sin(t * 3.2)) * 0.22;
    tiltZ = Math.sin(frame * 1.8 + animPhase) * 0.12;
  }

  const width = height * loaded.aspect;
  const tagStart = activePose?.tag !== undefined ? activePose.startFrame : tagVisibleFrom;
  const tagScale =
    activeTag && frame >= tagStart ? aeSpring(frame, fps, tagStart, 'snappy') : 0;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Grounded Soft Contact Shadow Disc */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[width * 0.48 * popScale, 20]} />
        <meshBasicMaterial color="#0A0B0F" transparent opacity={0.38} depthWrite={false} />
      </mesh>

      {/* Crisp Nearest-Neighbor Pixel Sprite Plane */}
      <mesh
        position={[0, (height * 0.5 * squashY + bobY) * popScale, 0]}
        rotation={[0, 0, tiltZ]}
        scale={[(activeFlipX ? -1 : 1) * squashX * popScale, squashY * popScale, 1]}
      >
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial
          map={loaded.tex}
          transparent
          alphaTest={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Floating Crisp Pixel Badge / Speech Tag in True 3D Space */}
      {tagObj && tagScale > 0.02 && (
        <mesh
          position={[0, height + 0.58 + Math.sin(frame * 0.12 + animPhase) * 0.05, 0.25]}
          scale={[tagScale, tagScale, 1]}
        >
          <planeGeometry args={[0.66 * tagObj.aspect, 0.66]} />
          <meshBasicMaterial map={tagObj.tex} transparent side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
};
