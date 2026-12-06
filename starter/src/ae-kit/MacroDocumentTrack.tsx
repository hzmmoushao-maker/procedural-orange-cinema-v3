import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { aeInterp, BRAND, Camera25DKeyframe, evalCameraTrack, smoothNoise1D } from './aeCurves';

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
  const driftX = smoothNoise1D(frame * 0.022, 4) * 3.8;
  const driftY = smoothNoise1D(frame * 0.019, 9) * 2.8;
  const driftRot = smoothNoise1D(frame * 0.017, 17) * 0.22;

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
          transform: `scale(${cam.zoom}) rotateZ(${(cam.rotZ + driftRot).toFixed(2)}deg) translate3d(${(-cam.x + driftX).toFixed(1)}px, ${(-cam.y + driftY).toFixed(1)}px, 0)`,
        }}
      >
        {/* Physical 3D-Tilted Tactile Archival Document Sheet (V5.0 sharp editorial paper edges) */}
        <div
          style={{
            position: 'relative',
            width: 1180,
            padding: '44px 56px',
            borderRadius: 4,
            backgroundColor: isPaper ? '#FAF6EE' : '#141822',
            border: `1.5px solid ${isPaper ? 'rgba(21,20,19,0.18)' : 'rgba(255,255,255,0.14)'}`,
            boxShadow: isPaper
              ? '0 40px 100px rgba(24,20,14,0.28), 0 4px 0 #E5DEC9, 0 8px 0 #D8CEB8'
              : '0 42px 110px rgba(0,0,0,0.75), 0 0 0 1px rgba(242,81,20,0.16)',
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

          {/* Archival Editorial Header (Zero SaaS pill badges) */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              paddingBottom: 18,
              marginBottom: 24,
              borderBottom: `1.5px solid ${isPaper ? 'rgba(21,20,19,0.14)' : 'rgba(255,255,255,0.12)'}`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 3,
                  height: 22,
                  backgroundColor: BRAND.orange,
                }}
              />
              <span
                style={{
                  fontFamily: BRAND.fontEditorial,
                  fontSize: 24,
                  fontWeight: 700,
                  letterSpacing: '0.05em',
                  color: isPaper ? BRAND.paperInk : BRAND.darkInk,
                }}
              >
                {docTitle}
              </span>
            </div>
            <span
              style={{
                fontFamily: BRAND.fontLatinItalic,
                fontStyle: 'italic',
                fontSize: 18,
                color: BRAND.orange,
                letterSpacing: '0.03em',
              }}
            >
              {docBadge.toLowerCase()}
            </span>
          </div>

          {/* Document Clauses separated strictly by crisp archival hairlines (zero box-in-box rows) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {lines.map((line, i) => {
              const hlP =
                line.highlightFrame !== undefined
                  ? aeInterp(frame, [line.highlightFrame, line.highlightFrame + 14], [0, 1], 'aeBrake')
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
                    alignItems: 'baseline',
                    gap: 20,
                    padding: '15px 6px',
                    borderBottom:
                      i < lines.length - 1
                        ? `1px solid ${isPaper ? 'rgba(21,20,19,0.09)' : 'rgba(255,255,255,0.08)'}`
                        : 'none',
                  }}
                >
                  <span
                    style={{
                      fontFamily: BRAND.fontEditorial,
                      fontSize: 18,
                      fontWeight: 700,
                      color: BRAND.orange,
                      minWidth: 52,
                      letterSpacing: '0.16em',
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
                          opacity: isPaper ? 0.22 : 0.32,
                          transformOrigin: 'left center',
                          transform: `scaleX(${hlP}) skewX(-8deg)`,
                          borderRadius: 2,
                        }}
                      />
                    )}
                    <span
                      style={{
                        position: 'relative',
                        fontFamily: BRAND.fontEditorial,
                        fontSize: 38,
                        fontWeight: 700,
                        color: isPaper ? BRAND.paperInk : BRAND.darkInk,
                        opacity: stP > 0.5 ? 0.44 : 1,
                        letterSpacing: '0.03em',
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
                          height: 4,
                          backgroundColor: BRAND.crimson,
                          transformOrigin: 'left center',
                          transform: `scaleX(${stP}) rotate(-1deg)`,
                          borderRadius: 2,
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
