import React from "react";
import { BRAND_PLACEHOLDER, MENU_CATEGORIES, type MenuCategory } from "../../data/menuData";

interface IndexPageProps {
  categories?: MenuCategory[];
  onSelectCategory: (categoryPageNumber: number) => void;
  compact?: boolean;
}

export const IndexPage = React.memo(
  React.forwardRef<HTMLDivElement, IndexPageProps>(
    ({ categories = MENU_CATEGORIES, onSelectCategory, compact = false }, ref) => {
      return (
        <div
          ref={ref}
          className="menu-page-sheet page-gutter-left"
        >
          <div
            className={`relative flex h-full min-h-0 w-full flex-col ${
              compact ? "px-4 py-4" : "px-6 py-5"
            }`}
          >
            {/* Top Crest Logo */}
          <div className="relative z-10 shrink-0 text-center">
          <div
            className={`mx-auto mb-1.5 overflow-hidden rounded-full drop-shadow-[0_6px_14px_rgba(0,0,0,0.65)] ${
              compact ? "h-10 w-10" : "h-14 w-14"
            }`}
          >
            <img
              src={BRAND_PLACEHOLDER.logo}
              alt="Singapore Mess — Home Taste logo"
              className="h-full w-full object-contain"
            />
          </div>
          <p className="text-[9px] font-semibold tracking-[0.24em] text-[var(--color-antique-gold)] uppercase">
            {BRAND_PLACEHOLDER.eyebrow}
          </p>
          <div className="mt-1.5 flex items-center justify-center gap-2">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[var(--color-border-bronze)]" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[var(--color-antique-gold)]" aria-hidden="true" />
            <div className="menu-cartouche rounded-full px-5 py-0.5">
              <h2
                className={`font-display font-black tracking-[0.06em] text-[var(--color-warm-ivory)] ${
                  compact ? "text-base" : "text-xl"
                }`}
              >
                MENU INDEX
              </h2>
            </div>
            <span className="h-1.5 w-1.5 rotate-45 bg-[var(--color-antique-gold)]" aria-hidden="true" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[var(--color-border-bronze)]" />
          </div>
        </div>

        {/* Clickable Categories Table of Contents */}
        <div
          className={`menu-food-scroll relative z-10 min-h-0 flex-1 overflow-y-auto overscroll-y-contain ${
            compact ? "my-1.5 space-y-1.5 pr-1" : "my-1.5 space-y-1.5"
          }`}
        >
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onMouseDown={(e) => e.stopPropagation()}
              onMouseUp={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onSelectCategory(cat.pageNumber);
              }}
              className={`group flex w-full cursor-pointer items-baseline justify-between rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] px-3 text-left transition-all hover:border-[var(--color-antique-gold)] [&>*]:pointer-events-none ${
                compact ? "py-1" : "py-1.5"
              }`}
            >
              <span className="flex items-baseline gap-2.5">
                <span className={`font-script font-bold text-[var(--color-antique-gold)] ${compact ? "text-base" : "text-lg"}`}>
                  0{cat.pageNumber}
                </span>
                <span
                  className={`font-display font-black text-[var(--color-warm-ivory)] transition-colors group-hover:text-[var(--color-soft-gold)] ${
                    compact ? "text-[13px]" : "text-[15px]"
                  }`}
                >
                  {cat.title}
                </span>
              </span>
              <span className="mx-2 hidden flex-1 border-b border-dotted border-[var(--color-border-bronze)] sm:block" />
              <span className="text-[10.5px] font-semibold tracking-wider text-[var(--color-muted-beige)] uppercase">
                Page {cat.pageNumber}
              </span>
            </button>
          ))}
        </div>

        {/* Bottom Tasting Note */}
        <div className="relative z-10 shrink-0 border-t border-[var(--color-border-bronze)] pt-2 text-center">
          <p className="text-[10px] leading-snug text-[var(--color-muted-beige)]">
            {compact
              ? "Tap any course above to jump directly, or swipe left / right to flip."
              : "Tap any course above to flip directly, drag page corners to browse, or select any dish for details."}
          </p>
          <p className="mt-0.5 font-script text-[15px] text-[var(--color-soft-gold)]">
            — Singapore Mess · Home Taste —
          </p>
        </div>
          </div>
      </div>
    );
  }
)
);

IndexPage.displayName = "IndexPage";
