import { useEffect, useState } from "react";

const check = () =>
  typeof window !== "undefined" && window.innerWidth > window.innerHeight;

export default function useOrientation() {
  const [isLandscape, setIsLandscape] = useState(check);

  useEffect(() => {
    const onResize = () => setIsLandscape(check());
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
    };
  }, []);

  return isLandscape;
}
