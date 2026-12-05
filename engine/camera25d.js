/**
 * procedural-orange-cinema-v2 — World-Space 6000x4000 2.5D Virtual Optical Camera
 * Deterministic pure-time ES module with spring & AE easing, responsive aspect framing
 * (16:9, 3:4, 9:16), reusable camera grammar builders, velocity telemetry for shutter
 * motion blur, and per-layer tilt-shift depth of field.
 */

export const WORLD_WIDTH = 6000;
export const WORLD_HEIGHT = 4000;
export const WORLD_CENTER = Object.freeze({ x: 3000, y: 2000 });

export const ASPECT_PRESETS = Object.freeze({
  '16:9': Object.freeze({
    id: '16:9',
    width: 1920,
    height: 1080,
    baseScale: 1.0,
    perspectivePx: 1400,
    safeMargin: Object.freeze({ x: 112, y: 74 }),
    label: '16:9 Cinema Landscape',
  }),
  '3:4': Object.freeze({
    id: '3:4',
    width: 1080,
    height: 1440,
    baseScale: 0.72,
    perspectivePx: 1280,
    safeMargin: Object.freeze({ x: 76, y: 120 }),
    label: '3:4 Editorial Portrait',
  }),
  '9:16': Object.freeze({
    id: '9:16',
    width: 1080,
    height: 1920,
    baseScale: 0.68,
    perspectivePx: 1240,
    safeMargin: Object.freeze({ x: 72, y: 184 }),
    label: '9:16 Vertical Shorts',
  }),
});

export const DEFAULT_CAMERA_STATE = Object.freeze({
  x: WORLD_CENTER.x,
  y: WORLD_CENTER.y,
  zoom: 1.0,
  pitch: 0,
  yaw: 0,
  roll: 0,
  focusZ: 0,
  dofPx: 0,
  perspectivePx: 1400,
});

export const clamp01 = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u);
export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const lerp = (a, b, u) => a + (b - a) * u;

/**
 * Resolve viewport metadata from an aspect key ('16:9' | '3:4' | '9:16') or custom rect.
 */
export function resolveViewport(viewportOrAspect = '16:9') {
  if (typeof viewportOrAspect === 'string') {
    return ASPECT_PRESETS[viewportOrAspect] ?? ASPECT_PRESETS['16:9'];
  }
  if (viewportOrAspect && typeof viewportOrAspect === 'object') {
    const preset = ASPECT_PRESETS[viewportOrAspect.aspect ?? viewportOrAspect.id] ?? ASPECT_PRESETS['16:9'];
    const width = viewportOrAspect.width ?? preset.width;
    const height = viewportOrAspect.height ?? preset.height;
    const baseScale = viewportOrAspect.baseScale ?? Math.min(width / 1920, height / 1080) * (width < height ? 1.24 : 1.0);
    return {
      id: viewportOrAspect.id ?? preset.id,
      width,
      height,
      baseScale,
      perspectivePx: viewportOrAspect.perspectivePx ?? preset.perspectivePx,
      safeMargin: viewportOrAspect.safeMargin ?? preset.safeMargin,
      label: viewportOrAspect.label ?? preset.label,
    };
  }
  return ASPECT_PRESETS['16:9'];
}

/**
 * Compute world-space visible bounds and safe framing rectangle for a camera state + aspect.
 */
export function getSafeFrameWorldRect(camState, viewportOrAspect = '16:9') {
  const vp = resolveViewport(viewportOrAspect);
  const cam = { ...DEFAULT_CAMERA_STATE, ...camState };
  const effZoom = Math.max(0.05, cam.zoom * vp.baseScale);
  const visibleW = vp.width / effZoom;
  const visibleH = vp.height / effZoom;
  const marginX = vp.safeMargin.x / effZoom;
  const marginY = vp.safeMargin.y / effZoom;
  return {
    left: cam.x - visibleW * 0.5,
    top: cam.y - visibleH * 0.5,
    width: visibleW,
    height: visibleH,
    safeLeft: cam.x - visibleW * 0.5 + marginX,
    safeTop: cam.y - visibleH * 0.5 + marginY,
    safeWidth: Math.max(100, visibleW - marginX * 2),
    safeHeight: Math.max(100, visibleH - marginY * 2),
    effectiveZoom: effZoom,
  };
}

/**
 * Compute optimal camera zoom so a world-space content box fits comfortably in any aspect.
 */
export function fitWorldSpanZoom(spanW, spanH, viewportOrAspect = '16:9', fillRatio = 0.82) {
  const vp = resolveViewport(viewportOrAspect);
  const usableW = (vp.width - vp.safeMargin.x * 2) * fillRatio;
  const usableH = (vp.height - vp.safeMargin.y * 2) * fillRatio;
  const effZoom = Math.min(usableW / Math.max(1, spanW), usableH / Math.max(1, spanH));
  return clamp(effZoom / vp.baseScale, 0.25, 8.0);
}

/**
 * Exact cubic Bezier `(u) => y` solver using Newton-Raphson + bisection fallback.
 */
export function cubicBezier(x1, y1, x2, y2) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sampleX = (s) => ((ax * s + bx) * s + cx) * s;
  const sampleDX = (s) => (3 * ax * s + 2 * bx) * s + cx;
  const sampleY = (s) => ((ay * s + by) * s + cy) * s;

  return (u) => {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    if (x1 === y1 && x2 === y2) return u;

    let lo = 0;
    let hi = 1;
    let s = u;
    for (let i = 0; i < 6; i++) {
      const err = sampleX(s) - u;
      if (Math.abs(err) < 1e-7) return sampleY(s);
      if (err < 0) lo = s;
      else hi = s;
      const dx = sampleDX(s);
      if (Math.abs(dx) > 1e-6) {
        const next = s - err / dx;
        s = next > lo && next < hi ? next : 0.5 * (lo + hi);
      } else {
        s = 0.5 * (lo + hi);
      }
    }
    for (let i = 0; i < 12; i++) {
      const err = sampleX(s) - u;
      if (Math.abs(err) < 1e-7 || hi - lo < 1e-7) break;
      if (err < 0) lo = s;
      else hi = s;
      s = 0.5 * (lo + hi);
    }
    return sampleY(s);
  };
}

/**
 * Authentic damped harmonic spring curve mapped cleanly onto normalized progress `t ∈ [0, 1]`.
 * Never linear — underdamped values (`damping < 2*sqrt(stiffness*mass)`) produce organic overshoot.
 */
export function springEase(t, stiffness = 180, damping = 16, opts = {}) {
  const u = clamp01(t);
  if (u === 0) return 0;
  if (u === 1) return 1;

  const mass = Math.max(0.1, opts.mass ?? 1.0);
  const k = Math.max(1.0, stiffness);
  const c = Math.max(0.5, damping);
  const omega0 = Math.sqrt(k / mass);
  const zeta = c / (2 * Math.sqrt(k * mass));

  // Scale physical time so the spring settles cleanly inside [0, 1]
  const settleTau = opts.duration ?? Math.max(0.75, Math.min(1.35, 6.2 / Math.max(2.5, zeta * omega0)));
  const tau = u * settleTau;

  let val;
  if (zeta < 0.999) {
    const sq = Math.sqrt(1 - zeta * zeta);
    const wd = omega0 * sq;
    val = 1 - Math.exp(-zeta * omega0 * tau) * (Math.cos(wd * tau) + (zeta / sq) * Math.sin(wd * tau));
  } else if (zeta <= 1.001) {
    val = 1 - Math.exp(-omega0 * tau) * (1 + omega0 * tau);
  } else {
    const sq = Math.sqrt(zeta * zeta - 1);
    const s1 = -omega0 * (zeta - sq);
    const s2 = -omega0 * (zeta + sq);
    val = 1 - (s2 * Math.exp(s1 * tau) - s1 * Math.exp(s2 * tau)) / (s2 - s1);
  }

  // Smooth tail convergence over final 8% so exact boundary val(1) === 1.0 with C1 continuity
  if (u > 0.92) {
    const blend = (u - 0.92) / 0.08;
    const smooth = blend * blend * (3 - 2 * blend);
    val = lerp(val, 1.0, smooth);
  }
  return val;
}

/**
 * After Effects influence-matched easing: `outInf` (outgoing %, 0-100) and `inInf` (incoming %, 0-100).
 * Default (76, 16) produces AE's crisp camera relocation snap.
 */
export function aeEase(t, outInf = 76, inInf = 16) {
  const u = clamp01(t);
  if (u === 0) return 0;
  if (u === 1) return 1;
  const bothUnit = outInf <= 1 && inInf <= 1 && (outInf > 0 || inInf > 0);
  const x1 = clamp(bothUnit ? outInf : outInf / 100, 0.01, 0.99);
  const x2 = clamp(1 - (bothUnit ? inInf : inInf / 100), 0.01, 0.99);
  return cubicBezier(x1, 0, x2, 1)(u);
}

const PORTAL_RUSH_CURVE = cubicBezier(0.86, 0.0, 0.08, 1.0);
const WHIP_SNAP_CURVE = cubicBezier(0.84, 0.0, 0.14, 1.0);
const PUNCH_SNAP_CURVE = cubicBezier(0.10, 0.98, 0.22, 1.0);
const WHIP_EXPO_CURVE = cubicBezier(0.88, 0.0, 0.08, 1.0);
const SLOW_FAST_SLOW_CURVE = cubicBezier(0.84, 0.0, 0.14, 1.0);
const RUSH_OUT_ACCEL_CURVE = cubicBezier(0.76, 0.0, 0.98, 0.34);

/**
 * V2.5 AE Speed-Graph Curve Library:
 *   - expo_long_tail: explosive entry -> 80% silky exponential long-tail coasting (zero wall-stop kink)
 *   - slow_fast_slow: classic AE S-curve (slow anticipation -> fast peak blur -> long deceleration tail)
 *   - long_tail_wave: crisp arrival with subtle damped settling tail wave (<= 3.5% tactile overshoot)
 *   - rush_out_accel: slow-to-fast acceleration into a match-velocity cross-cut boundary
 *   - match_velocity_in: peak entry velocity smoothly decaying down an exponential tail
 */
export const SPEED_GRAPHS = {
  expo_long_tail(u, opts = {}) {
    const t = clamp01(u);
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    const p = opts.power ?? 4.6;
    return 1 - Math.pow(1 - t, p);
  },
  slow_fast_slow(u) {
    return SLOW_FAST_SLOW_CURVE(clamp01(u));
  },
  long_tail_wave(u, opts = {}) {
    const t = clamp01(u);
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    const base = 1 - Math.pow(1 - t, opts.power ?? 4.4);
    const amp = opts.overshoot ?? 0.028;
    const freq = opts.freq ?? 1.65;
    const decay = opts.decay ?? 5.6;
    // Tactile long-tail wave that peaks softly after arrival and vanishes cleanly by t=1
    const wave = amp * Math.sin(Math.PI * 2 * freq * t) * Math.exp(-decay * t) * (1 - t);
    return base + wave;
  },
  rush_out_accel(u) {
    return RUSH_OUT_ACCEL_CURVE(clamp01(u));
  },
  match_velocity_in(u, opts = {}) {
    const t = clamp01(u);
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    const p = opts.power ?? 5.2;
    return 1 - Math.pow(1 - t, p);
  },
};

export function evaluateSpeedGraph(u, name = 'expo_long_tail', opts = {}) {
  const fn = SPEED_GRAPHS[name];
  if (typeof fn === 'function') return fn(u, opts);
  return SPEED_GRAPHS.expo_long_tail(u, opts);
}

function resolveSegmentEase(kf0, kf1, u) {
  const mode = kf1.ease ?? kf0.easeOut ?? 'slow_fast_slow';
  if (typeof mode === 'function') return mode(u);
  if (mode === 'cut') return u >= 0.0001 ? 1 : 0;
  if (mode === 'hold') return u >= 1 ? 1 : 0;
  if (mode === 'linear') return u;
  if (mode === 'expo_long_tail') return SPEED_GRAPHS.expo_long_tail(u, kf1);
  if (mode === 'slow_fast_slow') return SPEED_GRAPHS.slow_fast_slow(u);
  if (mode === 'long_tail_wave') return SPEED_GRAPHS.long_tail_wave(u, kf1);
  if (mode === 'rush_out_accel') return SPEED_GRAPHS.rush_out_accel(u);
  if (mode === 'match_velocity_in') return SPEED_GRAPHS.match_velocity_in(u, kf1);
  if (mode === 'spring') {
    return springEase(u, kf1.stiffness ?? 210, kf1.damping ?? 16.5, { duration: kf1.springDuration });
  }
  if (mode === 'punch') return PUNCH_SNAP_CURVE(u);
  if (mode === 'portal') return PORTAL_RUSH_CURVE(u);
  if (mode === 'whip') return WHIP_SNAP_CURVE(u);
  if (mode === 'whip_expo') return WHIP_EXPO_CURVE(u);
  return aeEase(u, kf1.outInf ?? 82, kf1.inInf ?? 14);
}

function sampleRawCameraTrack(keyframes, timeS) {
  if (!keyframes || keyframes.length === 0) {
    return { ...DEFAULT_CAMERA_STATE };
  }
  if (keyframes.length === 1 || timeS <= keyframes[0].time) {
    return { ...DEFAULT_CAMERA_STATE, ...keyframes[0] };
  }
  const last = keyframes[keyframes.length - 1];
  if (timeS >= last.time) {
    return { ...DEFAULT_CAMERA_STATE, ...last };
  }

  let idx = 0;
  for (let i = 0; i < keyframes.length - 1; i++) {
    if (timeS >= keyframes[i].time && timeS <= keyframes[i + 1].time) {
      idx = i;
      break;
    }
  }
  const k0 = { ...DEFAULT_CAMERA_STATE, ...keyframes[idx] };
  const k1 = { ...DEFAULT_CAMERA_STATE, ...keyframes[idx + 1] };
  const dur = k1.time - k0.time;
  const u = dur <= 1e-6 ? 1 : clamp01((timeS - k0.time) / dur);
  const e = resolveSegmentEase(k0, k1, u);

  // Arc zoom dip / vertical swoop during large lateral relocations
  const arcBell = Math.sin(Math.PI * clamp01(e));
  const arcZoomDip = (k1.arcZoomDip ?? 0) * arcBell;
  const arcLiftY = (k1.arcLiftY ?? 0) * arcBell;

  return {
    x: lerp(k0.x, k1.x, e),
    y: lerp(k0.y, k1.y, e) + arcLiftY,
    zoom: Math.max(0.08, lerp(k0.zoom, k1.zoom, e) * (1 - arcZoomDip)),
    pitch: lerp(k0.pitch, k1.pitch, e),
    yaw: lerp(k0.yaw, k1.yaw, e),
    roll: lerp(k0.roll, k1.roll, e),
    focusZ: lerp(k0.focusZ, k1.focusZ, e),
    dofPx: lerp(k0.dofPx, k1.dofPx, e),
    perspectivePx: lerp(k0.perspectivePx, k1.perspectivePx, e),
  };
}

/**
 * Evaluate a camera keyframe track at `timeS` and compute instantaneous velocity telemetry
 * for shutter motion blur and dynamic camera banking.
 */
export function evaluateCameraTrack(keyframes, timeS, opts = {}) {
  const dt = opts.dt ?? 1 / 120;
  const state = sampleRawCameraTrack(keyframes, timeS);
  const prev = sampleRawCameraTrack(keyframes, timeS - dt);
  const next = sampleRawCameraTrack(keyframes, timeS + dt);
  const inv = 1 / (2 * dt);

  const vx = (next.x - prev.x) * inv;
  const vy = (next.y - prev.y) * inv;
  const vZoom = (next.zoom - prev.zoom) * inv;
  const vPitch = (next.pitch - prev.pitch) * inv;
  const vYaw = (next.yaw - prev.yaw) * inv;

  // Perceived screen-space pixel speed at current zoom
  const speedPxPerS = Math.hypot(vx * state.zoom, vy * state.zoom) + Math.abs(vZoom) * 620;
  const motionAngleRad = Math.atan2(vy, vx);
  const blurScale = opts.shutterBlurGain ?? 0.011;
  const motionBlurPx = speedPxPerS > 120 ? clamp((speedPxPerS - 120) * blurScale, 0, 26) : 0;
  const recommendedSamples = speedPxPerS > 1600 ? 6 : speedPxPerS > 420 ? 4 : 1;

  return {
    ...state,
    timeS,
    velocity: {
      vx,
      vy,
      vZoom,
      vPitch,
      vYaw,
      speedPxPerS,
      motionAngleRad,
      motionBlurPx,
      recommendedSamples,
    },
  };
}

// ---------------------------------------------------------------------------
// Reusable Camera Grammar Builders
// ---------------------------------------------------------------------------

/**
 * 1. Card Tour Track: Overview -> spring zoom to Card 1 -> lateral pan/whip across Cards -> pull back.
 */
export function buildCardTourTrack(cards, opts = {}) {
  const startTime = opts.startTime ?? 0;
  const aspect = opts.aspect ?? '16:9';
  const overviewHold = opts.overviewHold ?? 0.25;
  const zoomDur = opts.zoomDur ?? 0.62;
  const panDur = opts.panDur ?? 0.55;
  const holdDur = opts.holdDur ?? 0.75;
  const pullBackDur = opts.pullBackDur ?? 0.6;

  if (!cards || cards.length === 0) {
    return [{ time: startTime, ...DEFAULT_CAMERA_STATE }];
  }

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const c of cards) {
    const hw = (c.width ?? 520) * 0.5;
    const hh = (c.height ?? 360) * 0.5;
    minX = Math.min(minX, c.x - hw);
    maxX = Math.max(maxX, c.x + hw);
    minY = Math.min(minY, c.y - hh);
    maxY = Math.max(maxY, c.y + hh);
  }
  const overviewX = opts.overviewX ?? (minX + maxX) * 0.5;
  const overviewY = opts.overviewY ?? (minY + maxY) * 0.5;
  const overviewZoom = opts.overviewZoom ?? fitWorldSpanZoom(maxX - minX + 180, maxY - minY + 180, aspect, 0.85);

  const kfs = [];
  let t = startTime;
  kfs.push({
    time: t,
    x: overviewX,
    y: overviewY,
    zoom: overviewZoom,
    pitch: opts.overviewPitch ?? 4,
    yaw: 0,
    roll: 0,
    focusZ: 0,
    dofPx: 1.5,
  });

  if (overviewHold > 0) {
    t += overviewHold;
    kfs.push({ ...kfs[0], time: t, ease: 'ae' });
  }

  cards.forEach((card, idx) => {
    const moveT = idx === 0 ? (card.moveS ?? zoomDur) : (card.moveS ?? panDur);
    t += moveT;
    const cardZoom = card.zoom ?? fitWorldSpanZoom(card.width ?? 620, card.height ?? 420, aspect, 0.78);
    // V2.5 Anti-PingPong: monotonic framing (never flip yaw -/+ by idx % 2)
    const cardPitch = card.pitch ?? 3.5;
    const cardYaw = card.yaw ?? 0;
    kfs.push({
      time: t,
      x: card.x,
      y: card.y,
      zoom: cardZoom,
      pitch: cardPitch,
      yaw: cardYaw,
      roll: 0,
      focusZ: card.z ?? 0,
      dofPx: card.dofPx ?? 4.5,
      ease: idx === 0 ? 'long_tail_wave' : 'slow_fast_slow',
      arcZoomDip: idx > 0 ? 0.10 : 0,
    });

    const hold = card.holdS ?? holdDur;
    if (hold > 0) {
      t += hold;
      // Smooth exponential long-tail forward micro-push (zero left-right drift)
      kfs.push({
        time: t,
        x: card.x,
        y: card.y,
        zoom: cardZoom * (opts.microPushRatio ?? 1.035),
        pitch: cardPitch,
        yaw: cardYaw,
        roll: 0,
        focusZ: card.z ?? 0,
        dofPx: card.dofPx ?? 4.5,
        ease: 'expo_long_tail',
      });
    }
  });

  if (opts.pullBack !== false) {
    t += pullBackDur;
    kfs.push({
      time: t,
      x: overviewX,
      y: overviewY,
      zoom: overviewZoom,
      pitch: 2,
      yaw: 0,
      roll: 0,
      focusZ: 0,
      dofPx: 1.5,
      ease: 'ae',
      outInf: 72,
      inInf: 22,
    });
  }

  return kfs;
}


/**
 * 2. Macro Document Track: 14-18 deg oblique paper pitch + shallow tilt-shift DOF + line-by-line focus glide.
 */
export function buildMacroDocTrack(lines, opts = {}) {
  const startTime = opts.startTime ?? 0;
  const aspect = opts.aspect ?? '16:9';
  const pitch = clamp(opts.pitch ?? 16, 12, 20);
  const dofPx = opts.dofPx ?? 8.5;
  const baseZoom = opts.zoom ?? fitWorldSpanZoom(opts.lineWidth ?? 860, opts.lineHeight ?? 280, aspect, 0.78);
  const entryDur = opts.entryDur ?? 0.55;
  const stepDur = opts.stepDur ?? 0.42;
  const holdDur = opts.holdDur ?? 0.65;

  if (!lines || lines.length === 0) {
    return [{ time: startTime, ...DEFAULT_CAMERA_STATE, pitch, dofPx }];
  }

  const first = lines[0];
  let t = startTime;
  const kfs = [
    {
      time: t,
      x: opts.entryX ?? first.x - 160,
      y: opts.entryY ?? first.y - 120,
      zoom: baseZoom * 0.76,
      pitch: pitch - 4,
      yaw: opts.yaw ?? -4.5,
      roll: 0,
      focusZ: first.z ?? 0,
      dofPx: dofPx * 0.7,
    },
  ];

  lines.forEach((ln, idx) => {
    t += idx === 0 ? entryDur : (ln.moveS ?? stepDur);
    const yawDir = opts.yaw ?? lerp(-4.5, 3.0, lines.length > 1 ? idx / (lines.length - 1) : 0);
    const zZoom = ln.zoom ?? baseZoom;
    kfs.push({
      time: t,
      x: ln.x,
      y: ln.y,
      zoom: zZoom,
      pitch,
      yaw: yawDir,
      roll: ln.roll ?? 0,
      focusZ: ln.z ?? 0,
      dofPx,
      ease: 'ae',
      outInf: 70,
      inInf: 26,
    });
    const hold = ln.holdS ?? holdDur;
    if (hold > 0) {
      t += hold;
      kfs.push({
        time: t,
        x: ln.x + (opts.glideDriftX ?? 26),
        y: ln.y,
        zoom: zZoom * 1.035,
        pitch,
        yaw: yawDir + 0.6,
        roll: ln.roll ?? 0,
        focusZ: ln.z ?? 0,
        dofPx,
        ease: 'linear',
      });
    }
  });

  return kfs;
}


/**
 * 3. Whip-Pan Track: Continuous fast tabletop whip-pan with peak velocity signal for shutter blur.
 */
export function buildWhipPanTrack(fromPos, toPos, opts = {}) {
  const startTime = opts.startTime ?? 0;
  const dur = opts.duration ?? 0.42;
  const dx = (toPos.x ?? 0) - (fromPos.x ?? 0);
  const bankSign = dx === 0 ? 0 : -Math.sign(dx);
  const bankRoll = opts.bankRoll ?? 2.4 * bankSign;
  const zoomA = fromPos.zoom ?? 1.0;
  const zoomB = toPos.zoom ?? 1.0;
  const midT = startTime + dur * 0.48;

  return [
    {
      time: startTime,
      x: fromPos.x,
      y: fromPos.y,
      zoom: zoomA,
      pitch: fromPos.pitch ?? 5,
      yaw: fromPos.yaw ?? 0,
      roll: fromPos.roll ?? 0,
      focusZ: fromPos.focusZ ?? 0,
      dofPx: fromPos.dofPx ?? 3,
    },
    {
      time: midT,
      x: lerp(fromPos.x, toPos.x, 0.52),
      y: lerp(fromPos.y, toPos.y, 0.52) - (opts.arcLift ?? 28),
      zoom: Math.min(zoomA, zoomB) * (1 - (opts.midZoomDip ?? 0.12)),
      pitch: lerp(fromPos.pitch ?? 5, toPos.pitch ?? 5, 0.5),
      yaw: bankSign * 4.2,
      roll: bankRoll,
      focusZ: lerp(fromPos.focusZ ?? 0, toPos.focusZ ?? 0, 0.5),
      dofPx: 2,
      ease: 'whip',
      outInf: 88,
      inInf: 8,
    },
    {
      time: startTime + dur,
      x: toPos.x,
      y: toPos.y,
      zoom: zoomB,
      pitch: toPos.pitch ?? 5,
      yaw: toPos.yaw ?? 0,
      roll: toPos.roll ?? 0,
      focusZ: toPos.focusZ ?? 0,
      dofPx: toPos.dofPx ?? 3,
      ease: 'spring',
      stiffness: opts.settleStiffness ?? 220,
      damping: opts.settleDamping ?? 18,
    },
  ];
}

/**
 * 4. Crash Portal Track: Accelerating dive into a hero color block or screen target.
 */
export function buildCrashPortalTrack(targetPos, opts = {}) {
  const startTime = opts.startTime ?? 0;
  const dur = opts.duration ?? 0.55;
  const startPos = opts.fromPos ?? { x: targetPos.x, y: targetPos.y, zoom: 1.0, pitch: 4 };
  const endZoom = opts.endZoom ?? 5.6;

  return [
    {
      time: startTime,
      x: startPos.x,
      y: startPos.y,
      zoom: startPos.zoom ?? 1.0,
      pitch: startPos.pitch ?? 4,
      yaw: startPos.yaw ?? 0,
      roll: startPos.roll ?? 0,
      focusZ: startPos.focusZ ?? 0,
      dofPx: 2,
    },
    {
      time: startTime + dur * 0.28,
      x: lerp(startPos.x, targetPos.x, 0.25),
      y: lerp(startPos.y, targetPos.y, 0.25),
      zoom: (startPos.zoom ?? 1.0) * 0.94,
      pitch: lerp(startPos.pitch ?? 4, 0, 0.35),
      yaw: 0,
      roll: 0,
      focusZ: targetPos.focusZ ?? 0,
      dofPx: 1,
      ease: 'ae',
      outInf: 45,
      inInf: 40,
    },
    {
      time: startTime + dur,
      x: targetPos.x,
      y: targetPos.y,
      zoom: endZoom,
      pitch: 0,
      yaw: 0,
      roll: opts.endRoll ?? 0,
      focusZ: targetPos.focusZ ?? 0,
      dofPx: 0,
      ease: 'portal',
    },
  ];
}

/**
 * 5. Drawer Split Track: Pushes gently into the visible screencast area opposite the sliding
 * frosted theory drawer while raising background depth blur.
 */
export function buildDrawerSplitTrack(screenRect, drawerSide = 'right', opts = {}) {
  const startTime = opts.startTime ?? 0;
  const dur = opts.duration ?? 0.65;
  const aspect = opts.aspect ?? '16:9';
  const shiftSign = drawerSide === 'right' ? -1 : 1;
  const cx = screenRect.x ?? WORLD_CENTER.x;
  const cy = screenRect.y ?? WORLD_CENTER.y;
  const w = screenRect.width ?? 1280;
  const h = screenRect.height ?? 720;

  const startZoom = opts.startZoom ?? fitWorldSpanZoom(w, h, aspect, 0.86);
  const endZoom = opts.endZoom ?? startZoom * (aspect === '16:9' ? 1.18 : 1.12);
  const offsetX = shiftSign * (opts.shiftX ?? (aspect === '16:9' ? 210 : 95));

  return [
    {
      time: startTime,
      x: cx,
      y: cy,
      zoom: startZoom,
      pitch: 2,
      yaw: 0,
      roll: 0,
      focusZ: 0,
      dofPx: 0,
    },
    {
      time: startTime + dur,
      x: cx - offsetX * 0.65,
      y: cy + (opts.shiftY ?? -18),
      zoom: endZoom,
      pitch: 4,
      yaw: shiftSign * -4.5,
      roll: 0,
      focusZ: 24,
      dofPx: opts.dofPx ?? 7,
      ease: 'spring',
      stiffness: 175,
      damping: 19,
    },
  ];
}

/**
 * 6. Horizon Scroll Track: Continuous warm-paper ground horizon horizontal track across stations.
 */
export function buildHorizonScrollTrack(stations, opts = {}) {
  const startTime = opts.startTime ?? 0;
  const aspect = opts.aspect ?? '16:9';
  const moveDur = opts.moveDur ?? 0.72;
  const holdDur = opts.holdDur ?? 0.6;
  const pitch = opts.pitch ?? 5.5;

  if (!stations || stations.length === 0) {
    return [{ time: startTime, ...DEFAULT_CAMERA_STATE, pitch }];
  }

  let t = startTime;
  const kfs = [];
  stations.forEach((st, idx) => {
    const z = st.zoom ?? fitWorldSpanZoom(st.width ?? 900, st.height ?? 560, aspect, 0.8);
    if (idx === 0) {
      kfs.push({
        time: t,
        x: st.x,
        y: st.y,
        zoom: z,
        pitch,
        yaw: st.yaw ?? -2.5,
        roll: 0,
        focusZ: st.z ?? 0,
        dofPx: st.dofPx ?? 3.5,
      });
    } else {
      t += st.moveS ?? moveDur;
      // V2.5 Anti-PingPong: monotonic tracking yaw (never alternate -/+ by idx % 2)
      const steadyYaw = st.yaw ?? -1.8;
      kfs.push({
        time: t,
        x: st.x,
        y: st.y,
        zoom: z,
        pitch,
        yaw: steadyYaw,
        roll: 0,
        focusZ: st.z ?? 0,
        dofPx: st.dofPx ?? 3.5,
        ease: 'slow_fast_slow',
        arcZoomDip: 0.06,
      });
    }

    const hold = st.holdS ?? holdDur;
    if (hold > 0) {
      t += hold;
      kfs.push({
        time: t,
        x: st.x + (opts.driftX ?? 26),
        y: st.y,
        zoom: z * 1.025,
        pitch,
        yaw: st.yaw ?? -1.8,
        roll: 0,
        focusZ: st.z ?? 0,
        dofPx: st.dofPx ?? 3.5,
        ease: 'expo_long_tail',
      });
    }
  });
  return kfs;
}

/**
 * 7. High-Dynamic Punch-In Track: Crisp 0.22s-0.36s snap zoom onto a focal card, number, or sentence
 *    synced to vocal stress or upbeat BGM hits (banning slow linear creep).
 */
export function buildPunchZoomTrack(fromPos, targetPos, opts = {}) {
  const startTime = opts.startTime ?? 0;
  const punchDur = opts.duration ?? 0.28;
  const settleHold = opts.holdS ?? 0.75;
  const settleZoomRatio = opts.settleZoomRatio ?? 1.04;
  const z0 = fromPos.zoom ?? 1.0;
  const z1 = targetPos.zoom ?? Math.max(1.55, z0 * 1.55);

  const kfs = [
    {
      time: startTime,
      x: fromPos.x,
      y: fromPos.y,
      zoom: z0,
      pitch: fromPos.pitch ?? 4,
      yaw: fromPos.yaw ?? 0,
      roll: fromPos.roll ?? 0,
      focusZ: fromPos.focusZ ?? 0,
      dofPx: fromPos.dofPx ?? 2,
    },
    {
      time: startTime + punchDur,
      x: targetPos.x,
      y: targetPos.y,
      zoom: z1,
      pitch: targetPos.pitch ?? 7,
      yaw: targetPos.yaw ?? -3,
      roll: targetPos.roll ?? 0,
      focusZ: targetPos.focusZ ?? 20,
      dofPx: targetPos.dofPx ?? 5.5,
      ease: opts.ease ?? 'punch',
      stiffness: opts.stiffness ?? 260,
      damping: opts.damping ?? 17,
    },
  ];
  if (settleHold > 0) {
    kfs.push({
      time: startTime + punchDur + settleHold,
      x: targetPos.x + (opts.driftX ?? 14),
      y: targetPos.y,
      zoom: z1 * settleZoomRatio,
      pitch: targetPos.pitch ?? 7,
      yaw: (targetPos.yaw ?? -3) + 0.8,
      roll: targetPos.roll ?? 0,
      focusZ: targetPos.focusZ ?? 20,
      dofPx: targetPos.dofPx ?? 5.5,
      ease: 'linear',
    });
  }
  return kfs;
}

/**
 * 8. V2.5 Continuous Speed-Graph Multi-Shot Track (Zero Abrupt Wall-Stops, Zero Ping-Pong):
 *    Each shot glides along ONE continuous speed-graph waveform ('expo_long_tail' | 'slow_fast_slow'
 *    | 'long_tail_wave' | 'match_whip' | 'zoom_through' | 'cut') so camera velocity peaks crisply
 *    with shutter motion blur and coasts down a silky exponential deceleration tail.
 *    Each shot: { time, x, y, zoom, pitch?, yaw?, roll?, transition?: 'slow_fast_slow'|'expo_long_tail'
 *                 |'long_tail_wave'|'match_whip'|'zoom_through'|'whip'|'punch'|'spring'|'cut',
 *                 moveS?: 0.55, driftZoom?: 1.035, driftX?: 0, driftY?: 0 }
 */
export function buildMultiShotBeatTrack(shots, opts = {}) {
  if (!Array.isArray(shots) || shots.length === 0) {
    return [{ time: opts.startTime ?? 0, ...DEFAULT_CAMERA_STATE }];
  }
  const kfs = [];
  for (let i = 0; i < shots.length; i++) {
    const s = shots[i];
    const next = shots[i + 1];
    const tStart = s.time ?? (i === 0 ? (opts.startTime ?? 0) : (kfs[kfs.length - 1].time + 1.5));
    const trans = s.transition ?? (i === 0 ? 'expo_long_tail' : 'slow_fast_slow');
    const isCut = trans === 'cut';
    const isMatch = trans === 'match_whip' || trans === 'zoom_through';
    const moveS = isCut
      ? 0.002
      : (s.moveS ?? (trans === 'punch' ? 0.42 : trans === 'long_tail_wave' ? 0.65 : isMatch ? 0.52 : 0.58));

    const targetPose = {
      x: s.x ?? WORLD_CENTER.x,
      y: s.y ?? WORLD_CENTER.y,
      zoom: s.zoom ?? 1.0,
      pitch: s.pitch ?? 3.5,
      yaw: s.yaw ?? 0,
      roll: s.roll ?? 0,
      focusZ: s.focusZ ?? 0,
      dofPx: s.dofPx ?? 3.5,
    };

    const easeName =
      trans === 'cut' ? 'cut' :
      trans === 'match_whip' || trans === 'zoom_through' ? 'match_velocity_in' :
      trans === 'long_tail_wave' ? 'long_tail_wave' :
      trans === 'expo_long_tail' || trans === 'punch' ? 'expo_long_tail' :
      trans === 'spring' ? 'long_tail_wave' :
      'slow_fast_slow';

    if (i === 0) {
      kfs.push({ time: tStart, ...targetPose });
    } else if (isCut) {
      const prev = kfs[kfs.length - 1];
      if (tStart - prev.time > 0.01) {
        kfs.push({ ...prev, time: tStart - 0.001, ease: 'expo_long_tail' });
      }
      kfs.push({ time: tStart, ...targetPose, ease: 'cut' });
    } else {
      const prev = kfs[kfs.length - 1];
      const arrivalT = tStart + (isMatch ? moveS : 0);
      const departT = isMatch
        ? Math.max(prev.time + 0.01, tStart - 0.001)
        : Math.max(prev.time + 0.01, tStart - moveS);
      if (departT > prev.time + 0.02) {
        kfs.push({ ...prev, time: departT, ease: 'expo_long_tail' });
      }
      if (isMatch) {
        // Peak-velocity handoff entryPose slightly behind target along direction of travel
        const dirX = Math.sign((targetPose.x - prev.x) || 1);
        const entryOffset = trans === 'zoom_through' ? 0 : dirX * Math.min(260, Math.abs(targetPose.x - prev.x) * 0.35 + 110);
        const entryZoom = trans === 'zoom_through' ? targetPose.zoom * 0.62 : targetPose.zoom * 0.92;
        kfs.push({
          time: tStart,
          ...targetPose,
          x: targetPose.x - entryOffset,
          zoom: entryZoom,
          ease: 'cut',
        });
      }
      kfs.push({
        time: arrivalT,
        ...targetPose,
        ease: easeName,
        arcZoomDip: trans === 'whip' ? (s.arcZoomDip ?? 0.11) : 0,
        overshoot: s.overshoot ?? 0.026,
      });
    }

    // Long-tail deceleration settle across the remaining hold (zero hard kink, zero default lateral wobble!)
    const nextIsCut = next && (next.transition ?? 'slow_fast_slow') === 'cut';
    const nextIsMatch = next && ((next.transition === 'match_whip') || (next.transition === 'zoom_through'));
    const nextPreMove = next
      ? (nextIsCut ? 0.002 : nextIsMatch ? 0.24 : (next.moveS ?? 0.55))
      : 0;
    const settledAt = kfs[kfs.length - 1].time;
    const holdEnd = next
      ? Math.max(settledAt + 0.04, next.time - nextPreMove)
      : (s.endTime ?? settledAt + (s.holdS ?? 1.2));

    if (holdEnd > settledAt + 0.06) {
      kfs.push({
        time: holdEnd,
        ...targetPose,
        x: targetPose.x + (s.driftX ?? 0),
        y: targetPose.y + (s.driftY ?? 0),
        zoom: targetPose.zoom * (s.driftZoom ?? 1.032),
        ease: 'expo_long_tail',
      });
    }

    // If next shot uses match_whip / zoom_through, accelerate smoothly OUT of this shot (先慢后快蓄力离场)
    if (next && nextIsMatch && next.time - holdEnd >= 0.08) {
      const lastPose = kfs[kfs.length - 1];
      const exitDirX = Math.sign(((next.x ?? WORLD_CENTER.x) - lastPose.x) || 1);
      kfs.push({
        time: next.time - 0.002,
        ...lastPose,
        x: next.transition === 'zoom_through' ? lastPose.x : lastPose.x + exitDirX * 180,
        zoom: next.transition === 'zoom_through' ? lastPose.zoom * 1.65 : lastPose.zoom * 1.12,
        ease: 'rush_out_accel',
      });
    }
  }
  return kfs;
}

/**
 * 9. Angled 3D Window Flythrough Track (Monotonic Directional Glide -> Smooth Long-Tail Pullback):
 *    V2.5 Anti-PingPong: smoothly advances across floating windows in ONE consistent viewing perspective
 *    (zero alternating -/+ yaw/roll oscillation) before pulling back cleanly into wide reveal.
 */
export function buildAngledWindowFlythroughTrack(windows, opts = {}) {
  const startTime = opts.startTime ?? 0;
  const aspect = opts.aspect ?? '16:9';
  const stepHold = opts.stepHold ?? 0.95;
  const whipDur = opts.whipDur ?? 0.52;
  const revealDur = opts.revealDur ?? 0.68;

  if (!windows || windows.length === 0) {
    return [{ time: startTime, ...DEFAULT_CAMERA_STATE }];
  }

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const w of windows) {
    const hw = (w.width ?? 640) * 0.5;
    const hh = (w.height ?? 420) * 0.5;
    minX = Math.min(minX, w.x - hw);
    maxX = Math.max(maxX, w.x + hw);
    minY = Math.min(minY, w.y - hh);
    maxY = Math.max(maxY, w.y + hh);
  }

  const shots = [];
  let t = startTime;
  const total = Math.max(1, windows.length - 1);
  windows.forEach((win, idx) => {
    const zoom = win.zoom ?? fitWorldSpanZoom(win.width ?? 640, win.height ?? 420, aspect, 0.78);
    // Smooth monotonic yaw progression from -6 -> +2 across the tour (NEVER ping-ponging per card!)
    const monoYaw = win.yaw ?? lerp(-5.5, 1.5, idx / total);
    shots.push({
      time: t,
      x: win.x,
      y: win.y,
      zoom,
      pitch: win.pitch ?? 6.5,
      yaw: monoYaw,
      roll: 0,
      focusZ: win.z ?? 24,
      dofPx: win.dofPx ?? 5.5,
      transition: idx === 0 ? 'expo_long_tail' : 'slow_fast_slow',
      moveS: win.moveS ?? whipDur,
      driftZoom: 1.045,
      driftX: 0,
    });
    t += (win.holdS ?? stepHold) + whipDur;
  });

  if (opts.finalReveal !== false) {
    const ovZoom = fitWorldSpanZoom(maxX - minX + 260, maxY - minY + 240, aspect, 0.86);
    shots.push({
      time: t,
      x: (minX + maxX) * 0.5,
      y: (minY + maxY) * 0.5,
      zoom: ovZoom,
      pitch: opts.revealPitch ?? 4,
      yaw: 0,
      roll: 0,
      focusZ: 0,
      dofPx: 1.2,
      transition: 'long_tail_wave',
      moveS: revealDur,
      holdS: opts.revealHoldS ?? 1.2,
      driftZoom: 1.025,
      driftX: 0,
    });
  }

  return buildMultiShotBeatTrack(shots, { startTime });
}

/**
 * 10. Z-Corridor Spatial Flythrough Track (Deep Perspective Tunnel):
 *     Pushes continuously FORWARD along Z through layered 2D/2.5D graphic planes using
 *     silky speed-graph curves — strictly 0-deg roll and zero alternating left-right swing.
 */
export function buildZCorridorFlythroughTrack(stations, opts = {}) {
  const startTime = opts.startTime ?? 0;
  const stepDur = opts.stepDur ?? 0.95;
  const punchRatio = opts.punchRatio ?? 1.46;

  if (!stations || stations.length === 0) {
    return [{ time: startTime, ...DEFAULT_CAMERA_STATE }];
  }

  const kfs = [];
  let t = startTime;
  const total = Math.max(1, stations.length - 1);
  stations.forEach((st, idx) => {
    const baseZoom = st.zoom ?? (1.0 * Math.pow(punchRatio, idx));
    // Subtle monotonic glide toward center axis (0-deg roll, zero alternating left-right ping-pong)
    const yaw = st.yaw ?? lerp(-3.2, 0.0, idx / total);
    const pitch = st.pitch ?? lerp(4.0, 1.0, idx / total);

    if (idx === 0) {
      kfs.push({
        time: t,
        x: st.x ?? WORLD_CENTER.x,
        y: st.y ?? WORLD_CENTER.y,
        zoom: baseZoom,
        pitch,
        yaw,
        roll: 0,
        focusZ: st.z ?? 0,
        dofPx: st.dofPx ?? 4.5,
      });
    } else {
      t += st.moveS ?? stepDur;
      kfs.push({
        time: t,
        x: st.x ?? WORLD_CENTER.x,
        y: st.y ?? WORLD_CENTER.y,
        zoom: baseZoom,
        pitch,
        yaw,
        roll: 0,
        focusZ: st.z ?? (idx * 60),
        dofPx: st.dofPx ?? 5.5,
        ease: st.ease ?? 'slow_fast_slow',
      });
    }
    const dwell = st.holdS ?? 0.35;
    if (dwell > 0) {
      t += dwell;
      kfs.push({
        time: t,
        x: st.x ?? WORLD_CENTER.x,
        y: st.y ?? WORLD_CENTER.y,
        zoom: baseZoom * 1.11,
        pitch,
        yaw,
        roll: 0,
        focusZ: st.z ?? (idx * 60),
        dofPx: st.dofPx ?? 4.5,
        ease: 'expo_long_tail',
      });
    }
  });
  return kfs;
}

/**
 * Deterministic impact-triggered camera shake (for stamp slams, hard cuts, and rhythmic BGM hits).
 * Zero idle wobble — strictly decays to exactly 0 within ~0.35s after each impact timestamp.
 */
export function applyCameraImpactShake(camState, t, impactTimes = [], opts = {}) {
  const ampPx = opts.ampPx ?? 14;
  const ampRoll = opts.ampRoll ?? 1.1;
  const decay = opts.decay ?? 14;
  const freq = opts.freq ?? 26;
  let dx = 0;
  let dy = 0;
  let dRoll = 0;

  for (const tImp of impactTimes) {
    const dt = t - tImp;
    if (dt < 0 || dt * decay > 10) continue;
    const env = Math.exp(-decay * dt);
    const w = freq * 2 * Math.PI;
    dx += ampPx * env * (0.65 * Math.sin(w * dt) + 0.35 * Math.sin(w * 1.43 * dt + 0.8));
    dy += ampPx * env * (0.65 * Math.cos(w * dt + 0.4) + 0.35 * Math.sin(w * 1.17 * dt));
    dRoll += ampRoll * env * Math.sin(w * 0.85 * dt + 0.5);
  }

  if (dx === 0 && dy === 0 && dRoll === 0) return camState;
  return {
    ...camState,
    x: camState.x + dx / Math.max(0.2, camState.zoom ?? 1),
    y: camState.y + dy / Math.max(0.2, camState.zoom ?? 1),
    roll: (camState.roll ?? 0) + dRoll,
  };
}

/**
 * V2.5 Speed-Ramped Cinematic Transition Overlay:
 *   - 'directional_slide' (default): sleek speed-graph ribbon veil with thin accent leading edge
 *   - 'speed_zoom_through': radial optical zoom-through vignette & soft depth bloom
 *   - 'match_whip_blur': directional velocity streak synced to match_whip camera handoff
 *   - 'aperture_iris': smooth circular optical iris morph
 *   - 'mosaic_wipe': explicit pixel-block dissolve (ONLY for isolated pixel/voxel world entries)
 */
export function renderTransitionWipe(overlayEl, progress, opts = {}) {
  if (!overlayEl) return;
  const u = clamp01(progress);
  if (u <= 0.001 || u >= 0.999) {
    overlayEl.style.display = 'none';
    overlayEl.innerHTML = '';
    return;
  }
  const kind = opts.kind ?? 'directional_slide';
  const accent = opts.accentHex ?? '#F25114';
  const dark = opts.darkHex ?? '#161514';
  overlayEl.style.display = 'block';
  overlayEl.style.pointerEvents = 'none';

  if (kind === 'directional_slide') {
    const e = SPEED_GRAPHS.slow_fast_slow(u);
    const dir = opts.direction === 'right' ? 1 : -1;
    // Sleek full-bleed matte curtain sweeping smoothly across screen with a razor accent leading edge
    const xPct = dir < 0 ? lerp(105, -105, e) : lerp(-105, 105, e);
    overlayEl.innerHTML =
      `<div style="position:absolute;inset:0;transform:translateX(${xPct.toFixed(2)}%);background:${dark};` +
      `box-shadow:${dir < 0 ? '-6px' : '6px'} 0 0 0 ${accent}, 0 0 42px rgba(0,0,0,0.45);"></div>`;
    overlayEl.style.background = 'transparent';
    overlayEl.style.opacity = '1';
  } else if (kind === 'speed_zoom_through') {
    const peak = Math.sin(Math.PI * SPEED_GRAPHS.slow_fast_slow(u));
    const inner = lerp(62, 18, peak);
    overlayEl.innerHTML = '';
    overlayEl.style.background =
      `radial-gradient(circle at 50% 50%, rgba(255,255,255,${(peak * 0.14).toFixed(3)}) 0%, ` +
      `transparent ${inner.toFixed(1)}%, rgba(12,12,12,${(peak * 0.72).toFixed(3)}) 100%)`;
    overlayEl.style.opacity = '1';
  } else if (kind === 'match_whip_blur' || kind === 'whip_flash') {
    const peak = Math.pow(Math.sin(Math.PI * SPEED_GRAPHS.slow_fast_slow(u)), 1.35);
    overlayEl.innerHTML = '';
    overlayEl.style.background =
      `linear-gradient(90deg, transparent 0%, rgba(22,21,20,${(peak * 0.72).toFixed(3)}) 34%, ` +
      `${accent}66 50%, rgba(22,21,20,${(peak * 0.72).toFixed(3)}) 66%, transparent 100%)`;
    overlayEl.style.opacity = '1';
  } else if (kind === 'mosaic_wipe') {
    const cols = opts.cols ?? 16;
    const rows = opts.rows ?? 9;
    const e = SPEED_GRAPHS.slow_fast_slow(u);
    const cells = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const diag = (c / cols) * 0.68 + (r / rows) * 0.32;
        const jitter = ((r * 7 + c * 13) % 5) * 0.022;
        const threshold = diag * 0.52 + jitter;
        const on = e < 0.5 ? (e * 2.0 >= threshold) : ((e - 0.5) * 2.0 < threshold);
        if (!on) continue;
        const isAccent = ((r * 5 + c * 3) % 9 === 0);
        const col = isAccent ? accent : dark;
        const xPct = (c * 100) / cols;
        const yPct = (r * 100) / rows;
        const wPct = 100 / cols + 0.25;
        const hPct = 100 / rows + 0.25;
        cells.push(`<div style="position:absolute;left:${xPct.toFixed(2)}%;top:${yPct.toFixed(2)}%;width:${wPct.toFixed(2)}%;height:${hPct.toFixed(2)}%;background:${col};"></div>`);
      }
    }
    overlayEl.innerHTML = cells.join('');
    overlayEl.style.background = 'transparent';
    overlayEl.style.opacity = '1';
  } else {
    // aperture_iris with smooth speed-graph easing
    const e = SPEED_GRAPHS.slow_fast_slow(u);
    const rPct = e < 0.5 ? lerp(120, 0, e * 2) : lerp(0, 120, (e - 0.5) * 2);
    overlayEl.innerHTML = '';
    overlayEl.style.background = `radial-gradient(circle at 50% 50%, transparent ${rPct.toFixed(1)}%, ${dark} ${(rPct + 1.8).toFixed(1)}%)`;
    overlayEl.style.opacity = '1';
  }
}

// ---------------------------------------------------------------------------
// DOM / Stage Projection & Depth-of-Field Helpers
// ---------------------------------------------------------------------------

/**
 * Apply exact 2.5D virtual optical camera matrix to a 6000x4000 `.stage-world` element.
 * Transform order (right-to-left):
 *   1. Translate focal point (cam.x, cam.y) to origin
 *   2. Rotate 3D axes (pitch X, yaw Y, roll Z)
 *   3. Scale by responsive aspect effectiveZoom
 *   4. Translate to viewport center (vw/2, vh/2)
 */
export function applyCameraToStage(stageEl, camState, viewportOrAspect = '16:9') {
  const vp = resolveViewport(viewportOrAspect);
  const cam = { ...DEFAULT_CAMERA_STATE, ...camState };
  const effZoom = Math.max(0.05, cam.zoom * vp.baseScale);

  const transform =
    `translate3d(${(vp.width * 0.5).toFixed(2)}px, ${(vp.height * 0.5).toFixed(2)}px, 0px) ` +
    `scale3d(${effZoom.toFixed(5)}, ${effZoom.toFixed(5)}, ${effZoom.toFixed(5)}) ` +
    `rotateX(${cam.pitch.toFixed(3)}deg) ` +
    `rotateY(${cam.yaw.toFixed(3)}deg) ` +
    `rotateZ(${cam.roll.toFixed(3)}deg) ` +
    `translate3d(${(-cam.x).toFixed(2)}px, ${(-cam.y).toFixed(2)}px, 0px)`;

  if (stageEl) {
    stageEl.style.width = `${WORLD_WIDTH}px`;
    stageEl.style.height = `${WORLD_HEIGHT}px`;
    stageEl.style.transformOrigin = '0 0';
    stageEl.style.transformStyle = 'preserve-3d';
    stageEl.style.transform = transform;

    const parent = stageEl.parentElement;
    if (parent) {
      parent.style.perspective = `${Math.round(cam.perspectivePx ?? vp.perspectivePx)}px`;
      parent.style.perspectiveOrigin = '50% 50%';
    }
  }

  return {
    viewport: vp,
    effectiveZoom: effZoom,
    transform,
  };
}

/**
 * Apply shallow tilt-shift optical Depth of Field blur to a 2.5D layer based on `|layerZ - focusZ|`.
 */
export function applyDepthBlur(layerEl, layerZ, camState, opts = {}) {
  if (!layerEl) return 0;
  const focusZ = camState?.focusZ ?? 0;
  const maxDofPx = camState?.dofPx ?? 0;
  if (maxDofPx <= 0.05) {
    layerEl.style.filter = opts.extraFilter ? opts.extraFilter : '';
    return 0;
  }
  const deadZone = opts.deadZone ?? 35;
  const falloffRange = opts.falloffRange ?? 220;
  const dist = Math.max(0, Math.abs(layerZ - focusZ) - deadZone);
  const ratio = clamp01(dist / falloffRange);
  const blurPx = ratio * maxDofPx;
  const extra = opts.extraFilter ? ` ${opts.extraFilter}` : '';
  layerEl.style.filter = blurPx > 0.12 ? `blur(${blurPx.toFixed(2)}px)${extra}` : (opts.extraFilter ?? '');
  return blurPx;
}
