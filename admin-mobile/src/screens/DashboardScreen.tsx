import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  ArrowRight,
  Bell,
  IndianRupee,
  Printer,
  RefreshCw,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
} from "lucide-react-native";
import {
  fetchDashboardOverview,
  type ApiOrder,
  type DashboardOverviewResponse,
} from "../services/api";
import { formatINR, THEME } from "../theme";
import { Badge, Card, PeachCard, PrimaryButton } from "../components/UI";
import { DualBarChartCard, HorizontalBreakdownCard } from "../components/Charts";

export function DashboardScreen({
  onPrintOrder,
  onGoToOrders,
  onGoToOnlineOrders,
  onGoToTables,
}: {
  onPrintOrder: (order: ApiOrder) => void;
  onGoToOrders: () => void;
  onGoToOnlineOrders: () => void;
  onGoToTables: () => void;
}) {
  const [data, setData] = useState<DashboardOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const res = await fetchDashboardOverview();
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load dashboard");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={THEME.orange} />
        <Text style={styles.loadingText}>Loading live store metrics…</Text>
      </View>
    );
  }

  const pendingOnline = data?.customerOnlinePendingCount || 0;
  const isProfit = (data?.today?.netResult || 0) >= 0;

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
      {/* Header Row */}
      <View style={styles.topRow}>
        <View>
          <Text style={styles.kicker}>MADURAI · {data?.todayDateKey || "TODAY (IST)"}</Text>
          <Text style={styles.pageTitle}>Singapore Mess</Text>
        </View>
        <View style={styles.topActions}>
          <TouchableOpacity
            onPress={onGoToOnlineOrders}
            style={styles.iconCircle}
            activeOpacity={0.8}
          >
            <Bell size={18} color={THEME.ink} />
            {pendingOnline > 0 ? (
              <View style={styles.bellBadge}>
                <Text style={styles.bellBadgeText}>{pendingOnline}</Text>
              </View>
            ) : null}
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => load(true)}
            style={styles.iconCircle}
            activeOpacity={0.8}
          >
            <RefreshCw size={17} color={THEME.orange} />
          </TouchableOpacity>
        </View>
      </View>

      {error ? (
        <Card style={{ backgroundColor: THEME.redBg, borderColor: "#FECACA" }}>
          <Text style={{ color: THEME.redText, fontSize: 12, fontWeight: "700" }}>
            {error}
          </Text>
        </Card>
      ) : null}

      {/* Soft Peach Hero Banner */}
      <PeachCard>
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.heroLabel}>TODAY&apos;S PAID SALES</Text>
            <Text style={styles.heroValue}>{formatINR(data?.today?.paidSales)}</Text>
          </View>
          <Badge
            label={`${data?.today?.netStatus || "Profit"}: ${formatINR(
              Math.abs(data?.today?.netResult || 0)
            )}`}
            tone={isProfit ? "green" : "red"}
          />
        </View>

        <View style={styles.heroStats}>
          <View style={styles.heroStatItem}>
            <Text style={styles.heroStatKey}>Expenses</Text>
            <Text style={styles.heroStatVal}>{formatINR(data?.today?.totalExpenses)}</Text>
          </View>
          <View style={styles.heroStatItem}>
            <Text style={styles.heroStatKey}>Orders</Text>
            <Text style={styles.heroStatVal}>{data?.today?.totalOrders || 0}</Text>
          </View>
          <View style={styles.heroStatItem}>
            <Text style={styles.heroStatKey}>Month Net</Text>
            <Text style={styles.heroStatVal}>
              {formatINR(data?.month?.netResult)}
            </Text>
          </View>
        </View>

        <View style={styles.heroBtns}>
          <PrimaryButton
            title="+ New Order"
            onPress={onGoToOrders}
            style={{ flex: 1, paddingVertical: 10 }}
          />
          <TouchableOpacity
            onPress={onGoToTables}
            activeOpacity={0.85}
            style={styles.heroSecondaryBtn}
          >
            <Text style={styles.heroSecondaryText}>Tables &amp; Chairs</Text>
            <ArrowRight size={14} color={THEME.orangeDark} />
          </TouchableOpacity>
        </View>
      </PeachCard>

      {/* Pending Online Order Alert */}
      {pendingOnline > 0 ? (
        <TouchableOpacity activeOpacity={0.85} onPress={onGoToOnlineOrders}>
          <Card style={styles.alertCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.alertTitle}>
                {pendingOnline} Pending Customer Online Order{pendingOnline > 1 ? "s" : ""}
              </Text>
              <Text style={styles.alertSub}>
                Tap to inspect delivery address &amp; mark Paid / Complete
              </Text>
            </View>
            <Badge label="Open →" tone="orange" />
          </Card>
        </TouchableOpacity>
      ) : null}

      {/* 2x2 KPI Grid */}
      <View style={styles.kpiGrid}>
        <Card style={styles.kpiCard}>
          <View style={styles.kpiIconWrap}>
            <TrendingUp size={15} color={THEME.orange} />
          </View>
          <Text style={styles.kpiLabel}>Weekly Sales</Text>
          <Text style={styles.kpiVal}>{formatINR(data?.week?.paidSales)}</Text>
          <Text style={styles.kpiSub}>
            Net {formatINR(data?.week?.netResult)}
          </Text>
        </Card>

        <Card style={styles.kpiCard}>
          <View style={styles.kpiIconWrap}>
            <IndianRupee size={15} color={THEME.orange} />
          </View>
          <Text style={styles.kpiLabel}>Monthly Sales</Text>
          <Text style={styles.kpiVal}>{formatINR(data?.month?.paidSales)}</Text>
          <Text style={styles.kpiSub}>
            Exp {formatINR(data?.month?.totalExpenses)}
          </Text>
        </Card>

        <Card style={styles.kpiCard}>
          <View style={[styles.kpiIconWrap, { backgroundColor: THEME.redBg }]}>
            <TrendingDown size={15} color={THEME.redText} />
          </View>
          <Text style={styles.kpiLabel}>Monthly Expenses</Text>
          <Text style={styles.kpiVal}>{formatINR(data?.month?.totalExpenses)}</Text>
          <Text style={styles.kpiSub}>{data?.month?.startDateKey?.slice(0, 7) || ""}</Text>
        </Card>

        <Card style={styles.kpiCard}>
          <View style={[styles.kpiIconWrap, { backgroundColor: THEME.greenBg }]}>
            <ShoppingBag size={15} color={THEME.greenText} />
          </View>
          <Text style={styles.kpiLabel}>Pending Online</Text>
          <Text style={styles.kpiVal}>{pendingOnline}</Text>
          <Text style={styles.kpiSub}>{data?.month?.totalOrders || 0} orders this mo</Text>
        </Card>
      </View>

      {/* Charts */}
      <DualBarChartCard
        title="Last 7 Days · Sales vs Expenses"
        subtitle="Daily IST operating flow"
        data={data?.charts?.dailySeries || []}
      />

      <HorizontalBreakdownCard
        title="Best-Selling Dishes"
        items={(data?.bestSellingFoods || []).map((f) => ({
          label: `${f.name} (${f.quantitySold}x)`,
          value: f.revenue,
        }))}
        tone="orange"
      />

      <HorizontalBreakdownCard
        title="Top Expense Categories (Month)"
        items={(data?.charts?.expenseByCategory || []).map((c) => ({
          label: c.category,
          value: c.total,
        }))}
        tone="slate"
      />

      {/* Recent Orders */}
      <Card>
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Recent Orders</Text>
          <TouchableOpacity onPress={onGoToOrders}>
            <Text style={styles.linkText}>Open POS →</Text>
          </TouchableOpacity>
        </View>

        {(data?.recentOrders || []).length === 0 ? (
          <Text style={styles.emptyText}>No orders recorded yet.</Text>
        ) : (
          (data?.recentOrders || []).slice(0, 6).map((ord) => (
            <View key={ord._id} style={styles.orderRow}>
              <View style={{ flex: 1 }}>
                <View style={styles.orderTitleRow}>
                  <Text style={styles.orderNum}>{ord.orderNumber}</Text>
                  <Badge
                    label={ord.paymentStatus}
                    tone={
                      ord.paymentStatus === "Paid"
                        ? "green"
                        : ord.paymentStatus === "Pending"
                        ? "amber"
                        : "red"
                    }
                  />
                </View>
                <Text style={styles.orderMeta} numberOfLines={1}>
                  {ord.seatLabel ? `${ord.seatLabel} · ` : ""}
                  {ord.orderType} · {ord.items.length} items
                </Text>
              </View>
              <View style={{ alignItems: "flex-end", gap: 4 }}>
                <Text style={styles.orderAmt}>{formatINR(ord.grandTotal)}</Text>
                <TouchableOpacity
                  onPress={() => onPrintOrder(ord)}
                  style={styles.billChip}
                >
                  <Printer size={11} color={THEME.orangeDark} />
                  <Text style={styles.billChipText}>Bill</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: THEME.bg },
  container: { padding: 16, gap: 14, paddingBottom: 30 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10 },
  loadingText: { fontSize: 13, color: THEME.inkMuted, fontWeight: "600" },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  kicker: {
    fontSize: 10.5,
    fontWeight: "800",
    color: THEME.orange,
    letterSpacing: 1,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: THEME.ink,
    marginTop: 2,
  },
  topActions: { flexDirection: "row", gap: 8 },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: THEME.card,
    borderWidth: 1,
    borderColor: THEME.border,
    alignItems: "center",
    justifyContent: "center",
  },
  bellBadge: {
    position: "absolute",
    top: -2,
    right: -2,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: THEME.orange,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  bellBadgeText: { color: "#FFF", fontSize: 9.5, fontWeight: "900" },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  heroLabel: {
    fontSize: 10.5,
    fontWeight: "800",
    color: THEME.orangeDark,
    letterSpacing: 0.8,
  },
  heroValue: {
    fontSize: 30,
    fontWeight: "900",
    color: THEME.ink,
    marginTop: 2,
  },
  heroStats: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#FAD9C1",
  },
  heroStatItem: {},
  heroStatKey: { fontSize: 11, color: THEME.inkMuted, fontWeight: "600" },
  heroStatVal: { fontSize: 14, fontWeight: "800", color: THEME.ink, marginTop: 2 },
  heroBtns: { flexDirection: "row", gap: 10, marginTop: 14 },
  heroSecondaryBtn: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#FAD9C1",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 10,
  },
  heroSecondaryText: { fontSize: 12.5, fontWeight: "800", color: THEME.orangeDark },
  alertCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: THEME.amberBg,
    borderColor: "#FDE68A",
  },
  alertTitle: { fontSize: 13, fontWeight: "800", color: THEME.ink },
  alertSub: { fontSize: 11, color: THEME.inkMuted, marginTop: 2 },
  kpiGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  kpiCard: { width: "48.4%", padding: 13 },
  kpiIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: THEME.peachTint,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  kpiLabel: { fontSize: 11, color: THEME.inkMuted, fontWeight: "600" },
  kpiVal: { fontSize: 18, fontWeight: "900", color: THEME.ink, marginTop: 2 },
  kpiSub: { fontSize: 10.5, color: THEME.inkMuted, marginTop: 2 },
  sectionHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  sectionTitle: { fontSize: 15, fontWeight: "900", color: THEME.ink },
  linkText: { fontSize: 12, fontWeight: "800", color: THEME.orange },
  emptyText: {
    textAlign: "center",
    paddingVertical: 16,
    color: THEME.inkMuted,
    fontSize: 12,
  },
  orderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: THEME.border,
    gap: 8,
  },
  orderTitleRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  orderNum: { fontSize: 13, fontWeight: "800", color: THEME.ink },
  orderMeta: { fontSize: 11, color: THEME.inkMuted, marginTop: 3 },
  orderAmt: { fontSize: 13.5, fontWeight: "900", color: THEME.ink },
  billChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: THEME.peachTint,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 99,
  },
  billChipText: { fontSize: 10.5, fontWeight: "800", color: THEME.orangeDark },
});
