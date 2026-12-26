import React, { useRef } from "react";
import { ChevronRight } from "lucide-react";
import type { Dish } from "../../data/menuData";

interface FoodCardProps {
  dish: Dish;
  onSelect: (dish: Dish) => void;
  compact?: boolean;
  dense?: boolean;
}

export const FoodCard = React.memo(function FoodCard({
  dish,
  onSelect,
  compact = false,
  dense = false,
}: FoodCardProps) {
  const touchOriginRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  // Larger, clearly visible rectangular food photograph on every card
  const imgSizeClass = compact
    ? dense
      ? "h-[62px] w-[84px]"
      : "h-[74px] w-[100px]"
    : dense
    ? "h-[76px] w-[104px]"
    : "h-[92px] w-[124px]";

  return (
    <button
      type="button"
      onMouseDown={(e) => {
        if (!compact) e.stopPropagation();
      }}
      onMouseUp={(e) => {
        if (!compact) e.stopPropagation();
      }}
      onPointerDown={(e) => {
        if (!compact && e.pointerType === "mouse") {
          e.stopPropagation();
        } else {
          touchOriginRef.current = {
            x: e.clientX,
            y: e.clientY,
            moved: false,
          };
        }
      }}
      onPointerMove={(e) => {
        const origin = touchOriginRef.current;
        if (!origin) return;
        const dx = Math.abs(e.clientX - origin.x);
        const dy = Math.abs(e.clientY - origin.y);
        if (dx > 10 || dy > 10) {
          origin.moved = true;
        }
      }}
      onPointerUp={(e) => {
        if (!compact && e.pointerType === "mouse") e.stopPropagation();
      }}
      onTouchStart={(e) => {
        if (e.touches.length > 0) {
          touchOriginRef.current = {
            x: e.touches[0].clientX,
            y: e.touches[0].clientY,
            moved: false,
          };
        }
      }}
      onTouchMove={(e) => {
        const origin = touchOriginRef.current;
        if (!origin || e.touches.length === 0) return;
        const dx = Math.abs(e.touches[0].clientX - origin.x);
        const dy = Math.abs(e.touches[0].clientY - origin.y);
        if (dx > 10 || dy > 10) {
          origin.moved = true;
        }
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (touchOriginRef.current?.moved) {
          touchOriginRef.current = null;
          return;
        }
        touchOriginRef.current = null;
        onSelect(dish);
      }}
      className={`group flex w-full cursor-pointer items-center gap-3 rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] text-left shadow-[0_6px_18px_rgba(24,13,10,0.48)] transition-all duration-250 hover:-translate-y-0.5 hover:border-[var(--color-antique-gold)] hover:shadow-[0_10px_24px_rgba(24,13,10,0.68)] focus-visible:outline-2 focus-visible:outline-[var(--color-antique-gold)] [&>*]:pointer-events-none ${
        compact ? (dense ? "p-1.5" : "p-2") : dense ? "p-2" : "p-2.5"
      }`}
    >
      {/* Prominent Rectangular / Softly Rounded Dish Photograph */}
      <div
        className={`relative shrink-0 overflow-hidden rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] shadow-[0_4px_12px_rgba(24,13,10,0.55)] ${imgSizeClass}`}
      >
        <img
          src={dish.image}
          alt={dish.name}
          loading="eager"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-108"
        />
        <div
          className="absolute inset-0 rounded-lg ring-1 ring-inset ring-white/10"
          aria-hidden="true"
        />
      </div>

      {/* Dish Name, Description, Price & View Details */}
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <h3
            className={`truncate font-display font-black tracking-tight text-[var(--color-warm-ivory)] transition-colors group-hover:text-[var(--color-soft-gold)] ${
              compact
                ? dense
                  ? "text-[13px]"
                  : "text-[14.5px]"
                : dense
                ? "text-[15px]"
                : "text-[16.5px]"
            }`}
          >
            {dish.name}
          </h3>
          <span
            className={`shrink-0 font-display font-black text-[var(--color-soft-gold)] ${
              compact ? "text-[13.5px]" : "text-[15.5px]"
            }`}
          >
            {dish.currency}
            {dish.price}
          </span>
        </div>

        <p
          className={`mt-0.5 line-clamp-2 text-[var(--color-muted-beige)] ${
            compact
              ? dense
                ? "text-[10.5px] leading-[1.3]"
                : "text-[11.5px] leading-[1.35]"
              : dense
              ? "text-[11.5px] leading-[1.34]"
              : "text-[12.5px] leading-[1.4]"
          }`}
        >
          {dish.shortDescription}
        </p>

        <div className="mt-1.5 flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-nowrap items-center gap-1 overflow-hidden">
            {dish.dietary.slice(0, dense ? 1 : 2).map((tag) => (
              <span
                key={tag}
                className="shrink-0 whitespace-nowrap rounded-sm border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-1 py-[1px] text-[8px] font-semibold tracking-wide text-[var(--color-antique-gold)] uppercase"
              >
                {tag}
              </span>
            ))}
          </div>
          <span className="inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap text-[9px] font-bold tracking-[0.11em] text-[var(--color-antique-gold)] uppercase transition-all group-hover:translate-x-0.5 group-hover:text-[var(--color-soft-gold)]">
            View Details
            <ChevronRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    </button>
  );
});

FoodCard.displayName = "FoodCard";
