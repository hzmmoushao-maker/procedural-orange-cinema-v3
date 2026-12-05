import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

export interface ImpactShakeProps {
  triggerFrame: number;
  durationFrames?: number;
  intensity?: number;
  children: React.ReactNode;
}

/**
 * Deterministic decaying micro camera-shake on physical slams/explosions
 */
export const ImpactShake: React.FC<ImpactShakeProps> = ({
  triggerFrame,
  durationFrames = 14,
  intensity = 14,
  children,
}) => {
  const frame = useCurrentFrame();
  const dt = frame - triggerFrame;
  if (dt < 0 || dt > durationFrames) {
    return <AbsoluteFill>{children}</AbsoluteFill>;
  }
  const decay = Math.pow(1 - dt / durationFrames, 2.2);
  const sx = Math.sin(dt * 3.7) * intensity * decay;
  const sy = Math.cos(dt * 4.9) * intensity * 0.72 * decay;
  const rot = Math.sin(dt * 2.9) * (intensity * 0.08) * decay;

  return (
    <AbsoluteFill
      style={{
        transform: `translate3d(${sx.toFixed(2)}px, ${sy.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export interface FilmGrainOverlayProps {
  opacity?: number;
}

export const FilmGrainOverlay: React.FC<FilmGrainOverlayProps> = ({ opacity = 0.035 }) => {
  const frame = useCurrentFrame();
  const offsetX = ((frame * 37) % 120) - 60;
  const offsetY = ((frame * 53) % 120) - 60;

  return (
    <div
      style={{
        position: 'absolute',
        inset: -80,
        pointerEvents: 'none',
        opacity,
        backgroundImage: `radial-gradient(rgba(255,255,255,0.6) 1px, transparent 0), radial-gradient(rgba(0,0,0,0.6) 1px, transparent 0)`,
        backgroundSize: '6px 6px',
        backgroundPosition: `${offsetX}px ${offsetY}px, ${offsetX + 3}px ${offsetY + 3}px`,
        mixBlendMode: 'overlay',
      }}
    />
  );
};
