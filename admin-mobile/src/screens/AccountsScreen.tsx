import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { ChevronLeft, ChevronRight, Printer } from "lucide-react-native";
import {
  fetchAccountsReport,
  type AccountsReportResponse,
  type ApiOrder,
} from "../services/api";
import { formatINR, getTodayIST, shiftDateKeyIST, THEME } from "../theme";
import { Badge, Card, OutlineButton, PeachCard } from "../components/UI";
import { HorizontalBreakdownCard } from "../components/Charts";

export function AccountsScreen({
  onPrintOrder,
}: {
  onPrintOrder: (order: ApiOrder) => void;
}) {
  const today = getTodayIST();
  const [mode, setMode] = useState<"daily" | "weekly" | "monthly" | "custom">("daily");
  const [date, setDate] = useState(today);
  const [month, setMonth] = useState(today.slice(0, 7));
  const [startDate, setStartDate] = useState(shiftDateKeyIST(today, -6));
  const [endDate, setEndDate] = useState(today);
  const [report, setReport] = useState<AccountsReportResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      try {
        const res = await fetchAccountsReport({
          mode,
          date,
          month,
          startDate,
          endDate,
        });
        setReport(res);
      } catch (err) {
        Alert.alert("Accounts Error", err instanceof Error ? err.message : "Load failed");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [mode, date, month, startDate, endDate]
  );

  useEffect(() => {
    load();
  }, [load]);

  const isProfit = (report?.summary?.netResult || 0) >= 0;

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
      <Text style={styles.kicker}>ASIA/KOLKATA (IST) LEDGER</Text>
      <Text style={styles.pageTitle}>Daily, Weekly &amp; Monthly Accounts</Text>

      <View style={styles.modeRow}>
        {(["daily", "weekly", "monthly", "custom"] as const).map((m) => (
          <TouchableOpacity
            key={m}
            onPress={() => setMode(m)}
            style={[styles.modePill, mode === m && styles.modePillActive]}
          >
            <Text style={[styles.modeText, mode === m && styles.modeTextActive]}>
              {m.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Date Controls */}
      <Card>
        {mode === "daily" ? (
          <View style={styles.dateRow}>
            <TouchableOpacity
              onPress={() => setDate((d) => shiftDateKeyIST(d, -1))}
              style={styles.arrowBtn}
            >
              <ChevronLeft size={18} color={THEME.ink} />
            </TouchableOpacity>
            <TextInput
              value={date}
              onChangeText={setDate}
              placeholder="YYYY-MM-DD"
              style={[styles.input, { flex: 1, textAlign: "center" }]}
            />
            <TouchableOpacity
              onPress={() => setDate((d) => shiftDateKeyIST(d, 1))}
              style={styles.arrowBtn}
            >
              <ChevronRight size={18} color={THEME.ink} />
            </TouchableOpacity>
          </View>
        ) : mode === "weekly" ? (
          <View>
            <Text style={styles.label}>WEEK ENDING DATE (IST)</Text>
            <TextInput value={date} onChangeText={setDate} style={styles.input} />
          </View>
        ) : mode === "monthly" ? (
          <View>
            <Text style={styles.label}>MONTH (YYYY-MM)</Text>
            <TextInput value={month} onChangeText={setMonth} style={styles.input} />
          </View>
        ) : (
          <View style={{ flexDirection: "row", gap: 8 }}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>FROM (YYYY-MM-DD)</Text>
              <TextInput value={startDate} onChangeText={setStartDate} style={styles.input} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>TO (YYYY-MM-DD)</Text>
              <TextInput value={endDate} onChangeText={setEndDate} style={styles.input} />
            </View>
          </View>
        )}
      </Card>

      {loading && !report ? (
        <ActivityIndicator size="large" color={THEME.orange} />
      ) : report ? (
        <>
          <PeachCard>
            <View style={styles.netTop}>
              <View>
                <Text style={styles.netLabel}>
                  NET OPERATING RESULT ({report.startDateKey} → {report.endDateKey})
                </Text>
                <Text style={styles.netAmt}>
                  {formatINR(Math.abs(report.summary?.netResult || 0))}
                </Text>
              </View>
              <Badge
                label={report.summary?.netStatus || "Break-even"}
                tone={isProfit ? "green" : "red"}
              />
            </View>
            <View style={styles.netStats}>
              <View>
                <Text style={styles.statK}>Paid Sales</Text>
                <Text style={styles.statV}>{formatINR(report.summary?.paidSales)}</Text>
              </View>
              <View>
                <Text style={styles.statK}>Expenses</Text>
                <Text style={[styles.statV, { color: THEME.redText }]}>
                  {formatINR(report.summary?.totalExpenses)}
                </Text>
              </View>
              <View>
                <Text style={styles.statK}>Orders</Text>
                <Text style={styles.statV}>{report.summary?.totalOrders || 0}</Text>
              </View>
            </View>
          </PeachCard>

          <HorizontalBreakdownCard
            title="Food-Wise Sales"
            items={(report.foodWiseSales || []).map((f) => ({
              label: `${f.name} (${f.quantity}x)`,
              value: f.revenue,
            }))}
            tone="orange"
          />

          <HorizontalBreakdownCard
            title="Payment Method Breakdown"
            items={(report.paymentDetails || []).map((p) => ({
              label: `${p.method} (${p.count} orders)`,
              value: p.amount,
            }))}
            tone="slate"
          />

          <Card>
            <Text style={styles.sectionTitle}>
              Orders in Period ({(report.orders || []).length})
            </Text>
            {(report.orders || []).length === 0 ? (
              <Text style={styles.empty}>No orders recorded on this date.</Text>
            ) : (
              (report.orders || []).slice(0, 12).map((ord) => (
                <View key={ord._id} style={styles.ordRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.ordNum}>
                      {ord.orderNumber}{" "}
                      {ord.seatLabel ? `· ${ord.seatLabel}` : ""}
                    </Text>
                    <Text style={styles.ordMeta}>
                      {ord.paymentMethod} ({ord.paymentStatus}) ·{" "}
                      {formatINR(ord.grandTotal)}
                    </Text>
                  </View>
                  <OutlineButton
                    title="Bill"
                    onPress={() => onPrintOrder(ord)}
                    icon={<Printer size={12} color={THEME.ink} />}
                    style={{ paddingVertical: 6, paddingHorizontal: 10 }}
                  />
                </View>
              ))
            )}
          </Card>
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: THEME.bg },
  container: { padding: 16, gap: 12, paddingBottom: 30 },
  kicker: { fontSize: 10.5, fontWeight: "800", color: THEME.orange, letterSpacing: 1 },
  pageTitle: { fontSize: 21, fontWeight: "900", color: THEME.ink },
  modeRow: { flexDirection: "row", gap: 6 },
  modePill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 99,
    backgroundColor: THEME.card,
    borderWidth: 1,
    borderColor: THEME.border,
    alignItems: "center",
  },
  modePillActive: { backgroundColor: THEME.orange, borderColor: THEME.orange },
  modeText: { fontSize: 11, fontWeight: "800", color: THEME.inkMuted },
  modeTextActive: { color: "#FFF" },
  dateRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  arrowBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: THEME.inputBg,
    alignItems: "center",
    justifyContent: "center",
  },
  label: { fontSize: 10.5, fontWeight: "800", color: THEME.inkMuted, marginBottom: 4 },
  input: {
    backgroundColor: THEME.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.border,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13.5,
    fontWeight: "700",
    color: THEME.ink,
  },
  netTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  netLabel: { fontSize: 10.5, fontWeight: "800", color: THEME.orangeDark },
  netAmt: { fontSize: 28, fontWeight: "900", color: THEME.ink, marginTop: 2 },
  netStats: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#FAD9C1",
  },
  statK: { fontSize: 11, color: THEME.inkMuted, fontWeight: "600" },
  statV: { fontSize: 14, fontWeight: "900", color: THEME.ink, marginTop: 2 },
  sectionTitle: { fontSize: 14.5, fontWeight: "900", color: THEME.ink, marginBottom: 6 },
  empty: { paddingVertical: 14, textAlign: "center", color: THEME.inkMuted, fontSize: 12 },
  ordRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: THEME.border,
    gap: 8,
  },
  ordNum: { fontSize: 13, fontWeight: "800", color: THEME.ink },
  ordMeta: { fontSize: 11.5, color: THEME.inkMuted, marginTop: 2 },
});
