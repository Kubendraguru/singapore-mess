import { useEffect } from "react";
import { Printer, X } from "lucide-react";
import { BRAND_PLACEHOLDER } from "@/data/menuData";
import type { ApiOrder } from "@/services/api";

function formatIST(dateStr?: string) {
  const dt = dateStr ? new Date(dateStr) : new Date();
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(dt);
}

export function ThermalReceiptSheet({ order }: { order: ApiOrder }) {
  return (
    <div className="font-mono text-[11px] leading-snug text-black">
      <div className="border-b border-dashed border-black/60 pb-2 text-center">
        <img
          src={BRAND_PLACEHOLDER.logo}
          alt="Singapore Mess"
          className="mx-auto mb-1 h-11 w-11 rounded-full object-contain grayscale contrast-125"
        />
        <h2 className="font-display text-base font-black tracking-wider uppercase">
          SINGAPORE MESS
        </h2>
        <p className="text-[10px] font-semibold">
          Authentic Tamil Nadu Non-Veg Cuisine
        </p>
        <p className="mt-0.5 text-[9.5px] text-black/75">
          Customer Bill / Tax Estimate
        </p>
      </div>

      <div className="space-y-0.5 border-b border-dashed border-black/60 py-2 text-[10px]">
        <div className="flex justify-between">
          <span className="font-bold">Bill No:</span>
          <span className="font-bold">{order.orderNumber}</span>
        </div>
        <div className="flex justify-between">
          <span>Date (IST):</span>
          <span>{formatIST(order.createdAt)}</span>
        </div>
        <div className="flex justify-between">
          <span>Order Type:</span>
          <span>
            {order.orderType}
            {order.orderSource === "Customer Online" ? " (Online)" : ""}
          </span>
        </div>
        {(order.seatLabel || (order.seatCodes && order.seatCodes.length > 0)) && (
          <div className="flex justify-between gap-2 font-bold">
            <span>Table / Seat:</span>
            <span className="text-right">
              {order.seatLabel ||
                `Table ${(order.seatCodes || []).join(", ")}`}
            </span>
          </div>
        )}
        {order.customerName && (
          <div className="flex justify-between">
            <span>Customer:</span>
            <span>{order.customerName}</span>
          </div>
        )}
        {order.customerPhone && (
          <div className="flex justify-between">
            <span>Phone:</span>
            <span>{order.customerPhone}</span>
          </div>
        )}
        {order.deliveryAddress && (
          <div className="pt-0.5">
            <span className="font-bold">Delivery Address: </span>
            <span>{order.deliveryAddress}</span>
          </div>
        )}
      </div>

      <table className="w-full border-b border-dashed border-black/60 py-1.5 text-[10px]">
        <thead>
          <tr className="border-b border-black/40 text-left">
            <th className="py-1 pr-1 font-bold">Item</th>
            <th className="py-1 px-1 text-center font-bold">Qty</th>
            <th className="py-1 px-1 text-right font-bold">Rate</th>
            <th className="py-1 pl-1 text-right font-bold">Amt</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item, idx) => (
            <tr key={idx} className="align-top">
              <td className="py-1 pr-1">
                {item.name}
                {item.seatCode ? (
                  <span className="ml-1 font-bold">[{item.seatCode}]</span>
                ) : null}
              </td>
              <td className="py-1 px-1 text-center">{item.quantity}</td>
              <td className="py-1 px-1 text-right">₹{item.unitPrice}</td>
              <td className="py-1 pl-1 text-right font-semibold">
                ₹{item.itemTotal}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="space-y-1 border-b border-dashed border-black/60 py-2">
        <div className="flex justify-between text-xs font-black">
          <span>GRAND TOTAL</span>
          <span>₹{order.grandTotal.toLocaleString("en-IN")}</span>
        </div>
        <div className="flex justify-between text-[10px]">
          <span>Payment:</span>
          <span>
            {order.paymentMethod} ({order.paymentStatus})
          </span>
        </div>
      </div>

      <div className="pt-2 text-center text-[10px]">
        <p className="font-bold">Thank you for dining with us!</p>
        <p className="text-[9px] text-black/75">
          Visit Singapore Mess — Home Taste again soon.
        </p>
      </div>
    </div>
  );
}

export function ReceiptPreviewModal({
  order,
  onClose,
}: {
  order: ApiOrder;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <>
      {/* Dedicated Print-Only Portal */}
      <div className="print-receipt-root">
        <ThermalReceiptSheet order={order} />
      </div>

      {/* Screen Preview Modal */}
      <div
        className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-label="Receipt Preview"
      >
        <div className="flex max-h-[92vh] w-full max-w-sm flex-col overflow-hidden rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] shadow-2xl">
          <div className="flex items-center justify-between border-b border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-4 py-3">
            <span className="font-display text-sm font-black text-[var(--color-warm-ivory)]">
              Thermal Bill · {order.orderNumber}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close receipt preview"
              className="cursor-pointer rounded-lg p-1 text-[var(--color-muted-beige)] hover:text-[var(--color-warm-ivory)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="overflow-y-auto bg-[#e8e3da] p-4">
            <div className="mx-auto max-w-[78mm] rounded bg-white p-4 shadow-md">
              <ThermalReceiptSheet order={order} />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-4 py-3">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-[var(--color-border-bronze)] px-3.5 py-2 text-xs font-semibold text-[var(--color-muted-beige)] hover:text-[var(--color-warm-ivory)]"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[var(--color-antique-gold)] px-4 py-2 text-xs font-bold text-[var(--color-deep-espresso)] transition hover:bg-[var(--color-soft-gold)]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Bill
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
