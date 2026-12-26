"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, MessageSquareHeart, Star } from "lucide-react";
import { VoiceTestimonials, type VoiceTestimonialItem } from "@/components/ui/voice-testimonials";
import { MENU_CATEGORIES, type Dish } from "@/data/menuData";
import { fetchPublicReviews, submitPublicReview } from "@/services/api";

const FALLBACK_ITEMS: VoiceTestimonialItem[] = [
  {
    id: "seed-1",
    name: "Karthik Sundaram",
    handle: "@karthik_foodie",
    verified: true,
    dish: "Chicken Biryani",
    rating: 5,
    text: "Fragrant seeraga samba, tender spices, and that smoky handi aroma — genuinely tastes like home.",
  },
  {
    id: "seed-2",
    name: "Priya Nair",
    handle: "@priyadines",
    verified: true,
    dish: "Mutton Chukka",
    rating: 5,
    text: "The Madurai-style pepper mutton roast and crisp curry leaf tadka stole our entire evening.",
  },
  {
    id: "seed-3",
    name: "Daniel Tan",
    handle: "@daniel_sg",
    verified: true,
    dish: "Vanjaram Fish Fry",
    rating: 5,
    text: "Crisp chilli-pepper crust outside, flaky coastal kingfish inside. Easily our go-to supper spot!",
  },
];

export function Testimonials({ foods }: { foods?: Dish[] }) {
  const [items, setItems] = useState<VoiceTestimonialItem[]>(FALLBACK_ITEMS);
  const [averageRating, setAverageRating] = useState<number>(5.0);
  const [totalCount, setTotalCount] = useState<number>(FALLBACK_ITEMS.length);

  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [dish, setDish] = useState("Chicken Biryani");
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitNotice, setSubmitNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const dishOptions = useMemo(() => {
    const sourceDishes =
      foods && foods.length > 0
        ? foods
        : MENU_CATEGORIES.flatMap((c) => c.dishes);
    const uniqueNames = Array.from(new Set(sourceDishes.map((d) => d.name)));
    return ["Overall Dining Experience", ...uniqueNames];
  }, [foods]);

  useEffect(() => {
    let cancelled = false;
    fetchPublicReviews()
      .then((res) => {
        if (cancelled) return;
        if (Array.isArray(res.reviews)) {
          setItems(
            res.reviews.map((r) => ({
              id: r.id || r._id,
              name: r.name,
              handle: r.handle,
              dish: r.dish,
              rating: r.rating,
              text: r.text || r.message || "",
              verified: r.verified ?? true,
            }))
          );
          setAverageRating(res.averageRating || 0);
          setTotalCount(res.totalCount ?? res.reviews.length);
        }
      })
      .catch(() => {
        // Keep graceful fallback reviews if API is unreachable
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitNotice(null);
    const cleanName = name.trim();
    const cleanText = reviewText.trim();
    if (!cleanName || !cleanText) return;

    setSubmitting(true);
    try {
      const res = await submitPublicReview({
        name: cleanName,
        handle: handle.trim(),
        dish,
        rating,
        message: cleanText,
      });
      setName("");
      setHandle("");
      setReviewText("");
      setRating(5);
      setSubmitNotice(
        res.message || "Thank you! Your review has been submitted and awaits admin approval."
      );
      setTimeout(() => setSubmitNotice(null), 5500);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not submit review right now.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="reviews" className="w-full">
      {/* Section Heading */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-[var(--color-antique-gold)]">
            <MessageSquareHeart className="h-4 w-4" />
            <span className="text-[10.5px] font-bold tracking-[0.26em] uppercase">
              Guest Stories &amp; Feedback
            </span>
          </div>
          <h3 className="mt-1 font-display text-2xl font-black text-[var(--color-warm-ivory)] sm:text-3xl">
            Customer Reviews
          </h3>
          <p className="mt-1 text-xs text-[var(--color-muted-beige)] sm:text-sm">
            Share your favourite Singapore Mess dish — verified &amp; approved reviews appear publicly below.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {totalCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] px-3 py-1 text-xs font-bold text-[var(--color-soft-gold)]">
              <Star className="h-3.5 w-3.5 fill-[var(--color-antique-gold)] text-[var(--color-antique-gold)]" />
              {averageRating.toFixed(1)} Avg
            </span>
          )}
          <span className="text-[11px] font-semibold tracking-[0.18em] text-[var(--color-soft-gold)] uppercase">
            {totalCount} Approved Reviews
          </span>
        </div>
      </div>

      {/* Interactive Written Customer Review Form */}
      <form
        onSubmit={handleSubmit}
        className="mb-8 rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5 shadow-2xl sm:p-6"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-3">
            <label
              htmlFor="review-name"
              className="mb-1 block text-[10px] font-bold tracking-wider text-[var(--color-antique-gold)] uppercase"
            >
              Your Name
            </label>
            <input
              id="review-name"
              type="text"
              required
              placeholder="e.g. Mira Okafor"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs font-medium text-[var(--color-warm-ivory)] placeholder:text-[var(--color-muted-beige)]/65 focus:border-[var(--color-antique-gold)] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="review-handle"
              className="mb-1 block text-[10px] font-bold tracking-wider text-[var(--color-antique-gold)] uppercase"
            >
              Handle (Optional)
            </label>
            <input
              id="review-handle"
              type="text"
              placeholder="e.g. @miradines"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs font-medium text-[var(--color-warm-ivory)] placeholder:text-[var(--color-muted-beige)]/65 focus:border-[var(--color-antique-gold)] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="review-dish"
              className="mb-1 block text-[10px] font-bold tracking-wider text-[var(--color-antique-gold)] uppercase"
            >
              Dish Ordered
            </label>
            <select
              id="review-dish"
              value={dish}
              onChange={(e) => setDish(e.target.value)}
              className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs font-semibold text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
            >
              {dishOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <span className="mb-1 block text-[10px] font-bold tracking-wider text-[var(--color-antique-gold)] uppercase">
              Rating
            </span>
            <div className="flex h-[34px] items-center gap-1.5 rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3">
              {[1, 2, 3, 4, 5].map((starValue) => (
                <button
                  key={starValue}
                  type="button"
                  onClick={() => setRating(starValue)}
                  aria-label={`Rate ${starValue} star${starValue > 1 ? "s" : ""}`}
                  className="cursor-pointer transition-transform hover:scale-115"
                >
                  <Star
                    className={`h-4 w-4 ${
                      starValue <= rating
                        ? "fill-[var(--color-antique-gold)] text-[var(--color-antique-gold)]"
                        : "text-[var(--color-border-bronze)]"
                    }`}
                  />
                </button>
              ))}
              <span className="ml-auto text-[11px] font-bold text-[var(--color-soft-gold)]">
                {rating}.0
              </span>
            </div>
          </div>

          <div className="md:col-span-9">
            <label
              htmlFor="review-text"
              className="mb-1 block text-[10px] font-bold tracking-wider text-[var(--color-antique-gold)] uppercase"
            >
              Your Review
            </label>
            <textarea
              id="review-text"
              rows={2}
              required
              placeholder="Tell guests what you loved about the spice, aroma, or experience..."
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              className="w-full resize-none rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs leading-relaxed text-[var(--color-warm-ivory)] placeholder:text-[var(--color-muted-beige)]/65 focus:border-[var(--color-antique-gold)] focus:outline-none"
            />
          </div>

          <div className="flex items-end md:col-span-3">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-[54px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[var(--color-antique-gold)] px-5 text-[10.5px] font-extrabold tracking-[0.16em] text-[var(--color-deep-espresso)] uppercase shadow-lg transition-colors hover:bg-[var(--color-soft-gold)] disabled:opacity-60"
            >
              {submitNotice ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Submitted
                </>
              ) : submitting ? (
                "Submitting..."
              ) : (
                "Post Customer Review"
              )}
            </button>
          </div>
        </div>

        {submitNotice && (
          <p className="mt-3 text-xs font-medium text-[var(--color-soft-gold)]" role="status">
            {submitNotice}
          </p>
        )}
        {errorMsg && (
          <p className="mt-3 text-xs font-medium text-red-300" role="alert">
            {errorMsg}
          </p>
        )}
      </form>

      {/* 3-Column Written Approved Testimonials Grid */}
      <VoiceTestimonials items={items} columns={3} />
    </div>
  );
}
