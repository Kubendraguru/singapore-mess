import React, { useCallback, useEffect, useMemo, useState } from "react";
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
  Armchair,
  Edit3,
  Link2,
  Plus,
  Receipt,
  Trash2,
  Unlink,
  Users,
  X,
} from "lucide-react-native";
import {
  combineAdminTables,
  createAdminTable,
  deleteAdminTable,
  fetchAdminTables,
  splitAdminTables,
  updateAdminOrderStatus,
  updateAdminTable,
  type ApiOrder,
  type ApiTable,
} from "../services/api";
import { formatINR, THEME } from "../theme";
import { Badge, Card, OutlineButton, PeachCard, PrimaryButton } from "../components/UI";

export interface TableOrderPreset {
  tableNumbers: number[];
  seatCodes: string[];
  activeSeatCode: string;
  combinedGroupId?: string;
  seatLabel?: string;
  nonce: number;
}

export function TablesScreen({
  onStartOrderForPreset,
  onPrintOrder,
}: {
  onStartOrderForPreset: (preset: TableOrderPreset) => void;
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
  const [refreshing, setRefreshing] = useState(false);

  // Combine selection
  const [combineMode, setCombineMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [combineLabel, setCombineLabel] = useState("");
  const [combining, setCombining] = useState(false);

  // Add / Edit Table Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ApiTable | null>(null);
  const [fNumber, setFNumber] = useState("");
  const [fLabel, setFLabel] = useState("");
  const [fChairs, setFChairs] = useState("4");
  const [fSection, setFSection] = useState("Main Hall");
  const [fNotes, setFNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await fetchAdminTables();
      setTables(res.tables);
      if (res.sections?.length) setSections(res.sections);
      setActiveOrders(res.activeOrders || []);
      setSummary(res.summary);
    } catch (err) {
      Alert.alert("Tables Error", err instanceof Error ? err.message : "Failed to load tables");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const combinedGroups = useMemo(() => {
    const map = new Map<
      string,
      { groupId: string; label: string; tables: ApiTable[] }
    >();
    for (const t of tables) {
      if (!t.combinedGroupId) continue;
      const g = map.get(t.combinedGroupId);
      if (g) g.tables.push(t);
      else {
        map.set(t.combinedGroupId, {
          groupId: t.combinedGroupId,
          label: t.combinedLabel || `Table ${t.tableNumber}`,
          tables: [t],
        });
      }
    }
    return Array.from(map.values());
  }, [tables]);

  const seatOrderMap = useMemo(() => {
    const m = new Map<string, ApiOrder>();
    for (const ord of activeOrders) {
      for (const sc of ord.seatCodes || []) {
        if (!m.has(sc)) m.set(sc, ord);
      }
    }
    return m;
  }, [activeOrders]);

  const openAdd = () => {
    const nextNum = tables.reduce((mx, t) => Math.max(mx, t.tableNumber), 0) + 1;
    setEditing(null);
    setFNumber(String(nextNum));
    setFLabel(`Table ${nextNum}`);
    setFChairs("4");
    setFSection("Main Hall");
    setFNotes("");
    setModalOpen(true);
  };

  const openEdit = (t: ApiTable) => {
    setEditing(t);
    setFNumber(String(t.tableNumber));
    setFLabel(t.label || `Table ${t.tableNumber}`);
    setFChairs(String(t.chairCount));
    setFSection(t.section || "Main Hall");
    setFNotes(t.notes || "");
    setModalOpen(true);
  };

  const handleSaveTable = async () => {
    const num = Number(fNumber);
    const ch = Number(fChairs);
    if (!Number.isFinite(num) || num < 1) {
      Alert.alert("Invalid Number", "Enter a valid table number (1 or higher).");
      return;
    }
    if (!Number.isFinite(ch) || ch < 1 || ch > 24) {
      Alert.alert("Invalid Chairs", "Chair count must be between 1 and 24.");
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await updateAdminTable(editing._id, {
          tableNumber: num,
          label: fLabel.trim() || `Table ${num}`,
          chairCount: ch,
          section: fSection,
          notes: fNotes.trim(),
        });
      } else {
        await createAdminTable({
          tableNumber: num,
          label: fLabel.trim() || `Table ${num}`,
          chairCount: ch,
          section: fSection,
          notes: fNotes.trim(),
        });
      }
      setModalOpen(false);
      await load(true);
    } catch (err) {
      Alert.alert("Error", err instanceof Error ? err.message : "Could not save table");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (t: ApiTable) => {
    Alert.alert(
      `Remove ${t.label || `Table ${t.tableNumber}`}?`,
      `Deletes Table ${t.tableNumber} (${t.chairCount} chairs). Past bills remain intact.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteAdminTable(t._id);
              await load(true);
            } catch (err) {
              Alert.alert("Error", err instanceof Error ? err.message : "Delete failed");
            }
          },
        },
      ]
    );
  };

  const handleCombine = async () => {
    if (selectedIds.length < 2) {
      Alert.alert("Select Tables", "Select at least 2 tables to combine into one bill.");
      return;
    }
    setCombining(true);
    try {
      await combineAdminTables({
        tableIds: selectedIds,
        customLabel: combineLabel.trim(),
      });
      setSelectedIds([]);
      setCombineLabel("");
      setCombineMode(false);
      await load(true);
    } catch (err) {
      Alert.alert("Combine Error", err instanceof Error ? err.message : "Failed to combine");
    } finally {
      setCombining(false);
    }
  };

  const handleSplit = async (groupId: string) => {
    try {
      await splitAdminTables({ combinedGroupId: groupId });
      await load(true);
    } catch (err) {
      Alert.alert("Split Error", err instanceof Error ? err.message : "Failed to split");
    }
  };

  const handleSeatTap = (table: ApiTable, chairNum: number) => {
    const code = `${table.tableNumber}.${chairNum}`;
    if (table.combinedGroupId) {
      const grp = tables
        .filter((t) => t.combinedGroupId === table.combinedGroupId)
        .sort((a, b) => a.tableNumber - b.tableNumber);
      onStartOrderForPreset({
        tableNumbers: grp.map((t) => t.tableNumber),
        seatCodes: [code],
        activeSeatCode: code,
        combinedGroupId: table.combinedGroupId,
        seatLabel: table.combinedLabel || grp.map((t) => `Table ${t.tableNumber}`).join(" + "),
        nonce: Date.now(),
      });
      return;
    }
    onStartOrderForPreset({
      tableNumbers: [table.tableNumber],
      seatCodes: [code],
      activeSeatCode: code,
      seatLabel: `Table ${code}`,
      nonce: Date.now(),
    });
  };

  const cycleStatus = async (table: ApiTable) => {
    const order: ApiTable["status"][] = ["Available", "Occupied", "Reserved"];
    const next = order[(order.indexOf(table.status) + 1) % order.length];
    try {
      await updateAdminTable(table._id, { status: next });
      await load(true);
    } catch {
      // ignore
    }
  };

  if (loading && tables.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={THEME.orange} />
      </View>
    );
  }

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
      {/* Title + Add */}
      <View style={styles.topRow}>
        <View>
          <Text style={styles.kicker}>FLOOR PLAN &amp; CHAIR CODES</Text>
          <Text style={styles.pageTitle}>Tables &amp; Chairs</Text>
        </View>
        <TouchableOpacity onPress={openAdd} style={styles.addBtn} activeOpacity={0.85}>
          <Plus size={15} color="#FFF" />
          <Text style={styles.addBtnText}>Add Table</Text>
        </TouchableOpacity>
      </View>

      {/* Stat Pills */}
      <View style={styles.statRow}>
        <Card style={styles.statTile}>
          <Text style={styles.statVal}>{summary.totalTables}</Text>
          <Text style={styles.statKey}>Tables</Text>
        </Card>
        <Card style={styles.statTile}>
          <Text style={[styles.statVal, { color: THEME.orange }]}>{summary.totalChairs}</Text>
          <Text style={styles.statKey}>Chairs</Text>
        </Card>
        <Card style={styles.statTile}>
          <Text style={[styles.statVal, { color: THEME.greenText }]}>
            {summary.availableTables}
          </Text>
          <Text style={styles.statKey}>Free</Text>
        </Card>
        <Card style={styles.statTile}>
          <Text style={styles.statVal}>{summary.combinedGroups}</Text>
          <Text style={styles.statKey}>Combined</Text>
        </Card>
      </View>

      {/* Combine Mode Bar */}
      <Card>
        <View style={styles.combineHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.combineTitle}>Combine Tables (1 Family Bill)</Text>
            <Text style={styles.combineSub}>
              Join 2+ tables for relatives and take a single combined bill.
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              setCombineMode((v) => !v);
              setSelectedIds([]);
            }}
            style={[
              styles.combineToggle,
              combineMode && { backgroundColor: THEME.orange, borderColor: THEME.orange },
            ]}
          >
            <Link2 size={14} color={combineMode ? "#FFF" : THEME.orangeDark} />
            <Text
              style={[
                styles.combineToggleText,
                combineMode && { color: "#FFF" },
              ]}
            >
              {combineMode ? "Cancel" : "Combine"}
            </Text>
          </TouchableOpacity>
        </View>

        {combineMode ? (
          <View style={{ marginTop: 10, gap: 8 }}>
            <TextInput
              value={combineLabel}
              onChangeText={setCombineLabel}
              placeholder="Optional group label (e.g. Table 1+2 Family)"
              placeholderTextColor={THEME.inkLight}
              style={styles.input}
            />
            <PrimaryButton
              title={
                combining
                  ? "Combining..."
                  : `Combine ${selectedIds.length} Selected Tables`
              }
              disabled={selectedIds.length < 2}
              loading={combining}
              onPress={handleCombine}
              style={{ paddingVertical: 10 }}
            />
          </View>
        ) : null}
      </Card>

      {/* Active Combined Groups */}
      {combinedGroups.map((grp) => (
        <PeachCard key={grp.groupId}>
          <View style={styles.grpRow}>
            <Users size={18} color={THEME.orangeDark} />
            <View style={{ flex: 1 }}>
              <Text style={styles.grpTitle}>{grp.label}</Text>
              <Text style={styles.grpSub}>
                {grp.tables.length} tables ·{" "}
                {grp.tables.reduce((s, t) => s + t.chairCount, 0)} chairs joined
              </Text>
            </View>
          </View>
          <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
            <PrimaryButton
              title="Take One Bill Order"
              onPress={() =>
                onStartOrderForPreset({
                  tableNumbers: grp.tables.map((t) => t.tableNumber),
                  seatCodes: [],
                  activeSeatCode: `${grp.tables[0].tableNumber}.1`,
                  combinedGroupId: grp.groupId,
                  seatLabel: grp.label,
                  nonce: Date.now(),
                })
              }
              icon={<Receipt size={14} color="#FFF" />}
              style={{ flex: 1, paddingVertical: 10 }}
            />
            <OutlineButton
              title="Split"
              danger
              onPress={() => handleSplit(grp.groupId)}
              icon={<Unlink size={14} color={THEME.redText} />}
            />
          </View>
        </PeachCard>
      ))}

      {/* Table Cards */}
      {tables.map((table) => {
        const selected = selectedIds.includes(table._id);
        const chairs = Array.from({ length: table.chairCount }, (_, i) => i + 1);
        const tone =
          table.status === "Available"
            ? "green"
            : table.status === "Combined"
            ? "orange"
            : table.status === "Occupied"
            ? "amber"
            : "sky";

        return (
          <Card
            key={table._id}
            style={
              selected
                ? { borderColor: THEME.orange, borderWidth: 2, backgroundColor: THEME.peachStart }
                : undefined
            }
          >
            <View style={styles.tableHead}>
              <View style={{ flex: 1 }}>
                <View style={styles.tableTitleRow}>
                  <Text style={styles.tableName}>
                    {table.label || `Table ${table.tableNumber}`}
                  </Text>
                  <TouchableOpacity onPress={() => cycleStatus(table)}>
                    <Badge label={table.status} tone={tone} />
                  </TouchableOpacity>
                </View>
                <Text style={styles.tableMeta}>
                  #{table.tableNumber} · {table.chairCount} Chairs · {table.section}
                </Text>
                {table.combinedLabel ? (
                  <Text style={styles.joinedTag}>Joined: {table.combinedLabel}</Text>
                ) : null}
              </View>

              <View style={styles.tableIcons}>
                {combineMode ? (
                  <TouchableOpacity
                    onPress={() =>
                      setSelectedIds((prev) =>
                        prev.includes(table._id)
                          ? prev.filter((id) => id !== table._id)
                          : [...prev, table._id]
                      )
                    }
                    style={[
                      styles.selectCircle,
                      selected && { backgroundColor: THEME.orange, borderColor: THEME.orange },
                    ]}
                  >
                    <Text
                      style={{
                        color: selected ? "#FFF" : THEME.inkMuted,
                        fontSize: 11,
                        fontWeight: "800",
                      }}
                    >
                      {selected ? "✓" : "+"}
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <>
                    <TouchableOpacity
                      onPress={() => openEdit(table)}
                      style={styles.smallIconBtn}
                    >
                      <Edit3 size={15} color={THEME.ink} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleDelete(table)}
                      style={[styles.smallIconBtn, { backgroundColor: THEME.redBg }]}
                    >
                      <Trash2 size={15} color={THEME.redText} />
                    </TouchableOpacity>
                  </>
                )}
              </View>
            </View>

            {/* Chair Grid (1.1, 1.2, 4.3, etc.) */}
            <Text style={styles.chairHint}>
              TAP ANY CHAIR TO ORDER (e.g. {table.tableNumber}.1)
            </Text>
            <View style={styles.chairGrid}>
              {chairs.map((cNum) => {
                const code = `${table.tableNumber}.${cNum}`;
                const ord = seatOrderMap.get(code);
                return (
                  <TouchableOpacity
                    key={code}
                    activeOpacity={0.8}
                    onPress={() => handleSeatTap(table, cNum)}
                    style={[styles.chairTile, ord && styles.chairTileActive]}
                  >
                    <Armchair
                      size={15}
                      color={ord ? THEME.orangeDark : THEME.inkMuted}
                    />
                    <Text
                      style={[
                        styles.chairCode,
                        ord && { color: THEME.orangeDark },
                      ]}
                    >
                      {code}
                    </Text>
                    {ord ? (
                      <Text style={styles.chairAmt}>{formatINR(ord.grandTotal)}</Text>
                    ) : (
                      <Text style={styles.chairFree}>Free</Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </Card>
        );
      })}

      {/* Today's Unpaid Running Table Bills */}
      {activeOrders.length > 0 ? (
        <Card>
          <Text style={styles.sectionTitle}>Running Table Bills (Unpaid)</Text>
          {activeOrders.slice(0, 6).map((ord) => (
            <View key={ord._id} style={styles.billRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.billSeat}>{ord.seatLabel || "Dine-in"}</Text>
                <Text style={styles.billMeta}>
                  {ord.orderNumber} · {formatINR(ord.grandTotal)} ({ord.paymentStatus})
                </Text>
              </View>
              <View style={{ flexDirection: "row", gap: 6 }}>
                <TouchableOpacity
                  onPress={async () => {
                    try {
                      await updateAdminOrderStatus(ord._id, {
                        paymentStatus: "Paid",
                        status: "Completed",
                      });
                      await load(true);
                    } catch (err) {
                      Alert.alert("Error", err instanceof Error ? err.message : "Failed");
                    }
                  }}
                  style={styles.paidFreeBtn}
                >
                  <Text style={styles.paidFreeText}>Mark Paid</Text>
                </TouchableOpacity>
                <OutlineButton
                  title="Bill"
                  onPress={() => onPrintOrder(ord)}
                  style={{ paddingVertical: 6, paddingHorizontal: 10 }}
                />
              </View>
            </View>
          ))}
        </Card>
      ) : null}

      {/* Add / Edit Table Modal */}
      <Modal
        visible={modalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHead}>
              <Text style={styles.modalTitle}>
                {editing ? `Edit Table ${editing.tableNumber}` : "Add New Table"}
              </Text>
              <TouchableOpacity onPress={() => setModalOpen(false)}>
                <X size={20} color={THEME.ink} />
              </TouchableOpacity>
            </View>

            <View style={{ flexDirection: "row", gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>TABLE #</Text>
                <TextInput
                  value={fNumber}
                  onChangeText={setFNumber}
                  keyboardType="number-pad"
                  style={styles.input}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>CHAIRS (1–24)</Text>
                <TextInput
                  value={fChairs}
                  onChangeText={setFChairs}
                  keyboardType="number-pad"
                  style={styles.input}
                />
              </View>
            </View>

            <Text style={styles.fieldLabel}>TABLE LABEL</Text>
            <TextInput
              value={fLabel}
              onChangeText={setFLabel}
              placeholder="e.g. Table 7"
              style={styles.input}
            />

            <Text style={styles.fieldLabel}>DINING SECTION</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
              <View style={{ flexDirection: "row", gap: 6 }}>
                {sections.map((sec) => (
                  <TouchableOpacity
                    key={sec}
                    onPress={() => setFSection(sec)}
                    style={[
                      styles.chip,
                      fSection === sec && { backgroundColor: THEME.orange, borderColor: THEME.orange },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        fSection === sec && { color: "#FFF" },
                      ]}
                    >
                      {sec}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <Text style={styles.fieldLabel}>NOTES (OPTIONAL)</Text>
            <TextInput
              value={fNotes}
              onChangeText={setFNotes}
              placeholder="Near AC / Window..."
              style={styles.input}
            />

            <PrimaryButton
              title={saving ? "Saving..." : editing ? "Save Changes" : "Create Table"}
              loading={saving}
              onPress={handleSaveTable}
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
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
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
    borderRadius: 999,
  },
  addBtnText: { color: "#FFF", fontSize: 12.5, fontWeight: "800" },
  statRow: { flexDirection: "row", gap: 8 },
  statTile: { flex: 1, padding: 11, alignItems: "center" },
  statVal: { fontSize: 18, fontWeight: "900", color: THEME.ink },
  statKey: { fontSize: 10.5, color: THEME.inkMuted, fontWeight: "600", marginTop: 2 },
  combineHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  combineTitle: { fontSize: 13.5, fontWeight: "800", color: THEME.ink },
  combineSub: { fontSize: 11, color: THEME.inkMuted, marginTop: 2 },
  combineToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 99,
    backgroundColor: THEME.peachTint,
    borderWidth: 1,
    borderColor: "#FAD9C1",
  },
  combineToggleText: { fontSize: 12, fontWeight: "800", color: THEME.orangeDark },
  grpRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  grpTitle: { fontSize: 14.5, fontWeight: "900", color: THEME.ink },
  grpSub: { fontSize: 11.5, color: THEME.inkMuted, marginTop: 2 },
  tableHead: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  tableTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  tableName: { fontSize: 16, fontWeight: "900", color: THEME.ink },
  tableMeta: { fontSize: 11.5, color: THEME.inkMuted, marginTop: 2 },
  joinedTag: { fontSize: 11, fontWeight: "700", color: THEME.orangeDark, marginTop: 3 },
  tableIcons: { flexDirection: "row", gap: 6 },
  smallIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: THEME.inputBg,
    alignItems: "center",
    justifyContent: "center",
  },
  selectCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: THEME.border,
    backgroundColor: "#FFF",
    alignItems: "center",
    justifyContent: "center",
  },
  chairHint: {
    marginTop: 12,
    marginBottom: 6,
    fontSize: 10,
    fontWeight: "800",
    color: THEME.orangeDark,
    letterSpacing: 0.6,
  },
  chairGrid: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  chairTile: {
    width: "23%",
    backgroundColor: THEME.bg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.border,
    paddingVertical: 9,
    alignItems: "center",
    gap: 3,
  },
  chairTileActive: {
    backgroundColor: THEME.peachTint,
    borderColor: THEME.orange,
  },
  chairCode: { fontSize: 12, fontWeight: "800", color: THEME.ink },
  chairAmt: { fontSize: 9.5, fontWeight: "800", color: THEME.orangeDark },
  chairFree: { fontSize: 9.5, fontWeight: "700", color: THEME.inkMuted },
  sectionTitle: { fontSize: 14.5, fontWeight: "900", color: THEME.ink, marginBottom: 6 },
  billRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: THEME.border,
  },
  billSeat: { fontSize: 13, fontWeight: "800", color: THEME.orangeDark },
  billMeta: { fontSize: 11.5, color: THEME.inkMuted, marginTop: 2 },
  paidFreeBtn: {
    backgroundColor: THEME.greenBg,
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 7,
    justifyContent: "center",
  },
  paidFreeText: {
    fontSize: 11,
    fontWeight: "800",
    color: THEME.greenText,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(17,24,39,0.5)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: THEME.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
    paddingBottom: 30,
  },
  modalHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  modalTitle: { fontSize: 17, fontWeight: "900", color: THEME.ink },
  fieldLabel: {
    fontSize: 10.5,
    fontWeight: "800",
    color: THEME.inkMuted,
    marginBottom: 5,
    marginTop: 8,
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
    borderWidth: 1,
    borderColor: THEME.border,
    backgroundColor: THEME.inputBg,
  },
  chipText: { fontSize: 12, fontWeight: "700", color: THEME.ink },
});
