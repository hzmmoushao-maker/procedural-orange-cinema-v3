import React, { useId } from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Camera25DKeyframe, evalCameraTrack, smoothNoise1D } from './aeCurves';

export interface IllustratedStageProps {
  /** Bespoke 16:9 illustrated environmental room/backdrop (relative to public/, e.g. 'assets/bg_atelier.jpg') */
  backgroundSrc: string;
  /** Continuous AE camera track (supports dramatic 1.0x -> 2.4x push-ins & directional whips!) */
  keyframes: Camera25DKeyframe[];
  /** Subtle background optical defocus so midground characters & kinetic props pop cleanly */
  bgBlurPx?: number;
  /** Optional dark/warm vignette tint opacity */
  moodTint?: string;
  /** Organic non-periodic handheld drift multiplier (default 1) */
  handheldDrift?: number;
  /** Enable velocity-coupled directional shutter blur on fast camera whips */
  shutterBlur?: boolean;
  /** Optional foreground out-of-focus framing elements (moves at 1.28x parallax speed!) */
  foreground?: React.ReactNode;
  /** Midground characters (<ActorRig2D>), frameless typography & interactive physical props (1.0x plane) */
  children: React.ReactNode;
}

/**
 * 3-Layer Depth-Parallax 2D Illustrated Theater Stage (V5.0: Organic Handheld Noise Drift)
 */
export const IllustratedStage: React.FC<IllustratedStageProps> = ({
  backgroundSrc,
  keyframes,
  bgBlurPx = 1.6,
  moodTint = 'rgba(14, 12, 10, 0.14)',
  handheldDrift = 1,
  shutterBlur = true,
  foreground,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const filterId = useId().replace(/:/g, '');
  const cam = evalCameraTrack(frame, keyframes);

  const sec = frame / Math.max(1, fps);
  const driftX = smoothNoise1D(sec * 0.23, 7) * 6.5 * handheldDrift;
  const driftY = smoothNoise1D(sec * 0.18, 19) * 4.5 * handheldDrift;
  const driftRot = smoothNoise1D(sec * 0.14, 29) * 0.2 * handheldDrift;
  const driftScale = 1 + smoothNoise1D(sec * 0.2, 41) * 0.004 * handheldDrift;

  const blurX = shutterBlur ? Math.min(26, Math.abs(cam.vx) * 0.22) : 0;
  const blurY = shutterBlur ? Math.min(26, Math.abs(cam.vy) * 0.22) : 0;
  const useDirBlur = blurX > 1.2 || blurY > 1.2;

  const zoomLive = cam.zoom * driftScale;
  const rotLive = cam.rotZ + driftRot;

  const bgScale = 1.18 + (zoomLive - 1) * 0.72;
  const bgTx = -(cam.x + driftX) * 0.65;
  const bgTy = -(cam.y + driftY) * 0.65;

  const fgScale = 1.0 + (zoomLive - 1) * 1.26;
  const fgTx = -(cam.x + driftX) * 1.28;
  const fgTy = -(cam.y + driftY) * 1.28;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: '#13110F' }}>
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <defs>
          <filter id={`ill-blur-${filterId}`} x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur in="SourceGraphic" stdDeviation={`${blurX.toFixed(1)} ${blurY.toFixed(1)}`} />
          </filter>
        </defs>
      </svg>

      <AbsoluteFill style={{ filter: useDirBlur ? `url(#ill-blur-${filterId})` : undefined }}>
        {/* LAYER 1: Deep Illustrated Environmental Room Backdrop (0.65x Parallax + Optical DOF) */}
        <AbsoluteFill
          style={{
            transform: `scale(${bgScale.toFixed(5)}) rotate(${(rotLive * 0.7).toFixed(3)}deg) translate3d(${bgTx.toFixed(2)}px, ${bgTy.toFixed(2)}px, 0)`,
            filter: bgBlurPx > 0 ? `blur(${bgBlurPx}px)` : undefined,
          }}
        >
          <Img
            src={staticFile(backgroundSrc)}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          {moodTint && (
            <div style={{ position: 'absolute', inset: 0, backgroundColor: moodTint }} />
          )}
        </AbsoluteFill>

        {/* LAYER 2: Midground Interactive Stage (1.0x Plane) */}
        <AbsoluteFill
          style={{
            transform: `scale(${zoomLive.toFixed(5)}) rotate(${rotLive.toFixed(3)}deg) translate3d(${-(cam.x + driftX)}px, ${-(cam.y + driftY)}px, 0)`,
          }}
        >
          {children}
        </AbsoluteFill>

        {/* LAYER 3: Out-of-Focus Foreground Parallax Depth Layer (1.28x Parallax) */}
        {foreground && (
          <AbsoluteFill
            style={{
              pointerEvents: 'none',
              transform: `scale(${fgScale.toFixed(5)}) rotate(${(rotLive * 1.15).toFixed(3)}deg) translate3d(${fgTx.toFixed(2)}px, ${fgTy.toFixed(2)}px, 0)`,
            }}
          >
            {foreground}
          </AbsoluteFill>
        )}
      </AbsoluteFill>

      {/* 50mm Optical Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse 78% 76% at 50% 50%, transparent 55%, rgba(12, 10, 8, 0.36) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
