import React from 'react';
import { evolvePath, getLength, getPointAtLength, getTangentAtLength } from '@remotion/paths';
import { Img, staticFile, useCurrentFrame } from 'remotion';
import { aeInterp, AeEaseName, BRAND, smoothNoise1D } from './aeCurves';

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
            borderRadius: 6,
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
            borderRadius: 6,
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
              borderRadius: 6,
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
 * V5.0 De-Boxed Archival Proof Plate — sharp 4px corners, 1px hairline border,
 * HouZunSongTi title + whispered lowercase italic Latin tag (zero SaaS pills or neon dots).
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
        border: `1px solid ${isDark ? 'rgba(255,255,255,0.14)' : 'rgba(21,20,19,0.18)'}`,
        borderRadius: 4,
        boxShadow: isDark
          ? '0 28px 72px rgba(0,0,0,0.64), inset 0 1px 0 rgba(255,255,255,0.08)'
          : '0 24px 56px rgba(21,18,14,0.15), inset 0 1px 0 rgba(255,255,255,0.85)',
        transform: `perspective(1400px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Crisp Archival Editorial Header Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          padding: '13px 22px',
          borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.09)' : 'rgba(21,20,19,0.11)'}`,
          backgroundColor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(21,20,19,0.025)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
          <div
            style={{
              width: 3,
              height: 18,
              backgroundColor: BRAND.orange,
            }}
          />
          <span
            style={{
              fontFamily: BRAND.fontEditorial,
              fontSize: 21,
              fontWeight: 700,
              letterSpacing: '0.04em',
              color: isDark ? BRAND.darkInk : BRAND.paperInk,
            }}
          >
            {title}
          </span>
        </div>
        <span
          style={{
            fontFamily: BRAND.fontLatinItalic,
            fontStyle: 'italic',
            fontSize: 16,
            color: BRAND.orange,
            letterSpacing: '0.03em',
          }}
        >
          {tag.toLowerCase()}
        </span>
      </div>
      <div style={{ flex: 1, position: 'relative', padding: 24 }}>{children}</div>
    </div>
  );
};

export interface OpticalShotCameraKey {
  frame: number;
  /** Natural image X coordinate placed at viewport center */
  cx: number;
  /** Natural image Y coordinate placed at viewport center */
  cy: number;
  /** Natural image width visible across viewport width (smaller = deeper optical zoom) */
  viewW: number;
  ease?: AeEaseName;
}

export interface OpticalSpotlight {
  frame: number;
  /** Optional frame where spotlight smoothly releases back to unblurred view */
  endFrame?: number;
  /** Target rectangle [x, y, w, h] in natural image pixel coordinates */
  rect: [number, number, number, number];
  /** Optional frameless HouZunSongTi callout anchored beside the spotlight */
  label?: string;
  /** Lock callout placement to prevent mid-zoom flipping ('auto' | 'top' | 'bottom') */
  labelPosition?: 'auto' | 'top' | 'bottom';
}

export interface OpticalShotFrameProps {
  /** Path under public/ (passed to staticFile) or absolute http/data URL */
  src: string;
  imageWidth: number;
  imageHeight: number;
  /** Viewport placement inside the 1920x1080 canvas */
  frameRect?: { x: number; y: number; width: number; height: number };
  /** Optical camera zoom & pan keyframes in natural image coordinates */
  cam: OpticalShotCameraKey[];
  /** Optional sequential spotlights: dims & blurs outside rect while keeping rect 100% sharp */
  spots?: OpticalSpotlight[];
  theme?: 'dark' | 'paper';
  tiltX?: number;
  tiltY?: number;
  spotBlur?: number;
  spotDim?: number;
  handheldDrift?: number;
  /** Optional subtle archival source caption at top-left (whispered lowercase italic) */
  sourceLabel?: string;
}

const sampleOpticalCam = (frame: number, keys: OpticalShotCameraKey[]) => {
  if (keys.length === 0) return { cx: 960, cy: 540, viewW: 1920 };
  if (frame <= keys[0].frame) return { cx: keys[0].cx, cy: keys[0].cy, viewW: keys[0].viewW };
  const last = keys[keys.length - 1];
  if (frame >= last.frame) return { cx: last.cx, cy: last.cy, viewW: last.viewW };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (frame >= a.frame && frame <= b.frame) {
      const ease = b.ease ?? 'aeBrake';
      return {
        cx: aeInterp(frame, [a.frame, b.frame], [a.cx, b.cx], ease),
        cy: aeInterp(frame, [a.frame, b.frame], [a.cy, b.cy], ease),
        viewW: aeInterp(frame, [a.frame, b.frame], [a.viewW, b.viewW], ease),
      };
    }
  }
  return { cx: last.cx, cy: last.cy, viewW: last.viewW };
};

/**
 * V5.0 16:9 Optical Shot & Spotlight Tracker
 * Renders real screenshots, academic papers, code views, or archival plates with:
 *   1. Smooth optical zoom/pan camera in natural image coordinates
 *   2. Dual-layer blurred+dimmed base & crisp clip-path inset() sharp spotlight
 *   3. Exact 2px Blaze Orange hairline reticle + frameless HouZunSongTi callout
 *   4. Organic non-periodic smoothNoise1D lens breath
 */
export const OpticalShotFrame: React.FC<OpticalShotFrameProps> = ({
  src,
  imageWidth,
  imageHeight,
  frameRect = { x: 180, y: 90, width: 1560, height: 900 },
  cam,
  spots = [],
  theme = 'dark',
  tiltX = 0,
  tiltY = 0,
  spotBlur = 6.5,
  spotDim = 0.44,
  handheldDrift = 1,
  sourceLabel,
}) => {
  const frame = useCurrentFrame();
  const isDark = theme === 'dark';
  const resolvedSrc = src.startsWith('http') || src.startsWith('data:') ? src : staticFile(src);

  const c = sampleOpticalCam(frame, cam);
  const scale = frameRect.width / Math.max(1, c.viewW);
  const tx = frameRect.width * 0.5 - c.cx * scale;
  const ty = frameRect.height * 0.5 - c.cy * scale;

  // Evaluate active spotlight weight & smoothly gliding focus rectangle
  let activeIdx = -1;
  for (let i = 0; i < spots.length; i++) {
    if (frame >= spots[i].frame) activeIdx = i;
  }

  let spotWeight = 0;
  let rect: [number, number, number, number] = [0, 0, imageWidth, imageHeight];
  let activeLabel: string | undefined;
  let activeLabelPos: 'auto' | 'top' | 'bottom' = 'auto';

  if (activeIdx >= 0) {
    const cur = spots[activeIdx];
    const prev = activeIdx > 0 ? spots[activeIdx - 1] : undefined;
    const prevStillActive = prev !== undefined && (prev.endFrame === undefined || prev.endFrame >= cur.frame);

    const inWeight = prevStillActive
      ? 1
      : aeInterp(frame, [cur.frame, cur.frame + 12], [0, 1], 'aeBrake');
    const outWeight =
      cur.endFrame !== undefined
        ? 1 - aeInterp(frame, [cur.endFrame, cur.endFrame + 12], [0, 1], 'aeBrake')
        : 1;
    spotWeight = Math.max(0, Math.min(1, inWeight * outWeight));

    if (prevStillActive && prev) {
      const glide = aeInterp(frame, [cur.frame, cur.frame + 14], [0, 1], 'aeBrake');
      rect = [
        prev.rect[0] + (cur.rect[0] - prev.rect[0]) * glide,
        prev.rect[1] + (cur.rect[1] - prev.rect[1]) * glide,
        prev.rect[2] + (cur.rect[2] - prev.rect[2]) * glide,
        prev.rect[3] + (cur.rect[3] - prev.rect[3]) * glide,
      ];
    } else {
      rect = cur.rect;
    }
    activeLabel = cur.label;
    activeLabelPos = cur.labelPosition ?? 'auto';
  }

  const [rx, ry, rw, rh] = rect;
  const clipTop = Math.max(0, ry);
  const clipLeft = Math.max(0, rx);
  const clipRight = Math.max(0, imageWidth - (rx + rw));
  const clipBottom = Math.max(0, imageHeight - (ry + rh));

  // Reticle in viewport CSS pixel space so hairline stays exact crisp 2px at any zoom
  const retLeft = tx + rx * scale;
  const retTop = ty + ry * scale;
  const retWidth = rw * scale;
  const retHeight = rh * scale;

  const driftX = smoothNoise1D(frame * 0.022, 3) * 3.5 * handheldDrift;
  const driftY = smoothNoise1D(frame * 0.019, 11) * 2.5 * handheldDrift;
  const driftRot = smoothNoise1D(frame * 0.016, 19) * 0.18 * handheldDrift;

  const imgTransform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(5)})`;
  const placeLabelBelow =
    activeLabelPos === 'bottom' ? true : activeLabelPos === 'top' ? false : retTop < 72;

  return (
    <div
      style={{
        position: 'absolute',
        left: frameRect.x,
        top: frameRect.y,
        width: frameRect.width,
        height: frameRect.height,
        transform: `perspective(1500px) translate3d(${driftX.toFixed(1)}px, ${driftY.toFixed(1)}px, 0) rotateX(${tiltX}deg) rotateY(${tiltY}deg) rotateZ(${driftRot.toFixed(2)}deg)`,
        borderRadius: 4,
        overflow: 'hidden',
        border: `1px solid ${isDark ? 'rgba(255,255,255,0.16)' : 'rgba(21,20,19,0.2)'}`,
        boxShadow: isDark
          ? '0 34px 90px rgba(0,0,0,0.68)'
          : '0 28px 72px rgba(21,18,14,0.2)',
        backgroundColor: isDark ? '#0D0F14' : '#ECE7DC',
      }}
    >
      {/* Layer 1: Base archival shot (optically defocused & luminance-dimmed outside active spotlight) */}
      <Img
        src={resolvedSrc}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: imageWidth,
          height: imageHeight,
          maxWidth: 'none',
          transformOrigin: '0 0',
          transform: imgTransform,
          filter:
            spotWeight > 0.01
              ? `blur(${(spotBlur * spotWeight).toFixed(2)}px) brightness(${(1 - spotDim * spotWeight).toFixed(3)})`
              : undefined,
        }}
      />

      {/* Layer 2: Razor-sharp clip-path inset() spotlight layer */}
      {spotWeight > 0.01 && (
        <Img
          src={resolvedSrc}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: imageWidth,
            height: imageHeight,
            maxWidth: 'none',
            transformOrigin: '0 0',
            transform: imgTransform,
            clipPath: `inset(${clipTop.toFixed(1)}px ${clipRight.toFixed(1)}px ${clipBottom.toFixed(1)}px ${clipLeft.toFixed(1)}px round 3px)`,
            WebkitClipPath: `inset(${clipTop.toFixed(1)}px ${clipRight.toFixed(1)}px ${clipBottom.toFixed(1)}px ${clipLeft.toFixed(1)}px round 3px)`,
            opacity: spotWeight,
          }}
        />
      )}

      {/* Blaze Orange 2px Hairline Spotlight Reticle & Frameless Callout */}
      {spotWeight > 0.02 && (
        <div
          style={{
            position: 'absolute',
            left: retLeft,
            top: retTop,
            width: retWidth,
            height: retHeight,
            border: `2px solid ${BRAND.orange}`,
            borderRadius: 3,
            boxShadow: '0 10px 30px rgba(0,0,0,0.32)',
            opacity: spotWeight,
            pointerEvents: 'none',
          }}
        >
          {activeLabel && (
            <div
              style={{
                position: 'absolute',
                left: 0,
                ...(placeLabelBelow ? { top: 'calc(100% + 12px)' } : { bottom: 'calc(100% + 12px)' }),
                fontFamily: BRAND.fontEditorial,
                fontSize: 28,
                fontWeight: 700,
                color: BRAND.darkInk,
                letterSpacing: '0.04em',
                whiteSpace: 'nowrap',
                textShadow: '0 3px 16px rgba(0,0,0,0.92), 0 1px 4px rgba(0,0,0,0.85)',
                borderLeft: `3px solid ${BRAND.orange}`,
                paddingLeft: 10,
              }}
            >
              {activeLabel}
            </div>
          )}
        </div>
      )}

      {/* Optional Whispered Source Archival Label */}
      {sourceLabel && (
        <div
          style={{
            position: 'absolute',
            left: 18,
            top: 14,
            fontFamily: BRAND.fontLatinItalic,
            fontStyle: 'italic',
            fontSize: 16,
            color: isDark ? 'rgba(244,241,234,0.68)' : 'rgba(21,20,19,0.65)',
            textShadow: isDark ? '0 2px 10px rgba(0,0,0,0.8)' : 'none',
            pointerEvents: 'none',
          }}
        >
          {sourceLabel.toLowerCase()}
        </div>
      )}
    </div>
  );
};
