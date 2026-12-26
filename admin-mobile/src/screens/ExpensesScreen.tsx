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
import { Edit3, Plus, Search, Trash2, X } from "lucide-react-native";
import {
  createAdminExpense,
  deleteAdminExpense,
  fetchAdminExpenses,
  updateAdminExpense,
  type ApiExpense,
  type ExpensePreset,
} from "../services/api";
import { formatINR, getTodayIST, THEME } from "../theme";
import { Badge, Card, EmptyState, PrimaryButton } from "../components/UI";

const FALLBACK_CATS = [
  "Vegetables and groceries",
  "Chicken and meat purchase",
  "Seafood purchase",
  "Staff salary",
  "Electricity",
  "Rent",
  "Gas",
  "Maintenance",
  "Transportation",
  "Other expenses",
];

export function ExpensesScreen() {
  const [expenses, setExpenses] = useState<ApiExpense[]>([]);
  const [categories, setCategories] = useState<string[]>(FALLBACK_CATS);
  const [presets, setPresets] = useState<ExpensePreset[]>([]);
  const [summary, setSummary] = useState({
    filteredTotal: 0,
    todayTotal: 0,
    weekTotal: 0,
    monthTotal: 0,
  });
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Add / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ApiExpense | null>(null);
  const [fName, setFName] = useState("");
  const [fCat, setFCat] = useState(FALLBACK_CATS[0]);
  const [fAmt, setFAmt] = useState("");
  const [fDate, setFDate] = useState(getTodayIST());
  const [fDesc, setFDesc] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      try {
        const res = await fetchAdminExpenses({
          search: search.trim(),
          category: catFilter,
        });
        setExpenses(res.expenses);
        if (res.categories?.length) setCategories(res.categories);
        setPresets(res.presets || []);
        setSummary(res.summary);
      } catch (err) {
        Alert.alert("Expenses Error", err instanceof Error ? err.message : "Load failed");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [search, catFilter]
  );

  useEffect(() => {
    load();
  }, [load]);

  const openAdd = (preset?: ExpensePreset) => {
    setEditing(null);
    setFName(preset?.name || "");
    setFCat(preset?.category || categories[0] || FALLBACK_CATS[0]);
    setFAmt(preset?.suggestedAmount ? String(preset.suggestedAmount) : "");
    setFDate(getTodayIST());
    setFDesc(preset?.description || "");
    setModalOpen(true);
  };

  const openEdit = (ex: ApiExpense) => {
    setEditing(ex);
    setFName(ex.name);
    setFCat(ex.category);
    setFAmt(String(ex.amount));
    setFDate(ex.istDate || getTodayIST());
    setFDesc(ex.description || "");
    setModalOpen(true);
  };

  const handleSave = async () => {
    const amt = Number(fAmt);
    if (!fName.trim() || !Number.isFinite(amt) || amt <= 0) {
      Alert.alert("Invalid Expense", "Enter a name and amount above ₹0.");
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await updateAdminExpense(editing._id, {
          name: fName.trim(),
          category: fCat,
          amount: amt,
          date: fDate,
          description: fDesc.trim(),
        });
      } else {
        await createAdminExpense({
          name: fName.trim(),
          category: fCat,
          amount: amt,
          date: fDate,
          description: fDesc.trim(),
        });
      }
      setModalOpen(false);
      await load(true);
    } catch (err) {
      Alert.alert("Error", err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (ex: ApiExpense) => {
    Alert.alert(`Delete "${ex.name}"?`, `Amount: ${formatINR(ex.amount)}`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteAdminExpense(ex._id);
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
          <Text style={styles.kicker}>COST TRACKING &amp; TN PRESETS</Text>
          <Text style={styles.pageTitle}>Expense Management</Text>
        </View>
        <TouchableOpacity onPress={() => openAdd()} style={styles.addBtn}>
          <Plus size={15} color="#FFF" />
          <Text style={styles.addBtnText}>Add</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.kpiRow}>
        <Card style={styles.kpiCard}>
          <Text style={styles.kpiK}>Today</Text>
          <Text style={styles.kpiV}>{formatINR(summary.todayTotal)}</Text>
        </Card>
        <Card style={styles.kpiCard}>
          <Text style={styles.kpiK}>This Week</Text>
          <Text style={styles.kpiV}>{formatINR(summary.weekTotal)}</Text>
        </Card>
        <Card style={styles.kpiCard}>
          <Text style={styles.kpiK}>This Month</Text>
          <Text style={[styles.kpiV, { color: THEME.redText }]}>
            {formatINR(summary.monthTotal)}
          </Text>
        </Card>
      </View>

      {presets.length > 0 ? (
        <View>
          <Text style={styles.presetLabel}>QUICK TAMIL NADU HOTEL PRESETS (TAP TO ADD)</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={{ flexDirection: "row", gap: 7 }}>
              {presets.slice(0, 12).map((p, idx) => (
                <TouchableOpacity
                  key={`${p.name}-${idx}`}
                  onPress={() => openAdd(p)}
                  style={styles.presetChip}
                >
                  <Text style={styles.presetText}>+ {p.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
      ) : null}

      <View style={styles.searchWrap}>
        <Search size={16} color={THEME.inkMuted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search expenses..."
          placeholderTextColor={THEME.inkLight}
          style={styles.searchInput}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ flexDirection: "row", gap: 6 }}>
          {["All", ...categories].map((c) => (
            <TouchableOpacity
              key={c}
              onPress={() => setCatFilter(c)}
              style={[styles.chip, catFilter === c && styles.chipActive]}
            >
              <Text style={[styles.chipText, catFilter === c && { color: "#FFF" }]}>
                {c}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {loading && expenses.length === 0 ? (
        <ActivityIndicator size="large" color={THEME.orange} />
      ) : expenses.length === 0 ? (
        <EmptyState title="No expenses logged" subtitle="Tap + Add or pick a preset above." />
      ) : (
        expenses.map((ex) => (
          <Card key={ex._id}>
            <View style={styles.exRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.exName}>{ex.name}</Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4 }}>
                  <Badge label={ex.category} tone="neutral" />
                  <Text style={styles.exDate}>{ex.istDate}</Text>
                </View>
                {ex.description ? (
                  <Text style={styles.exDesc}>{ex.description}</Text>
                ) : null}
              </View>
              <View style={{ alignItems: "flex-end", gap: 6 }}>
                <Text style={styles.exAmt}>{formatINR(ex.amount)}</Text>
                <View style={{ flexDirection: "row", gap: 6 }}>
                  <TouchableOpacity onPress={() => openEdit(ex)} style={styles.iconBtn}>
                    <Edit3 size={14} color={THEME.ink} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleDelete(ex)}
                    style={[styles.iconBtn, { backgroundColor: THEME.redBg }]}
                  >
                    <Trash2 size={14} color={THEME.redText} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Card>
        ))
      )}

      {/* Add / Edit Expense Modal */}
      <Modal
        visible={modalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setModalOpen(false)}
      >
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHead}>
              <Text style={styles.sheetTitle}>
                {editing ? "Edit Expense" : "Record Expense"}
              </Text>
              <TouchableOpacity onPress={() => setModalOpen(false)}>
                <X size={20} color={THEME.ink} />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>EXPENSE NAME *</Text>
            <TextInput value={fName} onChangeText={setFName} placeholder="e.g. Chicken & Mutton Purchase" style={styles.input} />

            <View style={{ flexDirection: "row", gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>AMOUNT (INR) *</Text>
                <TextInput value={fAmt} onChangeText={setFAmt} keyboardType="numeric" placeholder="2500" style={styles.input} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>DATE (IST)</Text>
                <TextInput value={fDate} onChangeText={setFDate} placeholder="YYYY-MM-DD" style={styles.input} />
              </View>
            </View>

            <Text style={styles.label}>CATEGORY</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: "row", gap: 6 }}>
                {categories.map((c) => (
                  <TouchableOpacity
                    key={c}
                    onPress={() => setFCat(c)}
                    style={[styles.chip, fCat === c && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, fCat === c && { color: "#FFF" }]}>
                      {c}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <Text style={styles.label}>NOTES (OPTIONAL)</Text>
            <TextInput value={fDesc} onChangeText={setFDesc} placeholder="Bill ref / vendor..." style={styles.input} />

            <PrimaryButton
              title={saving ? "Saving..." : editing ? "Save Expense" : "Add Expense"}
              loading={saving}
              onPress={handleSave}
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
  pageTitle: { fontSize: 22, fontWeight: "900", color: THEME.ink },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: THEME.orange,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 99,
  },
  addBtnText: { color: "#FFF", fontSize: 12.5, fontWeight: "800" },
  kpiRow: { flexDirection: "row", gap: 8 },
  kpiCard: { flex: 1, padding: 11 },
  kpiK: { fontSize: 10.5, color: THEME.inkMuted, fontWeight: "600" },
  kpiV: { fontSize: 15, fontWeight: "900", color: THEME.ink, marginTop: 2 },
  presetLabel: { fontSize: 10, fontWeight: "800", color: THEME.orangeDark, marginBottom: 6 },
  presetChip: {
    backgroundColor: THEME.peachTint,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: "#FAD9C1",
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  presetText: { fontSize: 11.5, fontWeight: "700", color: THEME.orangeDark },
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
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 99,
    backgroundColor: THEME.card,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  chipActive: { backgroundColor: THEME.orange, borderColor: THEME.orange },
  chipText: { fontSize: 11.5, fontWeight: "700", color: THEME.ink },
  exRow: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  exName: { fontSize: 14, fontWeight: "800", color: THEME.ink },
  exDate: { fontSize: 11, color: THEME.inkMuted },
  exDesc: { fontSize: 11.5, color: THEME.inkMuted, marginTop: 4 },
  exAmt: { fontSize: 15.5, fontWeight: "900", color: THEME.redText },
  iconBtn: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: THEME.inputBg,
    alignItems: "center",
    justifyContent: "center",
  },
  backdrop: { flex: 1, backgroundColor: "rgba(17,24,39,0.5)", justifyContent: "flex-end" },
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
    marginBottom: 8,
  },
  sheetTitle: { fontSize: 17, fontWeight: "900", color: THEME.ink },
  label: { fontSize: 10.5, fontWeight: "800", color: THEME.inkMuted, marginBottom: 5, marginTop: 9 },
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
});
