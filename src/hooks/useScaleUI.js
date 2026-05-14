import { useLayoutEffect, useRef } from "react";

export default function useScaleUI(baseW = 420, baseH = 820) {
  const appRef = useRef(null);
  const wrapperRef = useRef(null);
  const overlayRef = useRef(null);

  useLayoutEffect(() => {
    const app = appRef.current;
    const wrapper = wrapperRef.current;
    if (!app || !wrapper) return;

    const scaleUI = () => {
      const { width: viewportW, height: viewportH } =
        wrapper.getBoundingClientRect();

      const scale = Math.min(viewportW / baseW, viewportH / baseH);

      app.style.transform = `scale(${scale})`;

      const scaledW = baseW * scale;
      const scaledH = baseH * scale;

      const left = (viewportW - scaledW) / 2;
      const top = (viewportH - scaledH) / 2;

      app.style.left = `${left}px`;
      app.style.top = `${top}px`;

      const overlay = overlayRef.current;
      if (overlay) {
        overlay.style.transform = `scale(${scale})`;
        overlay.style.left = `${left}px`;
        overlay.style.top = `${top}px`;
      }
    };

    scaleUI();

    const ro = new ResizeObserver(scaleUI);
    ro.observe(wrapper);

    window.addEventListener("orientationchange", scaleUI);

    return () => {
      ro.disconnect();
      window.removeEventListener("orientationchange", scaleUI);
    };
  }, [baseW, baseH]);

  return { appRef, wrapperRef, overlayRef };
}
