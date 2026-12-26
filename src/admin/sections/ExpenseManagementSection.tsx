import { useCallback, useEffect, useState } from "react";
import { Edit3, Flame, Plus, Search, Trash2, X } from "lucide-react";
import {
  createAdminExpense,
  deleteAdminExpense,
  fetchAdminExpenses,
  updateAdminExpense,
  type ApiExpense,
  type ExpensePreset,
} from "@/services/api";

function getTodayIST() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function ExpenseManagementSection() {
  const [expenses, setExpenses] = useState<ApiExpense[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [presets, setPresets] = useState<ExpensePreset[]>([]);
  const [presetGroup, setPresetGroup] = useState<string>("All");
  const [summary, setSummary] = useState({
    filteredTotal: 0,
    todayTotal: 0,
    weekTotal: 0,
    monthTotal: 0,
  });

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ApiExpense | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Vegetables and groceries");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(getTodayIST());
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState<ApiExpense | null>(null);

  const loadExpenses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminExpenses({
        category: categoryFilter,
        date: dateFilter || undefined,
        search: search.trim() || undefined,
      });
      setExpenses(res.expenses);
      setCategories(res.categories);
      if (Array.isArray(res.presets)) setPresets(res.presets);
      setSummary(res.summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load expenses");
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, dateFilter, search]);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  const openAdd = (preset?: ExpensePreset) => {
    setEditing(null);
    setName(preset ? preset.name : "");
    setCategory(preset ? preset.category : categories[0] || "Vegetables and groceries");
    setAmount(preset ? String(preset.suggestedAmount) : "");
    setDate(getTodayIST());
    setDescription(preset ? preset.description : "");
    setModalOpen(true);
  };

  const openEdit = (item: ApiExpense) => {
    setEditing(item);
    setName(item.name);
    setCategory(item.category);
    setAmount(String(item.amount));
    setDate(item.istDate);
    setDescription(item.description || "");
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!name.trim() || !Number.isFinite(num) || num < 0) return;

    setSaving(true);
    setError(null);
    try {
      if (editing) {
        await updateAdminExpense(editing._id, {
          name: name.trim(),
          category,
          amount: num,
          date,
          description: description.trim(),
        });
      } else {
        await createAdminExpense({
          name: name.trim(),
          category,
          amount: num,
          date,
          description: description.trim(),
        });
      }
      setModalOpen(false);
      await loadExpenses();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save expense");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await deleteAdminExpense(confirmDelete._id);
      setConfirmDelete(null);
      await loadExpenses();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete expense");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.24em] text-[var(--color-antique-gold)] uppercase">
            Operating Costs &amp; P&amp;L Deductions
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-black text-[var(--color-warm-ivory)]">
            Expense Management
          </h2>
        </div>

        <button
          type="button"
          onClick={() => openAdd()}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[var(--color-antique-gold)] px-4 py-2.5 text-xs font-extrabold tracking-wider text-[var(--color-deep-espresso)] uppercase shadow-lg hover:bg-[var(--color-soft-gold)]"
        >
          <Plus className="h-4 w-4" />
          Add Custom Expense
        </button>
      </div>

      {/* Inbuilt Tamil Nadu Hotel Common Expense Presets */}
      {presets.length > 0 && (
        <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4 shadow-md">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-[var(--color-antique-gold)]" />
              <h3 className="font-display text-sm font-black text-[var(--color-warm-ivory)]">
                Inbuilt Tamil Nadu Hotel Expense Presets
              </h3>
              <span className="text-[11px] text-[var(--color-muted-beige)]">
                (Tap any item to pre-fill &amp; adjust today&apos;s bill)
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {["All", ...Array.from(new Set(presets.map((p) => p.group)))].map((grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setPresetGroup(grp)}
                  className={`cursor-pointer rounded-full px-2.5 py-1 text-[10px] font-bold transition ${
                    presetGroup === grp
                      ? "bg-[var(--color-antique-gold)] text-[var(--color-deep-espresso)]"
                      : "border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] text-[var(--color-muted-beige)] hover:text-[var(--color-warm-ivory)]"
                  }`}
                >
                  {grp}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {presets
              .filter((p) => presetGroup === "All" || p.group === presetGroup)
              .map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => openAdd(preset)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-1.5 text-left text-[11px] transition hover:border-[var(--color-antique-gold)]"
                >
                  <Plus className="h-3 w-3 shrink-0 text-[var(--color-antique-gold)]" />
                  <span className="font-semibold text-[var(--color-warm-ivory)]">
                    {preset.name}
                  </span>
                  <span className="font-bold text-[var(--color-soft-gold)]">
                    ₹{preset.suggestedAmount.toLocaleString("en-IN")}
                  </span>
                </button>
              ))}
          </div>
        </div>
      )}

      {/* Day / Week / Month Expense Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
          <span className="text-[10.5px] font-bold tracking-wider text-[#e8a384] uppercase">
            Today&apos;s Expenses
          </span>
          <p className="mt-1 font-display text-2xl font-black text-[var(--color-warm-ivory)]">
            ₹{summary.todayTotal.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
          <span className="text-[10.5px] font-bold tracking-wider text-[#e8a384] uppercase">
            Weekly Expenses
          </span>
          <p className="mt-1 font-display text-2xl font-black text-[var(--color-warm-ivory)]">
            ₹{summary.weekTotal.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
          <span className="text-[10.5px] font-bold tracking-wider text-[#e8a384] uppercase">
            Monthly Expenses
          </span>
          <p className="mt-1 font-display text-2xl font-black text-[var(--color-warm-ivory)]">
            ₹{summary.monthTotal.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--color-antique-gold)]" />
          <input
            type="text"
            placeholder="Search expense name or note..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] py-2 pr-3 pl-9 text-xs text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter expenses by category"
          className="rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs font-semibold text-[var(--color-warm-ivory)]"
        >
          <option value="All">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          aria-label="Filter expenses by date"
          className="rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs font-semibold text-[var(--color-warm-ivory)]"
        />

        {dateFilter && (
          <button
            type="button"
            onClick={() => setDateFilter("")}
            className="cursor-pointer text-xs font-semibold text-[var(--color-soft-gold)] hover:underline"
          >
            Clear Date
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/60 p-4 text-xs text-rose-200">
          {error}
        </div>
      )}

      {/* Expenses List */}
      <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5">
        <div className="mb-3 flex items-center justify-between text-xs text-[var(--color-muted-beige)]">
          <span>Showing {expenses.length} expenses</span>
          <span>
            Filtered Total:{" "}
            <strong className="text-[#e8a384]">
              ₹{summary.filteredTotal.toLocaleString("en-IN")}
            </strong>
          </span>
        </div>

        {loading && expenses.length === 0 ? (
          <p className="py-8 text-center text-xs text-[var(--color-muted-beige)]">
            Loading expenses…
          </p>
        ) : expenses.length === 0 ? (
          <p className="py-8 text-center text-xs text-[var(--color-muted-beige)]">
            No recorded expenses matching your filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--color-border-bronze)] text-[10.5px] text-[var(--color-antique-gold)] uppercase">
                  <th className="py-2 pr-3">Date (IST)</th>
                  <th className="py-2 px-3">Expense Name</th>
                  <th className="py-2 px-3">Category</th>
                  <th className="py-2 px-3">Description</th>
                  <th className="py-2 px-3 text-right">Amount</th>
                  <th className="py-2 pl-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border-bronze)]/45">
                {expenses.map((exp) => (
                  <tr key={exp._id}>
                    <td className="py-2.5 pr-3 text-[var(--color-muted-beige)]">
                      {exp.istDate}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-[var(--color-warm-ivory)]">
                      {exp.name}
                    </td>
                    <td className="py-2.5 px-3 text-[var(--color-soft-gold)]">
                      {exp.category}
                    </td>
                    <td className="max-w-xs py-2.5 px-3 text-[var(--color-muted-beige)]">
                      {exp.description || "—"}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-[#e8a384]">
                      ₹{exp.amount.toLocaleString("en-IN")}
                    </td>
                    <td className="py-2.5 pl-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(exp)}
                          aria-label={`Edit ${exp.name}`}
                          className="cursor-pointer rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] p-1.5 text-[var(--color-soft-gold)] hover:border-[var(--color-antique-gold)]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(exp)}
                          aria-label={`Delete ${exp.name}`}
                          className="cursor-pointer rounded-lg border border-rose-500/35 bg-rose-950/40 p-1.5 text-rose-300 hover:bg-rose-900/50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Expense Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--color-border-bronze)] pb-3">
              <h3 className="font-display text-lg font-black text-[var(--color-warm-ivory)]">
                {editing ? "Edit Expense" : "Record New Expense"}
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
                  Expense Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Morning Chicken & Mutton Supply"
                  className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs text-[var(--color-warm-ivory)]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs font-semibold text-[var(--color-warm-ivory)]"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                    Amount (INR ₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs text-[var(--color-warm-ivory)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                    Date (IST)
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs text-[var(--color-warm-ivory)]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                  Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs text-[var(--color-warm-ivory)]"
                />
              </div>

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
                  {saving ? "Saving..." : editing ? "Update Expense" : "Save Expense"}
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
              Removing ₹{confirmDelete.amount} from {confirmDelete.istDate} updates Profit/Loss immediately.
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
                Delete Expense
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
