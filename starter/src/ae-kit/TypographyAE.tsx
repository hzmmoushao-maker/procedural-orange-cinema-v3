import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { aeInterp, aeSpring, BRAND } from './aeCurves';

export interface StaggerRevealProps {
  text: string;
  startFrame: number;
  staggerFrames?: number;
  durationFrames?: number;
  fontSize?: number;
  color?: string;
  fontFamily?: string;
  letterSpacing?: string;
  highlightUnderline?: boolean;
  style?: React.CSSProperties;
}

/**
 * AE Text Animator (Position Y + Overflow Mask + Stagger + Ramp Up)
 */
export const StaggerReveal: React.FC<StaggerRevealProps> = ({
  text,
  startFrame,
  staggerFrames = 1.4,
  durationFrames = 14,
  fontSize = 84,
  color = BRAND.paperInk,
  fontFamily = BRAND.fontDisplay,
  letterSpacing = '0.02em',
  highlightUnderline = false,
  style,
}) => {
  const frame = useCurrentFrame();
  const chars = Array.from(text);
  const underlineP = highlightUnderline
    ? aeInterp(frame, [startFrame + 6, startFrame + 22], [0, 1], 'expoOut')
    : 0;

  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'baseline',
        fontFamily,
        fontSize,
        fontWeight: 800,
        color,
        letterSpacing,
        lineHeight: 1.12,
        whiteSpace: 'pre',
        ...style,
      }}
    >
      {highlightUnderline && (
        <div
          style={{
            position: 'absolute',
            left: -6,
            right: -6,
            bottom: 4,
            height: Math.max(8, fontSize * 0.16),
            backgroundColor: BRAND.orange,
            transformOrigin: 'left center',
            transform: `scaleX(${underlineP}) skewX(-12deg)`,
            opacity: 0.88,
            zIndex: 0,
            borderRadius: 3,
          }}
        />
      )}
      {chars.map((ch, idx) => {
        const cf = startFrame + idx * staggerFrames;
        const yPct = aeInterp(frame, [cf, cf + durationFrames], [118, 0], 'cinemaSnappy');
        const op = aeInterp(frame, [cf, cf + 6], [0, 1], 'expoOut');
        return (
          <span
            key={`${idx}-${ch}`}
            style={{
              position: 'relative',
              display: 'inline-block',
              overflow: 'hidden',
              paddingBottom: '0.08em',
              marginBottom: '-0.08em',
              zIndex: 1,
            }}
          >
            <span
              style={{
                display: 'inline-block',
                transform: `translateY(${yPct}%)`,
                opacity: op,
              }}
            >
              {ch}
            </span>
          </span>
        );
      })}
    </div>
  );
};

export interface OdometerCounterProps {
  from: number;
  to: number;
  startFrame: number;
  durationFrames?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  fontSize?: number;
  color?: string;
}

/**
 * AE Number Slider / Rolling Odometer
 */
export const OdometerCounter: React.FC<OdometerCounterProps> = ({
  from,
  to,
  startFrame,
  durationFrames = 26,
  prefix = '',
  suffix = '',
  decimals = 0,
  fontSize = 86,
  color = BRAND.orange,
}) => {
  const frame = useCurrentFrame();
  const val = aeInterp(frame, [startFrame, startFrame + durationFrames], [from, to], 'expoOut');
  const formatted = decimals > 0 ? val.toFixed(decimals) : Math.round(val).toString();

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'baseline',
        fontFamily: BRAND.fontMono,
        fontWeight: 800,
        fontSize,
        color,
        fontVariantNumeric: 'tabular-nums',
        letterSpacing: '-0.03em',
        lineHeight: 1,
      }}
    >
      {prefix && <span style={{ fontSize: fontSize * 0.56, marginRight: 4 }}>{prefix}</span>}
      <span>{formatted}</span>
      {suffix && (
        <span style={{ fontSize: fontSize * 0.5, marginLeft: 4, opacity: 0.9 }}>{suffix}</span>
      )}
    </div>
  );
};

export interface StampSlamProps {
  label: string;
  sublabel?: string;
  startFrame: number;
  color?: string;
  angle?: number;
  fontSize?: number;
}

/**
 * AE Inertial Slam Stamp (heavySlam spring + tactile ink border + shock pulse)
 */
export const StampSlam: React.FC<StampSlamProps> = ({
  label,
  sublabel,
  startFrame,
  color = BRAND.orange,
  angle = -11,
  fontSize = 62,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;

  const s = aeSpring(frame, fps, startFrame, 'heavySlam');
  const scale = 2.6 - 1.6 * s;
  const opacity = aeInterp(frame, [startFrame, startFrame + 4], [0, 1], 'expoOut');
  const ringScale = aeInterp(frame, [startFrame + 2, startFrame + 16], [0.85, 1.45], 'expoOut');
  const ringOp = aeInterp(frame, [startFrame + 2, startFrame + 16], [0.7, 0], 'expoOut');

  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `rotate(${angle}deg) scale(${scale})`,
        opacity,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: -14,
          border: `3px solid ${color}`,
          borderRadius: 16,
          transform: `scale(${ringScale})`,
          opacity: ringOp,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          padding: '14px 34px',
          border: `6px solid ${color}`,
          borderRadius: 12,
          backgroundColor: 'rgba(11, 12, 16, 0.84)',
          boxShadow: `0 12px 38px rgba(0,0,0,0.45), inset 0 0 0 2px rgba(242,81,20,0.28)`,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontFamily: BRAND.fontDisplay,
            fontSize,
            fontWeight: 900,
            color,
            letterSpacing: '0.06em',
            lineHeight: 1.05,
          }}
        >
          {label}
        </div>
        {sublabel && (
          <div
            style={{
              marginTop: 4,
              fontFamily: BRAND.fontMono,
              fontSize: Math.max(15, fontSize * 0.28),
              fontWeight: 700,
              color: '#F4F1EA',
              letterSpacing: '0.2em',
              opacity: 0.85,
            }}
          >
            {sublabel}
          </div>
        )}
      </div>
    </div>
  );
};

export interface MarkerHighlightProps {
  children: React.ReactNode;
  startFrame: number;
  durationFrames?: number;
  color?: string;
}

export const MarkerHighlight: React.FC<MarkerHighlightProps> = ({
  children,
  startFrame,
  durationFrames = 14,
  color = BRAND.orange,
}) => {
  const frame = useCurrentFrame();
  const p = aeInterp(frame, [startFrame, startFrame + durationFrames], [0, 1], 'expoOut');
  return (
    <span style={{ position: 'relative', display: 'inline-block', padding: '0 8px' }}>
      <span
        style={{
          position: 'absolute',
          inset: '8% -4px 4% -4px',
          backgroundColor: color,
          transformOrigin: 'left center',
          transform: `scaleX(${p}) skewX(-8deg)`,
          borderRadius: 4,
          opacity: 0.24,
          zIndex: 0,
        }}
      />
      <span style={{ position: 'relative', zIndex: 1 }}>{children}</span>
    </span>
  );
};
