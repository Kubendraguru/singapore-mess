import React, { useCallback } from "react";
import { BRAND_PLACEHOLDER, type Dish, type MenuCategory } from "../../data/menuData";
import { FoodCard } from "../FoodCard/FoodCard";

interface CategoryPageProps {
  category: MenuCategory;
  side: "left" | "right";
  onSelectDish: (dish: Dish, category: MenuCategory) => void;
  compact?: boolean;
}

export const CategoryPage = React.memo(
  React.forwardRef<HTMLDivElement, CategoryPageProps>(
    ({ category, side, onSelectDish, compact = false }, ref) => {
      const gutterClass =
        side === "left" ? "page-gutter-left" : "page-gutter-right";
      const isDense = category.dishes.length >= 4;
      const showCrestHeader = !compact && !isDense && side === "left";

      const handleSelectCard = useCallback(
        (dish: Dish) => onSelectDish(dish, category),
        [onSelectDish, category]
      );

      return (
        <div
          ref={ref}
          className={`menu-page-sheet ${gutterClass}`}
        >
          <div
            className={`relative flex h-full min-h-0 w-full flex-col ${
              compact
                ? isDense
                  ? "px-3.5 py-3"
                  : "px-4 py-3.5"
                : isDense
                ? "px-5 py-4"
                : "px-6 py-4"
            }`}
          >
        {/* Top atmospheric skyline & ember glow watermark */}
        <svg
          viewBox="0 0 460 110"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 w-full opacity-22"
        >
          <defs>
            <linearGradient id={`sky-${category.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#B58A4A" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#B58A4A" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0 98 H36 V74 H48 V98 H66 V58 H74 V46 H82 V58 H90 V98 H115 V66 H125 V98 H148 V38 H162 V98 H172 V38 H186 V98 H196 V38 H210 V98 M142 38 C162 28 196 28 218 38 L216 44 C196 35 162 35 144 44 Z M234 98 V62 H246 V98 H264 V48 H278 V98 H302 V68 H314 V98 M346 72 A26 26 0 1 1 345.9 72 Z M386 98 V56 H402 V98 H420 V72 H436 V98 H460"
            stroke={`url(#sky-${category.id})`}
            strokeWidth="1.2"
          />
        </svg>

        {/* Bottom-right skyline silhouette watermark on right pages */}
        {side === "right" && (
          <svg
            viewBox="0 0 200 60"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute right-4 bottom-8 h-12 w-40 opacity-20"
          >
            <path
              d="M10 56 V32 H20 V56 H34 V20 H44 V56 H52 V20 H62 V56 H70 V20 H80 V56 M28 20 C44 13 68 13 86 20 L84 24 C68 18 44 18 30 24 Z M105 56 V34 H116 V56 M148 36 A16 16 0 1 1 147.9 36 Z"
              stroke="#B58A4A"
              strokeWidth="1.2"
            />
          </svg>
        )}

        {/* Category Header */}
        <div className="relative z-10 shrink-0">
          <div className="flex items-center justify-between text-[9.5px] font-semibold tracking-[0.22em] text-[var(--color-antique-gold)] uppercase">
            <span>Course 0{category.pageNumber}</span>
            <span>Tap Dish for Details</span>
          </div>

          {showCrestHeader && (
            <div className="mt-1 flex flex-col items-center text-center">
              <img
                src={BRAND_PLACEHOLDER.logo}
                alt="Singapore Mess crest"
                className="h-9 w-9 rounded-full object-contain drop-shadow-[0_2px_10px_rgba(24,13,10,0.8)]"
              />
              <p className="mt-0.5 font-display text-[13px] font-black tracking-[0.14em] text-[var(--color-soft-gold)] uppercase">
                SINGAPORE MESS
              </p>
              <p className="text-[7.5px] font-semibold tracking-[0.24em] text-[var(--color-muted-beige)] uppercase">
                AUTHENTIC TAMIL NADU NON-VEG CUISINE
              </p>
            </div>
          )}

          {/* Ornamental Gold Cartouche Banner */}
          <div className={`${showCrestHeader ? "mt-1.5" : "mt-2"} flex flex-col items-center text-center`}>
            <div className="flex w-full items-center justify-center gap-2">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[var(--color-border-bronze)]" />
              <span className="h-1.5 w-1.5 rotate-45 bg-[var(--color-antique-gold)]" aria-hidden="true" />
              <div className="menu-cartouche rounded-full px-5 py-1">
                <h2
                  className={`font-display font-black tracking-[0.03em] text-[var(--color-warm-ivory)] ${
                    compact
                      ? isDense
                        ? "text-[16px]"
                        : "text-[18px]"
                      : isDense
                      ? "text-[20px] leading-tight"
                      : "text-[22px] leading-tight"
                  }`}
                >
                  {category.title}
                </h2>
              </div>
              <span className="h-1.5 w-1.5 rotate-45 bg-[var(--color-antique-gold)]" aria-hidden="true" />
              <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[var(--color-border-bronze)]" />
            </div>

            <p
              className={`mt-1 font-script text-[var(--color-soft-gold)] ${
                compact
                  ? isDense
                    ? "text-xs"
                    : "text-sm"
                  : isDense
                  ? "text-[15px]"
                  : "text-[17px]"
              }`}
            >
              {category.subtitle}
            </p>
          </div>
        </div>

        {/* Independently Scrollable Dish List */}
        <div
          data-scrollable="menu-foods"
          className={`menu-food-scroll relative z-10 min-h-0 flex-1 overflow-y-auto overscroll-y-contain ${
            compact ? "my-1.5 pr-1" : "my-1 pr-0.5"
          }`}
        >
          <div
            className={`flex flex-col ${
              compact
                ? isDense
                  ? "gap-2 pb-2"
                  : "gap-2.5 pb-2"
                : isDense
                ? "min-h-full justify-center gap-2"
                : "min-h-full justify-center gap-3.5"
            }`}
          >
            {category.dishes.map((dish) => (
              <FoodCard
                key={dish.id}
                dish={dish}
                compact={compact}
                dense={isDense}
                onSelect={handleSelectCard}
              />
            ))}
          </div>
        </div>

        {/* Page Footer */}
        <div className="relative z-10 shrink-0 flex items-center justify-between border-t border-[var(--color-border-bronze)] pt-1.5 text-[9.5px] font-semibold tracking-[0.18em] text-[var(--color-muted-beige)] uppercase">
          <span>Page 0{category.pageNumber}</span>
          <span className="font-script text-[15px] tracking-normal text-[var(--color-soft-gold)] normal-case">
            {side === "left" ? "Good Food... Good Mood..." : "— Singapore Mess —"}
          </span>
        </div>
          </div>
      </div>
    );
  }
)
);

CategoryPage.displayName = "CategoryPage";
