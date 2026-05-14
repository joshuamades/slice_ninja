import { useLayoutEffect, useState } from "react";

export default function useViewport() {
  const [size, setSize] = useState(() => ({
    w: typeof window === "undefined" ? 420 : window.innerWidth,
    h: typeof window === "undefined" ? 820 : window.innerHeight,
  }));

  useLayoutEffect(() => {
    const update = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
    };
  }, []);

  return size;
}
