import React from 'react';
import { evolvePath, getLength, getPointAtLength, getTangentAtLength } from '@remotion/paths';
import { useCurrentFrame } from 'remotion';
import { aeInterp, AeEaseName, BRAND } from './aeCurves';

export interface TrimPathProps {
  d: string;
  startFrame: number;
  durationFrames?: number;
  ease?: AeEaseName;
  stroke?: string;
  strokeWidth?: number;
  showHead?: boolean;
  headRadius?: number;
  glow?: boolean;
  dashed?: boolean;
}

/**
 * AE Trim Paths + Orient Along Path (@remotion/paths)
 */
export const TrimPath: React.FC<TrimPathProps> = ({
  d,
  startFrame,
  durationFrames = 28,
  ease = 'expoOut',
  stroke = BRAND.orange,
  strokeWidth = 6,
  showHead = true,
  headRadius = 9,
  glow = true,
  dashed = false,
}) => {
  const frame = useCurrentFrame();
  const progress = aeInterp(frame, [startFrame, startFrame + durationFrames], [0, 1], ease);
  if (progress <= 0.002) return null;

  const evolved = evolvePath(progress, d);
  const totalLen = getLength(d);
  const clampedLen = Math.max(0, Math.min(totalLen, totalLen * progress));
  const pt = getPointAtLength(d, clampedLen);
  const tan = getTangentAtLength(d, clampedLen);
  const angleDeg = tan ? (Math.atan2(tan.y, tan.x) * 180) / Math.PI : 0;

  return (
    <g>
      {glow && (
        <path
          d={d}
          fill="none"
          stroke={stroke}
          strokeWidth={strokeWidth * 2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={evolved.strokeDasharray}
          strokeDashoffset={evolved.strokeDashoffset}
          opacity={0.22}
        />
      )}
      <path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={dashed ? '14 10' : evolved.strokeDasharray}
        strokeDashoffset={dashed ? -frame * 3 : evolved.strokeDashoffset}
      />
      {showHead && pt && progress < 0.998 && (
        <g transform={`translate(${pt.x}, ${pt.y}) rotate(${angleDeg})`}>
          <circle r={headRadius * 1.8} fill={stroke} opacity={0.26} />
          <polygon
            points={`${headRadius * 1.4},0 ${-headRadius * 0.9},${-headRadius * 0.78} ${-headRadius * 0.9},${headRadius * 0.78}`}
            fill={stroke}
          />
        </g>
      )}
    </g>
  );
};

export interface CardFlip3DProps {
  flipStartFrame: number;
  flipDuration?: number;
  width: number;
  height: number;
  front: React.ReactNode;
  back: React.ReactNode;
  axis?: 'Y' | 'X';
}

/**
 * AE 3D Layer Flip (preserve-3d + backfaceVisibility + specular edge sweep)
 */
export const CardFlip3D: React.FC<CardFlip3DProps> = ({
  flipStartFrame,
  flipDuration = 20,
  width,
  height,
  front,
  back,
  axis = 'Y',
}) => {
  const frame = useCurrentFrame();
  const deg = aeInterp(frame, [flipStartFrame, flipStartFrame + flipDuration], [0, 180], 'aeLongTail');
  const tiltDip = Math.sin((deg / 180) * Math.PI);
  const sheenX = aeInterp(frame, [flipStartFrame, flipStartFrame + flipDuration], [-40, 140], 'linear');

  return (
    <div style={{ width, height, perspective: 1600 }}>
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          transformStyle: 'preserve-3d',
          transform: `scale(${1 + tiltDip * 0.06}) rotate${axis}(${deg}deg)`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            overflow: 'hidden',
            borderRadius: 20,
          }}
        >
          {front}
        </div>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: `rotate${axis}(180deg)`,
            overflow: 'hidden',
            borderRadius: 20,
          }}
        >
          {back}
        </div>
        {/* Specular Sweep Sheen during Flip */}
        {tiltDip > 0.05 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 20,
              pointerEvents: 'none',
              background: `linear-gradient(110deg, transparent ${sheenX - 24}%, rgba(255,255,255,${(tiltDip * 0.28).toFixed(2)}) ${sheenX}%, transparent ${sheenX + 24}%)`,
            }}
          />
        )}
      </div>
    </div>
  );
};

export interface EditorialProofPlateProps {
  title: string;
  tag: string;
  theme?: 'dark' | 'paper';
  width: number;
  height?: number;
  tiltX?: number;
  tiltY?: number;
  children: React.ReactNode;
}

/**
 * Tactile Studio Instrument Plate — replaces flat web cards with real physical depth
 */
export const EditorialProofPlate: React.FC<EditorialProofPlateProps> = ({
  title,
  tag,
  theme = 'dark',
  width,
  height,
  tiltX = 0,
  tiltY = 0,
  children,
}) => {
  const isDark = theme === 'dark';
  return (
    <div
      style={{
        width,
        height,
        backgroundColor: isDark ? BRAND.darkCard : '#FAF8F3',
        border: `1.5px solid ${isDark ? 'rgba(255,255,255,0.14)' : 'rgba(23,22,21,0.16)'}`,
        borderRadius: 20,
        boxShadow: isDark
          ? '0 32px 80px rgba(0,0,0,0.68), 0 0 0 1px rgba(242,81,20,0.16), inset 0 1px 0 rgba(255,255,255,0.12)'
          : '0 26px 64px rgba(23,20,16,0.16), inset 0 1px 0 rgba(255,255,255,0.9)',
        transform: `perspective(1400px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Tactile Instrument Header Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 22px',
          borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.09)' : 'rgba(23,22,21,0.1)'}`,
          backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(23,22,21,0.035)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: 2,
              backgroundColor: BRAND.orange,
              boxShadow: `0 0 12px ${BRAND.orange}`,
            }}
          />
          <span
            style={{
              fontFamily: BRAND.fontMono,
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: isDark ? BRAND.darkInk : BRAND.paperInk,
              textTransform: 'uppercase',
            }}
          >
            {title}
          </span>
        </div>
        <span
          style={{
            fontFamily: BRAND.fontMono,
            fontSize: 13,
            fontWeight: 700,
            color: BRAND.orange,
            padding: '4px 10px',
            borderRadius: 6,
            backgroundColor: BRAND.orangeSoft,
            letterSpacing: '0.08em',
          }}
        >
          {tag}
        </span>
      </div>
      <div style={{ flex: 1, position: 'relative', padding: 24 }}>{children}</div>
    </div>
  );
};
