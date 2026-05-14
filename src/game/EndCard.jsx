import { motion } from "framer-motion";
import { VIDEO } from "./assets";

// Portrait end card — fullscreen video. The outer click-capture layer in
// App.jsx forwards taps to MRAID.open(), so the video itself is purely visual.
export default function EndCard() {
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
      }}
    >
      <video
        src={VIDEO.PortraitEndcard}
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
