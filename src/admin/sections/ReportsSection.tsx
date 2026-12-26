import { useCallback, useEffect, useState } from "react";
import { Download } from "lucide-react";
import {
  fetchAccountsReport,
  type AccountsReportResponse,
} from "@/services/api";
import { DualBarChart, ProfitLossChart } from "../components/AdminCharts";

function getTodayIST() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function downloadCsv(filename: string, rows: string[][]) {
  const csvContent = rows
    .map((r) =>
      r.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ReportsSection() {
  const todayIST = getTodayIST();
  const [mode, setMode] = useState<"weekly" | "monthly" | "custom">("monthly");
  const [selectedMonth, setSelectedMonth] = useState(todayIST.slice(0, 7));
  const [startDate, setStartDate] = useState(`${todayIST.slice(0, 7)}-01`);
  const [endDate, setEndDate] = useState(todayIST);
  const [report, setReport] = useState<AccountsReportResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAccountsReport({
        mode,
        date: todayIST,
        month: selectedMonth,
        startDate,
        endDate,
      });
      setReport(res);
    } finally {
      setLoading(false);
    }
  }, [mode, todayIST, selectedMonth, startDate, endDate]);

  useEffect(() => {
    load();
  }, [load]);

  const exportDailyCsv = () => {
    if (!report) return;
    const rows: string[][] = [
      ["Date (IST)", "Total Orders", "Paid Orders", "Paid Sales (INR)", "Expenses (INR)", "Net Result (INR)", "Status"],
      ...report.calendarDays.map((d) => [
        d.date,
        String(d.totalOrders),
        String(d.paidOrders),
        String(d.paidSales),
        String(d.expenses),
        String(d.netResult),
        d.netStatus,
      ]),
    ];
    downloadCsv(`singapore-mess-ledger-${report.startDateKey}-to-${report.endDateKey}.csv`, rows);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.24em] text-[var(--color-antique-gold)] uppercase">
            Financial Statements &amp; Exports
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-black text-[var(--color-warm-ivory)]">
            Reports &amp; Profit / Loss Analysis
          </h2>
        </div>

        <button
          type="button"
          onClick={exportDailyCsv}
          disabled={!report}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[var(--color-antique-gold)] px-4 py-2.5 text-xs font-extrabold tracking-wider text-[var(--color-deep-espresso)] uppercase hover:bg-[var(--color-soft-gold)] disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          Export CSV Report
        </button>
      </div>

      {/* Period Filter */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
        {(["weekly", "monthly", "custom"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-bold capitalize ${
              mode === m
                ? "bg-[var(--color-antique-gold)] text-[var(--color-deep-espresso)]"
                : "border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] text-[var(--color-muted-beige)]"
            }`}
          >
            {m}
          </button>
        ))}

        {mode === "monthly" && (
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => e.target.value && setSelectedMonth(e.target.value)}
            className="rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-1.5 text-xs font-semibold text-[var(--color-warm-ivory)]"
          />
        )}

        {mode === "custom" && (
          <>
            <input
              type="date"
              value={startDate}
              onChange={(e) => e.target.value && setStartDate(e.target.value)}
              className="rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-1.5 text-xs text-[var(--color-warm-ivory)]"
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => e.target.value && setEndDate(e.target.value)}
              className="rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-1.5 text-xs text-[var(--color-warm-ivory)]"
            />
          </>
        )}
      </div>

      {loading && !report ? (
        <p className="py-12 text-center text-sm text-[var(--color-muted-beige)]">
          Generating financial report…
        </p>
      ) : report ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5">
              <span className="text-[10.5px] font-bold text-[var(--color-antique-gold)] uppercase">
                Paid Sales Revenue
              </span>
              <p className="mt-1 font-display text-3xl font-black text-[var(--color-soft-gold)]">
                ₹{report.summary.paidSales.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5">
              <span className="text-[10.5px] font-bold text-[#e8a384] uppercase">
                Total Expenses
              </span>
              <p className="mt-1 font-display text-3xl font-black text-[var(--color-warm-ivory)]">
                ₹{report.summary.totalExpenses.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5">
              <span className="text-[10.5px] font-bold text-[var(--color-soft-gold)] uppercase">
                Net Operating {report.summary.netStatus}
              </span>
              <p
                className={`mt-1 font-display text-3xl font-black ${
                  report.summary.netResult > 0
                    ? "text-emerald-300"
                    : report.summary.netResult < 0
                    ? "text-rose-300"
                    : "text-[var(--color-warm-ivory)]"
                }`}
              >
                ₹{report.summary.netResult.toLocaleString("en-IN")}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <DualBarChart
              title="Period Sales vs Expenses"
              subtitle={`${report.startDateKey} to ${report.endDateKey}`}
              data={report.calendarDays.map((d) => ({
                label: d.date.slice(5),
                sales: d.paidSales,
                expenses: d.expenses,
                net: d.netResult,
              }))}
            />
            <ProfitLossChart
              data={report.calendarDays.map((d) => ({
                label: d.date.slice(5),
                net: d.netResult,
              }))}
            />
          </div>
        </>
      ) : null}
    </div>
  );
}
