import { useEffect, useRef } from "react";
import gsap from "gsap";
import restaurantCounterBg from "../../assets/restaurant-counter-bg.webp";

const MOTES = [
  { left: "14%", top: "24%", size: 3.5, delay: 0 },
  { left: "26%", top: "68%", size: 2.5, delay: 1.2 },
  { left: "42%", top: "18%", size: 3.5, delay: 0.6 },
  { left: "61%", top: "74%", size: 3, delay: 1.8 },
  { left: "77%", top: "28%", size: 2.5, delay: 0.9 },
  { left: "86%", top: "62%", size: 3.5, delay: 2.1 },
  { left: "34%", top: "46%", size: 2.5, delay: 1.4 },
  { left: "69%", top: "41%", size: 3, delay: 0.3 },
];

export function Atmosphere({ reducedMotion }: { reducedMotion: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const farLayerRef = useRef<HTMLDivElement>(null);
  const nearLayerRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || !containerRef.current) return;
    const motes = containerRef.current.querySelectorAll<HTMLElement>(".dust-mote");

    const ctx = gsap.context(() => {
      motes.forEach((mote, i) => {
        gsap.to(mote, {
          y: -26 - (i % 3) * 10,
          x: (i % 2 === 0 ? 1 : -1) * 14,
          opacity: 0.65,
          duration: 4.8 + (i % 4) * 1.2,
          delay: MOTES[i].delay,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });

      if (haloRef.current) {
        gsap.to(haloRef.current, {
          scale: 1.06,
          opacity: 0.88,
          duration: 5.5,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
    }, containerRef);

    const hasFinePointer = window.matchMedia?.("(pointer: fine)").matches;
    if (!hasFinePointer || !farLayerRef.current || !nearLayerRef.current) {
      return () => ctx.revert();
    }

    const farX = gsap.quickTo(farLayerRef.current, "x", { duration: 1.2, ease: "power2.out" });
    const farY = gsap.quickTo(farLayerRef.current, "y", { duration: 1.2, ease: "power2.out" });
    const nearX = gsap.quickTo(nearLayerRef.current, "x", { duration: 0.9, ease: "power2.out" });
    const nearY = gsap.quickTo(nearLayerRef.current, "y", { duration: 0.9, ease: "power2.out" });

    const onPointerMove = (e: PointerEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      farX(-nx * 14);
      farY(-ny * 10);
      nearX(-nx * 30);
      nearY(-ny * 20);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      ctx.revert();
    };
  }, [reducedMotion]);

  return (
    <div ref={containerRef} className="dining-atmosphere" aria-hidden="true">
      {/* Full-Screen Singapore Mess Luxury Restaurant & Counter Scene */}
      <div ref={farLayerRef} className="atm-layer">
        <img
          src={restaurantCounterBg}
          alt=""
          aria-hidden="true"
          className="h-full w-full scale-[1.03] object-cover object-center brightness-[0.86] contrast-[1.04]"
        />
        {/* Subtle depth tint & center contrast cushion behind the floating Menu Card */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(52% 62% at 50% 50%, rgba(16, 7, 6, 0.52) 0%, rgba(16, 7, 6, 0.24) 54%, rgba(16, 7, 6, 0.65) 100%)",
          }}
        />
      </div>

      {/* Subtle Warm Golden Spotlight Halo behind Center Menu Book */}
      <div
        ref={haloRef}
        className="pointer-events-none absolute top-1/2 left-1/2 h-[min(70vh,660px)] w-[min(64vw,660px)] -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl"
        style={{
          background:
            "radial-gradient(circle, rgba(226, 166, 91, 0.24) 0%, rgba(198, 154, 82, 0.09) 46%, transparent 74%)",
          opacity: 0.72,
        }}
      />

      {/* Near Layer: Subtle Floating Golden Dust Particles */}
      <div ref={nearLayerRef} className="atm-layer">
        {MOTES.map((m, idx) => (
          <span
            key={idx}
            className="dust-mote"
            style={{
              left: m.left,
              top: m.top,
              width: m.size,
              height: m.size,
              opacity: 0.26,
            }}
          />
        ))}
      </div>

      {/* Deep Cinematic Edge Vignette */}
      <div className="dining-vignette" />
    </div>
  );
}
