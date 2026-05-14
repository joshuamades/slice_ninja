import { useCallback, useEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import Pen from "./Pen";
import SlashTrail from "./SlashTrail";
import { usePenPhysics } from "./usePenPhysics";
import { progress, useCaughtCount } from "./progress";
import useViewport from "../hooks/useViewport";
import dropSfx from "../sfx/drop_sfx.mp3";
import completeSfx from "../sfx/complete.mp3";

const TOTAL_TYPES = 10;
const COMPLETE_DELAY_MS = 800;
const BASE_W = 420;
const BASE_H = 820;

export default function GameScene({ onComplete }) {
  const caughtCount = useCaughtCount();
  const { w, h } = useViewport();
  const scale = Math.min(w / BASE_W, h / BASE_H);

  useEffect(() => {
    progress.reset();
  }, []);

  const dropAudio = useMemo(() => {
    const a = new Audio(dropSfx);
    a.preload = "auto";
    a.playsInline = true;
    return a;
  }, []);
  const completeAudio = useMemo(() => {
    const a = new Audio(completeSfx);
    a.preload = "auto";
    a.playsInline = true;
    return a;
  }, []);
  const audioUnlockedRef = useRef(false);

  useEffect(() => {
    const unlock = () => {
      if (audioUnlockedRef.current) return;
      audioUnlockedRef.current = true;
      [dropAudio, completeAudio].forEach((a) => {
        const wasMuted = a.muted;
        a.muted = true;
        a.play()
          .then(() => {
            a.pause();
            a.currentTime = 0;
            a.muted = wasMuted;
          })
          .catch(() => {
            a.muted = wasMuted;
          });
      });
      window.removeEventListener("pointerdown", unlock);
    };
    window.addEventListener("pointerdown", unlock);
    return () => window.removeEventListener("pointerdown", unlock);
  }, [dropAudio, completeAudio]);

  const handleSlice = useCallback((type) => {
    progress.add(type);
    dropAudio.currentTime = 0;
    dropAudio.play().catch(() => {});
  }, [dropAudio]);

  const { pens, slicePensAt } = usePenPhysics({
    running: true,
    onSlice: handleSlice,
    bounds: { w, h },
    scale,
  });

  useEffect(() => {
    if (caughtCount < TOTAL_TYPES) return;
    completeAudio.play().catch(() => {});
    const t = setTimeout(onComplete, COMPLETE_DELAY_MS);
    return () => clearTimeout(t);
  }, [caughtCount, onComplete, completeAudio]);

  // Swipe handling: track pointer down/move, test each segment against pens
  // and feed points into the slash-trail overlay.
  const lastPtRef = useRef(null);
  const swipingRef = useRef(false);
  const trailRef = useRef(null);

  const onPointerDown = useCallback((e) => {
    swipingRef.current = true;
    lastPtRef.current = { x: e.clientX, y: e.clientY };
    trailRef.current?.addPoint(e.clientX, e.clientY);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }, []);

  const onPointerMove = useCallback((e) => {
    if (!swipingRef.current) return;
    const prev = lastPtRef.current;
    const cur = { x: e.clientX, y: e.clientY };
    if (prev) slicePensAt(prev.x, prev.y, cur.x, cur.y);
    trailRef.current?.addPoint(cur.x, cur.y);
    lastPtRef.current = cur;
  }, [slicePensAt]);

  const onPointerUp = useCallback((e) => {
    swipingRef.current = false;
    lastPtRef.current = null;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  }, []);

  return createPortal(
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      style={{
        position: "fixed",
        inset: 0,
        overflow: "hidden",
        touchAction: "none",
        userSelect: "none",
        WebkitUserSelect: "none",
        zIndex: 50,
      }}
    >
      {pens.map((p) => (
        <Pen key={p.id} {...p} scale={scale} />
      ))}
      <SlashTrail width={w} height={h} trailRef={trailRef} />
    </div>,
    document.body
  );
}
