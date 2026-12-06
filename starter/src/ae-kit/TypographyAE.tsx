import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { aeInterp, aeSpring, BRAND } from './aeCurves';

export interface StaggerRevealProps {
  text: string;
  startFrame: number;
  exitFrame?: number;
  staggerFrames?: number;
  durationFrames?: number;
  fontSize?: number;
  color?: string;
  fontFamily?: string;
  letterSpacing?: string;
  /** V5.0 Optical focus-pull blur on entrance/exit (set 0 for hard mask slide) */
  opticalBlurPx?: number;
  /** Optional whispered lowercase italic Latin editorial accent above headline */
  latinAccent?: string;
  latinColor?: string;
  highlightUnderline?: boolean;
  style?: React.CSSProperties;
}

/**
 * V5.0 Optical Focus-Pull Editorial Headline (HouZunSongTi + aeBrake + Defocus->Sharp Pull)
 */
export const StaggerReveal: React.FC<StaggerRevealProps> = ({
  text,
  startFrame,
  exitFrame,
  staggerFrames = 1.4,
  durationFrames = 18,
  fontSize = 86,
  color = BRAND.paperInk,
  fontFamily = BRAND.fontEditorial,
  letterSpacing = '0.03em',
  opticalBlurPx = 12,
  latinAccent,
  latinColor = BRAND.orange,
  highlightUnderline = false,
  style,
}) => {
  const frame = useCurrentFrame();
  const chars = Array.from(text);
  const exitP =
    exitFrame !== undefined
      ? aeInterp(frame, [exitFrame, exitFrame + 11], [0, 1], 'expoInOut')
      : 0;
  const underlineP = highlightUnderline
    ? aeInterp(frame, [startFrame + 6, startFrame + 22], [0, 1], 'aeBrake') * (1 - exitP)
    : 0;
  const latinP = latinAccent
    ? aeInterp(frame, [startFrame + 3, startFrame + 19], [0, 1], 'aeBrake') * (1 - exitP)
    : 0;

  return (
    <div style={{ position: 'relative', display: 'inline-flex', flexDirection: 'column', ...style }}>
      {latinAccent && (
        <div
          style={{
            fontFamily: BRAND.fontLatinItalic,
            fontStyle: 'italic',
            fontWeight: 400,
            fontSize: Math.max(20, Math.round(fontSize * 0.34)),
            color: latinColor,
            letterSpacing: '0.04em',
            marginBottom: Math.round(fontSize * 0.08),
            opacity: latinP * 0.92,
            transform: `translateY(${((1 - latinP) * 14).toFixed(1)}px)`,
            filter: latinP < 0.99 ? `blur(${((1 - latinP) * 7).toFixed(1)}px)` : undefined,
          }}
        >
          {latinAccent.toLowerCase()}
        </div>
      )}
      <div
        style={{
          position: 'relative',
          display: 'inline-flex',
          alignItems: 'baseline',
          fontFamily,
          fontSize,
          fontWeight: 700,
          color,
          letterSpacing,
          lineHeight: 1.12,
          whiteSpace: 'pre',
        }}
      >
        {highlightUnderline && (
          <div
            style={{
              position: 'absolute',
              left: -4,
              right: -4,
              bottom: 4,
              height: Math.max(6, fontSize * 0.11),
              backgroundColor: BRAND.orange,
              transformOrigin: 'left center',
              transform: `scaleX(${underlineP}) skewX(-10deg)`,
              opacity: 0.85,
              zIndex: 0,
            }}
          />
        )}
        {chars.map((ch, idx) => {
          const cf = startFrame + idx * staggerFrames;
          const p = aeInterp(frame, [cf, cf + durationFrames], [0, 1], 'aeBrake');
          const op = Math.min(1, p * 1.35) * (1 - exitP);
          const yPx = (1 - p) * (fontSize * 0.34) - exitP * (fontSize * 0.2);
          const blur = (1 - p) * opticalBlurPx + exitP * 10;
          return (
            <span
              key={`${idx}-${ch}`}
              style={{
                position: 'relative',
                display: 'inline-block',
                transform: `translateY(${yPx.toFixed(2)}px)`,
                opacity: op,
                filter: blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : undefined,
                zIndex: 1,
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export interface FramelessLabelProps {
  /** Tiny centered index above label (e.g. "01", "02") rendered strictly in Blaze Orange */
  index?: string;
  text: string;
  /** Optional whispered lowercase Latin accent underneath */
  subLatin?: string;
  startFrame: number;
  exitFrame?: number;
  fontSize?: number;
  theme?: 'dark' | 'paper';
  dimAtFrame?: number;
  align?: 'center' | 'left';
  style?: React.CSSProperties;
}

/**
 * V5.0 De-Boxed Frameless Editorial Label (ZERO rounded pill box, ZERO border, ZERO underline!)
 * Pure HouZunSongTi typography + tiny centered Blaze Orange index + optical defocus-to-sharp entrance.
 */
export const FramelessLabel: React.FC<FramelessLabelProps> = ({
  index,
  text,
  subLatin,
  startFrame,
  exitFrame,
  fontSize = 62,
  theme = 'dark',
  dimAtFrame,
  align = 'center',
  style,
}) => {
  const frame = useCurrentFrame();
  const p = aeInterp(frame, [startFrame, startFrame + 16], [0, 1], 'aeBrake');
  const outP =
    exitFrame !== undefined ? aeInterp(frame, [exitFrame, exitFrame + 10], [0, 1], 'expoInOut') : 0;
  const dimP =
    dimAtFrame !== undefined ? aeInterp(frame, [dimAtFrame, dimAtFrame + 12], [0, 1], 'aeBrake') : 0;

  if (frame < startFrame || outP >= 0.99) return null;

  const isDark = theme === 'dark';
  const blur = (1 - p) * 12 + outP * 10 + dimP * 1.2;
  const yPx = (1 - p) * 24 - outP * 18 + dimP * 14;
  const op = Math.min(1, p * 1.4) * (1 - outP) * (1 - dimP * 0.56);
  const textShadow = isDark
    ? '0 4px 22px rgba(0,0,0,0.82), 0 1px 4px rgba(0,0,0,0.55)'
    : '0 2px 14px rgba(242,239,233,0.85)';

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: align === 'center' ? 'center' : 'flex-start',
        textAlign: align,
        transform: `translateY(${yPx.toFixed(1)}px) scale(${(1 - dimP * 0.06).toFixed(3)})`,
        opacity: op,
        filter: blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : undefined,
        ...style,
      }}
    >
      {index && (
        <div
          style={{
            fontFamily: BRAND.fontEditorial,
            fontSize: Math.max(18, Math.round(fontSize * 0.34)),
            letterSpacing: '0.26em',
            paddingLeft: align === 'center' ? '0.26em' : 0,
            color: BRAND.orange,
            marginBottom: Math.round(fontSize * 0.08),
            textShadow,
          }}
        >
          {index}
        </div>
      )}
      <div
        style={{
          fontFamily: BRAND.fontEditorial,
          fontSize,
          fontWeight: 700,
          lineHeight: 1.14,
          letterSpacing: '0.04em',
          color: isDark ? BRAND.darkInk : BRAND.paperInk,
          textShadow,
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </div>
      {subLatin && (
        <div
          style={{
            fontFamily: BRAND.fontLatinItalic,
            fontStyle: 'italic',
            fontSize: Math.max(18, Math.round(fontSize * 0.34)),
            color: isDark ? BRAND.darkMuted : BRAND.paperMuted,
            marginTop: 6,
            letterSpacing: '0.03em',
          }}
        >
          {subLatin.toLowerCase()}
        </div>
      )}
    </div>
  );
};

export interface FocusTickerItem {
  frame: number;
  text: string;
  index?: string;
  subLatin?: string;
}

export interface FocusTickerProps {
  items: FocusTickerItem[];
  fontSize?: number;
  theme?: 'dark' | 'paper';
  style?: React.CSSProperties;
}

/**
 * V5.0 Single-Focus Sequential Enumeration (Anti-Pill-Cloud!)
 * Displays strictly ONE active concept in sharp focus; previous item gently drifts up & defocuses.
 */
export const FocusTicker: React.FC<FocusTickerProps> = ({
  items,
  fontSize = 72,
  theme = 'paper',
  style,
}) => {
  const frame = useCurrentFrame();
  if (items.length === 0) return null;

  return (
    <div
      style={{
        position: 'relative',
        minHeight: fontSize * 2.1,
        minWidth: fontSize * 6,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...style,
      }}
    >
      {items.map((item, idx) => {
        const nextFrame = idx < items.length - 1 ? items[idx + 1].frame : undefined;
        const enterP = aeInterp(frame, [item.frame, item.frame + 14], [0, 1], 'aeBrake');
        const exitP =
          nextFrame !== undefined
            ? aeInterp(frame, [nextFrame - 2, nextFrame + 9], [0, 1], 'expoInOut')
            : 0;
        if (frame < item.frame || exitP >= 0.99) return null;

        const yPx = (1 - enterP) * 34 - exitP * 44;
        const blur = (1 - enterP) * 12 + exitP * 11;
        const op = Math.min(1, enterP * 1.4) * (1 - exitP);
        const isDark = theme === 'dark';

        return (
          <div
            key={`${idx}-${item.text}`}
            style={{
              position: 'absolute',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              transform: `translateY(${yPx.toFixed(1)}px)`,
              opacity: op,
              filter: blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : undefined,
              whiteSpace: 'nowrap',
            }}
          >
            {item.index && (
              <span
                style={{
                  fontFamily: BRAND.fontEditorial,
                  fontSize: Math.max(18, Math.round(fontSize * 0.3)),
                  color: BRAND.orange,
                  letterSpacing: '0.28em',
                  marginBottom: 4,
                }}
              >
                {item.index}
              </span>
            )}
            <span
              style={{
                fontFamily: BRAND.fontEditorial,
                fontSize,
                fontWeight: 700,
                color: isDark ? BRAND.darkInk : BRAND.paperInk,
                letterSpacing: '0.04em',
              }}
            >
              {item.text}
            </span>
            {item.subLatin && (
              <span
                style={{
                  fontFamily: BRAND.fontLatinItalic,
                  fontStyle: 'italic',
                  fontSize: Math.max(18, Math.round(fontSize * 0.3)),
                  color: isDark ? BRAND.darkMuted : BRAND.paperMuted,
                  marginTop: 6,
                }}
              >
                {item.subLatin.toLowerCase()}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};

export interface FallAwayProps {
  /** Frame when graceful negation starts */
  atFrame: number;
  /** 'tumble' = desaturate + tilt crookedly + drop out of frame; 'dimSink' = mute grey + sink gently */
  mode?: 'tumble' | 'dimSink';
  direction?: 'left' | 'right';
  durationFrames?: number;
  children: React.ReactNode;
}

/**
 * V5.0 Graceful Physical Negation (Refined editorial alternative to heavy red cross-outs!)
 */
export const FallAway: React.FC<FallAwayProps> = ({
  atFrame,
  mode = 'tumble',
  direction = 'right',
  durationFrames = 22,
  children,
}) => {
  const frame = useCurrentFrame();
  if (frame < atFrame) {
    return <div style={{ display: 'inline-block' }}>{children}</div>;
  }

  const p = aeInterp(frame, [atFrame, atFrame + durationFrames], [0, 1], 'expoInOut');
  const sign = direction === 'right' ? 1 : -1;

  if (mode === 'dimSink') {
    const sinkY = p * 28;
    const op = 1 - p * 0.62;
    return (
      <div
        style={{
          display: 'inline-block',
          transform: `translateY(${sinkY.toFixed(1)}px) scale(${(1 - p * 0.08).toFixed(3)})`,
          opacity: op,
          filter: `grayscale(${(p * 0.95).toFixed(2)}) blur(${(p * 2.2).toFixed(2)}px)`,
        }}
      >
        {children}
      </div>
    );
  }

  // Gravity tumble: brief desaturate & crooked tilt, then fall smoothly out of sight
  const tilt = sign * (p * 26);
  const dropY = Math.pow(p, 2.2) * 520;
  const driftX = sign * p * 110;
  const op = 1 - Math.max(0, (p - 0.45) / 0.55);

  return (
    <div
      style={{
        display: 'inline-block',
        transform: `translate3d(${driftX.toFixed(1)}px, ${dropY.toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg)`,
        opacity: op,
        filter: `grayscale(${Math.min(1, p * 2.4).toFixed(2)}) blur(${(p * 6).toFixed(2)}px)`,
      }}
    >
      {children}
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
 * AE Number Slider / Rolling Odometer (uses crisp mono tabular numerals)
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
      {prefix && <span style={{ fontSize: fontSize * 0.52, marginRight: 4 }}>{prefix}</span>}
      <span>{formatted}</span>
      {suffix && (
        <span style={{ fontSize: fontSize * 0.46, marginLeft: 4, opacity: 0.9 }}>{suffix}</span>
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
 * AE Inertial Slam Stamp (HouZunSongTi + crisp sharp archival ink seal)
 */
export const StampSlam: React.FC<StampSlamProps> = ({
  label,
  sublabel,
  startFrame,
  color = BRAND.orange,
  angle = -10,
  fontSize = 62,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;

  const s = aeSpring(frame, fps, startFrame, 'heavySlam');
  const scale = 2.5 - 1.5 * s;
  const opacity = aeInterp(frame, [startFrame, startFrame + 4], [0, 1], 'expoOut');
  const ringScale = aeInterp(frame, [startFrame + 2, startFrame + 16], [0.85, 1.42], 'expoOut');
  const ringOp = aeInterp(frame, [startFrame + 2, startFrame + 16], [0.65, 0], 'expoOut');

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
          inset: -12,
          border: `2.5px solid ${color}`,
          borderRadius: 4,
          transform: `scale(${ringScale})`,
          opacity: ringOp,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          padding: '12px 32px',
          border: `5px solid ${color}`,
          borderRadius: 4,
          backgroundColor: 'rgba(11, 12, 16, 0.86)',
          boxShadow: '0 14px 38px rgba(0,0,0,0.48)',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontFamily: BRAND.fontEditorial,
            fontSize,
            fontWeight: 800,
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
              fontFamily: BRAND.fontLatinItalic,
              fontStyle: 'italic',
              fontSize: Math.max(17, fontSize * 0.3),
              color: '#F4F1EA',
              letterSpacing: '0.05em',
              opacity: 0.85,
            }}
          >
            {sublabel.toLowerCase()}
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
  const p = aeInterp(frame, [startFrame, startFrame + durationFrames], [0, 1], 'aeBrake');
  return (
    <span style={{ position: 'relative', display: 'inline-block', padding: '0 8px' }}>
      <span
        style={{
          position: 'absolute',
          inset: '8% -4px 4% -4px',
          backgroundColor: color,
          transformOrigin: 'left center',
          transform: `scaleX(${p}) skewX(-8deg)`,
          borderRadius: 2,
          opacity: 0.22,
          zIndex: 0,
        }}
      />
      <span style={{ position: 'relative', zIndex: 1 }}>{children}</span>
    </span>
  );
};
