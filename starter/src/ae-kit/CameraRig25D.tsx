import React, { createContext, useContext, useId } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { BRAND, Camera25DKeyframe, evalCameraTrack, smoothNoise1D } from './aeCurves';

interface Camera25DContextValue {
  focusZ: number;
  zoom: number;
  camX: number;
  camY: number;
  speed: number;
  dofStrength: number;
  dofDimStrength: number;
}

const Camera25DContext = createContext<Camera25DContextValue>({
  focusZ: 0,
  zoom: 1,
  camX: 0,
  camY: 0,
  speed: 0,
  dofStrength: 0.012,
  dofDimStrength: 0.34,
});

export const useCamera25D = () => useContext(Camera25DContext);

export interface CameraRig25DProps {
  keyframes: Camera25DKeyframe[];
  worldWidth?: number;
  worldHeight?: number;
  theme?: 'paper' | 'darkroom' | 'blueprint';
  dofStrength?: number;
  /** Out-of-focus optical brightness dimming strength (0..0.55) */
  dofDimStrength?: number;
  /** Organic non-periodic handheld camera drift multiplier (0 = locked, 1 = subtle film breath) */
  handheldDrift?: number;
  shutterBlur?: boolean;
  shutterScale?: number;
  gobo?: boolean;
  vignette?: boolean;
  children: React.ReactNode;
}

export const CameraRig25D: React.FC<CameraRig25DProps> = ({
  keyframes,
  worldWidth = 5600,
  worldHeight = 3400,
  theme = 'paper',
  dofStrength = 0.012,
  dofDimStrength = 0.32,
  handheldDrift = 1,
  shutterBlur = true,
  shutterScale = 0.24,
  gobo = true,
  vignette = true,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const filterId = useId().replace(/:/g, '');
  const cam = evalCameraTrack(frame, keyframes);

  // V5.0 Organic non-periodic handheld camera breathing (smooth 1D value noise across x/y/scale/rot)
  const sec = frame / Math.max(1, fps);
  const driftX = smoothNoise1D(sec * 0.24, 3) * 7.5 * handheldDrift;
  const driftY = smoothNoise1D(sec * 0.19, 11) * 5.2 * handheldDrift;
  const driftRot = smoothNoise1D(sec * 0.15, 23) * 0.22 * handheldDrift;
  const driftScale = 1 + smoothNoise1D(sec * 0.21, 37) * 0.0045 * handheldDrift;

  const blurX = shutterBlur ? Math.min(28, Math.abs(cam.vx) * shutterScale) : 0;
  const blurY = shutterBlur ? Math.min(28, Math.abs(cam.vy) * shutterScale) : 0;
  const useDirBlur = blurX > 1.2 || blurY > 1.2;

  const bgStyles: Record<'paper' | 'darkroom' | 'blueprint', React.CSSProperties> = {
    paper: {
      backgroundColor: BRAND.paper,
      backgroundImage: `
        radial-gradient(ellipse 68% 62% at 50% 44%, rgba(255, 252, 246, 0.72) 0%, rgba(233, 227, 215, 0.35) 60%, rgba(212, 203, 188, 0.55) 100%),
        linear-gradient(${BRAND.paperGrid} 1px, transparent 1px),
        linear-gradient(90deg, ${BRAND.paperGrid} 1px, transparent 1px)
      `,
      backgroundSize: '100% 100%, 64px 64px, 64px 64px',
    },
    darkroom: {
      backgroundColor: BRAND.darkBg,
      backgroundImage: `
        radial-gradient(ellipse 64% 58% at 50% 42%, rgba(242, 81, 20, 0.085) 0%, rgba(22, 26, 36, 0.42) 45%, rgba(11, 12, 16, 0.99) 100%),
        linear-gradient(${BRAND.darkGrid} 1px, transparent 1px),
        linear-gradient(90deg, ${BRAND.darkGrid} 1px, transparent 1px)
      `,
      backgroundSize: '100% 100%, 64px 64px, 64px 64px',
    },
    blueprint: {
      backgroundColor: '#0E131D',
      backgroundImage: `
        radial-gradient(ellipse 70% 60% at 50% 45%, rgba(45, 76, 128, 0.22) 0%, rgba(14, 19, 29, 0.97) 100%),
        linear-gradient(rgba(148, 179, 224, 0.065) 1px, transparent 1px),
        linear-gradient(90deg, rgba(148, 179, 224, 0.065) 1px, transparent 1px)
      `,
      backgroundSize: '100% 100%, 56px 56px, 56px 56px',
    },
  };

  return (
    <Camera25DContext.Provider
      value={{
        focusZ: cam.focusZ,
        zoom: cam.zoom,
        camX: cam.x,
        camY: cam.y,
        speed: cam.speed,
        dofStrength,
        dofDimStrength,
      }}
    >
      <AbsoluteFill
        style={{
          overflow: 'hidden',
          backgroundColor: theme === 'paper' ? BRAND.paper : BRAND.darkBg,
          perspective: 1400,
        }}
      >
        <svg width={0} height={0} style={{ position: 'absolute' }}>
          <defs>
            <filter id={`shutter-${filterId}`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur in="SourceGraphic" stdDeviation={`${blurX.toFixed(2)} ${blurY.toFixed(2)}`} />
            </filter>
          </defs>
        </svg>

        {/* Unified AE 3D Camera + Null World Container */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: worldWidth,
            height: worldHeight,
            marginLeft: -worldWidth / 2,
            marginTop: -worldHeight / 2,
            transformStyle: 'preserve-3d',
            transform: `
              scale(${(cam.zoom * driftScale).toFixed(5)})
              rotateX(${cam.rotX}deg)
              rotateY(${cam.rotY}deg)
              rotateZ(${(cam.rotZ + driftRot).toFixed(3)}deg)
              translate3d(${-(cam.x + driftX)}px, ${-(cam.y + driftY)}px, 0px)
            `,
            filter: useDirBlur ? `url(#shutter-${filterId})` : undefined,
          }}
        >
          {/* Deep World Surface Plane (z = -320px so tilted foreground plates NEVER Z-clip!) */}
          <div
            style={{
              position: 'absolute',
              inset: -600,
              transform: 'translateZ(-320px) scale(1.24)',
              pointerEvents: 'none',
              ...bgStyles[theme],
            }}
          />
          {children}
        </div>

        {/* Venetian-Blind Gobo Light Overlay */}
        {gobo && (
          <div
            style={{
              position: 'absolute',
              inset: -120,
              pointerEvents: 'none',
              background:
                theme === 'paper'
                  ? 'repeating-linear-gradient(-28deg, rgba(255,250,242,0.09) 0px, rgba(255,250,242,0.09) 56px, rgba(28,22,16,0.018) 56px, rgba(28,22,16,0.018) 136px)'
                  : 'repeating-linear-gradient(-28deg, rgba(242,81,20,0.018) 0px, rgba(242,81,20,0.018) 48px, rgba(0,0,0,0.055) 48px, rgba(0,0,0,0.055) 136px)',
              transform: `translate3d(${-cam.x * 0.05}px, ${-cam.y * 0.05}px, 0)`,
              mixBlendMode: theme === 'paper' ? 'multiply' : 'screen',
            }}
          />
        )}

        {/* 50mm Optical Lens Vignette */}
        {vignette && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              background:
                theme === 'paper'
                  ? 'radial-gradient(ellipse 76% 74% at 50% 50%, transparent 56%, rgba(23, 20, 16, 0.24) 100%)'
                  : 'radial-gradient(ellipse 76% 74% at 50% 50%, transparent 48%, rgba(4, 5, 8, 0.62) 100%)',
            }}
          />
        )}
      </AbsoluteFill>
    </Camera25DContext.Provider>
  );
};

export interface DepthLayerProps {
  x: number;
  y: number;
  z?: number;
  width?: number;
  height?: number;
  /** Override per-layer optical dimming when out of focus (defaults to CameraRig25D dofDimStrength) */
  dimOnDefocus?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const DepthLayer: React.FC<DepthLayerProps> = ({
  x,
  y,
  z = 0,
  width,
  height,
  dimOnDefocus = true,
  style,
  children,
}) => {
  const { focusZ, dofStrength, dofDimStrength } = useCamera25D();
  const dist = Math.abs(z - focusZ);
  const defocus = dist * dofStrength;
  const blurPx = defocus > 0.4 ? Math.min(16, defocus) : 0;
  const dimFactor = dimOnDefocus
    ? 1 - Math.min(1, dist / 260) * dofDimStrength
    : 1;

  const filterParts: string[] = [];
  if (blurPx > 0) filterParts.push(`blur(${blurPx.toFixed(2)}px)`);
  if (dimFactor < 0.995) filterParts.push(`brightness(${dimFactor.toFixed(3)})`);

  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        width,
        height,
        transformStyle: 'preserve-3d',
        transform: `translate3d(${x}px, ${y}px, ${z}px) translate(-50%, -50%)`,
        filter: filterParts.length > 0 ? filterParts.join(' ') : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
