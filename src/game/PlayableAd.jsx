import { AnimatePresence } from "framer-motion";
import { useCallback } from "react";
import GameScene from "./GameScene";
import { scene, useScene } from "./scene";

export default function PlayableAd() {
  const current = useScene();
  const onComplete = useCallback(() => scene.set("end"), []);

  // End scene is rendered at viewport scale by App.jsx (fullscreen video), so
  // the 420x820 stage only needs to render the gameplay scene.
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <AnimatePresence mode="wait">
        {current === "game" && (
          <GameScene key="game" onComplete={onComplete} />
        )}
      </AnimatePresence>
    </div>
  );
}
