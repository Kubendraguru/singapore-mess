import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Download, FileSpreadsheet } from "lucide-react-native";
import {
  fetchAccountsReport,
  type AccountsReportResponse,
} from "../services/api";
import { formatINR, getTodayIST, shiftDateKeyIST, THEME } from "../theme";
import { Badge, Card, OutlineButton, PeachCard, PrimaryButton } from "../components/UI";
import { DualBarChartCard, HorizontalBreakdownCard } from "../components/Charts";

export function ReportsScreen() {
  const today = getTodayIST();
  const [mode, setMode] = useState<"weekly" | "monthly" | "custom">("monthly");
  const [month, setMonth] = useState(today.slice(0, 7));
  const [startDate, setStartDate] = useState(shiftDateKeyIST(today, -6));
  const [endDate, setEndDate] = useState(today);
  const [report, setReport] = useState<AccountsReportResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

  const load = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      try {
        const res = await fetchAccountsReport({
          mode,
          date: today,
          month,
          startDate,
          endDate,
        });
        setReport(res);
      } catch (err) {
        Alert.alert("Reports Error", err instanceof Error ? err.message : "Load failed");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [mode, today, month, startDate, endDate]
  );

  useEffect(() => {
    load();
  }, [load]);

  const buildReportHtml = () => {
    if (!report) return "";
    return `
      <html><body style="font-family:Helvetica,Arial,sans-serif;padding:24px;color:#111;">
        <h2 style="margin:0;">Singapore Mess — Financial Report</h2>
        <p style="color:#555;">Period: ${report.startDateKey} to ${report.endDateKey}</p>
        <div style="background:#FFF6EE;padding:14px;border-radius:10px;margin:14px 0;">
          <div><strong>Paid Sales:</strong> ${formatINR(report.summary?.paidSales)}</div>
          <div><strong>Total Expenses:</strong> ${formatINR(report.summary?.totalExpenses)}</div>
          <div><strong>Net ${report.summary?.netStatus || "Profit"}:</strong> ${formatINR(Math.abs(report.summary?.netResult || 0))}</div>
          <div><strong>Total Orders:</strong> ${report.summary?.totalOrders || 0}</div>
        </div>
        <h3>Daily Breakdown</h3>
        <table style="width:100%;border-collapse:collapse;font-size:12px;">
          <thead><tr style="border-bottom:1px solid #ccc;text-align:left;">
            <th style="padding:6px 0;">Date</th><th>Sales</th><th>Expenses</th><th>Net</th>
          </tr></thead>
          <tbody>
            ${(report.calendarDays || [])
              .map(
                (d) => `<tr style="border-bottom:1px solid #eee;">
                  <td style="padding:6px 0;">${d.date}</td>
                  <td>₹${d.paidSales}</td><td>₹${d.expenses}</td><td>₹${d.netResult}</td>
                </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </body></html>`;
  };

  const exportCsvText = async () => {
    if (!report) return;
    try {
      const lines = [
        `SINGAPORE MESS REPORT (${report.startDateKey} to ${report.endDateKey})`,
        `Paid Sales,${report.summary?.paidSales || 0}`,
        `Total Expenses,${report.summary?.totalExpenses || 0}`,
        `Net Result (${report.summary?.netStatus || "Break-even"}),${report.summary?.netResult || 0}`,
        "",
        "DATE,SALES,EXPENSES,NET",
        ...(report.calendarDays || []).map(
          (d) => `${d.date},${d.paidSales},${d.expenses},${d.netResult}`
        ),
      ].join("\n");
      await Share.share({ message: lines, title: "Singapore Mess Report" });
    } catch (err) {
      Alert.alert("CSV Share Error", err instanceof Error ? err.message : "Could not share CSV");
    }
  };

  const exportPdf = async () => {
    if (!report || exportingPdf) return;
    setExportingPdf(true);
    try {
      const html = buildReportHtml();
      const { uri } = await Print.printToFileAsync({ html });
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, {
          mimeType: "application/pdf",
          UTI: "com.adobe.pdf",
          dialogTitle: `Save or Share Report (${report.startDateKey})`,
        });
      } else {
        await Print.printAsync({ html });
      }
    } catch (err) {
      Alert.alert(
        "PDF Export Error",
        err instanceof Error ? err.message : "Could not export PDF report"
      );
    } finally {
      setExportingPdf(false);
    }
  };

  const saveOrPrintPdf = async () => {
    if (!report || exportingPdf) return;
    setExportingPdf(true);
    try {
      await Print.printAsync({ html: buildReportHtml() });
    } catch (err) {
      Alert.alert(
        "Print / Save Error",
        err instanceof Error ? err.message : "Could not open PDF Print dialog"
      );
    } finally {
      setExportingPdf(false);
    }
  };

  const isProfit = (report?.summary?.netResult || 0) >= 0;

  const expenseCategoryTotals = (() => {
    const map = new Map<string, number>();
    for (const ex of report?.expenses || []) {
      map.set(ex.category, (map.get(ex.category) || 0) + Number(ex.amount || 0));
    }
    return Array.from(map.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);
  })();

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
      <Text style={styles.kicker}>FINANCIAL ANALYTICS &amp; EXPORT</Text>
      <Text style={styles.pageTitle}>Reports &amp; CSV Export</Text>

      <View style={styles.modeRow}>
        {(["weekly", "monthly", "custom"] as const).map((m) => (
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

      {mode === "monthly" ? (
        <Card>
          <Text style={styles.label}>MONTH (YYYY-MM)</Text>
          <TextInput value={month} onChangeText={setMonth} style={styles.input} />
        </Card>
      ) : mode === "custom" ? (
        <Card>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>FROM</Text>
              <TextInput value={startDate} onChangeText={setStartDate} style={styles.input} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>TO</Text>
              <TextInput value={endDate} onChangeText={setEndDate} style={styles.input} />
            </View>
          </View>
        </Card>
      ) : null}

      {loading && !report ? (
        <ActivityIndicator size="large" color={THEME.orange} />
      ) : report ? (
        <>
          <PeachCard>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <View>
                <Text style={styles.kicker}>PERIOD SUMMARY</Text>
                <Text style={{ fontSize: 26, fontWeight: "900", color: THEME.ink, marginTop: 2 }}>
                  {formatINR(Math.abs(report.summary?.netResult || 0))}
                </Text>
              </View>
              <Badge
                label={report.summary?.netStatus || "Break-even"}
                tone={isProfit ? "green" : "red"}
              />
            </View>
            <Text style={{ fontSize: 12, color: THEME.inkMuted, marginTop: 6 }}>
              Sales {formatINR(report.summary?.paidSales)} − Expenses{" "}
              {formatINR(report.summary?.totalExpenses)} · {report.summary?.totalOrders || 0}{" "}
              orders
            </Text>
          </PeachCard>

          <View style={{ flexDirection: "row", gap: 8 }}>
            <OutlineButton
              title="Share CSV"
              onPress={exportCsvText}
              icon={<FileSpreadsheet size={15} color={THEME.ink} />}
              style={{ flex: 1 }}
            />
            <OutlineButton
              title="Save / Print PDF"
              onPress={saveOrPrintPdf}
              icon={<Download size={15} color={THEME.ink} />}
              style={{ flex: 1 }}
            />
          </View>
          <PrimaryButton
            title={exportingPdf ? "Generating PDF..." : "Share / Download PDF Report"}
            loading={exportingPdf}
            onPress={exportPdf}
            icon={<Download size={15} color="#FFF" />}
          />

          <DualBarChartCard
            title="Sales vs Expenses Trend"
            subtitle={`${report.startDateKey} → ${report.endDateKey}`}
            data={(report.calendarDays || [])
              .filter((d) => d.paidSales > 0 || d.expenses > 0)
              .slice(-6)
              .map((d) => ({
                label: d.date.slice(5),
                sales: d.paidSales,
                expenses: d.expenses,
              }))}
          />

          <HorizontalBreakdownCard
            title="Expenses by Category"
            items={expenseCategoryTotals}
            tone="slate"
          />
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: THEME.bg },
  container: { padding: 16, gap: 12, paddingBottom: 30 },
  kicker: { fontSize: 10.5, fontWeight: "800", color: THEME.orange, letterSpacing: 1 },
  pageTitle: { fontSize: 22, fontWeight: "900", color: THEME.ink },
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
});
