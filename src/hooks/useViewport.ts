import { useEffect, useState } from "react";

export type DeviceMode = "desktop" | "tablet" | "mobile";

export interface ViewportState {
  width: number;
  height: number;
  mode: DeviceMode;
  isMobile: boolean;
  isReducedMotion: boolean;
  bookScale: number;
  mobilePageWidth: number;
  mobilePageHeight: number;
}

export function useViewport(): ViewportState {
  const getSnapshot = (): ViewportState => {
    const width = typeof window !== "undefined" ? window.innerWidth : 1440;
    const height = typeof window !== "undefined" ? window.innerHeight : 900;
    const isReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Mobile portrait (< 680px) uses single-page flipbook; Tablet (680..1023px) & Desktop (>= 1024px) use 2-page spread
    const isMobile = width < 680;
    const mode: DeviceMode = isMobile
      ? "mobile"
      : width < 1024
      ? "tablet"
      : "desktop";

    const availW = Math.max(320, width - (mode === "tablet" ? 96 : 160));
    const availH = Math.max(360, height - (mode === "tablet" ? 130 : 146));
    const bookScale = Math.min(availW / 920, availH / 610, 1.06);

    const mobilePageWidth = Math.max(280, Math.min(390, width - 32));
    const maxMobileH = Math.max(430, height - 140);
    const mobilePageHeight = Math.min(Math.round(mobilePageWidth * 1.46), maxMobileH);

    return {
      width,
      height,
      mode,
      isMobile,
      isReducedMotion,
      bookScale,
      mobilePageWidth,
      mobilePageHeight,
    };
  };

  const [state, setState] = useState<ViewportState>(getSnapshot);

  useEffect(() => {
    const onResize = () => {
      const next = getSnapshot();
      setState((prev) => {
        // Ignore minor mobile URL-bar height shifts when width is unchanged to prevent book remounts
        if (
          prev.isMobile &&
          next.isMobile &&
          prev.width === next.width &&
          Math.abs(prev.height - next.height) < 90
        ) {
          return prev;
        }
        return next;
      });
    };
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    window.addEventListener("resize", onResize);
    mq.addEventListener("change", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      mq.removeEventListener("change", onResize);
    };
  }, []);

  return state;
}
