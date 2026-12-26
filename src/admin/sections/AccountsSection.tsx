import { useCallback, useEffect, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, Printer } from "lucide-react";
import {
  fetchAccountsReport,
  type AccountsReportResponse,
  type ApiOrder,
} from "@/services/api";

function getTodayIST() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function shiftDateKey(dateKey: string, delta: number) {
  const base = new Date(`${dateKey}T12:00:00.000+05:30`);
  base.setUTCDate(base.getUTCDate() + delta);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(base);
}

export function AccountsSection({
  onPrintOrder,
}: {
  onPrintOrder: (order: ApiOrder) => void;
}) {
  const todayIST = getTodayIST();
  const [mode, setMode] = useState<"daily" | "weekly" | "monthly" | "custom">("daily");
  const [selectedDate, setSelectedDate] = useState(todayIST);
  const [selectedMonth, setSelectedMonth] = useState(todayIST.slice(0, 7));
  const [startDate, setStartDate] = useState(shiftDateKey(todayIST, -6));
  const [endDate, setEndDate] = useState(todayIST);
  const [report, setReport] = useState<AccountsReportResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAccounts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAccountsReport({
        mode,
        date: selectedDate,
        month: selectedMonth,
        startDate,
        endDate,
      });
      setReport(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load accounts");
    } finally {
      setLoading(false);
    }
  }, [mode, selectedDate, selectedMonth, startDate, endDate]);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  const summary = report?.summary;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.24em] text-[var(--color-antique-gold)] uppercase">
            Asia/Kolkata (+05:30) Permanent Ledger
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-black text-[var(--color-warm-ivory)]">
            Daily, Weekly &amp; Monthly Accounts
          </h2>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="inline-flex rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] p-1">
          {(["daily", "weekly", "monthly", "custom"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-bold capitalize transition ${
                mode === m
                  ? "bg-[var(--color-antique-gold)] text-[var(--color-deep-espresso)]"
                  : "text-[var(--color-muted-beige)] hover:text-[var(--color-warm-ivory)]"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Calendar Date / Period Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
        {mode === "daily" || mode === "weekly" ? (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                setSelectedDate((d) => shiftDateKey(d, mode === "daily" ? -1 : -7))
              }
              aria-label="Previous date"
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs font-semibold text-[var(--color-warm-ivory)] hover:border-[var(--color-antique-gold)]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              {mode === "daily" ? "Prev Day" : "Prev Week"}
            </button>

            <div className="relative flex items-center">
              <Calendar className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[var(--color-antique-gold)]" />
              <input
                type="date"
                value={selectedDate}
                max={todayIST}
                onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                aria-label="Select date"
                className="rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] py-2 pr-3 pl-9 text-xs font-semibold text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() =>
                setSelectedDate((d) => {
                  const next = shiftDateKey(d, mode === "daily" ? 1 : 7);
                  return next > todayIST ? todayIST : next;
                })
              }
              disabled={selectedDate >= todayIST}
              aria-label="Next date"
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs font-semibold text-[var(--color-warm-ivory)] hover:border-[var(--color-antique-gold)] disabled:opacity-40"
            >
              {mode === "daily" ? "Next Day" : "Next Week"}
              <ChevronRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setSelectedDate(todayIST)}
              className="cursor-pointer rounded-lg border border-[var(--color-antique-gold)]/50 px-3 py-2 text-xs font-bold text-[var(--color-soft-gold)] hover:bg-[var(--color-deep-espresso)]"
            >
              Today
            </button>
          </div>
        ) : mode === "monthly" ? (
          <div className="flex items-center gap-3">
            <label
              htmlFor="acc-month"
              className="text-xs font-bold tracking-wider text-[var(--color-antique-gold)] uppercase"
            >
              Month:
            </label>
            <input
              id="acc-month"
              type="month"
              value={selectedMonth}
              onChange={(e) => e.target.value && setSelectedMonth(e.target.value)}
              className="rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs font-semibold text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
            />
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[var(--color-antique-gold)] uppercase">
                From:
              </span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => e.target.value && setStartDate(e.target.value)}
                aria-label="Custom start date"
                className="rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs font-semibold text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[var(--color-antique-gold)] uppercase">
                To:
              </span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => e.target.value && setEndDate(e.target.value)}
                aria-label="Custom end date"
                className="rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs font-semibold text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
              />
            </div>
          </div>
        )}

        {report && (
          <div className="text-xs font-semibold text-[var(--color-muted-beige)]">
            Showing:{" "}
            <span className="text-[var(--color-soft-gold)]">
              {report.startDateKey === report.endDateKey
                ? report.startDateKey
                : `${report.startDateKey} to ${report.endDateKey}`}
            </span>
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/60 p-4 text-xs text-rose-200">
          {error}
        </div>
      )}

      {loading && !report ? (
        <p className="py-12 text-center text-sm text-[var(--color-muted-beige)]">
          Loading historical account records…
        </p>
      ) : summary && report ? (
        <>
          {/* Summary KPI Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
              <span className="text-[10.5px] font-bold tracking-wider text-[var(--color-antique-gold)] uppercase">
                Total Orders
              </span>
              <p className="mt-1.5 font-display text-2xl font-black text-[var(--color-warm-ivory)]">
                {summary.totalOrders}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--color-muted-beige)]">
                Paid: {summary.paidOrders} · Pending: {summary.pendingOrders}
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
              <span className="text-[10.5px] font-bold tracking-wider text-[var(--color-antique-gold)] uppercase">
                Total Paid Sales
              </span>
              <p className="mt-1.5 font-display text-2xl font-black text-[var(--color-soft-gold)]">
                ₹{summary.paidSales.toLocaleString("en-IN")}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--color-muted-beige)]">
                Unpaid/Pending: ₹{summary.pendingAmount.toLocaleString("en-IN")}
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
              <span className="text-[10.5px] font-bold tracking-wider text-[#e8a384] uppercase">
                Total Expenses
              </span>
              <p className="mt-1.5 font-display text-2xl font-black text-[var(--color-warm-ivory)]">
                ₹{summary.totalExpenses.toLocaleString("en-IN")}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--color-muted-beige)]">
                {report.expenses.length} recorded expense items
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
              <span className="text-[10.5px] font-bold tracking-wider text-[var(--color-soft-gold)] uppercase">
                Net Operating {summary.netStatus}
              </span>
              <p
                className={`mt-1.5 font-display text-2xl font-black ${
                  summary.netResult > 0
                    ? "text-emerald-300"
                    : summary.netResult < 0
                    ? "text-rose-300"
                    : "text-[var(--color-warm-ivory)]"
                }`}
              >
                ₹{summary.netResult.toLocaleString("en-IN")}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--color-muted-beige)]">
                Status: {summary.netStatus}
              </p>
            </div>
          </div>

          {/* Payment Breakdown + Food-Wise Sales */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5 lg:col-span-4">
              <h3 className="mb-3 font-display text-base font-black text-[var(--color-warm-ivory)]">
                Payment Details (Paid)
              </h3>
              <div className="space-y-2.5">
                {report.paymentDetails.map((p) => (
                  <div
                    key={p.method}
                    className="flex items-center justify-between rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-bold text-[var(--color-warm-ivory)]">
                        {p.method}
                      </span>
                      <span className="ml-2 text-[var(--color-muted-beige)]">
                        ({p.count} orders)
                      </span>
                    </div>
                    <span className="font-bold text-[var(--color-soft-gold)]">
                      ₹{p.amount.toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5 lg:col-span-8">
              <h3 className="mb-3 font-display text-base font-black text-[var(--color-warm-ivory)]">
                Food-Wise Sales (Paid Orders)
              </h3>
              {report.foodWiseSales.length === 0 ? (
                <p className="py-6 text-center text-xs text-[var(--color-muted-beige)]">
                  No paid food sales recorded for this selection.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[var(--color-border-bronze)] text-[10.5px] text-[var(--color-antique-gold)] uppercase">
                        <th className="py-2 pr-3">Dish Snapshot</th>
                        <th className="py-2 px-3">Category</th>
                        <th className="py-2 px-3 text-right">Qty</th>
                        <th className="py-2 pl-3 text-right">Total Sales</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-border-bronze)]/45">
                      {report.foodWiseSales.map((f, idx) => (
                        <tr key={`${f.name}-${idx}`}>
                          <td className="py-2 pr-3 font-semibold text-[var(--color-warm-ivory)]">
                            {f.name}
                          </td>
                          <td className="py-2 px-3 text-[var(--color-muted-beige)]">
                            {f.category}
                          </td>
                          <td className="py-2 px-3 text-right font-bold">{f.quantity}</td>
                          <td className="py-2 pl-3 text-right font-bold text-[var(--color-soft-gold)]">
                            ₹{f.revenue.toLocaleString("en-IN")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Complete Calendar-Day Ledger (Always includes days with 0 orders) */}
          {report.calendarDays.length > 1 && (
            <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5">
              <h3 className="mb-3 font-display text-base font-black text-[var(--color-warm-ivory)]">
                Calendar-Day Accounts Ledger (Click any day to inspect)
              </h3>
              <div className="max-h-72 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--color-border-bronze)] text-[10.5px] text-[var(--color-antique-gold)] uppercase">
                      <th className="py-2 pr-3">Date (IST)</th>
                      <th className="py-2 px-3 text-right">Orders</th>
                      <th className="py-2 px-3 text-right">Paid Sales</th>
                      <th className="py-2 px-3 text-right">Expenses</th>
                      <th className="py-2 pl-3 text-right">Net Result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border-bronze)]/40">
                    {report.calendarDays.map((day) => (
                      <tr
                        key={day.date}
                        onClick={() => {
                          setMode("daily");
                          setSelectedDate(day.date);
                        }}
                        className="cursor-pointer transition hover:bg-[var(--color-deep-espresso)]/70"
                      >
                        <td className="py-2 pr-3 font-semibold text-[var(--color-warm-ivory)]">
                          {day.date}
                        </td>
                        <td className="py-2 px-3 text-right text-[var(--color-muted-beige)]">
                          {day.totalOrders}
                        </td>
                        <td className="py-2 px-3 text-right font-semibold text-[var(--color-soft-gold)]">
                          ₹{day.paidSales.toLocaleString("en-IN")}
                        </td>
                        <td className="py-2 px-3 text-right text-[#e8a384]">
                          ₹{day.expenses.toLocaleString("en-IN")}
                        </td>
                        <td
                          className={`py-2 pl-3 text-right font-bold ${
                            day.netResult > 0
                              ? "text-emerald-300"
                              : day.netResult < 0
                              ? "text-rose-300"
                              : "text-[var(--color-muted-beige)]"
                          }`}
                        >
                          {day.netStatus} (₹{day.netResult.toLocaleString("en-IN")})
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Orders & Expenses Details for Selected Period */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5">
              <h3 className="mb-3 font-display text-base font-black text-[var(--color-warm-ivory)]">
                Order Details ({report.orders.length})
              </h3>
              {report.orders.length === 0 ? (
                <p className="py-6 text-center text-xs text-[var(--color-muted-beige)]">
                  No orders on this date.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {report.orders.map((ord) => (
                    <div
                      key={ord._id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[var(--color-warm-ivory)]">
                          {ord.orderNumber} · {ord.orderType}
                        </p>
                        <p className="text-[11px] text-[var(--color-muted-beige)]">
                          {ord.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold text-[var(--color-soft-gold)]">
                          ₹{ord.grandTotal.toLocaleString("en-IN")} ({ord.paymentStatus})
                        </span>
                        <button
                          type="button"
                          onClick={() => onPrintOrder(ord)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--color-border-bronze)] px-2 py-1 text-[10px] font-semibold text-[var(--color-antique-gold)] hover:border-[var(--color-antique-gold)]"
                        >
                          <Printer className="h-3 w-3" />
                          Bill
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5">
              <h3 className="mb-3 font-display text-base font-black text-[var(--color-warm-ivory)]">
                Recorded Expenses ({report.expenses.length})
              </h3>
              {report.expenses.length === 0 ? (
                <p className="py-6 text-center text-xs text-[var(--color-muted-beige)]">
                  No expenses on this date.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {report.expenses.map((exp) => (
                    <div
                      key={exp._id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[var(--color-warm-ivory)]">
                          {exp.name}
                        </p>
                        <p className="text-[11px] text-[var(--color-muted-beige)]">
                          {exp.category} · {exp.istDate}
                        </p>
                      </div>
                      <span className="font-bold text-[#e8a384]">
                        ₹{exp.amount.toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
