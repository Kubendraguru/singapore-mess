import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Animates matching child elements smoothly into view using GSAP + ScrollTrigger,
 * backed by an IntersectionObserver safety trigger so fast scrolling never leaves
 * elements stuck at opacity 0.
 */
export function useSectionReveal(
  sectionRef: React.RefObject<HTMLElement | null>,
  selector: string,
  reducedMotion: boolean
) {
  useEffect(() => {
    const root = sectionRef.current;
    if (!root || reducedMotion) return;

    const targets = Array.from(root.querySelectorAll<HTMLElement>(selector));
    if (targets.length === 0) return;

    let played = false;
    const play = () => {
      if (played) return;
      played = true;
      gsap.fromTo(
        targets,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.05,
          ease: "power2.out",
          overwrite: "auto",
          clearProps: "transform,opacity",
        }
      );
    };

    // Hide initially only if below the current fold
    const rect = root.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      play();
      return;
    }

    gsap.set(targets, { y: 20, opacity: 0 });

    const st = ScrollTrigger.create({
      trigger: root,
      start: "top 95%",
      once: true,
      onEnter: play,
      onEnterBack: play,
    });

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          play();
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px 100px 0px", threshold: 0.01 }
    );
    io.observe(root);

    return () => {
      st.kill();
      io.disconnect();
      gsap.set(targets, { clearProps: "transform,opacity" });
    };
  }, [sectionRef, selector, reducedMotion]);
}
