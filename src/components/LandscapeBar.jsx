import { motion } from "framer-motion";
import { IMG } from "../game/assets";
import { Cta } from "./Cta";
import { useCaughtCount } from "../game/progress";

const TOTAL = 5;

export const LandscapeBar = () => {
  const count = useCaughtCount();

  return (
    <div className="landscape-bar">
      <div className="landscape-bar__left mb-[20vh]">
        <img src={IMG.Logo} alt="hers" draggable={false} className="h-10 w-auto ml-[8vw]" />
      </div>

      <div className="landscape-bar__center">
        <div className="landscape-bar__pill mb-3">
          <span>Collect 5 Wegovy&reg; Pens</span>
        </div>
        <motion.div
          key={count}
          initial={{ scale: 1 }}
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="landscape-bar__counter"
        >
          {count}/{TOTAL}
        </motion.div>
      </div>

      <div className="landscape-bar__right  mb-[18vh]">
        <Cta height={28} />
      </div>
    </div>
  );
};
