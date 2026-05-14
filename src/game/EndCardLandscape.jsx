import { motion } from "framer-motion";
import { VIDEO } from "./assets";

// Landscape end card — fullscreen video at viewport scale. Rendered from
// App.jsx outside the 420x820 stage so it uses the full viewport. The
// click-capture layer in App.jsx handles MRAID.open() for the whole screen.
export default function EndCardLandscape() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        background: "#000",
        zIndex: 50,
      }}
    >
      <video
        src={VIDEO.LandscapeEndcard}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block",
          pointerEvents: "none",
        }}
      />
    </motion.div>
  );
}
