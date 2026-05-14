import { useEffect, useRef, useState, useCallback } from "react";
import { PEN } from "./config";

let _id = 0;
const nextId = () => ++_id;

const PEN_TYPES = 5;

const randRange = (min, max) => min + Math.random() * (max - min);

const spawnPen = (type, x, penW, penH, scale, bounds) => {
  const launchVy = randRange(PEN.LAUNCH_VY_MIN, PEN.LAUNCH_VY_MAX) * scale;
  // Mild horizontal drift, biased toward screen center so pens don't all fly
  // off the sides. Center bias is proportional to how close to the edge the
  // spawn was.
  const centerX = bounds.w / 2;
  const towardCenter = (centerX - x) / centerX; // -1..1
  const drift =
    ((Math.random() - 0.5) * 2 * PEN.MAX_DRIFT_VX + towardCenter * 0.4) * scale;
  return {
    id: nextId(),
    type,
    x,
    y: bounds.h + penH,
    vx: drift,
    vy: launchVy,
    rot: Math.random() * 360,
    rotSpeed: (Math.random() - 0.5) * 2 * PEN.ROT_SPEED,
    sliced: false,
    halves: null,
  };
};

// Split a pen into two halves with opposite horizontal kicks. The cut runs
// perpendicular to `swipeAngle` (in radians, screen coords). Halves inherit
// the parent's position/velocity plus a perpendicular kick.
const slicePen = (p, swipeAngle, scale) => {
  const perpX = Math.cos(swipeAngle + Math.PI / 2);
  const perpY = Math.sin(swipeAngle + Math.PI / 2);
  const kickV = PEN.SLICE_KICK_VX * scale;
  const kickUp = PEN.SLICE_KICK_VY * scale;
  return {
    ...p,
    sliced: true,
    halves: {
      cutAngleDeg: (swipeAngle * 180) / Math.PI,
      top: {
        x: p.x + perpX * 4,
        y: p.y + perpY * 4,
        vx: p.vx + perpX * kickV,
        vy: p.vy + perpY * kickV + kickUp,
        rot: p.rot,
        rotSpeed: p.rotSpeed - 2,
      },
      bottom: {
        x: p.x - perpX * 4,
        y: p.y - perpY * 4,
        vx: p.vx - perpX * kickV,
        vy: p.vy - perpY * kickV + kickUp,
        rot: p.rot,
        rotSpeed: p.rotSpeed + 2,
      },
    },
  };
};

/**
 * Fruit-ninja-style pen physics in viewport pixels.
 *
 * Pens launch from below the bottom edge, arc up under gravity, then fall.
 * Unsliced pens that exit the bottom going downward despawn silently (miss).
 * `slicePensAt(x0,y0,x1,y1)` checks the swipe segment against each pen's
 * bounding box; intersected pens split into two halves and fire onSlice(type).
 */
export function usePenPhysics({ running, onSlice, bounds, scale }) {
  const [pens, setPens] = useState([]);
  const pensRef = useRef([]);
  const rafRef = useRef(0);
  const spawnRef = useRef(0);
  const lastTsRef = useRef(0);
  const typeQueueRef = useRef([]);
  const onSliceRef = useRef(onSlice);
  onSliceRef.current = onSlice;

  const boundsRef = useRef(bounds);
  const scaleRef = useRef(scale);
  boundsRef.current = bounds;
  scaleRef.current = scale;

  const nextType = () => {
    if (typeQueueRef.current.length === 0) {
      const order = Array.from({ length: PEN_TYPES }, (_, i) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      typeQueueRef.current = order;
    }
    return typeQueueRef.current.shift();
  };

  // Imperative slice check against the latest pen list. Called from the
  // pointer handler in GameScene with a swipe segment in viewport pixels.
  const slicePensAt = useCallback((x0, y0, x1, y1) => {
    const s = scaleRef.current;
    const penW = PEN.W * s;
    const penH = PEN.H * s;
    // Hit-test inset shrinks the pen bbox slightly so glancing swipes through
    // empty corners don't register.
    const inset = Math.min(penW, penH) * 0.15;
    const swipeAngle = Math.atan2(y1 - y0, x1 - x0);
    let changed = false;
    const next = pensRef.current.map((p) => {
      if (p.sliced) return p;
      const left = p.x + inset;
      const right = p.x + penW - inset;
      const top = p.y + inset;
      const bottom = p.y + penH - inset;
      if (segmentIntersectsAABB(x0, y0, x1, y1, left, top, right, bottom)) {
        onSliceRef.current?.(p.type);
        changed = true;
        return slicePen(p, swipeAngle, s);
      }
      return p;
    });
    if (changed) {
      pensRef.current = next;
      setPens(next);
    }
  }, []);

  useEffect(() => {
    if (!running) return;

    pensRef.current = [];
    setPens([]);

    const tick = (ts) => {
      if (!lastTsRef.current) lastTsRef.current = ts;
      const dt = Math.min(32, ts - lastTsRef.current) / 16.67;
      lastTsRef.current = ts;

      const s = scaleRef.current;
      const b = boundsRef.current;
      const penW = PEN.W * s;
      const penH = PEN.H * s;
      const gravity = PEN.GRAVITY * s;
      const margin = 30 * s;

      if (ts - spawnRef.current > PEN.SPAWN_INTERVAL_MS) {
        spawnRef.current = ts;
        const count = PEN.SPAWN_COUNT;
        const minX = margin;
        const maxX = b.w - margin - penW;
        const batch = [];
        for (let i = 0; i < count; i++) {
          const x = minX + Math.random() * (maxX - minX);
          batch.push(spawnPen(nextType(), x, penW, penH, s, b));
        }
        if (batch.length) {
          pensRef.current = [...pensRef.current, ...batch];
        }
      }

      const next = [];
      for (const p of pensRef.current) {
        if (p.sliced) {
          const h = p.halves;
          const topNext = stepHalf(h.top, dt, gravity);
          const bottomNext = stepHalf(h.bottom, dt, gravity);
          // Drop the whole pen once both halves are clearly off-screen.
          const offTop =
            topNext.y > b.h + penH && bottomNext.y > b.h + penH;
          const offSide =
            (topNext.x < -penW * 2 || topNext.x > b.w + penW * 2) &&
            (bottomNext.x < -penW * 2 || bottomNext.x > b.w + penW * 2);
          if (offTop || offSide) continue;
          next.push({
            ...p,
            halves: { ...h, top: topNext, bottom: bottomNext },
          });
          continue;
        }

        const nx = p.x + p.vx * dt;
        const ny = p.y + p.vy * dt;
        const nvy = p.vy + gravity * dt;
        const nrot = p.rot + p.rotSpeed * dt;

        // Despawn only after the pen has returned below the bottom edge.
        if (ny > b.h + penH && nvy > 0) continue;
        next.push({ ...p, x: nx, y: ny, vy: nvy, rot: nrot });
      }
      pensRef.current = next;
      setPens(next);

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafRef.current);
      lastTsRef.current = 0;
      spawnRef.current = 0;
      typeQueueRef.current = [];
    };
  }, [running]);

  return { pens, slicePensAt };
}

const stepHalf = (h, dt, gravity) => ({
  ...h,
  x: h.x + h.vx * dt,
  y: h.y + h.vy * dt,
  vy: h.vy + gravity * dt,
  rot: h.rot + h.rotSpeed * dt,
});

// Liang-Barsky-style segment vs. axis-aligned bounding box test.
function segmentIntersectsAABB(x0, y0, x1, y1, left, top, right, bottom) {
  // Quick reject: segment endpoint inside the box.
  if (x0 >= left && x0 <= right && y0 >= top && y0 <= bottom) return true;
  if (x1 >= left && x1 <= right && y1 >= top && y1 <= bottom) return true;

  const dx = x1 - x0;
  const dy = y1 - y0;
  let tMin = 0;
  let tMax = 1;

  const clip = (p, q) => {
    if (p === 0) return q >= 0;
    const t = q / p;
    if (p < 0) {
      if (t > tMax) return false;
      if (t > tMin) tMin = t;
    } else {
      if (t < tMin) return false;
      if (t < tMax) tMax = t;
    }
    return true;
  };

  if (!clip(-dx, x0 - left)) return false;
  if (!clip(dx, right - x0)) return false;
  if (!clip(-dy, y0 - top)) return false;
  if (!clip(dy, bottom - y0)) return false;
  return tMin <= tMax;
}
