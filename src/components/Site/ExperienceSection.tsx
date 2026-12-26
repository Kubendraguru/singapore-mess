import { useRef } from "react";
import biryaniLollipopComboImg from "../../assets/foods/biryani-lollipop-combo.webp";
import butterChickenNaanImg from "../../assets/foods/butter-chicken-naan.webp";
import tandooriComboImg from "../../assets/foods/tandoori-combo.webp";
import { useSectionReveal } from "../../hooks/useSectionReveal";

export function ExperienceSection({ reducedMotion }: { reducedMotion: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  useSectionReveal(sectionRef, ".exp-anim", reducedMotion);

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative m-0 w-full overflow-hidden bg-[var(--color-espresso)] px-5 pt-2 pb-10 text-[var(--color-warm-ivory)] sm:px-8 sm:pt-3 lg:px-14 lg:pt-3 lg:pb-12 xl:px-20"
    >
      <div className="relative z-10 grid w-full grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left Storytelling Column */}
        <div className="lg:col-span-5 lg:pt-2">
          <div className="exp-anim flex items-center gap-3">
            <span className="h-px w-8 bg-[var(--color-border-bronze)]" />
            <span className="text-[11px] font-bold tracking-[0.3em] text-[var(--color-antique-gold)] uppercase">
              Restaurant Experience
            </span>
          </div>

          <h2 className="exp-anim mt-3 font-display text-3xl leading-[1.04] font-black tracking-tight text-[var(--color-warm-ivory)] sm:text-5xl">
            From Karaikudi Spice Stones to Singapore Nights
          </h2>

          <p className="exp-anim mt-4 text-sm leading-relaxed text-[var(--color-muted-beige)] sm:text-base sm:leading-7">
            Every vessel leaving our kitchen carries the unhurried rhythm of
            traditional Tamil Nadu cooking — whole peppercorns cracked to order,
            cold-pressed gingelly oil, blistered curry leaves over live flame,
            and aged seeraga samba sealed under dum.
          </p>

          <p className="exp-anim mt-3 text-sm leading-relaxed text-[var(--color-muted-beige)] sm:text-base sm:leading-7">
            Set within an intimate Singapore dining room bathed in warm espresso
            and antique gold light,{" "}
            <strong className="text-[var(--color-antique-gold)]">Singapore Mess</strong> blends
            homestyle warmth with refined presentation.
          </p>

          <div className="exp-anim mt-6 grid grid-cols-3 gap-4 border-t border-[var(--color-border-bronze)] pt-5">
            <div>
              <span className="block font-display text-2xl font-black text-[var(--color-soft-gold)] sm:text-3xl">
                18
              </span>
              <span className="mt-0.5 block text-[10.5px] font-semibold tracking-wider text-[var(--color-muted-beige)] uppercase">
                Signature Items
              </span>
            </div>
            <div>
              <span className="block font-display text-2xl font-black text-[var(--color-soft-gold)] sm:text-3xl">
                5
              </span>
              <span className="mt-0.5 block text-[10.5px] font-semibold tracking-wider text-[var(--color-muted-beige)] uppercase">
                Menu Courses
              </span>
            </div>
            <div>
              <span className="block font-display text-2xl font-black text-[var(--color-soft-gold)] sm:text-3xl">
                Dum
              </span>
              <span className="mt-0.5 block text-[10.5px] font-semibold tracking-wider text-[var(--color-muted-beige)] uppercase">
                Clay-Pot Fire
              </span>
            </div>
          </div>
        </div>

        {/* Right Overlapping Editorial Photography Composition */}
        <div className="relative grid grid-cols-12 items-center gap-3 lg:col-span-7">
          <div className="exp-anim col-span-7 overflow-hidden rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] shadow-[0_24px_54px_rgba(24,13,10,0.65)]">
            <div className="relative aspect-[4/3] w-full overflow-hidden">
              <img
                src={biryaniLollipopComboImg}
                alt="Basmati Chicken Biryani Combo with Chicken Lollipops"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--color-dark-overlay)] via-transparent to-transparent" />
              <span className="absolute bottom-3 left-4 text-[10.5px] font-bold tracking-[0.22em] text-[var(--color-soft-gold)] uppercase">
                Basmati Biryani &amp; Lollipops
              </span>
            </div>
          </div>

          <div className="col-span-5 flex flex-col gap-3">
            <div className="exp-anim overflow-hidden rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] shadow-xl">
              <div className="aspect-[4/3] w-full overflow-hidden">
                <img
                  src={butterChickenNaanImg}
                  alt="Butter Chicken Gravy 500ml with Mini Naan"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
            </div>
            <div className="exp-anim overflow-hidden rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] shadow-xl">
              <div className="aspect-[4/3] w-full overflow-hidden">
                <img
                  src={tandooriComboImg}
                  alt="Tandoori Chicken with Egg Rice & Noodles"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
