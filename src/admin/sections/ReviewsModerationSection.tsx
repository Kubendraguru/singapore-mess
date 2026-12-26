import { useCallback, useEffect, useState } from "react";
import { Check, EyeOff, Star, Trash2 } from "lucide-react";
import {
  deleteAdminReview,
  fetchAdminReviews,
  moderateAdminReview,
  type ApiReview,
} from "@/services/api";

export function ReviewsModerationSection({
  onReviewsUpdated,
}: {
  onReviewsUpdated?: () => void;
}) {
  const [reviews, setReviews] = useState<ApiReview[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [stats, setStats] = useState({
    total: 0,
    approved: 0,
    pending: 0,
    hidden: 0,
    averageRating: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminReviews(statusFilter);
      setReviews(res.reviews);
      setStats(res.stats);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load reviews");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleModerate = async (
    id: string,
    status: "approved" | "hidden" | "pending"
  ) => {
    try {
      await moderateAdminReview(id, status);
      await load();
      onReviewsUpdated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to moderate review");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteAdminReview(id);
      await load();
      onReviewsUpdated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete review");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-[0.24em] text-[var(--color-antique-gold)] uppercase">
          Moderation Queue (Only Approved Appear Publicly)
        </p>
        <h2 className="mt-0.5 font-display text-2xl font-black text-[var(--color-warm-ivory)]">
          Customer Reviews Moderation
        </h2>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
          <span className="text-[10px] font-bold text-[var(--color-antique-gold)] uppercase">
            Average Rating
          </span>
          <p className="mt-1 flex items-center gap-1.5 font-display text-2xl font-black text-[var(--color-soft-gold)]">
            <Star className="h-5 w-5 fill-[var(--color-antique-gold)] text-[var(--color-antique-gold)]" />
            {stats.averageRating.toFixed(1)}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
          <span className="text-[10px] font-bold text-[var(--color-antique-gold)] uppercase">
            Total Reviews
          </span>
          <p className="mt-1 font-display text-2xl font-black text-[var(--color-warm-ivory)]">
            {stats.total}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
          <span className="text-[10px] font-bold text-emerald-300 uppercase">
            Approved
          </span>
          <p className="mt-1 font-display text-2xl font-black text-emerald-300">
            {stats.approved}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
          <span className="text-[10px] font-bold text-amber-300 uppercase">
            Pending Approval
          </span>
          <p className="mt-1 font-display text-2xl font-black text-amber-300">
            {stats.pending}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
          <span className="text-[10px] font-bold text-[var(--color-muted-beige)] uppercase">
            Hidden
          </span>
          <p className="mt-1 font-display text-2xl font-black text-[var(--color-muted-beige)]">
            {stats.hidden}
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="inline-flex rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] p-1">
        {(["all", "pending", "approved", "hidden"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-bold capitalize transition ${
              statusFilter === tab
                ? "bg-[var(--color-antique-gold)] text-[var(--color-deep-espresso)]"
                : "text-[var(--color-muted-beige)] hover:text-[var(--color-warm-ivory)]"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/60 p-4 text-xs text-rose-200">
          {error}
        </div>
      )}

      {loading && reviews.length === 0 ? (
        <p className="py-10 text-center text-xs text-[var(--color-muted-beige)]">
          Loading customer reviews…
        </p>
      ) : reviews.length === 0 ? (
        <p className="py-10 text-center text-xs text-[var(--color-muted-beige)]">
          No customer reviews in this filter.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reviews.map((rev) => {
            const id = String(rev._id || rev.id);
            const st = rev.status || "pending";
            return (
              <article
                key={id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5 shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-base font-black text-[var(--color-warm-ivory)]">
                        {rev.name}
                      </h3>
                      <p className="text-[11px] text-[var(--color-muted-beige)]">
                        {rev.handle} · {rev.dish || "Dining Experience"} · {rev.istDate}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        st === "approved"
                          ? "bg-emerald-950/75 text-emerald-300"
                          : st === "pending"
                          ? "bg-amber-950/75 text-amber-300"
                          : "bg-stone-800 text-stone-300"
                      }`}
                    >
                      {st}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center gap-0.5 text-[var(--color-antique-gold)]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < rev.rating
                            ? "fill-[var(--color-antique-gold)] text-[var(--color-antique-gold)]"
                            : "text-[var(--color-border-bronze)]"
                        }`}
                      />
                    ))}
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-[var(--color-warm-ivory)]/90">
                    {rev.message || rev.text}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--color-border-bronze)]/55 pt-3">
                  {st !== "approved" && (
                    <button
                      type="button"
                      onClick={() => handleModerate(id, "approved")}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-700/80 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-600"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Approve
                    </button>
                  )}
                  {st !== "hidden" && (
                    <button
                      type="button"
                      onClick={() => handleModerate(id, "hidden")}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-1.5 text-[11px] font-semibold text-[var(--color-muted-beige)] hover:text-[var(--color-warm-ivory)]"
                    >
                      <EyeOff className="h-3.5 w-3.5" />
                      Hide
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(id)}
                    className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-950/40 px-3 py-1.5 text-[11px] font-semibold text-rose-300 hover:bg-rose-900/50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
