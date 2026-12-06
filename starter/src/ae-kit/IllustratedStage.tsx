import React, { useId } from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { Camera25DKeyframe, evalCameraTrack } from './aeCurves';

export interface IllustratedStageProps {
  /** Bespoke 16:9 illustrated environmental room/backdrop (relative to public/, e.g. 'assets/bg_atelier.jpg') */
  backgroundSrc: string;
  /** Continuous AE camera track (supports dramatic 1.0x -> 2.4x push-ins & directional whips!) */
  keyframes: Camera25DKeyframe[];
  /** Subtle background optical defocus so midground characters & kinetic props pop cleanly */
  bgBlurPx?: number;
  /** Optional dark/warm vignette tint opacity (0..0.6) */
  moodTint?: string;
  /** Enable velocity-coupled directional shutter blur on fast camera whips */
  shutterBlur?: boolean;
  /** Optional foreground out-of-focus framing elements (moves at 1.28x parallax speed!) */
  foreground?: React.ReactNode;
  /** Midground characters (<ActorRig2D>), kinetic typography & interactive physical props (1.0x plane) */
  children: React.ReactNode;
}

/**
 * 3-Layer Depth-Parallax 2D Illustrated Theater Stage (V4.5)
 * Replaces flat CSS grids with real bespoke illustrated rooms, multi-plane optical parallax,
 * extreme zoom range (1.0x -> 2.6x), and directional shutter motion blur!
 */
export const IllustratedStage: React.FC<IllustratedStageProps> = ({
  backgroundSrc,
  keyframes,
  bgBlurPx = 1.6,
  moodTint = 'rgba(14, 12, 10, 0.14)',
  shutterBlur = true,
  foreground,
  children,
}) => {
  const frame = useCurrentFrame();
  const filterId = useId().replace(/:/g, '');
  const cam = evalCameraTrack(frame, keyframes);

  const breathX = Math.sin(frame * 0.042) * 2.2;
  const breathY = Math.cos(frame * 0.036) * 1.6;
  const blurX = shutterBlur ? Math.min(26, Math.abs(cam.vx) * 0.22) : 0;
  const blurY = shutterBlur ? Math.min(26, Math.abs(cam.vy) * 0.22) : 0;
  const useDirBlur = blurX > 1.2 || blurY > 1.2;

  // True 3-plane parallax multipliers (BG slower, Mid 1.0x, FG faster!)
  const bgScale = 1.18 + (cam.zoom - 1) * 0.72;
  const bgTx = -(cam.x + breathX) * 0.65;
  const bgTy = -(cam.y + breathY) * 0.65;

  const fgScale = 1.0 + (cam.zoom - 1) * 1.26;
  const fgTx = -(cam.x + breathX) * 1.28;
  const fgTy = -(cam.y + breathY) * 1.28;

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
        {/* LAYER 1: Deep Illustrated Environmental Room Backdrop (0.65x Parallax + Subtle Optical DOF) */}
        <AbsoluteFill
          style={{
            transform: `scale(${bgScale}) rotate(${cam.rotZ * 0.7}deg) translate3d(${bgTx}px, ${bgTy}px, 0)`,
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

        {/* LAYER 2: Midground Interactive Stage (Characters, Props, Typography @ 1.0x Plane) */}
        <AbsoluteFill
          style={{
            transform: `scale(${cam.zoom}) rotate(${cam.rotZ}deg) translate3d(${-(cam.x + breathX)}px, ${-(cam.y + breathY)}px, 0)`,
          }}
        >
          {children}
        </AbsoluteFill>

        {/* LAYER 3: Out-of-Focus Foreground Parallax Depth Layer (1.28x Parallax) */}
        {foreground && (
          <AbsoluteFill
            style={{
              pointerEvents: 'none',
              transform: `scale(${fgScale}) rotate(${cam.rotZ * 1.15}deg) translate3d(${fgTx}px, ${fgTy}px, 0)`,
            }}
          >
            {foreground}
          </AbsoluteFill>
        )}
      </AbsoluteFill>

      {/* Subtle Diagonal Sunlight Rim + 50mm Optical Vignette */}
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
