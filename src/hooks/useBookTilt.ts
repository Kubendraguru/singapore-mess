import { useEffect, useRef } from "react";

interface UseBookTiltOptions {
  enabled: boolean;
  maxTiltX?: number;
  maxTiltY?: number;
  baseRotateX?: number;
  baseRotateY?: number;
  baseRotateZ?: number;
  scale?: number;
}

/**
 * Spring-damped 3D perspective tilt matching the tactile parallax feel.
 */
export function useBookTilt(
  ref: React.RefObject<HTMLElement | null>,
  {
    enabled,
    maxTiltX = 7,
    maxTiltY = 9,
    baseRotateX = 8,
    baseRotateY = 0,
    baseRotateZ = 0,
    scale = 1,
  }: UseBookTiltOptions
) {
  const targetRef = useRef({ x: 0, y: 0 });
  const stateRef = useRef({ x: 0, y: 0, vx: 0, vy: 0 });
  const baseRef = useRef({ baseRotateX, baseRotateY, baseRotateZ, scale });
  baseRef.current = { baseRotateX, baseRotateY, baseRotateZ, scale };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (!enabled) {
      targetRef.current = { x: 0, y: 0 };
      stateRef.current = { x: 0, y: 0, vx: 0, vy: 0 };
      const { baseRotateX: rx, baseRotateY: ry, baseRotateZ: rz, scale: s } = baseRef.current;
      el.style.transform = `rotateZ(${rz}deg) rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})`;
      return;
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      targetRef.current.x = -ny * maxTiltX;
      targetRef.current.y = nx * maxTiltY;
    };

    const onPointerLeave = () => {
      targetRef.current.x = 0;
      targetRef.current.y = 0;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);

    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const s = stateRef.current;
      const t = targetRef.current;
      const fx = (t.x - s.x) * 42 - s.vx * 11;
      const fy = (t.y - s.y) * 42 - s.vy * 11;
      s.vx += fx * dt;
      s.vy += fy * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      const { baseRotateX: rx, baseRotateY: ry, baseRotateZ: rz, scale: sc } = baseRef.current;
      el.style.transform = `rotateZ(${rz}deg) rotateX(${(rx + s.x).toFixed(3)}deg) rotateY(${(ry + s.y).toFixed(3)}deg) scale(${sc})`;
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [ref, enabled, maxTiltX, maxTiltY]);
}
