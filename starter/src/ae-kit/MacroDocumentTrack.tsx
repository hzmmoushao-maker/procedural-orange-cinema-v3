import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { aeInterp, BRAND, Camera25DKeyframe, evalCameraTrack } from './aeCurves';

export interface MacroDocumentLine {
  id: string;
  tag?: string;
  text: string;
  /** Frame when Blaze Orange highlighter sweeps across this line */
  highlightFrame?: number;
  /** Strike through with crimson redline if representing a misconception/error */
  strikeFrame?: number;
}

export interface MacroDocumentTrackProps {
  docTitle: string;
  docBadge: string;
  theme?: 'paper' | 'dark';
  lines: MacroDocumentLine[];
  /** Bold macro-to-wide camera keyframes (e.g. zoom 2.6x ECU -> 1.05x full sheet!) */
  keyframes: Camera25DKeyframe[];
  /** 3D oblique archival tilt angle */
  tiltX?: number;
  tiltY?: number;
  /** Optional optical tilt-shift depth blur along top & bottom edges */
  tiltShift?: boolean;
  /** Optional extra overlay node anchored to the document sheet (e.g. StampSlam or TrimPath) */
  sheetOverlay?: React.ReactNode;
}

/**
 * Extreme Macro Document & Archival Paper Scanner (V4.5)
 * Enables 2.4x-3.0x ECU macro reading with animated highlighter tracks, redline strike-throughs,
 * specular glare sweep, and optical tilt-shift DOF before pulling back to full context!
 */
export const MacroDocumentTrack: React.FC<MacroDocumentTrackProps> = ({
  docTitle,
  docBadge,
  theme = 'paper',
  lines,
  keyframes,
  tiltX = 9,
  tiltY = -5,
  tiltShift = true,
  sheetOverlay,
}) => {
  const frame = useCurrentFrame();
  const cam = evalCameraTrack(frame, keyframes);
  const isPaper = theme === 'paper';
  const sheenPos = aeInterp(frame, [0, 90], [-30, 130], 'linear');

  return (
    <AbsoluteFill
      style={{
        overflow: 'hidden',
        backgroundColor: isPaper ? '#DFD8CA' : '#090B10',
        backgroundImage: isPaper
          ? 'radial-gradient(ellipse 75% 70% at 50% 45%, #EFEAE0 0%, #D5CCBC 100%)'
          : 'radial-gradient(ellipse 75% 70% at 50% 45%, #1A1F2C 0%, #080A0F 100%)',
        perspective: 1600,
      }}
    >
      {/* Macro Camera Rig */}
      <AbsoluteFill
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transformStyle: 'preserve-3d',
          transform: `scale(${cam.zoom}) rotateZ(${cam.rotZ}deg) translate3d(${-cam.x}px, ${-cam.y}px, 0)`,
        }}
      >
        {/* Physical 3D-Tilted Tactile Archival Document Sheet */}
        <div
          style={{
            position: 'relative',
            width: 1180,
            padding: '44px 56px',
            borderRadius: 16,
            backgroundColor: isPaper ? '#FAF6EE' : '#141822',
            border: `2px solid ${isPaper ? 'rgba(23,22,21,0.16)' : 'rgba(255,255,255,0.14)'}`,
            boxShadow: isPaper
              ? '0 40px 100px rgba(24,20,14,0.28), 0 4px 0 #E5DEC9, 0 8px 0 #D8CEB8'
              : '0 42px 110px rgba(0,0,0,0.75), 0 0 0 1px rgba(242,81,20,0.22)',
            transform: `rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
            overflow: 'hidden',
          }}
        >
          {/* Specular optical light reflection sweeping diagonally across paper/glass */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              background: `linear-gradient(112deg, transparent ${sheenPos - 22}%, rgba(255,255,255,${isPaper ? 0.22 : 0.06}) ${sheenPos}%, transparent ${sheenPos + 22}%)`,
            }}
          />

          {/* Document Classification Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingBottom: 20,
              marginBottom: 26,
              borderBottom: `2px solid ${isPaper ? 'rgba(23,22,21,0.12)' : 'rgba(255,255,255,0.1)'}`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 12,
                  height: 12,
                  backgroundColor: BRAND.orange,
                  borderRadius: 2,
                }}
              />
              <span
                style={{
                  fontFamily: BRAND.fontMono,
                  fontSize: 18,
                  fontWeight: 800,
                  letterSpacing: '0.14em',
                  color: isPaper ? BRAND.paperInk : BRAND.darkInk,
                }}
              >
                {docTitle}
              </span>
            </div>
            <span
              style={{
                fontFamily: BRAND.fontMono,
                fontSize: 14,
                fontWeight: 800,
                color: BRAND.orange,
                backgroundColor: BRAND.orangeSoft,
                padding: '6px 14px',
                borderRadius: 6,
                letterSpacing: '0.12em',
              }}
            >
              {docBadge}
            </span>
          </div>

          {/* Document Clauses with Animated Highlight Sweeps & Redline Strikes */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            {lines.map((line, i) => {
              const hlP =
                line.highlightFrame !== undefined
                  ? aeInterp(frame, [line.highlightFrame, line.highlightFrame + 14], [0, 1], 'expoOut')
                  : 0;
              const stP =
                line.strikeFrame !== undefined
                  ? aeInterp(frame, [line.strikeFrame, line.strikeFrame + 10], [0, 1], 'cinemaSnappy')
                  : 0;

              return (
                <div
                  key={line.id}
                  style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 18,
                    padding: '10px 14px',
                    borderRadius: 8,
                    backgroundColor: isPaper ? 'rgba(23,22,21,0.03)' : 'rgba(255,255,255,0.03)',
                  }}
                >
                  <span
                    style={{
                      fontFamily: BRAND.fontMono,
                      fontSize: 15,
                      fontWeight: 800,
                      color: BRAND.orange,
                      minWidth: 74,
                    }}
                  >
                    {line.tag ?? `0${i + 1}`}
                  </span>
                  <div style={{ position: 'relative', display: 'inline-block' }}>
                    {hlP > 0.01 && (
                      <div
                        style={{
                          position: 'absolute',
                          inset: '-2px -8px',
                          backgroundColor: BRAND.orange,
                          opacity: isPaper ? 0.24 : 0.34,
                          transformOrigin: 'left center',
                          transform: `scaleX(${hlP}) skewX(-8deg)`,
                          borderRadius: 4,
                        }}
                      />
                    )}
                    <span
                      style={{
                        position: 'relative',
                        fontFamily: BRAND.fontDisplay,
                        fontSize: 36,
                        fontWeight: 800,
                        color: isPaper ? BRAND.paperInk : BRAND.darkInk,
                        opacity: stP > 0.5 ? 0.48 : 1,
                      }}
                    >
                      {line.text}
                    </span>
                    {stP > 0.01 && (
                      <div
                        style={{
                          position: 'absolute',
                          left: -6,
                          right: -6,
                          top: '52%',
                          height: 5,
                          backgroundColor: BRAND.crimson,
                          transformOrigin: 'left center',
                          transform: `scaleX(${stP}) rotate(-1deg)`,
                          borderRadius: 3,
                        }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {sheetOverlay}
        </div>
      </AbsoluteFill>

      {/* Optical Tilt-Shift Depth Blur Bands (authentic macro 85mm shallow DOF!) */}
      {tiltShift && (
        <>
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 125,
              pointerEvents: 'none',
              backdropFilter: 'blur(4.5px)',
              WebkitBackdropFilter: 'blur(4.5px)',
              maskImage: 'linear-gradient(to bottom, black 0%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to bottom, black 0%, transparent 100%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: 125,
              pointerEvents: 'none',
              backdropFilter: 'blur(4.5px)',
              WebkitBackdropFilter: 'blur(4.5px)',
              maskImage: 'linear-gradient(to top, black 0%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to top, black 0%, transparent 100%)',
            }}
          />
        </>
      )}
    </AbsoluteFill>
  );
};
