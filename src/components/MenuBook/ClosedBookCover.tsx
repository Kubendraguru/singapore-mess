import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { BRAND_PLACEHOLDER } from "../../data/menuData";
import { useBookTilt } from "../../hooks/useBookTilt";

interface ClosedBookCoverProps {
  onOpenComplete: () => void;
  reducedMotion: boolean;
  isMobile: boolean;
}

export function ClosedBookCover({
  onOpenComplete,
  reducedMotion,
  isMobile,
}: ClosedBookCoverProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const floatWrapRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const promptRef = useRef<HTMLDivElement>(null);
  const floatTweenRef = useRef<gsap.core.Tween | null>(null);
  const [isOpening, setIsOpening] = useState(false);

  // Subtle mouse-driven 3D tilt before opening
  useBookTilt(bookRef, {
    enabled: !isOpening && !isMobile && !reducedMotion,
    maxTiltX: 9,
    maxTiltY: 11,
    baseRotateX: 12,
    baseRotateY: 10,
    baseRotateZ: -3,
    scale: 1,
  });

  // Entrance & subtle floating idle animation (opacity only on outer stage, never on preserve-3d parent)
  useEffect(() => {
    const stageEl = stageRef.current;
    const floatEl = floatWrapRef.current;
    const shadowEl = shadowRef.current;
    const promptEl = promptRef.current;
    if (!stageEl || !floatEl || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(stageEl, {
        opacity: 0,
        duration: 0.75,
        ease: "power2.out",
      });

      gsap.from(floatEl, {
        y: 28,
        duration: 0.95,
        ease: "power3.out",
      });

      floatTweenRef.current = gsap.to(floatEl, {
        y: -10,
        duration: 2.8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      if (shadowEl) {
        gsap.to(shadowEl, {
          scale: 0.94,
          opacity: 0.72,
          duration: 2.8,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }

      if (promptEl) {
        gsap.from(promptEl, {
          y: 14,
          opacity: 0,
          duration: 0.85,
          delay: 0.35,
          ease: "power2.out",
        });
      }
    }, stageRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleOpen = () => {
    if (isOpening) return;
    setIsOpening(true);

    if (reducedMotion) {
      onOpenComplete();
      return;
    }

    floatTweenRef.current?.kill();

    const bookEl = bookRef.current;
    const coverEl = coverRef.current;
    const floatEl = floatWrapRef.current;
    const promptEl = promptRef.current;

    if (!bookEl || !coverEl || !floatEl) {
      onOpenComplete();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        onOpenComplete();
      },
    });

    if (promptEl) {
      tl.to(promptEl, { opacity: 0, y: 10, duration: 0.25, ease: "power2.in" }, 0);
    }

    tl.to(
      floatEl,
      {
        y: 0,
        x: isMobile ? 0 : "24%",
        duration: 0.75,
        ease: "power3.inOut",
      },
      0
    );

    tl.to(
      bookEl,
      {
        rotateX: 6,
        rotateY: 0,
        rotateZ: 0,
        duration: 0.75,
        ease: "power3.inOut",
      },
      0
    );

    // Physical front leather cover swing open (0 -> -95deg lift -> -180deg)
    tl.to(
      coverEl,
      {
        rotateY: -96,
        z: 30,
        duration: 0.48,
        ease: "power2.in",
      },
      0.24
    ).to(
      coverEl,
      {
        rotateY: -180,
        z: 2,
        duration: 0.56,
        ease: "power3.out",
      },
      0.72
    );

    // Crossfade cleanly into the interactive HTMLFlipBook spread
    tl.to(
      stageRef.current,
      {
        opacity: 0,
        duration: 0.24,
        ease: "power1.out",
      },
      1.18
    );
  };

  const bookWidth = isMobile ? "min(80vw, 310px)" : "416px";
  const bookHeight = isMobile ? "min(113vw, 438px)" : "588px";

  return (
    <div
      ref={stageRef}
      className="relative z-10 flex h-full w-full flex-col items-center justify-center px-4 select-none"
    >
      <div className="flex items-center justify-center">
        <div ref={floatWrapRef} className="book-float-wrap relative">
          <div
            ref={bookRef}
            className="closed-book-3d"
            style={{ width: bookWidth, height: bookHeight }}
          >
            <div ref={shadowRef} className="closed-book-shadow" />
            <div
              className="pointer-events-none absolute -inset-5 rounded-3xl opacity-55 blur-2xl"
              aria-hidden="true"
              style={{
                background:
                  "radial-gradient(60% 60% at 50% 48%, rgba(226, 166, 91, 0.24), rgba(198, 154, 82, 0.08) 55%, transparent 78%)",
                transform: "translateZ(-36px)",
                transformStyle: "flat",
              }}
            />
            <div className="back-board" />
            <div className="pb-plane pb-right" />
            <div className="pb-plane pb-bottom" />
            <div className="pb-plane pb-top" />
            <div className="pb-plane pb-spine" />

            {/* First Heritage Espresso page visible once the cover swings past 90deg */}
            {isOpening && (
              <div className="closed-inside-preview flex flex-col items-center justify-center px-8 text-center text-[var(--color-warm-ivory)]">
                <p className="font-script text-2xl text-[var(--color-antique-gold)]">Page 01 · Biryani</p>
                <p className="mt-2 font-display text-lg tracking-wide uppercase opacity-75">
                  Opening Menu…
                </p>
              </div>
            )}

            {/* Swinging Leather Cover (clickable directly) */}
            <div
              ref={coverRef}
              className="closed-cover group"
              onClick={handleOpen}
              role="button"
              tabIndex={0}
              aria-label="Open restaurant menu book"
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleOpen();
                }
              }}
            >
              <div className="closed-cover-front overflow-hidden !bg-[var(--color-deep-espresso)]">
                <img
                  src={BRAND_PLACEHOLDER.menuCardCover}
                  alt="Singapore Mess Menu Card — Authentic Tamilan Flavours"
                  className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.015]"
                  draggable={false}
                />

                {/* Subtle 3D book spine crease & bevel highlights so it still feels like a bound menu book */}
                <div
                  className="pointer-events-none absolute inset-0"
                  aria-hidden="true"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(16,8,4,0.62) 0%, rgba(255,220,170,0.14) 2.5%, rgba(16,8,4,0.34) 5%, transparent 11%), radial-gradient(85% 65% at 32% 16%, rgba(255,220,170,0.09), transparent 55%)",
                    boxShadow:
                      "inset 0 0 0 1.5px rgba(201,164,106,0.45), inset 0 0 28px rgba(0,0,0,0.38)",
                  }}
                />
              </div>

              <div className="closed-cover-back">
                <div className="closed-cover-back-sheet" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle click-to-open callout */}
      <div
        ref={promptRef}
        className="mt-6 flex flex-col items-center gap-2 text-center"
      >
        <button
          type="button"
          onClick={handleOpen}
          className="cursor-pointer rounded-full border border-[var(--color-antique-gold)] bg-[var(--color-deep-espresso)]/90 px-6 py-2.5 text-xs font-semibold tracking-[0.2em] text-[var(--color-warm-ivory)] uppercase shadow-lg backdrop-blur-sm transition duration-300 hover:scale-105 hover:border-[var(--color-soft-gold)] hover:bg-[var(--color-card-espresso)] hover:text-[var(--color-soft-gold)]"
        >
          Click or Tap Book to Open Menu
        </button>
      </div>
    </div>
  );
}
