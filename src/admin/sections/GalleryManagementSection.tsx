import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Edit3,
  Plus,
  Trash2,
  Upload,
  X,
  XCircle,
} from "lucide-react";
import {
  createAdminGalleryPhoto,
  deleteAdminGalleryPhoto,
  fetchAdminGallery,
  updateAdminGalleryPhoto,
  type ApiGalleryPhoto,
} from "@/services/api";

export function GalleryManagementSection({
  onGalleryUpdated,
}: {
  onGalleryUpdated: () => void;
}) {
  const [photos, setPhotos] = useState<ApiGalleryPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Add/Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ApiGalleryPhoto | null>(null);
  const [title, setTitle] = useState("");
  const [tag, setTag] = useState("Tamil Nadu Special");
  const [spanSize, setSpanSize] = useState<"featured" | "wide" | "standard">("standard");
  const [sortOrder, setSortOrder] = useState("10");
  const [isActive, setIsActive] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [confirmDelete, setConfirmDelete] = useState<ApiGalleryPhoto | null>(null);

  const loadGallery = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminGallery();
      setPhotos(res.photos);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load gallery photos");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  const openAdd = () => {
    setEditing(null);
    setTitle("");
    setTag("Tamil Nadu Special");
    setSpanSize("standard");
    setSortOrder(String(photos.length + 1));
    setIsActive(true);
    setImageFile(null);
    setImagePreview("");
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (photo: ApiGalleryPhoto) => {
    setEditing(photo);
    setTitle(photo.title);
    setTag(photo.tag);
    setSpanSize(photo.spanSize || "standard");
    setSortOrder(String(photo.sortOrder ?? 1));
    setIsActive(photo.isActive);
    setImageFile(null);
    setImagePreview(photo.image);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!title.trim()) {
      setFormError("Photo title is required.");
      return;
    }
    if (!editing && !imageFile) {
      setFormError("Please upload an image file.");
      return;
    }

    const fd = new FormData();
    fd.append("title", title.trim());
    fd.append("tag", tag.trim() || "Tamil Nadu Special");
    fd.append("spanSize", spanSize);
    fd.append("sortOrder", sortOrder || "10");
    fd.append("isActive", String(isActive));
    if (imageFile) {
      fd.append("image", imageFile);
    }

    setSaving(true);
    try {
      if (editing) {
        await updateAdminGalleryPhoto(editing._id, fd);
      } else {
        await createAdminGalleryPhoto(fd);
      }
      setModalOpen(false);
      await loadGallery();
      onGalleryUpdated();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save photo");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleVisible = async (photo: ApiGalleryPhoto) => {
    const fd = new FormData();
    fd.append("isActive", String(!photo.isActive));
    try {
      await updateAdminGalleryPhoto(photo._id, fd);
      await loadGallery();
      onGalleryUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update photo");
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await deleteAdminGalleryPhoto(confirmDelete._id);
      setConfirmDelete(null);
      await loadGallery();
      onGalleryUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete photo");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.24em] text-[var(--color-antique-gold)] uppercase">
            Live Customer Food Gallery Sync
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-black text-[var(--color-warm-ivory)]">
            Gallery Management
          </h2>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[var(--color-antique-gold)] px-4 py-2.5 text-xs font-extrabold tracking-wider text-[var(--color-deep-espresso)] uppercase shadow-lg hover:bg-[var(--color-soft-gold)]"
        >
          <Plus className="h-4 w-4" />
          Add New Photo
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/60 p-4 text-xs text-rose-200">
          {error}
        </div>
      )}

      {loading && photos.length === 0 ? (
        <p className="py-12 text-center text-sm text-[var(--color-muted-beige)]">
          Loading gallery photos…
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {photos.map((photo) => (
            <article
              key={photo._id}
              className={`flex flex-col justify-between overflow-hidden rounded-2xl border shadow-md transition ${
                photo.isActive
                  ? "border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)]"
                  : "border-rose-500/35 bg-[var(--color-deep-espresso)] opacity-75"
              }`}
            >
              <div>
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--color-deep-espresso)]">
                  <img
                    src={photo.image}
                    alt={photo.title}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-2.5 left-2.5 rounded-full border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)]/90 px-2.5 py-0.5 text-[9.5px] font-bold tracking-wider text-[var(--color-antique-gold)] uppercase">
                    {photo.spanSize} · #{photo.sortOrder}
                  </span>
                </div>

                <div className="p-4">
                  <span className="text-[10px] font-bold tracking-[0.2em] text-[var(--color-antique-gold)] uppercase">
                    {photo.tag}
                  </span>
                  <h3 className="mt-0.5 font-display text-base font-black text-[var(--color-warm-ivory)]">
                    {photo.title}
                  </h3>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-[var(--color-border-bronze)]/55 px-4 py-3">
                <button
                  type="button"
                  onClick={() => handleToggleVisible(photo)}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                    photo.isActive
                      ? "bg-emerald-950/70 text-emerald-300"
                      : "bg-rose-950/70 text-rose-300"
                  }`}
                >
                  {photo.isActive ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Visible
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3.5 w-3.5" />
                      Hidden
                    </>
                  )}
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(photo)}
                    aria-label={`Edit ${photo.title}`}
                    className="cursor-pointer rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-soft-gold)] hover:border-[var(--color-antique-gold)]"
                  >
                    <Edit3 className="inline h-3 w-3 mr-1" />
                    Change
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(photo)}
                    aria-label={`Delete ${photo.title}`}
                    className="cursor-pointer rounded-lg border border-rose-500/35 bg-rose-950/40 p-1.5 text-rose-300 hover:bg-rose-900/50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add / Edit Gallery Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--color-border-bronze)] pb-3">
              <h3 className="font-display text-lg font-black text-[var(--color-warm-ivory)]">
                {editing ? "Update Gallery Photo" : "Add New Gallery Photo"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="cursor-pointer text-[var(--color-muted-beige)] hover:text-[var(--color-warm-ivory)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                  Photo Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Madurai Kari Dosa Platter"
                  className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs text-[var(--color-warm-ivory)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                    Category Tag
                  </label>
                  <input
                    type="text"
                    required
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    placeholder="e.g. Biryani / Seafood"
                    className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs text-[var(--color-warm-ivory)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                    Tile Size
                  </label>
                  <select
                    value={spanSize}
                    onChange={(e) =>
                      setSpanSize(e.target.value as "featured" | "wide" | "standard")
                    }
                    className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs font-semibold text-[var(--color-warm-ivory)]"
                  >
                    <option value="standard">Standard Tile</option>
                    <option value="wide">Wide Tile</option>
                    <option value="featured">Featured Large Hero</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs text-[var(--color-warm-ivory)]"
                  />
                </div>
                <div className="flex items-end pb-1.5">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[var(--color-warm-ivory)]">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="accent-[var(--color-antique-gold)]"
                    />
                    Visible on Website
                  </label>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                  Photo Image {editing ? "(Optional to keep current)" : "(Required)"}
                </label>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] p-3 hover:border-[var(--color-antique-gold)]">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Gallery preview"
                      className="h-14 w-20 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-20 items-center justify-center rounded-lg bg-[var(--color-card-espresso)] text-[var(--color-antique-gold)]">
                      <Upload className="h-5 w-5" />
                    </div>
                  )}
                  <div className="text-xs text-[var(--color-muted-beige)]">
                    <p className="font-semibold text-[var(--color-warm-ivory)]">
                      {imageFile ? imageFile.name : "Upload JPG, PNG, or WebP"}
                    </p>
                    <p className="text-[10.5px]">Max size 5MB</p>
                  </div>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                      const f = e.target.files?.[0] || null;
                      setImageFile(f);
                      if (f) setImagePreview(URL.createObjectURL(f));
                    }}
                    className="hidden"
                  />
                </label>
              </div>

              {formError && (
                <div className="rounded-lg border border-rose-500/40 bg-rose-950/60 px-3 py-2 text-xs text-rose-200">
                  {formError}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="cursor-pointer rounded-lg border border-[var(--color-border-bronze)] px-4 py-2 text-xs font-semibold text-[var(--color-muted-beige)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="cursor-pointer rounded-lg bg-[var(--color-antique-gold)] px-5 py-2 text-xs font-bold text-[var(--color-deep-espresso)] hover:bg-[var(--color-soft-gold)] disabled:opacity-60"
                >
                  {saving ? "Saving..." : editing ? "Save Changes" : "Add Photo"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-6 shadow-2xl">
            <h3 className="font-display text-lg font-black text-[var(--color-warm-ivory)]">
              Remove &ldquo;{confirmDelete.title}&rdquo;?
            </h3>
            <p className="mt-2 text-xs text-[var(--color-muted-beige)]">
              This removes the photo permanently from the customer website gallery.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="cursor-pointer rounded-lg border border-[var(--color-border-bronze)] px-4 py-2 text-xs font-semibold text-[var(--color-muted-beige)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="cursor-pointer rounded-lg bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500"
              >
                Delete Photo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
