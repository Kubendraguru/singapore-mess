import { Review } from "../models/Review.js";
import { getISTDateKey } from "../utils/timezone.js";

export async function getPublicReviews(_req, res, next) {
  try {
    const approved = await Review.find({ status: "approved" })
      .sort({ submittedAt: -1, createdAt: -1 })
      .lean();

    const totalCount = approved.length;
    const avg =
      totalCount > 0
        ? Math.round(
            (approved.reduce((sum, r) => sum + Number(r.rating || 5), 0) / totalCount) * 10
          ) / 10
        : 0;

    return res.json({
      reviews: approved.map((r) => ({
        id: String(r._id),
        name: r.name,
        handle: r.handle,
        dish: r.dish,
        rating: r.rating,
        text: r.message,
        verified: r.verified,
        submittedAt: r.submittedAt,
        istDate: r.istDate,
      })),
      averageRating: avg,
      totalCount,
    });
  } catch (err) {
    return next(err);
  }
}

export async function submitPublicReview(req, res, next) {
  try {
    const name = String(req.body?.name || "").trim();
    const rawHandle = String(req.body?.handle || "").trim();
    const dish = String(req.body?.dish || "Overall Dining Experience").trim();
    const rating = Math.min(5, Math.max(1, Math.round(Number(req.body?.rating) || 5)));
    const message = String(req.body?.message || req.body?.text || "").trim();

    if (!name || !message) {
      return res.status(400).json({ message: "Name and review message are required" });
    }

    const handle = rawHandle
      ? rawHandle.startsWith("@")
        ? rawHandle
        : `@${rawHandle}`
      : `@${name.toLowerCase().replace(/[^a-z0-9]+/g, "") || "guest"}`;

    const created = await Review.create({
      name,
      handle,
      dish,
      rating,
      message,
      status: "pending", // Admin moderation approves before showing publicly
      verified: true,
      submittedAt: new Date(),
      istDate: getISTDateKey(),
    });

    return res.status(201).json({
      message: "Thank you! Your review has been submitted and awaits approval.",
      review: {
        id: String(created._id),
        status: created.status,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminReviews(req, res, next) {
  try {
    const { status } = req.query;
    const filter = status && status !== "all" ? { status: String(status) } : {};

    const [reviews, allDocs] = await Promise.all([
      Review.find(filter).sort({ submittedAt: -1, createdAt: -1 }).lean(),
      Review.find({}).select("status rating").lean(),
    ]);

    const approvedDocs = allDocs.filter((r) => r.status === "approved");
    const avg =
      approvedDocs.length > 0
        ? Math.round(
            (approvedDocs.reduce((s, r) => s + Number(r.rating || 5), 0) /
              approvedDocs.length) *
              10
          ) / 10
        : 0;

    return res.json({
      reviews,
      stats: {
        total: allDocs.length,
        approved: approvedDocs.length,
        pending: allDocs.filter((r) => r.status === "pending").length,
        hidden: allDocs.filter((r) => r.status === "hidden").length,
        averageRating: avg,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function moderateReview(req, res, next) {
  try {
    const status = String(req.body?.status || "").trim();
    if (!["approved", "hidden", "pending"].includes(status)) {
      return res.status(400).json({ message: "Status must be approved, hidden, or pending" });
    }

    const updated = await Review.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).lean();
    if (!updated) return res.status(404).json({ message: "Review not found" });

    return res.json({ review: updated });
  } catch (err) {
    return next(err);
  }
}

export async function deleteReview(req, res, next) {
  try {
    const deleted = await Review.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Review not found" });
    return res.json({ message: "Review deleted", id: String(deleted._id) });
  } catch (err) {
    return next(err);
  }
}
