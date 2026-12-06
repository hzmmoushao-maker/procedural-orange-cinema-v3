import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { aeInterp, AeEaseName, BRAND } from './aeCurves';

export interface SplitDuelKeyframe {
  frame: number;
  /** Divider X position as percentage (0..100, e.g. 50 = balanced duel, 22 = right dominates!) */
  splitPct: number;
  ease?: AeEaseName;
}

export interface SplitDuelStageProps {
  /** Animated divider progression (e.g. starts 50% -> right side physically pushes left side to 24%!) */
  splitKeyframes: SplitDuelKeyframe[];
  /** Skew slant offset in pixels along vertical height (gives kinetic editorial energy!) */
  slantPx?: number;
  leftTheme?: 'dark' | 'paper';
  rightTheme?: 'paper' | 'dark';
  leftContent: React.ReactNode;
  rightContent: React.ReactNode;
  centerBadge?: string;
}

/**
 * High-Tension Skewed Split-Screen VS Clash Arena (V4.5)
 * Breaks the CardFlip monotony by letting two rival concepts collide & physically push
 * across a live Blaze Orange diagonal divider beam!
 */
export const SplitDuelStage: React.FC<SplitDuelStageProps> = ({
  splitKeyframes,
  slantPx = 110,
  leftTheme = 'dark',
  rightTheme = 'paper',
  leftContent,
  rightContent,
  centerBadge,
}) => {
  const frame = useCurrentFrame();

  let splitPct = 50;
  if (splitKeyframes.length > 0) {
    if (frame <= splitKeyframes[0].frame) {
      splitPct = splitKeyframes[0].splitPct;
    } else if (frame >= splitKeyframes[splitKeyframes.length - 1].frame) {
      splitPct = splitKeyframes[splitKeyframes.length - 1].splitPct;
    } else {
      for (let i = 0; i < splitKeyframes.length - 1; i++) {
        const a = splitKeyframes[i];
        const b = splitKeyframes[i + 1];
        if (frame >= a.frame && frame <= b.frame) {
          splitPct = aeInterp(frame, [a.frame, b.frame], [a.splitPct, b.splitPct], b.ease ?? 'expoOut');
          break;
        }
      }
    }
  }

  const topX = (splitPct / 100) * 1920 + slantPx * 0.5;
  const botX = (splitPct / 100) * 1920 - slantPx * 0.5;
  const midX = (topX + botX) * 0.5;

  const leftClip = `polygon(0px 0px, ${topX.toFixed(1)}px 0px, ${botX.toFixed(1)}px 1080px, 0px 1080px)`;
  const rightClip = `polygon(${topX.toFixed(1)}px 0px, 1920px 0px, 1920px 1080px, ${botX.toFixed(1)}px 1080px)`;

  const panelBg = (t: 'dark' | 'paper'): React.CSSProperties =>
    t === 'dark'
      ? {
          backgroundColor: BRAND.darkBg,
          backgroundImage: `radial-gradient(circle at 30% 45%, rgba(242,81,20,0.12) 0%, transparent 60%), linear-gradient(${BRAND.darkGrid} 1px, transparent 1px), linear-gradient(90deg, ${BRAND.darkGrid} 1px, transparent 1px)`,
          backgroundSize: '100% 100%, 44px 44px, 44px 44px',
        }
      : {
          backgroundColor: BRAND.paper,
          backgroundImage: `radial-gradient(circle at 70% 45%, rgba(255,252,245,0.7) 0%, transparent 65%), linear-gradient(${BRAND.paperGrid} 1px, transparent 1px), linear-gradient(90deg, ${BRAND.paperGrid} 1px, transparent 1px)`,
          backgroundSize: '100% 100%, 44px 44px, 44px 44px',
        };

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {/* Left Arena */}
      <AbsoluteFill style={{ clipPath: leftClip, WebkitClipPath: leftClip, ...panelBg(leftTheme) }}>
        {leftContent}
      </AbsoluteFill>

      {/* Right Arena */}
      <AbsoluteFill style={{ clipPath: rightClip, WebkitClipPath: rightClip, ...panelBg(rightTheme) }}>
        {rightContent}
      </AbsoluteFill>

      {/* Crisp Blaze Orange Skewed Editorial Razor Divider */}
      <svg
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
      >
        <line
          x1={topX}
          y1={-20}
          x2={botX}
          y2={1100}
          stroke={BRAND.orange}
          strokeWidth={16}
          opacity={0.18}
        />
        <line x1={topX} y1={-20} x2={botX} y2={1100} stroke={BRAND.orange} strokeWidth={5} />
      </svg>

      {centerBadge && (
        <div
          style={{
            position: 'absolute',
            left: midX,
            top: '50%',
            transform: 'translate(-50%, -50%) skewX(-6deg)',
            backgroundColor: BRAND.orange,
            color: '#FFF8F0',
            fontFamily: BRAND.fontEditorial,
            fontSize: 34,
            fontWeight: 700,
            padding: '8px 22px',
            borderRadius: 4,
            border: '2px solid #0B0C10',
            boxShadow: '0 14px 36px rgba(0,0,0,0.45)',
            letterSpacing: '0.08em',
          }}
        >
          {centerBadge}
        </div>
      )}
    </AbsoluteFill>
  );
};
