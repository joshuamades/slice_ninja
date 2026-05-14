import { IMG } from "../game/assets";
import useOrientation from "../hooks/useOrientation";

// Per-orientation image sizing. Tweak here to taste.
const PORTRAIT_IMG_STYLE = {
  height: "120%",
  width: "60%",
};

// clamp(min, preferred, max) — scales with the viewport but won't
// shrink below min or stretch past max on very large screens.
const LANDSCAPE_IMG_STYLE = {
  width: "60%",
  height: "auto",
};

export const Cta = ({ className = "", height = 56 }) => {
  const isLandscape = useOrientation();
  const mraid = window.mraid || {};

  const handleCTA = () => {
    if (mraid.open && typeof mraid.open === "function") {
      mraid.open();
    } else {
      window.open();
    }
  };

  const imgStyle = isLandscape ? LANDSCAPE_IMG_STYLE : PORTRAIT_IMG_STYLE;

  return (
    <button
      onClick={handleCTA}
      className={`animate-pulsing bg-transparent p-0 border-0 cursor-pointer flex items-center justify-center w-full ${className}`}
      aria-label="Shop now"
      style={{ height }}
    >
      <img
        src={IMG.CtaImg}
        alt="Shop now"
        draggable={false}
        style={{
          ...imgStyle,
          display: "block",
          margin: "0 auto",
          userSelect: "none",
        }}
      />
    </button>
  );
};
