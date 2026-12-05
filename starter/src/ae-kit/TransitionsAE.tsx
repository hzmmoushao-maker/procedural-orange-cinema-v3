import React, { useId } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { aeInterp, BRAND } from './aeCurves';

/**
 * STRICT ANTI-PPT TRANSITION KIT
 * Only physical, velocity-matched cinema transitions exist here.
 * Plain opacity fades and PowerPoint bar wipes are structurally excluded.
 */

export interface VoxelDissolveProps {
  startFrame: number;
  durationFrames?: number;
  cols?: number;
  rows?: number;
  direction?: 'diag-bl' | 'diag-tr' | 'radial-out' | 'top-down';
  accentColor?: string;
  outgoing: React.ReactNode;
  incoming: React.ReactNode;
}

/**
 * Pixel/Voxel Block Cascade Dissolve
 * Cuts pixel blocks cleanly out of the outgoing world via SVG mask so the
 * ALREADY-MOVING incoming 3D Voxel World shines straight through!
 */
export const VoxelDissolve: React.FC<VoxelDissolveProps> = ({
  startFrame,
  durationFrames = 16,
  cols = 24,
  rows = 14,
  direction = 'diag-bl',
  accentColor = BRAND.orange,
  outgoing,
  incoming,
}) => {
  const frame = useCurrentFrame();
  const maskId = useId().replace(/:/g, '');
  const rawP = (frame - startFrame) / Math.max(1, durationFrames);

  if (rawP <= 0) {
    return <AbsoluteFill>{outgoing}</AbsoluteFill>;
  }
  if (rawP >= 1) {
    return <AbsoluteFill>{incoming}</AbsoluteFill>;
  }

  const tileW = 1920 / cols;
  const tileH = 1080 / rows;
  const cutTiles: React.ReactNode[] = [];
  const accentTiles: React.ReactNode[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // Deterministic organic hash per cell so wave edge feels pixelated & alive
      const hash = (((c * 73 + r * 137 + 19) * 31) % 100) / 100;
      let order = 0;
      if (direction === 'diag-bl') {
        order = (1 - c / cols) * 0.55 + (r / rows) * 0.45;
      } else if (direction === 'diag-tr') {
        order = (c / cols) * 0.55 + (1 - r / rows) * 0.45;
      } else if (direction === 'radial-out') {
        const dx = c / cols - 0.5;
        const dy = r / rows - 0.5;
        order = Math.hypot(dx, dy) / 0.72;
      } else {
        order = r / rows;
      }
      const threshold = order * 0.72 + hash * 0.22;
      const cellP = (rawP - threshold) / 0.16;

      if (cellP >= 0.45) {
        // Cut hole in outgoing world mask (black hides outgoing -> reveals incoming!)
        cutTiles.push(
          <rect
            key={`cut-${c}-${r}`}
            x={c * tileW - 0.5}
            y={r * tileH - 0.5}
            width={tileW + 1}
            height={tileH + 1}
            fill="black"
          />
        );
      }
      if (cellP > 0 && cellP < 0.85) {
        const isOrange = hash > 0.42;
        const s = 1 - Math.abs(cellP - 0.42) * 1.4;
        const w = tileW * Math.max(0.25, Math.min(1, s));
        const h = tileH * Math.max(0.25, Math.min(1, s));
        accentTiles.push(
          <rect
            key={`acc-${c}-${r}`}
            x={c * tileW + (tileW - w) * 0.5}
            y={r * tileH + (tileH - h) * 0.5}
            width={w}
            height={h}
            fill={isOrange ? accentColor : '#1A1E29'}
            opacity={isOrange ? 0.92 : 0.78}
          />
        );
      }
    }
  }

  return (
    <AbsoluteFill>
      {/* Incoming world ALREADY alive underneath */}
      <AbsoluteFill>{incoming}</AbsoluteFill>

      {/* Outgoing world cleanly punched by voxel mask */}
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <defs>
          <mask id={`vxmask-${maskId}`} maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
            <rect x="0" y="0" width="1920" height="1080" fill="white" />
            {cutTiles}
          </mask>
        </defs>
      </svg>

      <AbsoluteFill style={{ mask: `url(#vxmask-${maskId})`, WebkitMask: `url(#vxmask-${maskId})` }}>
        {outgoing}
      </AbsoluteFill>

      {/* Crisp blazing leading-edge voxel cubes */}
      <svg
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
      >
        {accentTiles}
      </svg>
    </AbsoluteFill>
  );
};

export interface PortalDiveProps {
  startFrame: number;
  durationFrames?: number;
  originX?: number;
  originY?: number;
  outgoing: React.ReactNode;
  incoming: React.ReactNode;
}

/**
 * Cinema Portal Zoom-Through Transition: accelerates straight through screen/aperture
 */
export const PortalDive: React.FC<PortalDiveProps> = ({
  startFrame,
  durationFrames = 14,
  originX = 50,
  originY = 50,
  outgoing,
  incoming,
}) => {
  const frame = useCurrentFrame();
  if (frame <= startFrame) return <AbsoluteFill>{outgoing}</AbsoluteFill>;
  if (frame >= startFrame + durationFrames) return <AbsoluteFill>{incoming}</AbsoluteFill>;

  const p = aeInterp(frame, [startFrame, startFrame + durationFrames], [0, 1], 'aeWhip');
  const outScale = 1 + Math.pow(p, 2.2) * 4.4;
  const outOpacity = 1 - Math.max(0, (p - 0.42) / 0.42);
  const inScale = 0.72 + 0.28 * aeInterp(frame, [startFrame + 3, startFrame + durationFrames], [0, 1], 'expoOut');
  const inOpacity = aeInterp(frame, [startFrame + 3, startFrame + durationFrames * 0.72], [0, 1], 'expoOut');
  const speedBlur = Math.sin(p * Math.PI) * 14;

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.darkBg, overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          transformOrigin: `${originX}% ${originY}%`,
          transform: `scale(${inScale})`,
          opacity: inOpacity,
          filter: speedBlur > 1 ? `blur(${(speedBlur * 0.45).toFixed(1)}px)` : undefined,
        }}
      >
        {incoming}
      </AbsoluteFill>
      {outOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            transformOrigin: `${originX}% ${originY}%`,
            transform: `scale(${outScale})`,
            opacity: outOpacity,
            filter: speedBlur > 1 ? `blur(${speedBlur.toFixed(1)}px)` : undefined,
          }}
        >
          {outgoing}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export interface WhipMatchProps {
  startFrame: number;
  durationFrames?: number;
  direction?: 'left' | 'right' | 'up' | 'down';
  outgoing: React.ReactNode;
  incoming: React.ReactNode;
}

/**
 * Velocity-Matched Directional Whip-Pan Transition (180-deg directional blur)
 */
export const WhipMatch: React.FC<WhipMatchProps> = ({
  startFrame,
  durationFrames = 12,
  direction = 'left',
  outgoing,
  incoming,
}) => {
  const frame = useCurrentFrame();
  const filterId = useId().replace(/:/g, '');
  if (frame <= startFrame) return <AbsoluteFill>{outgoing}</AbsoluteFill>;
  if (frame >= startFrame + durationFrames) return <AbsoluteFill>{incoming}</AbsoluteFill>;

  const p = aeInterp(frame, [startFrame, startFrame + durationFrames], [0, 1], 'aeWhip');
  const velocity = Math.sin(p * Math.PI);
  const isHoriz = direction === 'left' || direction === 'right';
  const sign = direction === 'left' || direction === 'up' ? -1 : 1;
  const dist = isHoriz ? 1920 : 1080;
  const offsetOut = sign * p * dist;
  const offsetIn = offsetOut - sign * dist;
  const zoomDip = 1 - velocity * 0.06;
  const blur = velocity * 34;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: BRAND.darkBg }}>
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <defs>
          <filter id={`whip-${filterId}`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation={isHoriz ? `${blur.toFixed(1)} 0` : `0 ${blur.toFixed(1)}`}
            />
          </filter>
        </defs>
      </svg>
      <AbsoluteFill
        style={{
          transform: `scale(${zoomDip}) translate3d(${isHoriz ? offsetOut : 0}px, ${isHoriz ? 0 : offsetOut}px, 0)`,
          filter: blur > 1 ? `url(#whip-${filterId})` : undefined,
        }}
      >
        {outgoing}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          transform: `scale(${zoomDip}) translate3d(${isHoriz ? offsetIn : 0}px, ${isHoriz ? 0 : offsetIn}px, 0)`,
          filter: blur > 1 ? `url(#whip-${filterId})` : undefined,
        }}
      >
        {incoming}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export interface PaperTearProps {
  startFrame: number;
  durationFrames?: number;
  outgoing: React.ReactNode;
  incoming: React.ReactNode;
}

/**
 * Diagonal Jagged Paper-Tear Wipe with Deckle Fiber Edge
 */
export const PaperTear: React.FC<PaperTearProps> = ({
  startFrame,
  durationFrames = 14,
  outgoing,
  incoming,
}) => {
  const frame = useCurrentFrame();
  const maskId = useId().replace(/:/g, '');
  if (frame <= startFrame) return <AbsoluteFill>{outgoing}</AbsoluteFill>;
  if (frame >= startFrame + durationFrames) return <AbsoluteFill>{incoming}</AbsoluteFill>;

  const p = aeInterp(frame, [startFrame, startFrame + durationFrames], [0, 1], 'cinemaSnappy');
  const shiftX = -320 + p * 2650;
  const jagPoints: string[] = [];
  const steps = 26;
  for (let i = 0; i <= steps; i++) {
    const y = (i / steps) * 1080;
    const jitter = (((i * 47 + 13) % 19) - 9) * 3.8;
    const x = shiftX - y * 0.28 + jitter;
    jagPoints.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  const polyOutgoing = `${jagPoints.join(' ')} 2400,1080 2400,0`;
  const edgeLine = jagPoints.join(' ');

  return (
    <AbsoluteFill>
      <AbsoluteFill>{incoming}</AbsoluteFill>
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <defs>
          <mask id={`tear-${maskId}`} maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
            <rect x="0" y="0" width="1920" height="1080" fill="black" />
            <polygon points={polyOutgoing} fill="white" />
          </mask>
        </defs>
      </svg>
      <AbsoluteFill style={{ mask: `url(#tear-${maskId})`, WebkitMask: `url(#tear-${maskId})` }}>
        {outgoing}
      </AbsoluteFill>
      <svg
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
      >
        <polyline points={edgeLine} fill="none" stroke="rgba(0,0,0,0.42)" strokeWidth={18} strokeLinejoin="round" />
        <polyline points={edgeLine} fill="none" stroke="#FAF6EE" strokeWidth={8} strokeLinejoin="round" />
      </svg>
    </AbsoluteFill>
  );
};
