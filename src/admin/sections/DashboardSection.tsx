import { useEffect, useState } from "react";
import {
  Globe,
  IndianRupee,
  Printer,
  Receipt,
  RefreshCw,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  fetchDashboardOverview,
  type ApiOrder,
  type DashboardOverviewResponse,
} from "@/services/api";
import {
  DualBarChart,
  ExpenseCategoryChart,
  ProfitLossChart,
} from "../components/AdminCharts";

export function DashboardSection({
  onPrintOrder,
  onNavigateTab,
}: {
  onPrintOrder: (order: ApiOrder) => void;
  onNavigateTab: (
    tab: "orders" | "online" | "expenses" | "accounts" | "foods" | "reviews"
  ) => void;
}) {
  const [data, setData] = useState<DashboardOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchDashboardOverview();
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading && !data) {
    return (
      <div className="py-16 text-center text-sm text-[var(--color-muted-beige)]">
        Loading real-time restaurant overview…
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-rose-500/40 bg-rose-950/50 p-6 text-sm text-rose-200">
        {error || "Unable to load dashboard"}
      </div>
    );
  }

  const netPositive = data.today.netResult > 0;
  const netNegative = data.today.netResult < 0;

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold tracking-[0.24em] text-[var(--color-antique-gold)] uppercase">
            Live Restaurant Analytics · {data.timezone} ({data.todayDateKey})
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-black text-[var(--color-warm-ivory)]">
            Dashboard Overview
          </h2>
        </div>

        <button
          type="button"
          onClick={load}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] px-3.5 py-2 text-xs font-semibold text-[var(--color-warm-ivory)] hover:border-[var(--color-antique-gold)]"
        >
          <RefreshCw className={`h-3.5 w-3.5 text-[var(--color-antique-gold)] ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Live Customer Online Orders Alert Banner */}
      {(data.customerOnlinePendingCount || 0) > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--color-antique-gold)]/70 bg-gradient-to-r from-[var(--color-card-espresso)] to-[var(--color-deep-espresso)] px-5 py-4 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-antique-gold)]/20 text-[var(--color-soft-gold)]">
              <Globe className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-extrabold tracking-[0.18em] text-[var(--color-soft-gold)] uppercase">
                Incoming Customer Online Orders
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[var(--color-warm-ivory)]">
                {data.customerOnlinePendingCount} pending online delivery{" "}
                {data.customerOnlinePendingCount === 1 ? "order" : "orders"} waiting in Order Management.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab("online")}
            className="cursor-pointer rounded-xl bg-[var(--color-antique-gold)] px-4 py-2 text-xs font-extrabold tracking-[0.14em] text-[var(--color-deep-espresso)] uppercase transition hover:bg-[var(--color-soft-gold)]"
          >
            View Customer Online Orders →
          </button>
        </div>
      )}

      {/* 6 Required KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5 shadow-md">
          <div className="flex items-center justify-between text-xs font-bold tracking-wider text-[var(--color-antique-gold)] uppercase">
            <span>Today&apos;s Paid Sales</span>
            <IndianRupee className="h-4 w-4" />
          </div>
          <p className="mt-2 font-display text-3xl font-black text-[var(--color-warm-ivory)]">
            ₹{data.today.paidSales.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-xs text-[var(--color-muted-beige)]">
            {data.today.paidOrders} paid orders out of {data.today.totalOrders} today
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5 shadow-md">
          <div className="flex items-center justify-between text-xs font-bold tracking-wider text-[#e8a384] uppercase">
            <span>Today&apos;s Expenses</span>
            <TrendingDown className="h-4 w-4" />
          </div>
          <p className="mt-2 font-display text-3xl font-black text-[var(--color-warm-ivory)]">
            ₹{data.today.totalExpenses.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-xs text-[var(--color-muted-beige)]">
            Recorded operating expenses today
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5 shadow-md">
          <div className="flex items-center justify-between text-xs font-bold tracking-wider text-[var(--color-soft-gold)] uppercase">
            <span>Today&apos;s Net {data.today.netStatus}</span>
            <TrendingUp className="h-4 w-4" />
          </div>
          <p
            className={`mt-2 font-display text-3xl font-black ${
              netPositive
                ? "text-emerald-300"
                : netNegative
                ? "text-rose-300"
                : "text-[var(--color-warm-ivory)]"
            }`}
          >
            ₹{data.today.netResult.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-xs text-[var(--color-muted-beige)]">
            Paid Sales − Expenses ({data.today.netStatus})
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5 shadow-md">
          <div className="flex items-center justify-between text-xs font-bold tracking-wider text-[var(--color-antique-gold)] uppercase">
            <span>Total Orders Today</span>
            <ShoppingBag className="h-4 w-4" />
          </div>
          <p className="mt-2 font-display text-3xl font-black text-[var(--color-warm-ivory)]">
            {data.today.totalOrders}
          </p>
          <button
            type="button"
            onClick={() => onNavigateTab("orders")}
            className="mt-1 cursor-pointer text-xs font-semibold text-[var(--color-soft-gold)] hover:underline"
          >
            Open Billing / Orders →
          </button>
        </div>

        <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5 shadow-md">
          <div className="flex items-center justify-between text-xs font-bold tracking-wider text-[var(--color-antique-gold)] uppercase">
            <span>Weekly Paid Revenue</span>
            <Receipt className="h-4 w-4" />
          </div>
          <p className="mt-2 font-display text-3xl font-black text-[var(--color-soft-gold)]">
            ₹{data.week.paidSales.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-xs text-[var(--color-muted-beige)]">
            Expenses: ₹{data.week.totalExpenses.toLocaleString("en-IN")} · Net:{" "}
            {data.week.netStatus} (₹{data.week.netResult.toLocaleString("en-IN")})
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5 shadow-md">
          <div className="flex items-center justify-between text-xs font-bold tracking-wider text-[var(--color-antique-gold)] uppercase">
            <span>Monthly Paid Revenue</span>
            <IndianRupee className="h-4 w-4" />
          </div>
          <p className="mt-2 font-display text-3xl font-black text-[var(--color-soft-gold)]">
            ₹{data.month.paidSales.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-xs text-[var(--color-muted-beige)]">
            Expenses: ₹{data.month.totalExpenses.toLocaleString("en-IN")} · Net:{" "}
            {data.month.netStatus} (₹{data.month.netResult.toLocaleString("en-IN")})
          </p>
        </div>
      </div>

      {/* Interactive Charts Grid: Daily Sales, Weekly Sales, Monthly Revenue, Expenses & P/L */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <DualBarChart
          title="Daily Sales vs Expenses (14 Days IST)"
          subtitle="Includes every calendar day in Asia/Kolkata"
          data={data.charts.dailySeries}
        />
        <ProfitLossChart data={data.charts.dailySeries} />
        <DualBarChart
          title="Weekly Sales & Expenses (Last 6 Weeks)"
          subtitle="Week-over-week revenue vs expenses"
          data={data.charts.weeklySeries}
        />
        <DualBarChart
          title="Monthly Revenue & Expenses (Last 6 Months)"
          subtitle="Long-term revenue vs operating expenses"
          data={data.charts.monthlySeries}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Expense Breakdown Chart */}
        <div className="lg:col-span-5">
          <ExpenseCategoryChart data={data.charts.expenseByCategory} />
        </div>

        {/* Best-Selling Foods */}
        <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5 shadow-lg lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-black text-[var(--color-warm-ivory)]">
                Best-Selling Foods
              </h3>
              <p className="text-[11px] text-[var(--color-muted-beige)]">
                Ranked from completed paid order snapshots
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("foods")}
              className="cursor-pointer text-xs font-semibold text-[var(--color-soft-gold)] hover:underline"
            >
              Manage Menu →
            </button>
          </div>

          {data.bestSellingFoods.length === 0 ? (
            <p className="py-10 text-center text-xs text-[var(--color-muted-beige)]">
              No paid food sales recorded yet. Create an order in Order Management!
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--color-border-bronze)] text-[10.5px] tracking-wider text-[var(--color-antique-gold)] uppercase">
                    <th className="py-2 pr-3">Dish</th>
                    <th className="py-2 px-3">Category</th>
                    <th className="py-2 px-3 text-right">Qty Sold</th>
                    <th className="py-2 pl-3 text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border-bronze)]/50">
                  {data.bestSellingFoods.map((item) => (
                    <tr key={item.name}>
                      <td className="py-2.5 pr-3 font-semibold text-[var(--color-warm-ivory)]">
                        {item.name}
                      </td>
                      <td className="py-2.5 px-3 text-[var(--color-muted-beige)]">
                        {item.category}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-[var(--color-warm-ivory)]">
                        {item.quantitySold}
                      </td>
                      <td className="py-2.5 pl-3 text-right font-bold text-[var(--color-soft-gold)]">
                        ₹{item.revenue.toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-base font-black text-[var(--color-warm-ivory)]">
            Recent Orders
          </h3>
          <button
            type="button"
            onClick={() => onNavigateTab("orders")}
            className="cursor-pointer text-xs font-semibold text-[var(--color-soft-gold)] hover:underline"
          >
            View All Orders →
          </button>
        </div>

        {data.recentOrders.length === 0 ? (
          <p className="py-8 text-center text-xs text-[var(--color-muted-beige)]">
            No orders recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--color-border-bronze)] text-[10.5px] tracking-wider text-[var(--color-antique-gold)] uppercase">
                  <th className="py-2 pr-3">Order #</th>
                  <th className="py-2 px-3">Date (IST)</th>
                  <th className="py-2 px-3">Type</th>
                  <th className="py-2 px-3">Payment</th>
                  <th className="py-2 px-3 text-right">Total</th>
                  <th className="py-2 pl-3 text-right">Bill</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border-bronze)]/50">
                {data.recentOrders.map((ord) => (
                  <tr key={ord._id}>
                    <td className="py-2.5 pr-3 font-bold text-[var(--color-warm-ivory)]">
                      <span>{ord.orderNumber}</span>
                      {ord.orderSource === "Customer Online" && (
                        <span className="ml-2 inline-block rounded-full border border-[var(--color-antique-gold)]/55 bg-[var(--color-antique-gold)]/15 px-1.5 py-0.5 text-[9px] font-bold text-[var(--color-soft-gold)] uppercase">
                          Online
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-[var(--color-muted-beige)]">
                      {ord.istDate}
                    </td>
                    <td className="py-2.5 px-3 text-[var(--color-muted-beige)]">
                      {ord.orderType}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          ord.paymentStatus === "Paid"
                            ? "bg-emerald-950/70 text-emerald-300"
                            : ord.paymentStatus === "Pending"
                            ? "bg-amber-950/70 text-amber-300"
                            : "bg-rose-950/70 text-rose-300"
                        }`}
                      >
                        {ord.paymentMethod} · {ord.paymentStatus}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-[var(--color-soft-gold)]">
                      ₹{ord.grandTotal.toLocaleString("en-IN")}
                    </td>
                    <td className="py-2.5 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => onPrintOrder(ord)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-2.5 py-1 text-[10.5px] font-semibold text-[var(--color-soft-gold)] hover:border-[var(--color-antique-gold)]"
                      >
                        <Printer className="h-3 w-3" />
                        Print
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
