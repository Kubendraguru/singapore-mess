import { useState } from "react";
import {
  BookOpenCheck,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { MENU_CATEGORIES, type Dish } from "../../data/menuData";
import { submitPublicOnlineOrder } from "../../services/api";

export interface DeliveryItem {
  dish: Dish;
  quantity: number;
}

export interface DeliveryDetails {
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  paymentMethod: "Cash" | "UPI" | "Card";
}

export interface ReservationItem {
  dishName: string;
  quantity: number;
  timeSlot: string;
  guests: number;
}

interface NavigationProps {
  categories?: typeof MENU_CATEGORIES;
  currentPage: number;
  isMobile: boolean;
  onPrev: () => void;
  onNext: () => void;
  onCloseCover: () => void;
  deliveryItems: DeliveryItem[];
  deliveryDetails?: DeliveryDetails;
  reservations: ReservationItem[];
  onUpdateDeliveryDetails?: (details: DeliveryDetails) => void;
  onUpdateBagQty?: (dishId: string, delta: number) => void;
  onRemoveBagItem?: (dishId: string) => void;
  onClearBag: () => void;
}

export function Navigation({
  categories = MENU_CATEGORIES,
  currentPage,
  isMobile,
  onPrev,
  onNext,
  onCloseCover,
  deliveryItems,
  deliveryDetails,
  reservations,
  onUpdateDeliveryDetails,
  onUpdateBagQty,
  onRemoveBagItem,
  onClearBag,
}: NavigationProps) {
  const [trayOpen, setTrayOpen] = useState(false);
  const [localDetails, setLocalDetails] = useState<DeliveryDetails>({
    customerName: "",
    customerPhone: "",
    deliveryAddress: "",
    paymentMethod: "Cash",
  });
  const activeDetails = deliveryDetails ?? localDetails;
  const setActiveDetails = (patch: Partial<DeliveryDetails>) => {
    const next = { ...activeDetails, ...patch };
    if (onUpdateDeliveryDetails) {
      onUpdateDeliveryDetails(next);
    } else {
      setLocalDetails(next);
    }
  };
  const [bagSubmitting, setBagSubmitting] = useState(false);
  const [bagOrderResult, setBagOrderResult] = useState<{
    orderNumber: string;
    whatsappUrl?: string;
    adminPhone?: string;
  } | null>(null);
  const [bagError, setBagError] = useState<string | null>(null);

  const totalPages = categories.length + 1;
  const canPrev = currentPage > 0;
  const canNext = isMobile
    ? currentPage < totalPages - 1
    : currentPage < totalPages - 2;

  const getSpreadLabel = () => {
    if (isMobile) {
      if (currentPage === 0) return "Menu Index";
      const cat = categories[currentPage - 1];
      return cat ? `Page 0${cat.pageNumber} · ${cat.title}` : "Menu";
    }
    if (currentPage === 0) return `Index & Page 01 · ${categories[0]?.title || "Biryani"}`;
    const evenPage = currentPage % 2 === 0 ? currentPage : currentPage - 1;
    if (evenPage === 0) return `Index & Page 01 · ${categories[0]?.title || "Biryani"}`;
    const leftCat = categories[evenPage - 1];
    const rightCat = categories[evenPage];
    if (leftCat && rightCat) {
      return `Pages 0${leftCat.pageNumber}–0${rightCat.pageNumber} · ${leftCat.title} & ${rightCat.title}`;
    }
    return leftCat ? `Page 0${leftCat.pageNumber} · ${leftCat.title}` : "Menu";
  };

  const bagCount = deliveryItems.reduce((sum, item) => sum + item.quantity, 0);
  const bagTotal = deliveryItems.reduce(
    (sum, item) => sum + item.dish.price * item.quantity,
    0
  );

  return (
    <nav
      aria-label="Menu book navigation"
      className="relative z-20 flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 pb-4 pt-1 sm:px-8 sm:pb-6"
    >
      {/* Left: Page Controls & Close Cover */}
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onPrev}
          disabled={!canPrev}
          aria-label="Previous page"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--color-antique-gold)] bg-[var(--color-deep-espresso)]/90 text-[var(--color-warm-ivory)] transition hover:border-[var(--color-soft-gold)] hover:bg-[var(--color-card-espresso)] disabled:cursor-default disabled:opacity-35"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <span className="min-w-[130px] text-center text-xs font-semibold tracking-wider text-[var(--color-warm-ivory)] sm:text-[13px]">
          {getSpreadLabel()}
        </span>

        <button
          type="button"
          onClick={onNext}
          disabled={!canNext}
          aria-label="Next page"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--color-antique-gold)] bg-[var(--color-deep-espresso)]/90 text-[var(--color-warm-ivory)] transition hover:border-[var(--color-soft-gold)] hover:bg-[var(--color-card-espresso)] disabled:cursor-default disabled:opacity-35"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <span className="mx-1 hidden h-5 w-px bg-[var(--color-border-bronze)] sm:block" aria-hidden="true" />

        <button
          type="button"
          onClick={onCloseCover}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-antique-gold)] bg-[var(--color-deep-espresso)]/90 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.14em] text-[var(--color-warm-ivory)] uppercase transition hover:border-[var(--color-soft-gold)] hover:bg-[var(--color-card-espresso)] hover:text-[var(--color-soft-gold)]"
        >
          <BookOpenCheck className="h-3.5 w-3.5 text-[var(--color-antique-gold)]" />
          <span className="hidden sm:inline">Close Cover</span>
          <span className="sm:hidden">Cover</span>
        </button>
      </div>

      {/* Right: Live Delivery Bag & Reservations Tray Toggle */}
      <div className="relative flex items-center gap-2">
        {(bagCount > 0 || reservations.length > 0 || bagOrderResult !== null) && (
          <button
            type="button"
            onClick={() => setTrayOpen((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--color-antique-gold)] bg-[var(--color-card-espresso)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-warm-ivory)] shadow-lg transition hover:border-[var(--color-soft-gold)]"
          >
            {bagCount > 0 && (
              <span className="inline-flex items-center gap-1 text-[var(--color-soft-gold)]">
                <ShoppingBag className="h-3.5 w-3.5" />
                {bagCount} (₹{bagTotal})
              </span>
            )}
            {reservations.length > 0 && (
              <span className="inline-flex items-center gap-1 text-[var(--color-antique-gold)]">
                <CalendarCheck className="h-3.5 w-3.5" />
                {reservations.length}
              </span>
            )}
          </button>
        )}

        {trayOpen && (
          <div className="absolute right-0 bottom-12 w-72 rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)]/95 p-4 text-left shadow-2xl backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-[var(--color-border-bronze)] pb-2">
              <span className="font-display text-sm font-black tracking-wide text-[var(--color-soft-gold)]">
                Your Selections
              </span>
              <button
                type="button"
                onClick={() => setTrayOpen(false)}
                aria-label="Close selections summary"
                className="cursor-pointer text-[var(--color-muted-beige)] hover:text-[var(--color-warm-ivory)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {deliveryItems.length > 0 && (
              <div className="mt-3 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-semibold tracking-wider text-[var(--color-antique-gold)] uppercase">
                  <span>Delivery Bag</span>
                  <button
                    type="button"
                    onClick={() => {
                      onClearBag();
                      if (reservations.length === 0) setTrayOpen(false);
                    }}
                    className="cursor-pointer text-[10px] text-[var(--color-muted-beige)] underline hover:text-[var(--color-warm-ivory)]"
                  >
                    Clear
                  </button>
                </div>
                {deliveryItems.map((item) => (
                  <div
                    key={item.dish.id}
                    className="flex items-center justify-between gap-1.5 text-xs text-[var(--color-warm-ivory)]"
                  >
                    <span className="min-w-0 flex-1 truncate pr-1">
                      {item.dish.name}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Decrease ${item.dish.name}`}
                        onClick={() => onUpdateBagQty?.(item.dish.id, -1)}
                        className="flex h-4 w-4 cursor-pointer items-center justify-center rounded border border-[var(--color-border-bronze)] text-[var(--color-warm-ivory)]"
                      >
                        <Minus className="h-2.5 w-2.5" />
                      </button>
                      <span className="w-4 text-center text-[11px] font-bold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase ${item.dish.name}`}
                        onClick={() => onUpdateBagQty?.(item.dish.id, 1)}
                        className="flex h-4 w-4 cursor-pointer items-center justify-center rounded border border-[var(--color-border-bronze)] text-[var(--color-warm-ivory)]"
                      >
                        <Plus className="h-2.5 w-2.5" />
                      </button>
                    </div>
                    <span className="w-12 shrink-0 text-right font-semibold text-[var(--color-soft-gold)]">
                      {item.dish.currency}
                      {item.dish.price * item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${item.dish.name}`}
                      onClick={() => onRemoveBagItem?.(item.dish.id)}
                      className="cursor-pointer p-0.5 text-rose-300/80 hover:text-rose-200"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setBagError(null);
                    if (
                      !activeDetails.customerName.trim() ||
                      !activeDetails.customerPhone.trim() ||
                      !activeDetails.deliveryAddress.trim()
                    ) {
                      setBagError("Name, phone & delivery address required.");
                      return;
                    }
                    setBagSubmitting(true);
                    try {
                      const res = await submitPublicOnlineOrder({
                        items: deliveryItems.map((it) => ({
                          foodId: (it.dish as Dish & { _id?: string })._id || it.dish.id,
                          id: it.dish.id,
                          quantity: it.quantity,
                        })),
                        customerName: activeDetails.customerName.trim(),
                        customerPhone: activeDetails.customerPhone.trim(),
                        deliveryAddress: activeDetails.deliveryAddress.trim(),
                        paymentMethod: activeDetails.paymentMethod,
                        idempotencyKey: `bag-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                      });
                      setBagOrderResult({
                        orderNumber: res.order.orderNumber,
                        whatsappUrl: res.whatsappUrl,
                        adminPhone: res.adminWhatsappNumber || "917338790574",
                      });
                      if (res.whatsappUrl) {
                        try {
                          window.open(res.whatsappUrl, "_blank", "noopener,noreferrer");
                        } catch {
                          // Safe fallback button below
                        }
                      }
                      onClearBag();
                      setActiveDetails({
                        customerName: "",
                        customerPhone: "",
                        deliveryAddress: "",
                      });
                    } catch (err) {
                      setBagError(err instanceof Error ? err.message : "Failed to place order");
                    } finally {
                      setBagSubmitting(false);
                    }
                  }}
                  className="mt-2.5 space-y-2 border-t border-[var(--color-border-bronze)] pt-2.5"
                >
                  <input
                    type="text"
                    required
                    placeholder="Your Name *"
                    value={activeDetails.customerName}
                    onChange={(e) => setActiveDetails({ customerName: e.target.value })}
                    className="w-full rounded border border-[var(--color-border-bronze)] bg-[var(--color-espresso)] px-2.5 py-1.5 text-[11px] text-[var(--color-warm-ivory)]"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Phone Number *"
                    value={activeDetails.customerPhone}
                    onChange={(e) => setActiveDetails({ customerPhone: e.target.value })}
                    className="w-full rounded border border-[var(--color-border-bronze)] bg-[var(--color-espresso)] px-2.5 py-1.5 text-[11px] text-[var(--color-warm-ivory)]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Delivery Address *"
                    value={activeDetails.deliveryAddress}
                    onChange={(e) => setActiveDetails({ deliveryAddress: e.target.value })}
                    className="w-full rounded border border-[var(--color-border-bronze)] bg-[var(--color-espresso)] px-2.5 py-1.5 text-[11px] text-[var(--color-warm-ivory)]"
                  />
                  <select
                    value={activeDetails.paymentMethod}
                    onChange={(e) =>
                      setActiveDetails({
                        paymentMethod: e.target.value as "Cash" | "UPI" | "Card",
                      })
                    }
                    className="w-full rounded border border-[var(--color-border-bronze)] bg-[var(--color-espresso)] px-2.5 py-1.5 text-[11px] text-[var(--color-warm-ivory)]"
                  >
                    <option value="Cash">Cash on Delivery</option>
                    <option value="UPI">UPI</option>
                    <option value="Card">Card</option>
                  </select>
                  {bagError && <p className="text-[10px] text-rose-300">{bagError}</p>}
                  <button
                    type="submit"
                    disabled={bagSubmitting}
                    className="w-full cursor-pointer rounded-lg bg-[var(--color-antique-gold)] py-1.5 text-[11px] font-bold text-[var(--color-deep-espresso)] hover:bg-[var(--color-soft-gold)]"
                  >
                    {bagSubmitting ? "Placing Order..." : `Confirm Online Order (₹${bagTotal})`}
                  </button>
                </form>
              </div>
            )}

            {bagOrderResult && deliveryItems.length === 0 && (
              <div className="mt-3 space-y-2">
                <p className="text-xs font-semibold text-emerald-300">
                  Order {bagOrderResult.orderNumber} placed &amp; saved to Admin!
                </p>
                {bagOrderResult.whatsappUrl && (
                  <a
                    href={bagOrderResult.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-[11px] font-bold text-white transition hover:bg-emerald-500"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Send on WhatsApp (+{bagOrderResult.adminPhone || "917338790574"})
                  </a>
                )}
              </div>
            )}

            {reservations.length > 0 && (
              <div className="mt-3 space-y-1.5 border-t border-[var(--color-border-bronze)] pt-2.5">
                <span className="block text-[10px] font-semibold tracking-wider text-[var(--color-antique-gold)] uppercase">
                  Table Reservations
                </span>
                {reservations.map((res, idx) => (
                  <div key={idx} className="text-xs text-[var(--color-muted-beige)]">
                    {res.dishName} · {res.timeSlot} ({res.guests} guests)
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
