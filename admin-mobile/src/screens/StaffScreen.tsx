import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  BadgeIndianRupee,
  Edit3,
  Phone,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react-native";
import {
  createAdminStaff,
  deleteAdminStaff,
  fetchAdminStaff,
  payAdminStaffSalary,
  updateAdminStaff,
  type ApiStaff,
} from "../services/api";
import { formatINR, getTodayIST, THEME } from "../theme";
import { Badge, Card, EmptyState, PrimaryButton } from "../components/UI";

const PAYOUT_OPTIONS = [
  { key: "Daily Salary", label: "Day" },
  { key: "Weekly Salary", label: "Week" },
  { key: "Monthly Salary", label: "Month" },
  { key: "Festival Bonus", label: "Festival" },
  { key: "Salary Advance", label: "Salary Advance" },
];

export function StaffScreen() {
  const [staff, setStaff] = useState<ApiStaff[]>([]);
  const [roles, setRoles] = useState<string[]>([
    "Head Chef",
    "Biryani Master",
    "Tandoori & Grill Master",
    "Parotta Master",
    "Kitchen Helper",
    "Captain / Server",
    "Cashier",
    "Delivery Rider",
    "Cleaner",
    "Manager",
    "Other",
  ]);
  const [shifts, setShifts] = useState<string[]>([
    "Full Day",
    "Morning",
    "Evening",
    "Night",
  ]);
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
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Quick Salary Edit Modal
  const [salTarget, setSalTarget] = useState<ApiStaff | null>(null);
  const [salValue, setSalValue] = useState("");
  const [savingSal, setSavingSal] = useState(false);

  // Add/Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ApiStaff | null>(null);
  const [fName, setFName] = useState("");
  const [fPhone, setFPhone] = useState("");
  const [fRole, setFRole] = useState("Head Chef");
  const [fSalary, setFSalary] = useState("");
  const [fShift, setFShift] = useState("Full Day");
  const [fStatus, setFStatus] = useState<ApiStaff["status"]>("Active");
  const [saving, setSaving] = useState(false);

  // Pay Salary Modal
  const [payTarget, setPayTarget] = useState<ApiStaff | null>(null);
  const [payType, setPayType] = useState("Monthly Salary");
  const [payAmount, setPayAmount] = useState("");
  const [payDate, setPayDate] = useState(getTodayIST());
  const [payNote, setPayNote] = useState("");
  const [paying, setPaying] = useState(false);

  const load = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      try {
        const res = await fetchAdminStaff({
          search: search.trim(),
          role: roleFilter,
        });
        setStaff(res.staff);
        if (res.roles?.length) setRoles(res.roles);
        if (res.shifts?.length) setShifts(res.shifts);
        setSummary(res.summary);
      } catch (err) {
        Alert.alert("Staff Error", err instanceof Error ? err.message : "Failed to load");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [search, roleFilter]
  );

  useEffect(() => {
    load();
  }, [load]);

  const openAdd = () => {
    setEditing(null);
    setFName("");
    setFPhone("");
    setFRole(roles[0] || "Head Chef");
    setFSalary("");
    setFShift("Full Day");
    setFStatus("Active");
    setModalOpen(true);
  };

  const openEdit = (m: ApiStaff) => {
    setEditing(m);
    setFName(m.name);
    setFPhone(m.phone);
    setFRole(m.role);
    setFSalary(String(m.monthlySalary));
    setFShift(m.shift);
    setFStatus(m.status);
    setModalOpen(true);
  };

  const handleSaveStaff = async () => {
    const sal = Number(fSalary);
    if (!fName.trim() || !fPhone.trim() || !Number.isFinite(sal) || sal < 0) {
      Alert.alert("Missing Fields", "Enter staff name, phone, and valid salary.");
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await updateAdminStaff(editing._id, {
          name: fName.trim(),
          phone: fPhone.trim(),
          role: fRole,
          monthlySalary: sal,
          shift: fShift,
          status: fStatus,
        });
      } else {
        await createAdminStaff({
          name: fName.trim(),
          phone: fPhone.trim(),
          role: fRole,
          monthlySalary: sal,
          shift: fShift,
          status: fStatus,
          joiningDate: getTodayIST(),
        });
      }
      setModalOpen(false);
      await load(true);
    } catch (err) {
      Alert.alert("Error", err instanceof Error ? err.message : "Could not save staff");
    } finally {
      setSaving(false);
    }
  };

  const openPay = (m: ApiStaff) => {
    setPayTarget(m);
    setPayType("Monthly Salary");
    setPayAmount(String(m.monthlySalary || ""));
    setPayDate(getTodayIST());
    setPayNote("");
  };

  const onSelectPayType = (nextType: string) => {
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

  const handlePaySubmit = async () => {
    if (!payTarget) return;
    const amt = Number(payAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      Alert.alert("Invalid Amount", "Enter a payout amount above ₹0.");
      return;
    }
    setPaying(true);
    try {
      const res = await payAdminStaffSalary(payTarget._id, {
        amount: amt,
        date: payDate,
        payoutType: payType,
        note: payNote.trim(),
      });
      setPayTarget(null);
      Alert.alert("Salary Recorded", res.message);
      await load(true);
    } catch (err) {
      Alert.alert("Error", err instanceof Error ? err.message : "Payout failed");
    } finally {
      setPaying(false);
    }
  };

  const handleDelete = (m: ApiStaff) => {
    Alert.alert(`Remove ${m.name}?`, `Role: ${m.role}`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteAdminStaff(m._id);
            await load(true);
          } catch (err) {
            Alert.alert("Error", err instanceof Error ? err.message : "Delete failed");
          }
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => load(true)}
          tintColor={THEME.orange}
        />
      }
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topRow}>
        <View>
          <Text style={styles.kicker}>TEAM &amp; PAYROLL</Text>
          <Text style={styles.pageTitle}>Staff Management</Text>
        </View>
        <TouchableOpacity onPress={openAdd} style={styles.addBtn}>
          <Plus size={15} color="#FFF" />
          <Text style={styles.addBtnText}>Add Staff</Text>
        </TouchableOpacity>
      </View>

      {/* 4 KPI Chips */}
      <View style={styles.kpiGrid}>
        <Card style={styles.kpiBox}>
          <Text style={styles.kpiKey}>Active Team</Text>
          <Text style={styles.kpiVal}>{summary.activeStaff}</Text>
        </Card>
        <Card style={styles.kpiBox}>
          <Text style={styles.kpiKey}>On Leave</Text>
          <Text style={[styles.kpiVal, { color: THEME.amberText }]}>
            {summary.onLeaveStaff}
          </Text>
        </Card>
        <Card style={styles.kpiBox}>
          <Text style={styles.kpiKey}>Monthly Payroll</Text>
          <Text style={[styles.kpiVal, { color: THEME.orangeDark }]}>
            {formatINR(summary.monthlyPayroll)}
          </Text>
        </Card>
        <Card style={styles.kpiBox}>
          <Text style={styles.kpiKey}>Paid This Month</Text>
          <Text style={[styles.kpiVal, { color: THEME.greenText }]}>
            {formatINR(summary.paidThisMonth)}
          </Text>
        </Card>
      </View>

      <View style={styles.searchWrap}>
        <Search size={16} color={THEME.inkMuted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search staff by name or phone..."
          placeholderTextColor={THEME.inkLight}
          style={styles.searchInput}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ flexDirection: "row", gap: 6 }}>
          {["All", ...roles].map((r) => (
            <TouchableOpacity
              key={r}
              onPress={() => setRoleFilter(r)}
              style={[styles.chip, roleFilter === r && styles.chipActive]}
            >
              <Text style={[styles.chipText, roleFilter === r && { color: "#FFF" }]}>
                {r}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {loading && staff.length === 0 ? (
        <ActivityIndicator size="large" color={THEME.orange} />
      ) : staff.length === 0 ? (
        <EmptyState
          title="No staff members yet"
          subtitle="Tap Add Staff to add chefs, captains, and riders."
        />
      ) : (
        staff.map((m) => (
          <Card key={m._id}>
            <View style={styles.staffHead}>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Text style={styles.staffName}>{m.name}</Text>
                  <Badge
                    label={m.status}
                    tone={
                      m.status === "Active"
                        ? "green"
                        : m.status === "On Leave"
                        ? "amber"
                        : "neutral"
                    }
                  />
                </View>
                <Text style={styles.staffRole}>
                  {m.role} · {m.shift}
                </Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 3 }}>
                  <Phone size={12} color={THEME.orange} />
                  <Text style={styles.staffPhone}>{m.phone}</Text>
                </View>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text style={styles.salAmt}>{formatINR(m.monthlySalary)}</Text>
                <Text style={styles.salPer}>/ mo</Text>
                <TouchableOpacity
                  onPress={() => {
                    setSalTarget(m);
                    setSalValue(String(m.monthlySalary));
                  }}
                >
                  <Text style={styles.editSalLink}>Edit Salary</Text>
                </TouchableOpacity>
              </View>
            </View>

            {m.lastSalaryPaidDate ? (
              <Text style={styles.lastPaid}>
                Last Paid: {formatINR(m.lastSalaryPaidAmount)} on {m.lastSalaryPaidDate}
              </Text>
            ) : null}

            <View style={styles.staffActions}>
              <TouchableOpacity
                onPress={() => openPay(m)}
                style={styles.payBtn}
                activeOpacity={0.85}
              >
                <BadgeIndianRupee size={14} color="#FFF" />
                <Text style={styles.payBtnText}>Pay Salary</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => openEdit(m)} style={styles.iconAction}>
                <Edit3 size={15} color={THEME.ink} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleDelete(m)}
                style={[styles.iconAction, { backgroundColor: THEME.redBg }]}
              >
                <Trash2 size={15} color={THEME.redText} />
              </TouchableOpacity>
            </View>
          </Card>
        ))
      )}

      {/* Add / Edit Staff Modal */}
      <Modal visible={modalOpen} animationType="slide" transparent onRequestClose={() => setModalOpen(false)}>
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHead}>
              <Text style={styles.sheetTitle}>
                {editing ? "Edit Staff Member" : "Add Staff Member"}
              </Text>
              <TouchableOpacity onPress={() => setModalOpen(false)}>
                <X size={20} color={THEME.ink} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 430 }}>
              <Text style={styles.label}>FULL NAME *</Text>
              <TextInput value={fName} onChangeText={setFName} placeholder="e.g. Murugan" style={styles.input} />

              <Text style={styles.label}>PHONE NUMBER *</Text>
              <TextInput value={fPhone} onChangeText={setFPhone} keyboardType="phone-pad" placeholder="9876543210" style={styles.input} />

              <Text style={styles.label}>MONTHLY SALARY (INR) *</Text>
              <TextInput value={fSalary} onChangeText={setFSalary} keyboardType="numeric" placeholder="18000" style={styles.input} />

              <Text style={styles.label}>ROLE</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={{ flexDirection: "row", gap: 6, marginBottom: 6 }}>
                  {roles.map((r) => (
                    <TouchableOpacity
                      key={r}
                      onPress={() => setFRole(r)}
                      style={[styles.chip, fRole === r && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, fRole === r && { color: "#FFF" }]}>
                        {r}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                {/* Quick Edit Salary Modal */}
      <Modal
        visible={Boolean(salTarget)}
        animationType="fade"
        transparent
        onRequestClose={() => setSalTarget(null)}
      >
        <View style={[styles.backdrop, { justifyContent: "center", padding: 20 }]}>
          <View style={[styles.sheet, { borderRadius: 22 }]}>
            <View style={styles.sheetHead}>
              <Text style={styles.sheetTitle}>Edit Salary — {salTarget?.name}</Text>
              <TouchableOpacity onPress={() => setSalTarget(null)}>
                <X size={20} color={THEME.ink} />
              </TouchableOpacity>
            </View>
            <Text style={styles.label}>MONTHLY SALARY (INR) *</Text>
            <TextInput
              value={salValue}
              onChangeText={setSalValue}
              keyboardType="numeric"
              style={styles.input}
            />
            <PrimaryButton
              title={savingSal ? "Updating..." : "Update Salary"}
              loading={savingSal}
              onPress={async () => {
                if (!salTarget) return;
                const v = Number(salValue);
                if (!Number.isFinite(v) || v < 0) {
                  Alert.alert("Invalid Salary", "Enter a valid amount.");
                  return;
                }
                setSavingSal(true);
                try {
                  await updateAdminStaff(salTarget._id, { monthlySalary: v });
                  setSalTarget(null);
                  await load(true);
                } catch (err) {
                  Alert.alert("Error", err instanceof Error ? err.message : "Failed");
                } finally {
                  setSavingSal(false);
                }
              }}
              style={{ marginTop: 14 }}
            />
          </View>
        </View>
      </Modal>
    </ScrollView>

              <Text style={styles.label}>SHIFT &amp; STATUS</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                {shifts.map((sh) => (
                  <TouchableOpacity
                    key={sh}
                    onPress={() => setFShift(sh)}
                    style={[styles.chip, fShift === sh && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, fShift === sh && { color: "#FFF" }]}>
                      {sh}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={{ flexDirection: "row", gap: 6, marginTop: 8 }}>
                {(["Active", "On Leave", "Inactive"] as const).map((st) => (
                  <TouchableOpacity
                    key={st}
                    onPress={() => setFStatus(st)}
                    style={[styles.chip, fStatus === st && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, fStatus === st && { color: "#FFF" }]}>
                      {st}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              {/* Quick Edit Salary Modal */}
      <Modal
        visible={Boolean(salTarget)}
        animationType="fade"
        transparent
        onRequestClose={() => setSalTarget(null)}
      >
        <View style={[styles.backdrop, { justifyContent: "center", padding: 20 }]}>
          <View style={[styles.sheet, { borderRadius: 22 }]}>
            <View style={styles.sheetHead}>
              <Text style={styles.sheetTitle}>Edit Salary — {salTarget?.name}</Text>
              <TouchableOpacity onPress={() => setSalTarget(null)}>
                <X size={20} color={THEME.ink} />
              </TouchableOpacity>
            </View>
            <Text style={styles.label}>MONTHLY SALARY (INR) *</Text>
            <TextInput
              value={salValue}
              onChangeText={setSalValue}
              keyboardType="numeric"
              style={styles.input}
            />
            <PrimaryButton
              title={savingSal ? "Updating..." : "Update Salary"}
              loading={savingSal}
              onPress={async () => {
                if (!salTarget) return;
                const v = Number(salValue);
                if (!Number.isFinite(v) || v < 0) {
                  Alert.alert("Invalid Salary", "Enter a valid amount.");
                  return;
                }
                setSavingSal(true);
                try {
                  await updateAdminStaff(salTarget._id, { monthlySalary: v });
                  setSalTarget(null);
                  await load(true);
                } catch (err) {
                  Alert.alert("Error", err instanceof Error ? err.message : "Failed");
                } finally {
                  setSavingSal(false);
                }
              }}
              style={{ marginTop: 14 }}
            />
          </View>
        </View>
      </Modal>
    </ScrollView>

            <PrimaryButton
              title={saving ? "Saving..." : editing ? "Save Changes" : "Add Staff"}
              loading={saving}
              onPress={handleSaveStaff}
              style={{ marginTop: 14 }}
            />
          </View>
        </View>
      </Modal>

      {/* Pay Salary Modal (Day / Week / Month / Festival / Salary Advance) */}
      <Modal
        visible={Boolean(payTarget)}
        animationType="slide"
        transparent
        onRequestClose={() => setPayTarget(null)}
      >
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHead}>
              <View>
                <Text style={styles.sheetTitle}>Pay Salary — {payTarget?.name}</Text>
                <Text style={{ fontSize: 11.5, color: THEME.inkMuted }}>
                  Syncs automatically to Staff salary expenses
                </Text>
              </View>
              <TouchableOpacity onPress={() => setPayTarget(null)}>
                <X size={20} color={THEME.ink} />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>PAYOUT TYPE</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
              {PAYOUT_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.key}
                  onPress={() => onSelectPayType(opt.key)}
                  style={[styles.chip, payType === opt.key && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      payType === opt.key && { color: "#FFF" },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={{ flexDirection: "row", gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>AMOUNT (INR) *</Text>
                <TextInput
                  value={payAmount}
                  onChangeText={setPayAmount}
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>IST DATE</Text>
                <TextInput
                  value={payDate}
                  onChangeText={setPayDate}
                  placeholder="YYYY-MM-DD"
                  style={styles.input}
                />
              </View>
            </View>

            <Text style={styles.label}>NOTE (OPTIONAL)</Text>
            <TextInput
              value={payNote}
              onChangeText={setPayNote}
              placeholder="Cash / UPI ref..."
              style={styles.input}
            />

            <PrimaryButton
              title={paying ? "Recording..." : "Confirm & Record Expense"}
              loading={paying}
              onPress={handlePaySubmit}
              style={{ marginTop: 14 }}
            />
          </View>
        </View>
      </Modal>
      {/* Quick Edit Salary Modal */}
      <Modal
        visible={Boolean(salTarget)}
        animationType="fade"
        transparent
        onRequestClose={() => setSalTarget(null)}
      >
        <View style={[styles.backdrop, { justifyContent: "center", padding: 20 }]}>
          <View style={[styles.sheet, { borderRadius: 22 }]}>
            <View style={styles.sheetHead}>
              <Text style={styles.sheetTitle}>Edit Salary — {salTarget?.name}</Text>
              <TouchableOpacity onPress={() => setSalTarget(null)}>
                <X size={20} color={THEME.ink} />
              </TouchableOpacity>
            </View>
            <Text style={styles.label}>MONTHLY SALARY (INR) *</Text>
            <TextInput
              value={salValue}
              onChangeText={setSalValue}
              keyboardType="numeric"
              style={styles.input}
            />
            <PrimaryButton
              title={savingSal ? "Updating..." : "Update Salary"}
              loading={savingSal}
              onPress={async () => {
                if (!salTarget) return;
                const v = Number(salValue);
                if (!Number.isFinite(v) || v < 0) {
                  Alert.alert("Invalid Salary", "Enter a valid amount.");
                  return;
                }
                setSavingSal(true);
                try {
                  await updateAdminStaff(salTarget._id, { monthlySalary: v });
                  setSalTarget(null);
                  await load(true);
                } catch (err) {
                  Alert.alert("Error", err instanceof Error ? err.message : "Failed");
                } finally {
                  setSavingSal(false);
                }
              }}
              style={{ marginTop: 14 }}
            />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: THEME.bg },
  container: { padding: 16, gap: 12, paddingBottom: 30 },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  kicker: { fontSize: 10.5, fontWeight: "800", color: THEME.orange, letterSpacing: 1 },
  pageTitle: { fontSize: 22, fontWeight: "900", color: THEME.ink, marginTop: 2 },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: THEME.orange,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 99,
  },
  addBtnText: { color: "#FFF", fontSize: 12.5, fontWeight: "800" },
  kpiGrid: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  kpiBox: { width: "48.4%", padding: 12 },
  kpiKey: { fontSize: 11, color: THEME.inkMuted, fontWeight: "600" },
  kpiVal: { fontSize: 18, fontWeight: "900", color: THEME.ink, marginTop: 3 },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: THEME.card,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: THEME.border,
    paddingHorizontal: 14,
    paddingVertical: 9,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 13, color: THEME.ink, fontWeight: "600" },
  staffHead: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  staffName: { fontSize: 15.5, fontWeight: "900", color: THEME.ink },
  staffRole: { fontSize: 12, color: THEME.orangeDark, fontWeight: "700", marginTop: 2 },
  staffPhone: { fontSize: 11.5, color: THEME.inkMuted },
  salAmt: { fontSize: 16, fontWeight: "900", color: THEME.ink },
  salPer: { fontSize: 10.5, color: THEME.inkMuted },
  editSalLink: {
    marginTop: 2,
    fontSize: 11,
    fontWeight: "800",
    color: THEME.orangeDark,
    textDecorationLine: "underline",
  },
  lastPaid: {
    marginTop: 8,
    fontSize: 11,
    color: THEME.inkMuted,
    backgroundColor: THEME.bg,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  staffActions: { flexDirection: "row", gap: 8, marginTop: 12 },
  payBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: THEME.orange,
    borderRadius: 99,
    paddingVertical: 10,
  },
  payBtnText: { fontSize: 12.5, fontWeight: "800", color: "#FFF" },
  iconAction: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: THEME.inputBg,
    alignItems: "center",
    justifyContent: "center",
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(17,24,39,0.5)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: THEME.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
    paddingBottom: 28,
  },
  sheetHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sheetTitle: { fontSize: 17, fontWeight: "900", color: THEME.ink },
  label: {
    fontSize: 10.5,
    fontWeight: "800",
    color: THEME.inkMuted,
    marginBottom: 5,
    marginTop: 9,
  },
  input: {
    backgroundColor: THEME.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    color: THEME.ink,
    fontWeight: "600",
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 99,
    backgroundColor: THEME.inputBg,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  chipActive: { backgroundColor: THEME.orange, borderColor: THEME.orange },
  chipText: { fontSize: 12, fontWeight: "700", color: THEME.ink },
});
