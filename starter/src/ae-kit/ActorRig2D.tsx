import React from 'react';
import { Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { aeSpring, BRAND } from './aeCurves';

export interface ActorPoseCue {
  startFrame: number;
  /** Keyed transparent character sprite relative to public/ (e.g. 'assets/pose_curious.png') */
  src: string;
  flipX?: boolean;
  tiltDeg?: number;
  /** Optional punchy comic reaction badge popping beside the character's head */
  reactionBadge?: string;
}

export interface ActorRig2DProps {
  poses: ActorPoseCue[];
  height?: number;
  enterFrame?: number;
  enterFrom?: 'bottom' | 'left' | 'right' | 'none';
  groundedShadow?: boolean;
  style?: React.CSSProperties;
}

/**
 * Beat-Reactive 2D Character Micro-Acting Rig (V4.5)
 * Swaps expressions & poses on exact spoken punchlines with squash-and-stretch spring pops,
 * breathing motion, and grounded studio drop-shadow — never a stiff frozen cutout!
 */
export const ActorRig2D: React.FC<ActorRig2DProps> = ({
  poses,
  height = 540,
  enterFrame = 0,
  enterFrom = 'bottom',
  groundedShadow = true,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (poses.length === 0 || frame < enterFrame) return null;

  let active = poses[0];
  for (const p of poses) {
    if (frame >= p.startFrame) active = p;
  }

  const enterP = enterFrom === 'none' ? 1 : aeSpring(frame, fps, enterFrame, 'classic');
  const enterDx = enterFrom === 'left' ? (1 - enterP) * -240 : enterFrom === 'right' ? (1 - enterP) * 240 : 0;
  const enterDy = enterFrom === 'bottom' ? (1 - enterP) * 220 : 0;

  // Crisp 9-frame squash-and-stretch snap right on pose switches!
  const switchDt = Math.max(0, frame - active.startFrame);
  const snapPulse = switchDt < 9 ? Math.sin((switchDt / 9) * Math.PI) * 0.095 : 0;
  const scaleX = (active.flipX ? -1 : 1) * (1 + snapPulse);
  const scaleY = 1 - snapPulse * 0.72 + Math.sin(frame * 0.11) * 0.012;
  const floatY = Math.sin(frame * 0.11) * 3.5;

  const badgeP = active.reactionBadge ? aeSpring(frame, fps, active.startFrame, 'bouncy') : 0;

  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        transform: `translate3d(${enterDx.toFixed(1)}px, ${(enterDy + floatY).toFixed(1)}px, 0)`,
        ...style,
      }}
    >
      {groundedShadow && (
        <div
          style={{
            position: 'absolute',
            bottom: 8,
            width: height * 0.62,
            height: 36,
            borderRadius: '50%',
            background: 'radial-gradient(ellipse, rgba(16,14,12,0.3) 0%, transparent 72%)',
            pointerEvents: 'none',
          }}
        />
      )}

      {active.reactionBadge && badgeP > 0.02 && (
        <div
          style={{
            position: 'absolute',
            top: 14,
            right: -12,
            zIndex: 5,
            transform: `scale(${badgeP}) rotate(8deg)`,
            backgroundColor: BRAND.orange,
            color: '#FFF8F0',
            border: '3px solid #171615',
            borderRadius: 12,
            padding: '6px 16px',
            fontFamily: BRAND.fontDisplay,
            fontSize: 30,
            fontWeight: 900,
            boxShadow: '0 10px 24px rgba(0,0,0,0.3)',
            whiteSpace: 'nowrap',
          }}
        >
          {active.reactionBadge}
        </div>
      )}

      <Img
        src={staticFile(active.src)}
        style={{
          height,
          objectFit: 'contain',
          transformOrigin: '50% 92%',
          transform: `scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)}) rotate(${active.tiltDeg ?? 0}deg)`,
          filter: 'drop-shadow(0 20px 34px rgba(15,13,11,0.28))',
        }}
      />
    </div>
  );
};
