import { memo } from "react";
import { PENS } from "./assets";
import { PEN } from "./config";

const Pen = memo(({ type, x, y, rot, sliced, halves, scale = 1 }) => {
  const w = PEN.W * scale;
  const h = PEN.H * scale;

  if (sliced && halves) {
    return (
      <>
        <PenHalf src={PENS[type]} w={w} h={h} half="top" {...halves.top} />
        <PenHalf src={PENS[type]} w={w} h={h} half="bottom" {...halves.bottom} />
      </>
    );
  }

  return (
    <img
      src={PENS[type]}
      draggable={false}
      alt=""
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: w,
        height: h,
        transform: `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg)`,
        willChange: "transform",
        pointerEvents: "none",
        userSelect: "none",
      }}
    />
  );
});

const PenHalf = ({ src, w, h, half, x, y, rot }) => (
  <img
    src={src}
    draggable={false}
    alt=""
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      width: w,
      height: h,
      clipPath:
        half === "top" ? "inset(0 0 50% 0)" : "inset(50% 0 0 0)",
      WebkitClipPath:
        half === "top" ? "inset(0 0 50% 0)" : "inset(50% 0 0 0)",
      transform: `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg)`,
      willChange: "transform",
      pointerEvents: "none",
      userSelect: "none",
    }}
  />
);

export default Pen;
