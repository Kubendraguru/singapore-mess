import { useRef } from "react";
import { BookOpen, ArrowUpRight } from "lucide-react";
import { MENU_CATEGORIES, type Dish, type MenuCategory } from "../../data/menuData";
import { useSectionReveal } from "../../hooks/useSectionReveal";

const SIGNATURE_IDS = [
  "basmati-chicken-biryani-combo",
  "tandoori-half-egg-rice-noodles-500g",
  "malai-kebab-5-pcs",
  "chicken-fried-rice-lollipop-3-pcs",
  "butter-chicken-gravy-500ml-mini-naan",
  "parotta-5-egg-thokku",
];

interface SignatureDishesSectionProps {
  categories?: MenuCategory[];
  onOpenMenuBook: () => void;
  onSelectSignatureDish: (dish: Dish, category: MenuCategory) => void;
  reducedMotion: boolean;
}

export function SignatureDishesSection({
  categories = MENU_CATEGORIES,
  onOpenMenuBook,
  onSelectSignatureDish,
  reducedMotion,
}: SignatureDishesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  useSectionReveal(sectionRef, ".sig-tile", reducedMotion);

  const matched = SIGNATURE_IDS.map((id) => {
    for (const cat of categories) {
      const found = cat.dishes.find((d) => d.id === id);
      if (found) return { dish: found, category: cat };
    }
    return null;
  }).filter((x): x is { dish: Dish; category: MenuCategory } => x !== null);

  const signatureEntries =
    matched.length > 0
      ? matched
      : categories
          .flatMap((cat) => cat.dishes.map((dish) => ({ dish, category: cat })))
          .slice(0, 6);

  return (
    <section
      id="signatures"
      ref={sectionRef}
      className="relative w-full bg-gradient-to-b from-[var(--color-espresso)] via-[var(--color-deep-espresso)] to-[var(--color-espresso)] px-5 py-8 text-[var(--color-warm-ivory)] sm:px-8 lg:px-14 lg:py-10 xl:px-20"
    >
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-[var(--color-border-bronze)]" />
            <span className="text-[11px] font-bold tracking-[0.3em] text-[var(--color-antique-gold)] uppercase">
              Chef&apos;s Spotlight
            </span>
          </div>
          <h2 className="mt-2 font-display text-3xl font-black tracking-tight text-[var(--color-warm-ivory)] sm:text-5xl">
            Signature Dishes
          </h2>
        </div>

        <button
          type="button"
          onClick={onOpenMenuBook}
          className="inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-[var(--color-antique-gold)] px-6 py-2.5 text-[11px] font-bold tracking-[0.2em] text-[var(--color-deep-espresso)] uppercase shadow-md transition-colors hover:bg-[var(--color-soft-gold)]"
        >
          <BookOpen className="h-4 w-4 text-[var(--color-deep-espresso)]" />
          VIEW FULL MENU
        </button>
      </div>

      {/* Continuous Seamless Editorial Grid (6 Signature Dishes) */}
      <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {signatureEntries.map(({ dish, category }) => (
          <article
            key={dish.id}
            onClick={() => onSelectSignatureDish(dish, category)}
            className="sig-tile group relative aspect-[4/3] cursor-pointer overflow-hidden rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] shadow-[0_18px_40px_rgba(24,13,10,0.55)] transition-colors duration-300 hover:border-[var(--color-antique-gold)]"
          >
            <img
              src={dish.image}
              alt={dish.name}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[rgba(24,13,10,0.92)] via-[var(--color-dark-overlay)]/35 to-transparent"
              aria-hidden="true"
            />

            <div className="absolute top-3.5 right-3.5 left-3.5 flex items-center justify-between">
              <span className="rounded-full border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)]/85 px-3 py-1 text-[9.5px] font-bold tracking-[0.2em] text-[var(--color-antique-gold)] uppercase backdrop-blur-sm">
                {category.title}
              </span>
              <span className="rounded-full border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)]/88 px-3 py-1 font-display text-sm font-black text-[var(--color-soft-gold)] backdrop-blur-sm">
                {dish.currency}
                {dish.price}
              </span>
            </div>

            <div className="absolute inset-x-0 bottom-0 p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl font-black tracking-tight text-[var(--color-warm-ivory)] transition-colors group-hover:text-[var(--color-soft-gold)] sm:text-2xl">
                  {dish.name}
                </h3>
                <ArrowUpRight className="h-5 w-5 shrink-0 text-[var(--color-antique-gold)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--color-soft-gold)]" />
              </div>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--color-muted-beige)] sm:text-sm">
                {dish.shortDescription}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
