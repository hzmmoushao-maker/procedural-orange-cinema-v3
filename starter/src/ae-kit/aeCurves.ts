import { useEffect, useState } from 'react';
import { continueRender, delayRender, Easing, interpolate, spring, staticFile } from 'remotion';

export const BRAND = {
  orange: '#F25114',
  orangeLight: '#FF6E35',
  orangeDark: '#C43806',
  orangeSoft: 'rgba(242, 81, 20, 0.16)',
  paper: '#F2EFE9',
  paperWarm: '#E9E3D7',
  paperDeep: '#DFD7C8',
  paperInk: '#171615',
  paperMuted: '#6A6359',
  paperGrid: 'rgba(23, 22, 21, 0.075)',
  darkBg: '#0B0C10',
  darkSurface: '#13161E',
  darkCard: '#1A1E29',
  darkBorder: 'rgba(255, 255, 255, 0.11)',
  darkInk: '#F4F1EA',
  darkMuted: '#929BB0',
  darkGrid: 'rgba(255, 255, 255, 0.055)',
  emerald: '#22C55E',
  crimson: '#F43F5E',
  amber: '#F59E0B',
  fontDisplay: '"DingTalkJinBuTi", "SmileySans", "PingFang SC", sans-serif',
  fontAccent: '"SmileySans", "DingTalkJinBuTi", "PingFang SC", sans-serif',
  fontMono: '"Inter", "SF Mono", ui-monospace, monospace',
  fontSerif: '"RobotoSlab", "Tinos", Georgia, serif',
} as const;

export type AeEaseName =
  | 'expoOut'
  | 'expoInOut'
  | 'cinemaSnappy'
  | 'aeLongTail'
  | 'aeWhip'
  | 'aeSlowFastSlow'
  | 'power4Out'
  | 'linear';

export const AE_EASE: Record<AeEaseName, (t: number) => number> = {
  expoOut: Easing.out(Easing.exp),
  expoInOut: Easing.inOut(Easing.exp),
  cinemaSnappy: Easing.bezier(0.16, 1, 0.3, 1),
  aeLongTail: Easing.bezier(0.08, 0.96, 0.16, 1),
  aeWhip: Easing.bezier(0.82, 0, 0.18, 1),
  aeSlowFastSlow: Easing.bezier(0.76, 0, 0.24, 1),
  power4Out: Easing.bezier(0.19, 1, 0.22, 1),
  linear: (t) => t,
};

export type AeSpringName = 'classic' | 'snappy' | 'bouncy' | 'heavySlam';

export const AE_SPRING: Record<
  AeSpringName,
  { stiffness: number; damping: number; mass: number }
> = {
  classic: { stiffness: 170, damping: 26, mass: 1 },
  snappy: { stiffness: 260, damping: 24, mass: 0.9 },
  bouncy: { stiffness: 210, damping: 15, mass: 1 },
  heavySlam: { stiffness: 360, damping: 21, mass: 1.15 },
};

export const aeInterp = (
  frame: number,
  [f0, f1]: [number, number],
  [v0, v1]: [number, number],
  ease: AeEaseName = 'cinemaSnappy'
): number => {
  if (f1 <= f0) return frame >= f1 ? v1 : v0;
  return interpolate(frame, [f0, f1], [v0, v1], {
    easing: AE_EASE[ease],
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
};

export const aeSpring = (
  frame: number,
  fps: number,
  startFrame: number,
  preset: AeSpringName = 'classic'
): number => {
  if (frame < startFrame) return 0;
  return spring({
    frame: frame - startFrame,
    fps,
    config: AE_SPRING[preset],
  });
};

export interface Camera25DKeyframe {
  frame: number;
  x: number;
  y: number;
  zoom: number;
  rotX?: number;
  rotY?: number;
  rotZ?: number;
  focusZ?: number;
  ease?: AeEaseName;
}

export interface EvaluatedCamera25D {
  x: number;
  y: number;
  zoom: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  focusZ: number;
  vx: number;
  vy: number;
  vZoom: number;
  speed: number;
}

const sampleCameraRaw = (frame: number, keyframes: Camera25DKeyframe[]) => {
  if (keyframes.length === 0) {
    return { x: 0, y: 0, zoom: 1, rotX: 0, rotY: 0, rotZ: 0, focusZ: 0 };
  }
  if (frame <= keyframes[0].frame) {
    const k = keyframes[0];
    return {
      x: k.x,
      y: k.y,
      zoom: k.zoom,
      rotX: k.rotX ?? 0,
      rotY: k.rotY ?? 0,
      rotZ: k.rotZ ?? 0,
      focusZ: k.focusZ ?? 0,
    };
  }
  const last = keyframes[keyframes.length - 1];
  if (frame >= last.frame) {
    return {
      x: last.x,
      y: last.y,
      zoom: last.zoom,
      rotX: last.rotX ?? 0,
      rotY: last.rotY ?? 0,
      rotZ: last.rotZ ?? 0,
      focusZ: last.focusZ ?? 0,
    };
  }

  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (frame >= a.frame && frame <= b.frame) {
      const span = Math.max(1e-5, b.frame - a.frame);
      const rawT = (frame - a.frame) / span;
      const easeFn = AE_EASE[b.ease ?? 'cinemaSnappy'];
      const p = easeFn(Math.max(0, Math.min(1, rawT)));
      const lerp = (u: number, v: number) => u + (v - u) * p;
      return {
        x: lerp(a.x, b.x),
        y: lerp(a.y, b.y),
        zoom: lerp(a.zoom, b.zoom),
        rotX: lerp(a.rotX ?? 0, b.rotX ?? 0),
        rotY: lerp(a.rotY ?? 0, b.rotY ?? 0),
        rotZ: lerp(a.rotZ ?? 0, b.rotZ ?? 0),
        focusZ: lerp(a.focusZ ?? 0, b.focusZ ?? 0),
      };
    }
  }
  return { x: last.x, y: last.y, zoom: last.zoom, rotX: 0, rotY: 0, rotZ: 0, focusZ: 0 };
};

export const evalCameraTrack = (
  frame: number,
  keyframes: Camera25DKeyframe[]
): EvaluatedCamera25D => {
  const cur = sampleCameraRaw(frame, keyframes);
  const prev = sampleCameraRaw(frame - 0.5, keyframes);
  const next = sampleCameraRaw(frame + 0.5, keyframes);
  const vx = (next.x - prev.x) * cur.zoom;
  const vy = (next.y - prev.y) * cur.zoom;
  const vZoom = next.zoom - prev.zoom;
  const speed = Math.hypot(vx, vy);
  return { ...cur, vx, vy, vZoom, speed };
};

let fontsLoadedGlobal = false;
let fontsPromiseGlobal: Promise<void> | null = null;

const loadAllFonts = (): Promise<void> => {
  if (fontsLoadedGlobal) return Promise.resolve();
  if (fontsPromiseGlobal) return fontsPromiseGlobal;
  const specs = [
    { family: 'DingTalkJinBuTi', file: 'fonts/DingTalkJinBuTi.ttf', weight: '700' },
    { family: 'SmileySans', file: 'fonts/SmileySans.otf', weight: '400' },
    { family: 'Inter', file: 'fonts/Inter.ttf', weight: '400 800' },
    { family: 'RobotoSlab', file: 'fonts/RobotoSlab.ttf', weight: '400 800' },
  ];
  fontsPromiseGlobal = Promise.all(
    specs.map(async (s) => {
      try {
        const ff = new FontFace(s.family, `url(${staticFile(s.file)})`, {
          weight: s.weight,
        });
        const loaded = await ff.load();
        document.fonts.add(loaded);
      } catch {
        // Fallback silently to system font if optional font missing
      }
    })
  ).then(async () => {
    await document.fonts.ready;
    fontsLoadedGlobal = true;
  });
  return fontsPromiseGlobal;
};

export const useCinemaFonts = (): boolean => {
  const [ready, setReady] = useState(fontsLoadedGlobal);
  useEffect(() => {
    if (fontsLoadedGlobal) {
      setReady(true);
      return;
    }
    const handle = delayRender('Loading Cinema Fonts');
    loadAllFonts().then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, []);
  return ready;
};
