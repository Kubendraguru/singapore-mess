import { useEffect, useRef } from "react";

interface HeroSectionProps {
  reducedMotion: boolean;
}

const HERO_VIDEO_URL =
  "https://res.cloudinary.com/qrhgjdrs/video/upload/v1797351332/singa_mess_bluihu.mp4";

export function HeroSection({ reducedMotion }: HeroSectionProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (reducedMotion) {
      vid.pause();
    } else {
      vid.play().catch(() => {});
    }
  }, [reducedMotion]);

  return (
    <section
      id="hero"
      aria-label="Singapore Mess hero showcase"
      className="relative m-0 h-screen w-full overflow-hidden bg-[var(--color-espresso)] p-0"
    >
      <video
        ref={videoRef}
        src={HERO_VIDEO_URL}
        autoPlay={!reducedMotion}
        loop
        muted
        playsInline
        preload="auto"
        className="block h-full w-full object-cover object-[40%_center] sm:object-[46%_center] md:object-[center_32%] xl:object-center"
      />

      {/* Subtle top Espresso scrim so transparent navbar stays crisp */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[rgba(24,13,10,0.68)] via-[rgba(24,13,10,0.28)] to-transparent"
        aria-hidden="true"
      />

      {/* Smooth Heritage Espresso dissolve into ExperienceSection (#21130F) */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 sm:h-32"
        aria-hidden="true"
        style={{
          background:
            "linear-gradient(to bottom, rgba(33, 19, 15, 0) 0%, rgba(33, 19, 15, 0.22) 38%, rgba(33, 19, 15, 0.62) 70%, rgba(33, 19, 15, 0.9) 90%, #21130F 100%)",
        }}
      />
    </section>
  );
}
