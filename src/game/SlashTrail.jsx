import { useEffect, useId, useRef, useState } from "react";
import { SLASH } from "./config";

/**
 * Fruit-ninja-style slash trail. Three layered passes drawn from the same
 * point ring buffer: outer blurred halo, mid blade body, and a bright core
 * highlight. Each segment's stroke width and opacity taper toward the tail
 * (older end) of the swipe, producing a curved blade that fades cleanly.
 *
 * Parent drives it imperatively via `trailRef.current.addPoint(x, y)`.
 */
export default function SlashTrail({ width, height, trailRef }) {
  const pointsRef = useRef([]); // { x, y, t }
  const rafRef = useRef(0);
  const [, force] = useState(0);
  const blurId = "slash-blur-" + useId().replace(/:/g, "");

  useEffect(() => {
    const startLoop = () => {
      if (rafRef.current) return;
      const tick = () => {
        const now = performance.now();
        const cutoff = now - SLASH.LIFETIME_MS;
        const pts = pointsRef.current;
        let i = 0;
        while (i < pts.length && pts[i].t < cutoff) i++;
        if (i > 0) pointsRef.current = pts.slice(i);
        force((n) => (n + 1) & 0xffff);
        if (pointsRef.current.length > 0) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          rafRef.current = 0;
        }
      };
      rafRef.current = requestAnimationFrame(tick);
    };

    trailRef.current = {
      addPoint(x, y) {
        pointsRef.current.push({ x, y, t: performance.now() });
        startLoop();
      },
      clear() {
        pointsRef.current = [];
      },
    };

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };
  }, [trailRef]);

  const pts = pointsRef.current;
  const now = performance.now();

  // Per-segment metadata: age fraction (0 = newest, 1 = oldest), used to
  // taper both width and opacity.
  const segments = [];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    // Use the *newer* endpoint's age for the taper so the head stays sharp.
    const age = now - b.t;
    const lifeFrac = age / SLASH.LIFETIME_MS; // 0..1
    if (lifeFrac >= 1) continue;
    // Position along the trail: i / (pts.length-1). Newest segment = 1, tail = 0.
    // Combine with age so freshly added points are full size and old points
    // shrink to nothing.
    const positionFrac = i / Math.max(1, pts.length - 1);
    // Width taper: positional (head wide, tail narrow) × age fade.
    const widthScale = positionFrac * (1 - lifeFrac);
    const opacity = (0.4 + 0.6 * positionFrac) * (1 - lifeFrac);
    segments.push({
      key: a.t + ":" + b.t,
      x1: a.x,
      y1: a.y,
      x2: b.x,
      y2: b.y,
      widthScale,
      opacity,
    });
  }

  const renderLayer = (widthMult, opacityMult, filter) =>
    segments.map((s) => {
      const w = Math.max(0.5, SLASH.WIDTH * widthMult * s.widthScale);
      return (
        <line
          key={s.key}
          x1={s.x1}
          y1={s.y1}
          x2={s.x2}
          y2={s.y2}
          stroke={SLASH.COLOR}
          strokeWidth={w}
          strokeLinecap="round"
          opacity={s.opacity * opacityMult}
          filter={filter}
          style={{ pointerEvents: "none" }}
        />
      );
    });

  return (
    <svg
      width={width}
      height={height}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        overflow: "visible",
      }}
    >
      <defs>
        <filter id={blurId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={SLASH.GLOW_BLUR} />
        </filter>
      </defs>
      {/* Halo: wide, blurred, low opacity. */}
      <g>{renderLayer(SLASH.GLOW_WIDTH_MULT, 0.55, `url(#${blurId})`)}</g>
      {/* Mid body: medium width, semi-opaque. */}
      <g>{renderLayer(1.6, 0.85)}</g>
      {/* Core: thin, fully bright highlight along the blade center. */}
      <g>{renderLayer(0.45, 1)}</g>
    </svg>
  );
}
