import { useState } from "react";

interface BarPoint {
  label: string;
  sales: number;
  expenses?: number;
  net?: number;
}

export function DualBarChart({
  title,
  subtitle,
  data,
  showExpenses = true,
  height = 190,
}: {
  title: string;
  subtitle?: string;
  data: BarPoint[];
  showExpenses?: boolean;
  height?: number;
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const maxVal = Math.max(
    100,
    ...data.flatMap((d) => [d.sales, showExpenses ? d.expenses || 0 : 0])
  );

  const hovered = hoverIdx !== null ? data[hoverIdx] : null;

  return (
    <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5 shadow-lg">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-black text-[var(--color-warm-ivory)]">
            {title}
          </h3>
          {subtitle && (
            <p className="text-[11px] text-[var(--color-muted-beige)]">{subtitle}</p>
          )}
        </div>
        <div className="flex items-center gap-3 text-[10.5px] font-semibold">
          <span className="inline-flex items-center gap-1.5 text-[var(--color-soft-gold)]">
            <span className="h-2.5 w-2.5 rounded-sm bg-[var(--color-antique-gold)]" />
            Paid Sales
          </span>
          {showExpenses && (
            <span className="inline-flex items-center gap-1.5 text-[#e8a384]">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#b85a3a]" />
              Expenses
            </span>
          )}
        </div>
      </div>

      {hovered ? (
        <div className="mb-2 flex flex-wrap items-center gap-4 rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-1.5 text-[11px]">
          <span className="font-bold text-[var(--color-warm-ivory)]">{hovered.label}</span>
          <span className="text-[var(--color-soft-gold)]">
            Sales: ₹{hovered.sales.toLocaleString("en-IN")}
          </span>
          {showExpenses && (
            <span className="text-[#e8a384]">
              Expenses: ₹{(hovered.expenses || 0).toLocaleString("en-IN")}
            </span>
          )}
          {hovered.net !== undefined && (
            <span
              className={
                hovered.net > 0
                  ? "font-bold text-emerald-300"
                  : hovered.net < 0
                  ? "font-bold text-rose-300"
                  : "font-bold text-[var(--color-muted-beige)]"
              }
            >
              Net: ₹{hovered.net.toLocaleString("en-IN")}
            </span>
          )}
        </div>
      ) : (
        <div className="mb-2 h-[30px] text-[11px] leading-[30px] text-[var(--color-muted-beige)]/70">
          Hover over bars to inspect INR figures
        </div>
      )}

      <div
        className="flex items-end gap-1.5 border-b border-[var(--color-border-bronze)] pt-2 pb-1"
        style={{ height: `${height}px` }}
      >
        {data.map((point, idx) => {
          const salesH = Math.max(2, Math.round((point.sales / maxVal) * (height - 28)));
          const expH = Math.max(
            2,
            Math.round(((point.expenses || 0) / maxVal) * (height - 28))
          );

          return (
            <div
              key={`${point.label}-${idx}`}
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
              className="group flex flex-1 cursor-pointer flex-col items-center justify-end gap-1"
            >
              <div className="flex w-full items-end justify-center gap-0.5">
                <div
                  className="w-full max-w-[14px] rounded-t bg-[var(--color-antique-gold)] transition-all group-hover:bg-[var(--color-soft-gold)]"
                  style={{ height: `${salesH}px` }}
                  title={`${point.label} Sales: ₹${point.sales}`}
                />
                {showExpenses && (
                  <div
                    className="w-full max-w-[14px] rounded-t bg-[#b85a3a] transition-all group-hover:bg-[#d87250]"
                    style={{ height: `${expH}px` }}
                    title={`${point.label} Expenses: ₹${point.expenses || 0}`}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-1.5 flex gap-1.5">
        {data.map((point, idx) => (
          <span
            key={`lbl-${point.label}-${idx}`}
            className="flex-1 truncate text-center text-[9.5px] font-medium text-[var(--color-muted-beige)]"
          >
            {point.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function ProfitLossChart({
  data,
  height = 175,
}: {
  data: Array<{ label: string; net: number }>;
  height?: number;
}) {
  const maxAbs = Math.max(100, ...data.map((d) => Math.abs(d.net)));
  const halfH = Math.floor((height - 26) / 2);

  return (
    <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5 shadow-lg">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-black text-[var(--color-warm-ivory)]">
            Daily Profit / Loss Trend
          </h3>
          <p className="text-[11px] text-[var(--color-muted-beige)]">
            Paid Sales minus Recorded Expenses (Asia/Kolkata)
          </p>
        </div>
        <div className="flex items-center gap-3 text-[10.5px] font-semibold">
          <span className="text-emerald-300">● Profit</span>
          <span className="text-rose-300">● Loss</span>
        </div>
      </div>

      <div
        className="relative flex items-center gap-1.5"
        style={{ height: `${height}px` }}
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-[var(--color-border-bronze)]"
          aria-hidden="true"
        />
        {data.map((point, idx) => {
          const barH = Math.max(3, Math.round((Math.abs(point.net) / maxAbs) * halfH));
          const isPositive = point.net > 0;
          const isZero = point.net === 0;

          return (
            <div
              key={`${point.label}-${idx}`}
              className="relative flex h-full flex-1 flex-col items-center justify-center"
              title={`${point.label}: ₹${point.net.toLocaleString("en-IN")}`}
            >
              {isZero ? (
                <div className="h-[2px] w-full max-w-[18px] bg-[var(--color-muted-beige)]/50" />
              ) : isPositive ? (
                <div className="flex h-1/2 w-full items-end justify-center pb-[1px]">
                  <div
                    className="w-full max-w-[16px] rounded-t bg-emerald-400/85"
                    style={{ height: `${barH}px` }}
                  />
                </div>
              ) : (
                <div className="mt-auto flex h-1/2 w-full items-start justify-center pt-[1px]">
                  <div
                    className="w-full max-w-[16px] rounded-b bg-rose-400/85"
                    style={{ height: `${barH}px` }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-1 flex gap-1.5">
        {data.map((point, idx) => (
          <span
            key={`pl-${point.label}-${idx}`}
            className="flex-1 truncate text-center text-[9.5px] font-medium text-[var(--color-muted-beige)]"
          >
            {point.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function ExpenseCategoryChart({
  data,
}: {
  data: Array<{ category: string; total: number }>;
}) {
  const maxVal = Math.max(100, ...data.map((d) => d.total));

  return (
    <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5 shadow-lg">
      <div className="mb-4">
        <h3 className="font-display text-base font-black text-[var(--color-warm-ivory)]">
          Monthly Expenses by Category
        </h3>
        <p className="text-[11px] text-[var(--color-muted-beige)]">
          Current IST month operating costs
        </p>
      </div>

      {data.length === 0 ? (
        <p className="py-10 text-center text-xs text-[var(--color-muted-beige)]">
          No recorded expenses for this month yet.
        </p>
      ) : (
        <div className="space-y-3">
          {data.slice(0, 6).map((item) => {
            const pct = Math.max(4, Math.round((item.total / maxVal) * 100));
            return (
              <div key={item.category}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="truncate pr-2 font-semibold text-[var(--color-warm-ivory)]">
                    {item.category}
                  </span>
                  <span className="shrink-0 font-bold text-[var(--color-soft-gold)]">
                    ₹{item.total.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--color-deep-espresso)]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#b85a3a] to-[var(--color-antique-gold)]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
