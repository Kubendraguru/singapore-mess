import { useRef } from "react";
import { Star } from "lucide-react";
import { ChefHeroArtwork } from "./ChefHeroArtwork";
import { useSectionReveal } from "../../hooks/useSectionReveal";

export function AboutSection({
  onOpenMenuBook,
  reducedMotion,
}: {
  onOpenMenuBook: () => void;
  reducedMotion: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  useSectionReveal(sectionRef, ".about-reveal", reducedMotion);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative w-full bg-[var(--color-espresso)] px-5 pt-6 pb-10 text-[var(--color-warm-ivory)] sm:px-8 lg:px-14 lg:pt-8 lg:pb-12 xl:px-20"
    >
      <div className="grid w-full grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-10">
        {/* Left: Heritage Espresso About Us + Chef Character */}
        <div className="about-reveal overflow-hidden rounded-3xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-6 text-[var(--color-warm-ivory)] shadow-[0_26px_60px_rgba(24,13,10,0.5)] sm:p-9 lg:col-span-7">
          <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
            <div className="sm:col-span-7">
              <span className="text-[10.5px] font-bold tracking-[0.28em] text-[var(--color-antique-gold)] uppercase">
                Our Story &amp; Chef
              </span>
              <h2 className="mt-1.5 font-display text-3xl font-black text-[var(--color-warm-ivory)] sm:text-4xl">
                About Us
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-[var(--color-muted-beige)] sm:text-sm sm:leading-6">
                Led by traditional Tamil Nadu culinary mastery,{" "}
                <strong className="text-[var(--color-antique-gold)]">Singapore Mess</strong> pairs
                time-honoured village recipes with the vibrancy of Singapore&apos;s
                dining scene. Every meal is a warm invitation home.
              </p>
              <button
                type="button"
                onClick={onOpenMenuBook}
                className="mt-5 inline-flex cursor-pointer items-center rounded-full border border-[var(--color-antique-gold)] bg-transparent px-5 py-2 text-[10.5px] font-bold tracking-[0.2em] text-[var(--color-warm-ivory)] uppercase transition-colors hover:bg-[var(--color-deep-espresso)] hover:border-[var(--color-soft-gold)] hover:text-[var(--color-soft-gold)]"
              >
                VIEW FULL MENU
              </button>
            </div>

            <div className="flex justify-center sm:col-span-5 sm:justify-end">
              <div className="w-44 sm:w-52">
                <ChefHeroArtwork className="h-auto w-full drop-shadow-[0_14px_26px_rgba(24,13,10,0.75)]" />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Traditional Craft & Guest Highlight */}
        <div className="about-reveal flex flex-col gap-6 rounded-3xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-7 text-[var(--color-warm-ivory)] shadow-[0_20px_48px_rgba(24,13,10,0.45)] sm:p-9 lg:col-span-5">
          <div>
            <h3 className="font-display text-xl font-black text-[var(--color-warm-ivory)] sm:text-2xl">
              Traditional Craft
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[var(--color-muted-beige)] sm:text-sm">
              Cold-pressed gingelly oil, sun-dried Guntur chillies, fresh curry
              leaves, and copper dum vessels bring unmistakable aroma to every
              course.
            </p>
          </div>

          <div className="border-t border-[var(--color-border-bronze)] pt-5">
            <h3 className="font-display text-xl font-black text-[var(--color-warm-ivory)] sm:text-2xl">
              Customer Reviews
            </h3>
            <div className="mt-2 flex items-center gap-1 text-[var(--color-antique-gold)]">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[var(--color-muted-beige)] sm:text-sm">
              “Unforgettable Mutton Chukka and Ambur Biryani — rich, balanced
              spices and warm home-style hospitality.”
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
