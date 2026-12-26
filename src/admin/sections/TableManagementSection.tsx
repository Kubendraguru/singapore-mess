import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Armchair,
  Check,
  Edit3,
  Link2,
  Plus,
  Receipt,
  Trash2,
  Unlink,
  Users,
  X,
} from "lucide-react";
import {
  combineAdminTables,
  createAdminTable,
  deleteAdminTable,
  fetchAdminTables,
  splitAdminTables,
  updateAdminTable,
  type ApiOrder,
  type ApiTable,
} from "@/services/api";

export interface TableOrderPreset {
  tableNumbers: number[];
  seatCodes: string[];
  activeSeatCode: string;
  combinedGroupId?: string;
  seatLabel?: string;
  nonce: number;
}

const STATUS_STYLE: Record<string, string> = {
  Available: "border-emerald-500/40 bg-emerald-950/50 text-emerald-300",
  Occupied: "border-amber-500/45 bg-amber-950/50 text-amber-300",
  Combined:
    "border-[var(--color-antique-gold)]/60 bg-[var(--color-antique-gold)]/20 text-[var(--color-soft-gold)]",
  Reserved: "border-sky-500/40 bg-sky-950/50 text-sky-300",
};

export function TableManagementSection({
  onTakeOrderForPreset,
  onPrintOrder,
}: {
  onTakeOrderForPreset: (preset: TableOrderPreset) => void;
  onPrintOrder: (order: ApiOrder) => void;
}) {
  const [tables, setTables] = useState<ApiTable[]>([]);
  const [sections, setSections] = useState<string[]>([
    "Main Hall",
    "AC Dining",
    "Family Cabin",
    "Outdoor",
    "Other",
  ]);
  const [activeOrders, setActiveOrders] = useState<ApiOrder[]>([]);
  const [summary, setSummary] = useState({
    totalTables: 0,
    totalChairs: 0,
    availableTables: 0,
    occupiedOrCombined: 0,
    combinedGroups: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Multi-select for combining tables
  const [selectedForCombine, setSelectedForCombine] = useState<string[]>([]);
  const [combineCustomLabel, setCombineCustomLabel] = useState("");
  const [combining, setCombining] = useState(false);

  // Add / Edit Table Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTable, setEditingTable] = useState<ApiTable | null>(null);
  const [formNumber, setFormNumber] = useState("");
  const [formLabel, setFormLabel] = useState("");
  const [formChairs, setFormChairs] = useState("4");
  const [formSection, setFormSection] = useState("Main Hall");
  const [formNotes, setFormNotes] = useState("");
  const [savingModal, setSavingModal] = useState(false);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<ApiTable | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadTables = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminTables();
      setTables(res.tables);
      if (res.sections?.length) setSections(res.sections);
      setActiveOrders(res.activeOrders || []);
      setSummary(res.summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tables");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTables();
  }, [loadTables]);

  const combinedGroups = useMemo(() => {
    const map = new Map<
      string,
      { groupId: string; label: string; tables: ApiTable[] }
    >();
    for (const t of tables) {
      if (!t.combinedGroupId) continue;
      const existing = map.get(t.combinedGroupId);
      if (existing) {
        existing.tables.push(t);
      } else {
        map.set(t.combinedGroupId, {
          groupId: t.combinedGroupId,
          label: t.combinedLabel || `Table ${t.tableNumber}`,
          tables: [t],
        });
      }
    }
    return Array.from(map.values());
  }, [tables]);

  // Quick lookup of today's seat codes that already had dine-in orders
  const seatLatestOrderMap = useMemo(() => {
    const map = new Map<string, ApiOrder>();
    for (const ord of activeOrders) {
      for (const code of ord.seatCodes || []) {
        if (!map.has(code)) map.set(code, ord);
      }
    }
    return map;
  }, [activeOrders]);

  const openAddModal = () => {
    const maxNum = tables.reduce((m, t) => Math.max(m, t.tableNumber), 0);
    const nextNum = maxNum + 1;
    setEditingTable(null);
    setFormNumber(String(nextNum));
    setFormLabel(`Table ${nextNum}`);
    setFormChairs("4");
    setFormSection("Main Hall");
    setFormNotes("");
    setModalOpen(true);
  };

  const openEditModal = (t: ApiTable) => {
    setEditingTable(t);
    setFormNumber(String(t.tableNumber));
    setFormLabel(t.label || `Table ${t.tableNumber}`);
    setFormChairs(String(t.chairCount));
    setFormSection(t.section || "Main Hall");
    setFormNotes(t.notes || "");
    setModalOpen(true);
  };

  const handleSaveTableModal = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(formNumber);
    const chairs = Number(formChairs);
    if (!Number.isFinite(num) || num < 1) {
      setError("Enter a valid table number (1 or higher).");
      return;
    }
    if (!Number.isFinite(chairs) || chairs < 1 || chairs > 24) {
      setError("Chairs per table must be between 1 and 24.");
      return;
    }

    setSavingModal(true);
    setError(null);
    try {
      if (editingTable) {
        await updateAdminTable(editingTable._id, {
          tableNumber: num,
          label: formLabel.trim() || `Table ${num}`,
          chairCount: chairs,
          section: formSection,
          notes: formNotes.trim(),
        });
        setNotice(`Updated Table ${num} (${chairs} chairs).`);
      } else {
        await createAdminTable({
          tableNumber: num,
          label: formLabel.trim() || `Table ${num}`,
          chairCount: chairs,
          section: formSection,
          notes: formNotes.trim(),
        });
        setNotice(`Added Table ${num} with ${chairs} chairs.`);
      }
      setModalOpen(false);
      await loadTables();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save table");
    } finally {
      setSavingModal(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteAdminTable(deleteTarget._id);
      setSelectedForCombine((prev) =>
        prev.filter((id) => id !== deleteTarget._id)
      );
      setNotice(`Removed Table ${deleteTarget.tableNumber}.`);
      setDeleteTarget(null);
      await loadTables();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete table");
    } finally {
      setDeleting(false);
    }
  };

  const handleQuickStatusChange = async (
    table: ApiTable,
    newStatus: ApiTable["status"]
  ) => {
    try {
      await updateAdminTable(table._id, { status: newStatus });
      await loadTables();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update status");
    }
  };

  const toggleCombineSelection = (tableId: string) => {
    setSelectedForCombine((prev) =>
      prev.includes(tableId)
        ? prev.filter((id) => id !== tableId)
        : [...prev, tableId]
    );
  };

  const handleCombineSelected = async () => {
    if (selectedForCombine.length < 2) return;
    setCombining(true);
    setError(null);
    try {
      const res = await combineAdminTables({
        tableIds: selectedForCombine,
        customLabel: combineCustomLabel.trim(),
      });
      setNotice(res.message);
      setSelectedForCombine([]);
      setCombineCustomLabel("");
      await loadTables();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not combine tables");
    } finally {
      setCombining(false);
    }
  };

  const handleSplitGroup = async (groupId: string) => {
    setError(null);
    try {
      const res = await splitAdminTables({ combinedGroupId: groupId });
      setNotice(res.message);
      await loadTables();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not split tables");
    }
  };

  const handleStartSeatOrder = (table: ApiTable, chairNum: number) => {
    const code = `${table.tableNumber}.${chairNum}`;
    // If this table belongs to a combined group, carry all combined table numbers
    if (table.combinedGroupId) {
      const groupTables = tables
        .filter((t) => t.combinedGroupId === table.combinedGroupId)
        .sort((a, b) => a.tableNumber - b.tableNumber);
      const tableNumbers = groupTables.map((t) => t.tableNumber);
      onTakeOrderForPreset({
        tableNumbers,
        seatCodes: [code],
        activeSeatCode: code,
        combinedGroupId: table.combinedGroupId,
        seatLabel: table.combinedLabel || groupTables.map((t) => `Table ${t.tableNumber}`).join(" + "),
        nonce: Date.now(),
      });
      return;
    }

    onTakeOrderForPreset({
      tableNumbers: [table.tableNumber],
      seatCodes: [code],
      activeSeatCode: code,
      seatLabel: `Table ${code}`,
      nonce: Date.now(),
    });
  };

  const handleStartTableOrder = (table: ApiTable) => {
    if (table.combinedGroupId) {
      const groupTables = tables
        .filter((t) => t.combinedGroupId === table.combinedGroupId)
        .sort((a, b) => a.tableNumber - b.tableNumber);
      onTakeOrderForPreset({
        tableNumbers: groupTables.map((t) => t.tableNumber),
        seatCodes: [],
        activeSeatCode: `${groupTables[0].tableNumber}.1`,
        combinedGroupId: table.combinedGroupId,
        seatLabel: table.combinedLabel,
        nonce: Date.now(),
      });
      return;
    }

    onTakeOrderForPreset({
      tableNumbers: [table.tableNumber],
      seatCodes: [],
      activeSeatCode: `${table.tableNumber}.1`,
      seatLabel: `Table ${table.tableNumber}`,
      nonce: Date.now(),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.24em] text-[var(--color-antique-gold)] uppercase">
            Floor Plan · Chair Codes (1.1, 4.3) · Combined Table Billing
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-black text-[var(--color-warm-ivory)]">
            Table &amp; Chair Management
          </h2>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[var(--color-antique-gold)] px-4 py-2.5 text-xs font-extrabold tracking-wider text-[var(--color-deep-espresso)] uppercase shadow-lg transition hover:bg-[var(--color-soft-gold)]"
        >
          <Plus className="h-4 w-4" />
          Add New Table
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
          <p className="text-[10px] font-bold tracking-wider text-[var(--color-antique-gold)] uppercase">
            Total Tables
          </p>
          <p className="mt-1 font-display text-2xl font-black text-[var(--color-warm-ivory)]">
            {summary.totalTables}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
          <p className="text-[10px] font-bold tracking-wider text-[var(--color-antique-gold)] uppercase">
            Total Chairs
          </p>
          <p className="mt-1 font-display text-2xl font-black text-[var(--color-soft-gold)]">
            {summary.totalChairs}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
          <p className="text-[10px] font-bold tracking-wider text-[var(--color-antique-gold)] uppercase">
            Available Now
          </p>
          <p className="mt-1 font-display text-2xl font-black text-emerald-300">
            {summary.availableTables}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
          <p className="text-[10px] font-bold tracking-wider text-[var(--color-antique-gold)] uppercase">
            Combined Groups
          </p>
          <p className="mt-1 font-display text-2xl font-black text-[var(--color-warm-ivory)]">
            {summary.combinedGroups}
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/60 p-3.5 text-xs text-rose-200">
          {error}
        </div>
      )}

      {notice && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/50 p-3.5 text-xs text-emerald-200">
          <span className="flex items-center gap-2">
            <Check className="h-4 w-4 text-emerald-300" />
            {notice}
          </span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="cursor-pointer text-emerald-300/75 hover:text-emerald-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Combine Tables Action Bar */}
      <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Link2 className="h-4 w-4 text-[var(--color-antique-gold)]" />
            <div>
              <p className="text-xs font-bold text-[var(--color-warm-ivory)]">
                Combine Tables for Relatives / Large Groups (One Combined Bill)
              </p>
              <p className="text-[11px] text-[var(--color-muted-beige)]">
                Tick &ldquo;Select to Combine&rdquo; on 2 or more tables below, then click Combine to take one unified order across all chairs.
              </p>
            </div>
          </div>

          {selectedForCombine.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={combineCustomLabel}
                onChange={(e) => setCombineCustomLabel(e.target.value)}
                placeholder="Optional label (e.g. Family Party)"
                className="rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-1.5 text-xs text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
              />
              <button
                type="button"
                disabled={selectedForCombine.length < 2 || combining}
                onClick={handleCombineSelected}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--color-antique-gold)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--color-deep-espresso)] transition hover:bg-[var(--color-soft-gold)] disabled:opacity-45"
              >
                <Link2 className="h-3.5 w-3.5" />
                {combining
                  ? "Combining..."
                  : `Combine ${selectedForCombine.length} Tables`}
              </button>
              <button
                type="button"
                onClick={() => setSelectedForCombine([])}
                className="cursor-pointer rounded-lg border border-[var(--color-border-bronze)] px-2.5 py-1.5 text-xs text-[var(--color-muted-beige)] hover:text-[var(--color-warm-ivory)]"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        {/* Active Combined Groups */}
        {combinedGroups.length > 0 && (
          <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[var(--color-border-bronze)]/60 pt-4 md:grid-cols-2">
            {combinedGroups.map((grp) => {
              const totalSeats = grp.tables.reduce((s, t) => s + t.chairCount, 0);
              return (
                <div
                  key={grp.groupId}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-antique-gold)]/55 bg-[var(--color-deep-espresso)] p-3.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-[var(--color-soft-gold)]" />
                      <span className="font-display text-sm font-black text-[var(--color-warm-ivory)]">
                        {grp.label}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[var(--color-muted-beige)]">
                      {grp.tables.length} tables joined · {totalSeats} chairs (
                      {grp.tables
                        .map(
                          (t) => `${t.tableNumber}.1–${t.tableNumber}.${t.chairCount}`
                        )
                        .join(", ")}
                      )
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onTakeOrderForPreset({
                          tableNumbers: grp.tables.map((t) => t.tableNumber),
                          seatCodes: [],
                          activeSeatCode: `${grp.tables[0].tableNumber}.1`,
                          combinedGroupId: grp.groupId,
                          seatLabel: grp.label,
                          nonce: Date.now(),
                        })
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--color-antique-gold)] px-3 py-1.5 text-[11px] font-extrabold text-[var(--color-deep-espresso)] hover:bg-[var(--color-soft-gold)]"
                    >
                      <Receipt className="h-3.5 w-3.5" />
                      Take One Bill Order
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSplitGroup(grp.groupId)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--color-border-bronze)] px-2.5 py-1.5 text-[11px] font-semibold text-rose-300 hover:border-rose-400/50"
                    >
                      <Unlink className="h-3.5 w-3.5" />
                      Split
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Tables & Chairs Grid */}
      {loading ? (
        <p className="py-10 text-center text-xs text-[var(--color-muted-beige)]">
          Loading dining tables &amp; chairs…
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {tables.map((table) => {
            const isSelected = selectedForCombine.includes(table._id);
            const chairs = Array.from(
              { length: table.chairCount },
              (_, i) => i + 1
            );

            return (
              <div
                key={table._id}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                  isSelected
                    ? "border-[var(--color-antique-gold)] bg-[var(--color-card-espresso)] ring-2 ring-[var(--color-antique-gold)]/35"
                    : "border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)]"
                }`}
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-lg font-black text-[var(--color-warm-ivory)]">
                          {table.label || `Table ${table.tableNumber}`}
                        </h3>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                            STATUS_STYLE[table.status] || STATUS_STYLE.Available
                          }`}
                        >
                          {table.status}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[var(--color-muted-beige)]">
                        #{table.tableNumber} · {table.chairCount} Chairs ·{" "}
                        {table.section}
                      </p>
                      {table.combinedLabel && (
                        <p className="mt-1 inline-flex items-center gap-1 rounded bg-[var(--color-deep-espresso)] px-2 py-0.5 text-[10px] font-semibold text-[var(--color-soft-gold)]">
                          <Link2 className="h-3 w-3" />
                          Combined: {table.combinedLabel}
                        </p>
                      )}
                    </div>

                    <select
                      value={table.status}
                      onChange={(e) =>
                        handleQuickStatusChange(
                          table,
                          e.target.value as ApiTable["status"]
                        )
                      }
                      aria-label={`Status for ${table.label}`}
                      className="rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-2 py-1 text-[11px] font-semibold text-[var(--color-warm-ivory)]"
                    >
                      <option value="Available">Available</option>
                      <option value="Occupied">Occupied</option>
                      <option value="Reserved">Reserved</option>
                      {table.combinedGroupId && (
                        <option value="Combined">Combined</option>
                      )}
                    </select>
                  </div>

                  {/* Interactive Chair Buttons (e.g. 1.1, 1.2, 1.3, 1.4) */}
                  <div className="mt-3.5 rounded-xl border border-[var(--color-border-bronze)]/70 bg-[var(--color-deep-espresso)] p-3">
                    <p className="mb-2 text-[10px] font-bold tracking-wider text-[var(--color-antique-gold)] uppercase">
                      Click Any Chair to Take Order (e.g. {table.tableNumber}.1)
                    </p>
                    <div className="grid grid-cols-4 gap-1.5">
                      {chairs.map((chairNum) => {
                        const seatCode = `${table.tableNumber}.${chairNum}`;
                        const recentOrder = seatLatestOrderMap.get(seatCode);
                        return (
                          <button
                            key={seatCode}
                            type="button"
                            onClick={() =>
                              handleStartSeatOrder(table, chairNum)
                            }
                            title={
                              recentOrder
                                ? `Seat ${seatCode} · Last bill ${recentOrder.orderNumber} (₹${recentOrder.grandTotal})`
                                : `Take order for Table ${table.tableNumber} Chair ${chairNum} (${seatCode})`
                            }
                            className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border px-1.5 py-2 text-center transition ${
                              recentOrder
                                ? "border-[var(--color-antique-gold)]/70 bg-[var(--color-antique-gold)]/15 text-[var(--color-soft-gold)] hover:bg-[var(--color-antique-gold)] hover:text-[var(--color-deep-espresso)]"
                                : "border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] text-[var(--color-warm-ivory)] hover:border-[var(--color-antique-gold)] hover:text-[var(--color-soft-gold)]"
                            }`}
                          >
                            <Armchair className="mb-0.5 h-3.5 w-3.5" />
                            <span className="text-[11px] font-extrabold">
                              {seatCode}
                            </span>
                            {recentOrder && (
                              <span className="text-[9px] font-semibold opacity-90">
                                ₹{recentOrder.grandTotal}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {table.notes && (
                    <p className="mt-2 text-[11px] text-[var(--color-muted-beige)]">
                      Note: {table.notes}
                    </p>
                  )}
                </div>

                {/* Card Footer Actions */}
                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border-bronze)]/60 pt-3">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-[var(--color-muted-beige)] hover:text-[var(--color-warm-ivory)]">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleCombineSelection(table._id)}
                      className="h-3.5 w-3.5 accent-[#B58A4A]"
                    />
                    <span>Select to Combine</span>
                  </label>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleStartTableOrder(table)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[var(--color-antique-gold)] px-2.5 py-1 text-[10.5px] font-extrabold text-[var(--color-deep-espresso)] hover:bg-[var(--color-soft-gold)]"
                    >
                      <Receipt className="h-3 w-3" />
                      Order Table
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(table)}
                      title="Edit Table"
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] p-1.5 text-[var(--color-muted-beige)] hover:border-[var(--color-antique-gold)] hover:text-[var(--color-warm-ivory)]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(table)}
                      title="Delete Table"
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] p-1.5 text-rose-300/80 hover:border-rose-400/60 hover:text-rose-200"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Recent Table / Chair Dine-In Bills Today */}
      {activeOrders.length > 0 && (
        <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
          <h3 className="mb-3 font-display text-base font-black text-[var(--color-warm-ivory)]">
            Today&apos;s Table &amp; Chair Bills
          </h3>
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
            {activeOrders.slice(0, 9).map((ord) => (
              <div
                key={ord._id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold text-[var(--color-soft-gold)]">
                    {ord.seatLabel || `Table ${(ord.tableNumbers || []).join(" + ")}`}
                  </p>
                  <p className="truncate text-[11px] text-[var(--color-muted-beige)]">
                    {ord.orderNumber} · {ord.items.length} items · ₹
                    {ord.grandTotal.toLocaleString("en-IN")} ({ord.paymentStatus})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onPrintOrder(ord)}
                  className="shrink-0 cursor-pointer rounded-lg border border-[var(--color-border-bronze)] px-2.5 py-1 text-[10.5px] font-bold text-[var(--color-warm-ivory)] hover:border-[var(--color-antique-gold)]"
                >
                  Bill
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add / Edit Table Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveTableModal}
            className="w-full max-w-md rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between border-b border-[var(--color-border-bronze)] pb-3">
              <h3 className="font-display text-lg font-black text-[var(--color-warm-ivory)]">
                {editingTable
                  ? `Edit Table ${editingTable.tableNumber}`
                  : "Add New Dining Table"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="cursor-pointer text-[var(--color-muted-beige)] hover:text-[var(--color-warm-ivory)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[10px] font-bold text-[var(--color-antique-gold)] uppercase">
                  Table Number *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={formNumber}
                  onChange={(e) => setFormNumber(e.target.value)}
                  className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-bold text-[var(--color-antique-gold)] uppercase">
                  Chairs Count *
                </label>
                <input
                  type="number"
                  min={1}
                  max={24}
                  required
                  value={formChairs}
                  onChange={(e) => setFormChairs(e.target.value)}
                  className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
                />
              </div>
              <div className="col-span-2">
                <label className="mb-1 block text-[10px] font-bold text-[var(--color-antique-gold)] uppercase">
                  Table Label
                </label>
                <input
                  type="text"
                  value={formLabel}
                  onChange={(e) => setFormLabel(e.target.value)}
                  placeholder="e.g. Table 7 or Family Table 7"
                  className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
                />
              </div>
              <div className="col-span-2">
                <label className="mb-1 block text-[10px] font-bold text-[var(--color-antique-gold)] uppercase">
                  Dining Section
                </label>
                <select
                  value={formSection}
                  onChange={(e) => setFormSection(e.target.value)}
                  className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs font-semibold text-[var(--color-warm-ivory)]"
                >
                  {sections.map((sec) => (
                    <option key={sec} value={sec}>
                      {sec}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-span-2">
                <label className="mb-1 block text-[10px] font-bold text-[var(--color-antique-gold)] uppercase">
                  Notes (Optional)
                </label>
                <input
                  type="text"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Near window / AC corner..."
                  className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="cursor-pointer rounded-xl border border-[var(--color-border-bronze)] px-4 py-2 text-xs font-bold text-[var(--color-muted-beige)] hover:text-[var(--color-warm-ivory)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingModal}
                className="cursor-pointer rounded-xl bg-[var(--color-antique-gold)] px-5 py-2 text-xs font-extrabold text-[var(--color-deep-espresso)] hover:bg-[var(--color-soft-gold)] disabled:opacity-50"
              >
                {savingModal
                  ? "Saving..."
                  : editingTable
                  ? "Save Changes"
                  : "Create Table"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-rose-500/45 bg-[var(--color-card-espresso)] p-5 shadow-2xl">
            <h3 className="font-display text-lg font-black text-[var(--color-warm-ivory)]">
              Delete {deleteTarget.label || `Table ${deleteTarget.tableNumber}`}?
            </h3>
            <p className="mt-2 text-xs text-[var(--color-muted-beige)]">
              This will permanently remove Table {deleteTarget.tableNumber} and its{" "}
              {deleteTarget.chairCount} chairs from your floor plan. Historical
              order bills will stay intact.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="cursor-pointer rounded-xl border border-[var(--color-border-bronze)] px-4 py-2 text-xs font-bold text-[var(--color-muted-beige)]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="cursor-pointer rounded-xl bg-rose-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-rose-500 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Remove Table"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
