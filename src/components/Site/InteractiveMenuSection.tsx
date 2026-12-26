import { useRef } from "react";
import { BookOpen, Plus } from "lucide-react";
import {
  BRAND_PLACEHOLDER,
  MENU_CATEGORIES,
  type Dish,
  type MenuCategory,
} from "../../data/menuData";
import { useSectionReveal } from "../../hooks/useSectionReveal";

interface InteractiveMenuSectionProps {
  categories?: MenuCategory[];
  onOpenMenuBook: () => void;
  onSelectDish: (dish: Dish, category: MenuCategory) => void;
  reducedMotion: boolean;
}

const PLINTH_IDS = [
  "basmati-chicken-biryani-combo",
  "tandoori-half-egg-rice-noodles-500g",
  "parotta-5-egg-thokku",
];

export function InteractiveMenuSection({
  categories = MENU_CATEGORIES,
  onOpenMenuBook,
  onSelectDish,
  reducedMotion,
}: InteractiveMenuSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  useSectionReveal(sectionRef, ".plinth-item", reducedMotion);

  const totalDishesCount = categories.reduce((sum, c) => sum + c.dishes.length, 0);

  const matchedPlinths = PLINTH_IDS.map((id) => {
    for (const cat of categories) {
      const found = cat.dishes.find((d) => d.id === id);
      if (found) return { dish: found, category: cat };
    }
    return null;
  }).filter((x): x is { dish: Dish; category: MenuCategory } => x !== null);

  const plinthDishes =
    matchedPlinths.length > 0
      ? matchedPlinths
      : categories
          .flatMap((cat) => cat.dishes.map((dish) => ({ dish, category: cat })))
          .slice(0, 3);

  return (
    <section
      id="interactive-menu"
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-gradient-to-b from-[var(--color-deep-espresso)] via-[var(--color-deep-espresso)] to-[var(--color-espresso)] px-5 pt-10 pb-10 text-[var(--color-warm-ivory)] sm:px-8 lg:px-14 lg:pt-12 lg:pb-12 xl:px-20"
    >
      <div className="relative z-10 grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Stepped 3D Stone Plinths ("Our Menu") */}
        <div className="lg:col-span-6">
          <div>
            <span className="text-[11px] font-bold tracking-[0.28em] text-[var(--color-antique-gold)] uppercase">
              Interactive Digital Edition
            </span>
            <h2 className="mt-1 font-display text-3xl font-black tracking-tight text-[var(--color-warm-ivory)] sm:text-4xl">
              Our Menu Book
            </h2>
          </div>

          <div className="mt-6 flex flex-col gap-5 sm:gap-6">
            {plinthDishes.map(({ dish, category }, idx) => {
              const offsetClass =
                idx === 0
                  ? "sm:ml-0"
                  : idx === 1
                  ? "sm:ml-[20%]"
                  : "sm:ml-[40%]";

              return (
                <div
                  key={dish.id}
                  className={`plinth-item flex items-center gap-5 ${offsetClass}`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectDish(dish, category)}
                    className="stone-plinth group relative w-[225px] cursor-pointer p-3 text-left transition-transform duration-300 hover:-translate-y-1.5 sm:w-[255px]"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-[var(--color-deep-espresso)]">
                      <img
                        src={dish.image}
                        alt={dish.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-108"
                      />
                    </div>
                    <div className="mt-2 flex items-baseline justify-between gap-2 px-0.5">
                      <span className="truncate font-display text-xs font-black text-[var(--color-espresso)] sm:text-sm">
                        {dish.name}
                      </span>
                      <span className="shrink-0 text-xs font-bold text-[var(--color-antique-gold)]">
                        {dish.currency}
                        {dish.price}
                      </span>
                    </div>
                  </button>

                  {idx === 1 && (
                    <button
                      type="button"
                      onClick={onOpenMenuBook}
                      aria-label="Open interactive menu book"
                      title="Open Interactive Menu Book"
                      className="hidden h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--color-antique-gold)] text-[var(--color-deep-espresso)] shadow-lg transition-all duration-300 hover:scale-115 hover:bg-[var(--color-soft-gold)] sm:inline-flex"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Direct Interactive 3D Menu Book Launch Composition */}
        <div className="flex flex-col items-center text-center lg:col-span-6 lg:items-start lg:text-left">
          <div
            onClick={onOpenMenuBook}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onOpenMenuBook();
              }
            }}
            className="plinth-item group w-full cursor-pointer rounded-3xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-7 text-[var(--color-warm-ivory)] shadow-[0_28px_60px_rgba(24,13,10,0.55)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--color-antique-gold)] sm:p-10"
          >
            <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
              <img
                src={BRAND_PLACEHOLDER.menuCardCover}
                alt="Singapore Mess Menu Card"
                className="aspect-[724/1024] w-32 shrink-0 rounded-xl border border-[var(--color-border-bronze)] object-cover shadow-[0_16px_32px_rgba(24,13,10,0.72)] transition-transform duration-500 group-hover:scale-105 sm:w-36"
              />
              <div>
                <span className="font-script text-2xl text-[var(--color-soft-gold)]">
                  {categories.length} Courses · {totalDishesCount} Dishes
                </span>
                <h3 className="mt-1 font-display text-2xl font-black tracking-wide text-[var(--color-warm-ivory)] sm:text-3xl">
                  FLIP THE MENU BOOK
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--color-muted-beige)] sm:text-sm">
                  Open the leather-bound cover, turn every parchment page with
                  realistic page-flipping physics, and tap any dish to reserve a
                  table or order online delivery.
                </p>
                <span className="mt-5 inline-flex items-center gap-2.5 rounded-full bg-[var(--color-antique-gold)] px-6 py-2.5 text-[11px] font-extrabold tracking-[0.2em] text-[var(--color-deep-espresso)] uppercase shadow-lg transition-colors group-hover:bg-[var(--color-soft-gold)]">
                  <BookOpen className="h-4 w-4 text-[var(--color-deep-espresso)]" />
                  EXPLORE MENU BOOK
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
