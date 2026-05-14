import { motion } from "framer-motion";
import { STAGE } from "./config";

export default function Counter({ count, total }) {
  return (
    <motion.div
      key={count}
      initial={{ scale: 1 }}
      animate={{ scale: [1, 1.15, 1] }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      style={{
        position: "absolute",
        top: 140,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        zIndex: 30,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          
          borderRadius: 9999,
          padding: "6px 10px",
          fontWeight: 600,
          fontSize: 24,
          color: "#1a1a1a",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {count}/{total}
      </div>
    </motion.div>
  );
}
