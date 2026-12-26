import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Edit3,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
  XCircle,
} from "lucide-react";
import {
  createAdminFood,
  deleteAdminFood,
  fetchAdminFoods,
  toggleAdminFoodAvailability,
  updateAdminFood,
  type ApiFood,
} from "@/services/api";

export function FoodManagementSection({
  onMenuUpdated,
}: {
  onMenuUpdated: () => void;
}) {
  const [foods, setFoods] = useState<ApiFood[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Add/Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFood, setEditingFood] = useState<ApiFood | null>(null);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Chicken");
  const [description, setDescription] = useState("");
  const [prepTime, setPrepTime] = useState("20 mins");
  const [isAvailable, setIsAvailable] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Delete Confirmation State
  const [confirmDelete, setConfirmDelete] = useState<ApiFood | null>(null);

  const loadFoods = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminFoods({
        category: categoryFilter,
        search: search.trim(),
      });
      setFoods(res.foods);
      setCategories(res.categories);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load menu items");
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, search]);

  useEffect(() => {
    loadFoods();
  }, [loadFoods]);

  const openAddModal = () => {
    setEditingFood(null);
    setName("");
    setPrice("");
    setCategory(categories[0] || "Chicken");
    setDescription("");
    setPrepTime("20 mins");
    setIsAvailable(true);
    setImageFile(null);
    setImagePreview("");
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (item: ApiFood) => {
    setEditingFood(item);
    setName(item.name);
    setPrice(String(item.price));
    setCategory(item.category);
    setDescription(item.shortDescription || "");
    setPrepTime(item.prepTime || "20 mins");
    setIsAvailable(item.isAvailable !== false);
    setImageFile(null);
    setImagePreview(item.image);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSaveFood = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim()) {
      setFormError("Food name is required.");
      return;
    }
    const numPrice = Number(price);
    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      setFormError("Enter a valid INR price greater than 0.");
      return;
    }
    if (!editingFood && !imageFile) {
      setFormError("Please upload a food image.");
      return;
    }

    const fd = new FormData();
    fd.append("name", name.trim());
    fd.append("price", String(numPrice));
    fd.append("category", category);
    fd.append("shortDescription", description.trim());
    fd.append("fullDescription", description.trim());
    fd.append("prepTime", prepTime.trim() || "20 mins");
    fd.append("isAvailable", String(isAvailable));
    if (imageFile) {
      fd.append("image", imageFile);
    }

    setSaving(true);
    try {
      if (editingFood?._id) {
        await updateAdminFood(editingFood._id, fd);
      } else {
        await createAdminFood(fd);
      }
      setModalOpen(false);
      await loadFoods();
      onMenuUpdated();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save dish");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAvailability = async (food: ApiFood) => {
    if (!food._id) return;
    try {
      await toggleAdminFoodAvailability(food._id);
      await loadFoods();
      onMenuUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update availability");
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete?._id) return;
    try {
      await deleteAdminFood(confirmDelete._id);
      setConfirmDelete(null);
      await loadFoods();
      onMenuUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete dish");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.24em] text-[var(--color-antique-gold)] uppercase">
            Live Customer Menu Sync
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-black text-[var(--color-warm-ivory)]">
            Food Management
          </h2>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[var(--color-antique-gold)] px-4 py-2.5 text-xs font-extrabold tracking-wider text-[var(--color-deep-espresso)] uppercase shadow-lg transition hover:bg-[var(--color-soft-gold)]"
        >
          <Plus className="h-4 w-4" />
          Add New Food
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--color-antique-gold)]" />
          <input
            type="text"
            placeholder="Search dish name or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] py-2 pr-3 pl-9 text-xs text-[var(--color-warm-ivory)] placeholder:text-[var(--color-muted-beige)]/50 focus:border-[var(--color-antique-gold)] focus:outline-none"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter foods by category"
          className="rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs font-semibold text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
        >
          <option value="All">All Categories ({foods.length})</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/60 p-4 text-xs text-rose-200">
          {error}
        </div>
      )}

      {/* Food Catalog Grid */}
      {loading && foods.length === 0 ? (
        <p className="py-12 text-center text-sm text-[var(--color-muted-beige)]">
          Loading menu catalog…
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {foods.map((item) => (
            <article
              key={item._id || item.id}
              className={`flex flex-col justify-between rounded-2xl border p-4 shadow-md transition ${
                item.isAvailable === false
                  ? "border-rose-500/35 bg-[var(--color-deep-espresso)]/85 opacity-75"
                  : "border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)]"
              }`}
            >
              <div className="flex gap-3.5">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-20 w-24 shrink-0 rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="truncate font-display text-base font-black text-[var(--color-warm-ivory)]">
                      {item.name}
                    </h3>
                    <span className="shrink-0 font-display text-sm font-black text-[var(--color-soft-gold)]">
                      ₹{item.price}
                    </span>
                  </div>
                  <span className="mt-1 inline-block rounded-full border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-2 py-0.5 text-[9.5px] font-bold tracking-wider text-[var(--color-antique-gold)] uppercase">
                    {item.category}
                  </span>
                  <p className="mt-1.5 line-clamp-2 text-[11.5px] text-[var(--color-muted-beige)]">
                    {item.shortDescription}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border-bronze)]/60 pt-3">
                <button
                  type="button"
                  onClick={() => handleToggleAvailability(item)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    item.isAvailable !== false
                      ? "bg-emerald-950/70 text-emerald-300 hover:bg-emerald-900/70"
                      : "bg-rose-950/70 text-rose-300 hover:bg-rose-900/70"
                  }`}
                >
                  {item.isAvailable !== false ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Available
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3.5 w-3.5" />
                      Disabled
                    </>
                  )}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-soft-gold)] hover:border-[var(--color-antique-gold)]"
                  >
                    <Edit3 className="h-3 w-3" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(item)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-950/40 px-2.5 py-1 text-[11px] font-semibold text-rose-300 hover:bg-rose-900/50"
                  >
                    <Trash2 className="h-3 w-3" />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add / Edit Food Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={editingFood ? "Edit Food" : "Add New Food"}
        >
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--color-border-bronze)] pb-3">
              <h3 className="font-display text-lg font-black text-[var(--color-warm-ivory)]">
                {editingFood ? `Edit ${editingFood.name}` : "Add New Tamil Nadu Dish"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-[var(--color-muted-beige)] hover:text-[var(--color-warm-ivory)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveFood} className="space-y-4">
              <div>
                <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                  Food Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Madurai Mutton Kari Dosa"
                  className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                    Price (INR ₹)
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="240"
                    className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs font-semibold text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                  Description (Optional)
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Rich spices, cooking style, and serving garnish..."
                  className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                    Prep Time
                  </label>
                  <input
                    type="text"
                    value={prepTime}
                    onChange={(e) => setPrepTime(e.target.value)}
                    className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
                  />
                </div>
                <div className="flex items-end pb-1.5">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[var(--color-warm-ivory)]">
                    <input
                      type="checkbox"
                      checked={isAvailable}
                      onChange={(e) => setIsAvailable(e.target.checked)}
                      className="accent-[var(--color-antique-gold)]"
                    />
                    Available on Customer Menu
                  </label>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                  Food Image {editingFood ? "(Leave empty to keep current)" : "(Required)"}
                </label>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] p-3 hover:border-[var(--color-antique-gold)]">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="h-14 w-16 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-16 items-center justify-center rounded-lg bg-[var(--color-card-espresso)] text-[var(--color-antique-gold)]">
                      <Upload className="h-5 w-5" />
                    </div>
                  )}
                  <div className="text-xs text-[var(--color-muted-beige)]">
                    <p className="font-semibold text-[var(--color-warm-ivory)]">
                      {imageFile ? imageFile.name : "Choose JPG, PNG, or WebP"}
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
                  {saving ? "Saving..." : editingFood ? "Update Dish" : "Save Food"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-6 shadow-2xl">
            <h3 className="font-display text-lg font-black text-[var(--color-warm-ivory)]">
              Delete {confirmDelete.name}?
            </h3>
            <p className="mt-2 text-xs text-[var(--color-muted-beige)]">
              This removes the dish from your customer menu. Past orders keep their saved price &amp; name snapshots.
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
                Delete Dish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
