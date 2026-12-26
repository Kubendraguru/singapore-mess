import { useCallback, useEffect, useState } from "react";
import {
  BadgeIndianRupee,
  CalendarDays,
  Check,
  Edit3,
  Phone,
  Plus,
  Search,
  Trash2,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import {
  createAdminStaff,
  deleteAdminStaff,
  fetchAdminStaff,
  payAdminStaffSalary,
  updateAdminStaff,
  type ApiStaff,
} from "@/services/api";

function getTodayIST() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function StaffManagementSection() {
  const [staffList, setStaffList] = useState<ApiStaff[]>([]);
  const [roles, setRoles] = useState<string[]>([]);
  const [shifts, setShifts] = useState<string[]>(["Full Day", "Morning", "Evening", "Night"]);
  const [statuses, setStatuses] = useState<string[]>(["Active", "On Leave", "Inactive"]);
  const [summary, setSummary] = useState({
    totalStaff: 0,
    activeStaff: 0,
    onLeaveStaff: 0,
    monthlyPayroll: 0,
    paidThisMonth: 0,
    monthKey: "",
  });

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Add / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ApiStaff | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("Head Chef");
  const [monthlySalary, setMonthlySalary] = useState("");
  const [shift, setShift] = useState("Full Day");
  const [status, setStatus] = useState("Active");
  const [joiningDate, setJoiningDate] = useState(getTodayIST());
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  // Quick Salary Edit Modal / Inline
  const [salaryEditTarget, setSalaryEditTarget] = useState<ApiStaff | null>(null);
  const [quickSalaryValue, setQuickSalaryValue] = useState("");
  const [savingSalary, setSavingSalary] = useState(false);

  // Salary Payout -> Expense Modal
  const [payTarget, setPayTarget] = useState<ApiStaff | null>(null);
  const [payAmount, setPayAmount] = useState("");
  const [payType, setPayType] = useState("Monthly Salary");
  const [payDate, setPayDate] = useState(getTodayIST());
  const [payNote, setPayNote] = useState("");
  const [paying, setPaying] = useState(false);

  // Delete Confirm Modal
  const [confirmDelete, setConfirmDelete] = useState<ApiStaff | null>(null);

  const showNotice = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadStaff = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminStaff({
        role: roleFilter,
        status: statusFilter,
        search: search.trim() || undefined,
      });
      setStaffList(res.staff);
      if (Array.isArray(res.roles) && res.roles.length > 0) setRoles(res.roles);
      if (Array.isArray(res.shifts) && res.shifts.length > 0) setShifts(res.shifts);
      if (Array.isArray(res.statuses) && res.statuses.length > 0) setStatuses(res.statuses);
      setSummary(res.summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load staff");
    } finally {
      setLoading(false);
    }
  }, [roleFilter, statusFilter, search]);

  useEffect(() => {
    loadStaff();
  }, [loadStaff]);

  const openAddModal = () => {
    setEditing(null);
    setName("");
    setPhone("");
    setRole(roles[0] || "Head Chef");
    setMonthlySalary("");
    setShift("Full Day");
    setStatus("Active");
    setJoiningDate(getTodayIST());
    setNotes("");
    setModalOpen(true);
  };

  const openEditModal = (member: ApiStaff) => {
    setEditing(member);
    setName(member.name);
    setPhone(member.phone);
    setRole(member.role);
    setMonthlySalary(String(member.monthlySalary));
    setShift(member.shift || "Full Day");
    setStatus(member.status || "Active");
    setJoiningDate(member.joiningDate || getTodayIST());
    setNotes(member.notes || "");
    setModalOpen(true);
  };

  const handleSaveStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const salaryNum = Number(monthlySalary);
      if (editing) {
        await updateAdminStaff(editing._id, {
          name: name.trim(),
          phone: phone.trim(),
          role,
          monthlySalary: salaryNum,
          shift,
          status,
          joiningDate,
          notes: notes.trim(),
        });
        showNotice(`Updated ${name.trim()} (${role})`);
      } else {
        await createAdminStaff({
          name: name.trim(),
          phone: phone.trim(),
          role,
          monthlySalary: salaryNum,
          shift,
          status,
          joiningDate,
          notes: notes.trim(),
        });
        showNotice(`Added ${name.trim()} as ${role}`);
      }
      setModalOpen(false);
      await loadStaff();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save staff member");
    } finally {
      setSaving(false);
    }
  };

  const handleInlineRoleChange = async (member: ApiStaff, nextRole: string) => {
    try {
      await updateAdminStaff(member._id, { role: nextRole });
      showNotice(`Changed ${member.name}'s role to ${nextRole}`);
      await loadStaff();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update role");
    }
  };

  const handleInlineStatusChange = async (member: ApiStaff, nextStatus: string) => {
    try {
      await updateAdminStaff(member._id, { status: nextStatus });
      showNotice(`Updated ${member.name} status to ${nextStatus}`);
      await loadStaff();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status");
    }
  };

  const handleSaveQuickSalary = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!salaryEditTarget) return;
    setSavingSalary(true);
    setError(null);
    try {
      const val = Number(quickSalaryValue);
      await updateAdminStaff(salaryEditTarget._id, { monthlySalary: val });
      showNotice(
        `Updated ${salaryEditTarget.name}'s monthly salary to ₹${val.toLocaleString("en-IN")}`
      );
      setSalaryEditTarget(null);
      await loadStaff();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update salary");
    } finally {
      setSavingSalary(false);
    }
  };

  const openPayModal = (member: ApiStaff) => {
    setPayTarget(member);
    setPayAmount(String(member.monthlySalary || ""));
    setPayType("Monthly Salary");
    setPayDate(getTodayIST());
    setPayNote("");
  };

  const handlePayTypeChange = (nextType: string) => {
    setPayType(nextType);
    if (!payTarget) return;
    const base = Number(payTarget.monthlySalary || 0);
    if (nextType === "Daily Salary" && base > 0) {
      setPayAmount(String(Math.round(base / 30)));
    } else if (nextType === "Weekly Salary" && base > 0) {
      setPayAmount(String(Math.round(base / 4)));
    } else if (nextType === "Monthly Salary" && base > 0) {
      setPayAmount(String(base));
    }
  };

  const handleConfirmPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payTarget) return;
    setPaying(true);
    setError(null);
    try {
      const amt = Number(payAmount);
      const res = await payAdminStaffSalary(payTarget._id, {
        amount: amt,
        date: payDate,
        payoutType: payType,
        note: payNote.trim(),
      });
      showNotice(res.message);
      setPayTarget(null);
      await loadStaff();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to record salary payout");
    } finally {
      setPaying(false);
    }
  };

  const handleDeleteStaff = async () => {
    if (!confirmDelete) return;
    try {
      await deleteAdminStaff(confirmDelete._id);
      showNotice(`Removed ${confirmDelete.name} from staff`);
      setConfirmDelete(null);
      await loadStaff();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove staff member");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.24em] text-[var(--color-antique-gold)] uppercase">
            Kitchen Team, Roles &amp; Payroll
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-black text-[var(--color-warm-ivory)]">
            Staff Management
          </h2>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[var(--color-antique-gold)] px-4 py-2.5 text-xs font-extrabold tracking-[0.16em] text-[var(--color-deep-espresso)] uppercase shadow-lg transition hover:bg-[var(--color-soft-gold)]"
        >
          <Plus className="h-4 w-4" />
          Add Staff
        </button>
      </div>

      {/* Live Payroll & Team Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
          <div className="flex items-center justify-between text-[10.5px] font-bold tracking-wider text-[var(--color-antique-gold)] uppercase">
            <span>Active Team</span>
            <UserCheck className="h-4 w-4" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-black text-[var(--color-warm-ivory)]">
            {summary.activeStaff}
            <span className="ml-1.5 text-xs font-semibold text-[var(--color-muted-beige)]">
              / {summary.totalStaff} total
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
          <div className="flex items-center justify-between text-[10.5px] font-bold tracking-wider text-[var(--color-antique-gold)] uppercase">
            <span>On Leave</span>
            <Users className="h-4 w-4" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-black text-[var(--color-warm-ivory)]">
            {summary.onLeaveStaff}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
          <div className="flex items-center justify-between text-[10.5px] font-bold tracking-wider text-[var(--color-antique-gold)] uppercase">
            <span>Monthly Salary Commitment</span>
            <BadgeIndianRupee className="h-4 w-4" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-black text-[var(--color-soft-gold)]">
            ₹{summary.monthlyPayroll.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
          <div className="flex items-center justify-between text-[10.5px] font-bold tracking-wider text-[var(--color-antique-gold)] uppercase">
            <span>Paid ({summary.monthKey || "This Month"})</span>
            <CalendarDays className="h-4 w-4" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-black text-emerald-300">
            ₹{summary.paidThisMonth.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/45 bg-emerald-950/60 px-4 py-3 text-xs font-semibold text-emerald-200">
          <Check className="h-4 w-4 text-emerald-300" />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/60 p-4 text-xs text-rose-200">
          {error}
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--color-antique-gold)]" />
          <input
            type="text"
            placeholder="Search staff by name, phone, or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] py-2 pr-3 pl-9 text-xs text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          aria-label="Filter staff by role"
          className="rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs font-semibold text-[var(--color-warm-ivory)]"
        >
          <option value="All">All Roles</option>
          {roles.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter staff by status"
          className="rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs font-semibold text-[var(--color-warm-ivory)]"
        >
          <option value="All">All Statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Staff Table */}
      <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5">
        {loading ? (
          <p className="py-10 text-center text-xs text-[var(--color-muted-beige)]">
            Loading staff records…
          </p>
        ) : staffList.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm font-semibold text-[var(--color-warm-ivory)]">
              No staff members recorded yet.
            </p>
            <p className="mt-1 text-xs text-[var(--color-muted-beige)]">
              Click &ldquo;+ Add Staff&rdquo; to add chefs, captains, helpers, cashiers, or delivery staff.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--color-border-bronze)] text-[10.5px] tracking-wider text-[var(--color-antique-gold)] uppercase">
                  <th className="py-2 pr-3">Staff Member</th>
                  <th className="py-2 px-3">Role</th>
                  <th className="py-2 px-3">Shift / Status</th>
                  <th className="py-2 px-3 text-right">Monthly Salary</th>
                  <th className="py-2 px-3">Last Salary Payout</th>
                  <th className="py-2 pl-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border-bronze)]/45">
                {staffList.map((member) => (
                  <tr key={member._id}>
                    <td className="py-3 pr-3 align-top">
                      <p className="font-bold text-[var(--color-warm-ivory)]">
                        {member.name}
                      </p>
                      <span className="mt-0.5 flex items-center gap-1 text-[10.5px] text-[var(--color-muted-beige)]">
                        <Phone className="h-3 w-3 text-[var(--color-antique-gold)]" />
                        {member.phone}
                      </span>
                      {member.joiningDate && (
                        <span className="mt-0.5 block text-[10px] text-[var(--color-muted-beige)]/80">
                          Joined: {member.joiningDate}
                        </span>
                      )}
                      {member.notes && (
                        <span className="mt-0.5 block max-w-[200px] truncate text-[10px] text-[var(--color-muted-beige)]/80">
                          {member.notes}
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-3 align-top">
                      <select
                        value={member.role}
                        onChange={(e) => handleInlineRoleChange(member, e.target.value)}
                        aria-label={`Role for ${member.name}`}
                        className="rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
                      >
                        {roles.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="py-3 px-3 align-top">
                      <span className="mb-1 block text-[10.5px] font-semibold text-[var(--color-muted-beige)]">
                        {member.shift}
                      </span>
                      <select
                        value={member.status}
                        onChange={(e) => handleInlineStatusChange(member, e.target.value)}
                        aria-label={`Status for ${member.name}`}
                        className={`rounded-lg border px-2 py-1 text-[10.5px] font-bold ${
                          member.status === "Active"
                            ? "border-emerald-500/45 bg-emerald-950/60 text-emerald-300"
                            : member.status === "On Leave"
                            ? "border-amber-500/45 bg-amber-950/60 text-amber-300"
                            : "border-rose-500/45 bg-rose-950/60 text-rose-300"
                        }`}
                      >
                        {statuses.map((s) => (
                          <option key={s} value={s} className="bg-[#180D0A] text-[#F2E8D8]">
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="py-3 px-3 align-top text-right">
                      <div className="inline-flex flex-col items-end gap-1">
                        <span className="font-display text-sm font-black text-[var(--color-soft-gold)]">
                          ₹{Number(member.monthlySalary || 0).toLocaleString("en-IN")}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setSalaryEditTarget(member);
                            setQuickSalaryValue(String(member.monthlySalary));
                          }}
                          className="cursor-pointer text-[10px] font-semibold text-[var(--color-antique-gold)] underline hover:text-[var(--color-soft-gold)]"
                        >
                          Edit Salary
                        </button>
                      </div>
                    </td>

                    <td className="py-3 px-3 align-top text-[var(--color-muted-beige)]">
                      {member.lastSalaryPaidDate ? (
                        <div>
                          <span className="block font-semibold text-[var(--color-warm-ivory)]">
                            ₹{Number(member.lastSalaryPaidAmount || 0).toLocaleString("en-IN")}
                          </span>
                          <span className="block text-[10px]">
                            on {member.lastSalaryPaidDate}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[10.5px] opacity-70">Not recorded yet</span>
                      )}
                    </td>

                    <td className="py-3 pl-3 align-top text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openPayModal(member)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[var(--color-antique-gold)] px-2.5 py-1.5 text-[10.5px] font-extrabold text-[var(--color-deep-espresso)] transition hover:bg-[var(--color-soft-gold)]"
                        >
                          <BadgeIndianRupee className="h-3.5 w-3.5" />
                          Pay Salary
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(member)}
                          aria-label={`Edit ${member.name}`}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-2.5 py-1.5 text-[10.5px] font-semibold text-[var(--color-warm-ivory)] hover:border-[var(--color-antique-gold)]"
                        >
                          <Edit3 className="h-3 w-3 text-[var(--color-antique-gold)]" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(member)}
                          aria-label={`Remove ${member.name}`}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-950/50 px-2.5 py-1.5 text-[10.5px] font-semibold text-rose-200 hover:bg-rose-900/60"
                        >
                          <Trash2 className="h-3 w-3" />
                          Remove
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

      {/* Add / Full Edit Staff Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border-bronze)] pb-3">
              <h3 className="font-display text-lg font-black text-[var(--color-warm-ivory)]">
                {editing ? "Edit Staff Member" : "Add New Staff Member"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close staff modal"
                className="cursor-pointer text-[var(--color-muted-beige)] hover:text-[var(--color-warm-ivory)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStaff} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Murugan"
                    className="w-full rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2.5 text-xs text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2.5 text-xs text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                    Role *
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2.5 text-xs font-semibold text-[var(--color-warm-ivory)]"
                  >
                    {roles.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                    Monthly Salary (INR) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={monthlySalary}
                    onChange={(e) => setMonthlySalary(e.target.value)}
                    placeholder="e.g. 18000"
                    className="w-full rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2.5 text-xs text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                    Shift
                  </label>
                  <select
                    value={shift}
                    onChange={(e) => setShift(e.target.value)}
                    className="w-full rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2.5 text-xs font-semibold text-[var(--color-warm-ivory)]"
                  >
                    {shifts.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2.5 text-xs font-semibold text-[var(--color-warm-ivory)]"
                  >
                    {statuses.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                    Joining Date
                  </label>
                  <input
                    type="date"
                    value={joiningDate}
                    onChange={(e) => setJoiningDate(e.target.value)}
                    className="w-full rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2.5 text-xs text-[var(--color-warm-ivory)]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                  Notes (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="ID proof, shift preference, emergency contact..."
                  className="w-full rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2.5 text-xs text-[var(--color-warm-ivory)]"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="cursor-pointer rounded-xl border border-[var(--color-border-bronze)] px-4 py-2 text-xs font-semibold text-[var(--color-muted-beige)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="cursor-pointer rounded-xl bg-[var(--color-antique-gold)] px-5 py-2 text-xs font-extrabold tracking-wider text-[var(--color-deep-espresso)] uppercase hover:bg-[var(--color-soft-gold)] disabled:opacity-60"
                >
                  {saving ? "Saving..." : editing ? "Save Changes" : "Add Staff"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Salary Update Modal */}
      {salaryEditTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-6 shadow-2xl">
            <h3 className="font-display text-lg font-black text-[var(--color-warm-ivory)]">
              Edit Salary — {salaryEditTarget.name}
            </h3>
            <p className="mt-1 text-xs text-[var(--color-muted-beige)]">
              Role: {salaryEditTarget.role}
            </p>
            <form onSubmit={handleSaveQuickSalary} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                  New Monthly Salary (INR) *
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={quickSalaryValue}
                  onChange={(e) => setQuickSalaryValue(e.target.value)}
                  className="w-full rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2.5 text-sm font-bold text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSalaryEditTarget(null)}
                  className="cursor-pointer rounded-xl border border-[var(--color-border-bronze)] px-4 py-2 text-xs font-semibold text-[var(--color-muted-beige)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingSalary}
                  className="cursor-pointer rounded-xl bg-[var(--color-antique-gold)] px-4 py-2 text-xs font-extrabold text-[var(--color-deep-espresso)] uppercase hover:bg-[var(--color-soft-gold)] disabled:opacity-60"
                >
                  {savingSalary ? "Updating..." : "Update Salary"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pay Salary -> Automatically Record in Staff Salary Expenses Modal */}
      {payTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-6 shadow-2xl">
            <h3 className="font-display text-lg font-black text-[var(--color-warm-ivory)]">
              Pay Salary — {payTarget.name}
            </h3>
            <p className="mt-1 text-xs text-[var(--color-muted-beige)]">
              Automatically logs this payout in <strong>Expense Management → Staff salary</strong> and updates monthly accounts.
            </p>
            <form onSubmit={handleConfirmPayout} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                    Payout Type
                  </label>
                  <select
                    value={payType}
                    onChange={(e) => handlePayTypeChange(e.target.value)}
                    className="w-full rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs font-semibold text-[var(--color-warm-ivory)]"
                  >
                    <option value="Daily Salary">Day (Daily Salary)</option>
                    <option value="Weekly Salary">Week (Weekly Salary)</option>
                    <option value="Monthly Salary">Month (Monthly Salary)</option>
                    <option value="Festival Bonus">Festival (Bonus)</option>
                    <option value="Salary Advance">Salary Advance</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                    Amount (INR) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    className="w-full rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs font-bold text-[var(--color-warm-ivory)]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                  Payment Date (IST)
                </label>
                <input
                  type="date"
                  required
                  value={payDate}
                  onChange={(e) => setPayDate(e.target.value)}
                  className="w-full rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs text-[var(--color-warm-ivory)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                  Note (Optional)
                </label>
                <input
                  type="text"
                  value={payNote}
                  onChange={(e) => setPayNote(e.target.value)}
                  placeholder="Cash / UPI transfer reference..."
                  className="w-full rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs text-[var(--color-warm-ivory)]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPayTarget(null)}
                  className="cursor-pointer rounded-xl border border-[var(--color-border-bronze)] px-4 py-2 text-xs font-semibold text-[var(--color-muted-beige)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={paying}
                  className="cursor-pointer rounded-xl bg-[var(--color-antique-gold)] px-4 py-2 text-xs font-extrabold text-[var(--color-deep-espresso)] uppercase hover:bg-[var(--color-soft-gold)] disabled:opacity-60"
                >
                  {paying ? "Recording..." : "Confirm & Record Expense"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Remove Staff Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-rose-500/45 bg-[var(--color-card-espresso)] p-6 shadow-2xl">
            <h3 className="font-display text-lg font-black text-[var(--color-warm-ivory)]">
              Remove Staff Member?
            </h3>
            <p className="mt-2 text-xs text-[var(--color-muted-beige)]">
              Are you sure you want to remove{" "}
              <strong className="text-[var(--color-warm-ivory)]">{confirmDelete.name}</strong> (
              {confirmDelete.role})? Historical salary expenses already recorded will stay intact.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="cursor-pointer rounded-xl border border-[var(--color-border-bronze)] px-4 py-2 text-xs font-semibold text-[var(--color-muted-beige)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteStaff}
                className="cursor-pointer rounded-xl bg-rose-700 px-4 py-2 text-xs font-extrabold text-white uppercase hover:bg-rose-600"
              >
                Remove Staff
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
