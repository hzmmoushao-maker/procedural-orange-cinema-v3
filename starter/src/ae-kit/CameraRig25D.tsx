import React, { createContext, useContext, useId } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { BRAND, Camera25DKeyframe, evalCameraTrack } from './aeCurves';

interface Camera25DContextValue {
  focusZ: number;
  zoom: number;
  camX: number;
  camY: number;
  speed: number;
  dofStrength: number;
}

const Camera25DContext = createContext<Camera25DContextValue>({
  focusZ: 0,
  zoom: 1,
  camX: 0,
  camY: 0,
  speed: 0,
  dofStrength: 0.012,
});

export const useCamera25D = () => useContext(Camera25DContext);

export interface CameraRig25DProps {
  keyframes: Camera25DKeyframe[];
  worldWidth?: number;
  worldHeight?: number;
  theme?: 'paper' | 'darkroom' | 'blueprint';
  dofStrength?: number;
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
  dofStrength = 0.01,
  shutterBlur = true,
  shutterScale = 0.24,
  gobo = true,
  vignette = true,
  children,
}) => {
  const frame = useCurrentFrame();
  const filterId = useId().replace(/:/g, '');
  const cam = evalCameraTrack(frame, keyframes);

  // Subtle living optical breathing so no hold is ever mechanically dead
  const breathX = Math.sin(frame * 0.045) * 2.5;
  const breathY = Math.cos(frame * 0.038) * 1.8;

  const blurX = shutterBlur ? Math.min(28, Math.abs(cam.vx) * shutterScale) : 0;
  const blurY = shutterBlur ? Math.min(28, Math.abs(cam.vy) * shutterScale) : 0;
  const useDirBlur = blurX > 1.2 || blurY > 1.2;

  const bgStyles: Record<'paper' | 'darkroom' | 'blueprint', React.CSSProperties> = {
    paper: {
      backgroundColor: BRAND.paper,
      backgroundImage: `
        radial-gradient(ellipse 68% 62% at 50% 44%, rgba(255, 252, 246, 0.72) 0%, rgba(233, 227, 215, 0.35) 60%, rgba(212, 203, 188, 0.55) 100%),
        linear-gradient(${BRAND.paperGrid} 1px, transparent 1px),
        linear-gradient(90deg, ${BRAND.paperGrid} 1px, transparent 1px),
        linear-gradient(rgba(23,22,21,0.13) 1px, transparent 1px),
        linear-gradient(90deg, rgba(23,22,21,0.13) 1px, transparent 1px)
      `,
      backgroundSize: '100% 100%, 40px 40px, 40px 40px, 200px 200px, 200px 200px',
    },
    darkroom: {
      backgroundColor: BRAND.darkBg,
      backgroundImage: `
        radial-gradient(ellipse 64% 58% at 50% 42%, rgba(242, 81, 20, 0.11) 0%, rgba(26, 30, 41, 0.45) 45%, rgba(11, 12, 16, 0.98) 100%),
        linear-gradient(${BRAND.darkGrid} 1px, transparent 1px),
        linear-gradient(90deg, ${BRAND.darkGrid} 1px, transparent 1px),
        linear-gradient(rgba(242, 81, 20, 0.1) 1px, transparent 1px),
        linear-gradient(90deg, rgba(242, 81, 20, 0.1) 1px, transparent 1px)
      `,
      backgroundSize: '100% 100%, 48px 48px, 48px 48px, 240px 240px, 240px 240px',
    },
    blueprint: {
      backgroundColor: '#0F141E',
      backgroundImage: `
        radial-gradient(ellipse 70% 60% at 50% 45%, rgba(45, 76, 128, 0.24) 0%, rgba(15, 20, 30, 0.96) 100%),
        linear-gradient(rgba(148, 179, 224, 0.08) 1px, transparent 1px),
        linear-gradient(90deg, rgba(148, 179, 224, 0.08) 1px, transparent 1px),
        linear-gradient(rgba(242, 81, 20, 0.14) 1px, transparent 1px),
        linear-gradient(90deg, rgba(242, 81, 20, 0.14) 1px, transparent 1px)
      `,
      backgroundSize: '100% 100%, 40px 40px, 40px 40px, 200px 200px, 200px 200px',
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
      }}
    >
      <AbsoluteFill
        style={{
          overflow: 'hidden',
          backgroundColor: theme === 'paper' ? BRAND.paper : BRAND.darkBg,
          perspective: 1400,
        }}
      >
        {/* Dynamic Directional Shutter Motion Blur Filter */}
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
              scale(${cam.zoom})
              rotateX(${cam.rotX}deg)
              rotateY(${cam.rotY}deg)
              rotateZ(${cam.rotZ}deg)
              translate3d(${-(cam.x + breathX)}px, ${-(cam.y + breathY)}px, 0px)
            `,
            filter: useDirBlur ? `url(#shutter-${filterId})` : undefined,
          }}
        >
          {/* Dedicated Deep World Surface Plane (z = -320px so tilted 3D foreground plates NEVER Z-clip into background!) */}
          <div
            style={{
              position: 'absolute',
              inset: -600,
              transform: 'translateZ(-320px) scale(1.24)',
              pointerEvents: 'none',
              ...bgStyles[theme],
            }}
          />
          {/* Physical Studio Drafting Ticks along World Perimeter */}
          <div
            style={{
              position: 'absolute',
              inset: 120,
              transform: 'translateZ(-280px)',
              border: `1.5px solid ${theme === 'paper' ? 'rgba(23,22,21,0.12)' : 'rgba(255,255,255,0.08)'}`,
              pointerEvents: 'none',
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
                  ? 'repeating-linear-gradient(-28deg, rgba(255,248,236,0.12) 0px, rgba(255,248,236,0.12) 52px, rgba(28,22,16,0.035) 52px, rgba(28,22,16,0.035) 128px)'
                  : 'repeating-linear-gradient(-28deg, rgba(242,81,20,0.025) 0px, rgba(242,81,20,0.025) 48px, rgba(0,0,0,0.08) 48px, rgba(0,0,0,0.08) 136px)',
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
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const DepthLayer: React.FC<DepthLayerProps> = ({
  x,
  y,
  z = 0,
  width,
  height,
  style,
  children,
}) => {
  const { focusZ, dofStrength } = useCamera25D();
  const defocus = Math.abs(z - focusZ) * dofStrength;
  const blurPx = defocus > 0.45 ? Math.min(14, defocus) : 0;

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
        filter: blurPx > 0 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
