"use client";

import { useState } from "react";
import { BadgeCheck, Star } from "lucide-react";

export interface VoiceTestimonialItem {
  id?: string;
  name: string;
  handle: string;
  avatar?: string;
  verified?: boolean;
  dish?: string;
  rating?: number;
  text: string;
}

export interface VoiceTestimonialsProps {
  items: VoiceTestimonialItem[];
  columns?: 1 | 2 | 3;
  className?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function ReviewCard({ item }: { item: VoiceTestimonialItem }) {
  const [imgFailed, setImgFailed] = useState(false);
  const rating = item.rating ?? 5;

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5 shadow-[0_14px_34px_rgba(24,13,10,0.45)] transition-all duration-300 hover:border-[var(--color-antique-gold)] hover:shadow-[0_18px_40px_rgba(24,13,10,0.6)]">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {item.avatar && !imgFailed ? (
              <img
                src={item.avatar}
                alt={item.name}
                onError={() => setImgFailed(true)}
                className="h-10 w-10 shrink-0 rounded-full border border-[var(--color-antique-gold)] object-cover"
              />
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--color-antique-gold)] bg-[var(--color-deep-espresso)] font-display text-xs font-black text-[var(--color-soft-gold)]">
                {getInitials(item.name)}
              </div>
            )}

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate font-display text-sm font-black text-[var(--color-warm-ivory)]">
                  {item.name}
                </span>
                {item.verified && (
                  <BadgeCheck
                    className="h-4 w-4 shrink-0 text-[var(--color-soft-gold)]"
                    aria-label="Verified guest"
                  />
                )}
              </div>
              <p className="truncate text-[11px] font-medium text-[var(--color-muted-beige)]">
                {item.handle}
              </p>
            </div>
          </div>

          <div
            className="flex shrink-0 items-center gap-0.5 text-[var(--color-antique-gold)]"
            aria-label={`${rating} out of 5 stars`}
          >
            {Array.from({ length: 5 }).map((_, idx) => (
              <Star
                key={idx}
                className={`h-3 w-3 ${
                  idx < rating
                    ? "fill-[var(--color-antique-gold)] text-[var(--color-antique-gold)]"
                    : "text-[var(--color-border-bronze)]"
                }`}
              />
            ))}
          </div>
        </div>

        {item.dish && (
          <div className="mt-3">
            <span className="inline-block rounded-full border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-2.5 py-0.5 text-[9.5px] font-bold tracking-[0.14em] text-[var(--color-antique-gold)] uppercase">
              {item.dish}
            </span>
          </div>
        )}

        <p className="mt-3 text-sm leading-relaxed text-[var(--color-muted-beige)]">
          {item.text}
        </p>
      </div>
    </article>
  );
}

export function VoiceTestimonials({
  items,
  columns = 3,
  className = "",
}: VoiceTestimonialsProps) {
  const gridColsClass =
    columns === 1
      ? "grid-cols-1"
      : columns === 2
      ? "grid-cols-1 md:grid-cols-2"
      : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

  return (
    <div className={`grid w-full items-stretch gap-5 ${gridColsClass} ${className}`}>
      {items.map((item, idx) => (
        <ReviewCard key={item.id ?? `${item.handle}-${idx}`} item={item} />
      ))}
    </div>
  );
}
