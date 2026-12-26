import { useCallback, useEffect, useState } from "react";
import {
  Armchair,
  Check,
  Globe,
  Link2,
  MapPin,
  Minus,
  Phone,
  Plus,
  Printer,
  Search,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import {
  createAdminOrder,
  deleteAdminOrder,
  fetchAdminFoods,
  fetchAdminOrders,
  fetchAdminTables,
  updateAdminOrderStatus,
  type ApiFood,
  type ApiOrder,
  type ApiTable,
} from "@/services/api";
import type { TableOrderPreset } from "./TableManagementSection";

interface CartLine {
  key: string;
  foodId?: string | null;
  name: string;
  category: string;
  unitPrice: number;
  quantity: number;
  isCustom?: boolean;
  seatCode?: string;
}

export function OrderManagementSection({
  onPrintOrder,
  initialTab = "create",
  tablePreset,
}: {
  onPrintOrder: (order: ApiOrder) => void;
  initialTab?: "create" | "online" | "history";
  tablePreset?: TableOrderPreset | null;
}) {
  const [viewTab, setViewTab] = useState<"create" | "online" | "history">(initialTab);
  const [foods, setFoods] = useState<ApiFood[]>([]);
  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [tables, setTables] = useState<ApiTable[]>([]);
  const [onlineTotalCount, setOnlineTotalCount] = useState(0);
  const [onlinePendingCount, setOnlinePendingCount] = useState(0);
  const [foodSearch, setFoodSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [orderSearch, setOrderSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Order Builder State
  const [cart, setCart] = useState<CartLine[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [orderType, setOrderType] = useState<"Dine-in" | "Takeaway" | "Delivery">("Dine-in");
  const [paymentMethod, setPaymentMethod] = useState<"Cash" | "UPI" | "Card">("Cash");
  const [paymentStatus, setPaymentStatus] = useState<"Paid" | "Pending">("Paid");
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ApiOrder | null>(null);
  const [deletingOrder, setDeletingOrder] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState(() => `ord-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  const [lastSavedOrder, setLastSavedOrder] = useState<ApiOrder | null>(null);

  // Table & Chair Selection (e.g., Table 1.1, Table 4.3, or Combined Tables)
  const [selectedTableNumbers, setSelectedTableNumbers] = useState<number[]>([]);
  const [activeSeatCode, setActiveSeatCode] = useState<string>("");
  const [activeCombinedGroupId, setActiveCombinedGroupId] = useState<string>("");
  const [combineMode, setCombineMode] = useState(false);

  // Temporary custom order item (not published to public menu)
  const [customName, setCustomName] = useState("");
  const [customPrice, setCustomPrice] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [foodRes, ordRes, tblRes] = await Promise.all([
        fetchAdminFoods({ availability: "available" }),
        fetchAdminOrders({
          search: orderSearch.trim(),
          orderSource: viewTab === "online" ? "Customer Online" : undefined,
        }),
        fetchAdminTables(),
      ]);
      setFoods(foodRes.foods);
      setOrders(ordRes.orders);
      setTables(tblRes.tables || []);
      setOnlineTotalCount(ordRes.onlineTotalCount ?? 0);
      setOnlinePendingCount(ordRes.onlinePendingCount ?? 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, [orderSearch, viewTab]);

  useEffect(() => {
    setViewTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!tablePreset) return;
    setViewTab("create");
    setOrderType("Dine-in");
    setSelectedTableNumbers(tablePreset.tableNumbers || []);
    setActiveSeatCode(tablePreset.activeSeatCode || "");
    setActiveCombinedGroupId(tablePreset.combinedGroupId || "");
    setCombineMode((tablePreset.tableNumbers || []).length > 1);
  }, [tablePreset]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const categories = Array.from(new Set(foods.map((f) => f.category)));

  const filteredFoods = foods.filter((f) => {
    if (categoryFilter !== "All" && f.category !== categoryFilter) return false;
    if (foodSearch.trim()) {
      const q = foodSearch.trim().toLowerCase();
      return (
        f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const addFoodToCart = (food: ApiFood) => {
    const baseKey = food._id || food.id;
    const seatSuffix =
      orderType === "Dine-in" && activeSeatCode ? activeSeatCode : "";
    const key = seatSuffix ? `${baseKey}::${seatSuffix}` : baseKey;
    setCart((prev) => {
      const existing = prev.find((l) => l.key === key);
      if (existing) {
        return prev.map((l) =>
          l.key === key ? { ...l, quantity: l.quantity + 1 } : l
        );
      }
      return [
        ...prev,
        {
          key,
          foodId: food._id || null,
          name: food.name,
          category: food.category,
          unitPrice: food.price,
          quantity: 1,
          isCustom: false,
          seatCode: seatSuffix,
        },
      ];
    });
  };

  const handleAddCustomItem = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = customName.trim();
    const pr = Number(customPrice);
    if (!clean || !Number.isFinite(pr) || pr < 0) return;

    const seatSuffix =
      orderType === "Dine-in" && activeSeatCode ? activeSeatCode : "";
    const key = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setCart((prev) => [
      ...prev,
      {
        key,
        foodId: null,
        name: clean,
        category: "Custom Order Item",
        unitPrice: pr,
        quantity: 1,
        isCustom: true,
        seatCode: seatSuffix,
      },
    ]);
    setCustomName("");
    setCustomPrice("");
  };

  const updateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const grandTotal = cart.reduce((s, item) => s + item.unitPrice * item.quantity, 0);

  const selectedTablesList = tables.filter((t) =>
    selectedTableNumbers.includes(t.tableNumber)
  );
  const availableChairCodes = selectedTablesList.flatMap((t) =>
    Array.from({ length: t.chairCount }, (_, idx) => `${t.tableNumber}.${idx + 1}`)
  );

  const computedSeatCodes = Array.from(
    new Set(
      [
        ...cart.map((c) => c.seatCode).filter(Boolean),
        ...(activeSeatCode ? [activeSeatCode] : []),
      ] as string[]
    )
  );

  const computedSeatLabel = (() => {
    if (orderType !== "Dine-in" || selectedTableNumbers.length === 0) return "";
    const sorted = [...selectedTableNumbers].sort((a, b) => a - b);
    if (sorted.length > 1) {
      const base = sorted.map((n) => `Table ${n}`).join(" + ");
      return computedSeatCodes.length > 0
        ? `${base} (${computedSeatCodes.join(", ")})`
        : `${base} (Combined)`;
    }
    if (computedSeatCodes.length > 0) {
      return `Table ${computedSeatCodes.join(", ")}`;
    }
    return `Table ${sorted[0]}`;
  })();

  const toggleTableSelect = (table: ApiTable) => {
    // If clicking a combined table when not manually combining, select its whole combined group
    if (!combineMode && table.combinedGroupId) {
      const groupNums = tables
        .filter((t) => t.combinedGroupId === table.combinedGroupId)
        .map((t) => t.tableNumber)
        .sort((a, b) => a - b);
      const alreadyAll =
        groupNums.length === selectedTableNumbers.length &&
        groupNums.every((n) => selectedTableNumbers.includes(n));
      if (alreadyAll) {
        setSelectedTableNumbers([]);
        setActiveSeatCode("");
        setActiveCombinedGroupId("");
      } else {
        setSelectedTableNumbers(groupNums);
        setActiveSeatCode(`${groupNums[0]}.1`);
        setActiveCombinedGroupId(table.combinedGroupId);
      }
      return;
    }

    if (combineMode) {
      setActiveCombinedGroupId("");
      setSelectedTableNumbers((prev) => {
        const next = prev.includes(table.tableNumber)
          ? prev.filter((n) => n !== table.tableNumber)
          : [...prev, table.tableNumber].sort((a, b) => a - b);
        if (next.length === 0) setActiveSeatCode("");
        else if (!activeSeatCode || !next.some((n) => activeSeatCode.startsWith(`${n}.`))) {
          setActiveSeatCode(`${next[0]}.1`);
        }
        return next;
      });
    } else {
      setActiveCombinedGroupId("");
      if (
        selectedTableNumbers.length === 1 &&
        selectedTableNumbers[0] === table.tableNumber
      ) {
        setSelectedTableNumbers([]);
        setActiveSeatCode("");
      } else {
        setSelectedTableNumbers([table.tableNumber]);
        setActiveSeatCode(`${table.tableNumber}.1`);
      }
    }
  };

  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0 || submitting) return;

    setSubmitting(true);
    setError(null);
    try {
      const res = await createAdminOrder({
        items: cart.map((l) => ({
          foodId: l.foodId,
          name: l.name,
          category: l.category,
          unitPrice: l.unitPrice,
          quantity: l.quantity,
          isCustom: l.isCustom,
          seatCode: orderType === "Dine-in" ? l.seatCode || "" : "",
        })),
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        orderType,
        paymentMethod,
        paymentStatus,
        idempotencyKey,
        seatLabel: computedSeatLabel,
        tableNumbers: orderType === "Dine-in" ? selectedTableNumbers : [],
        seatCodes: orderType === "Dine-in" ? computedSeatCodes : [],
        combinedGroupId:
          orderType === "Dine-in" ? activeCombinedGroupId : "",
      });

      setLastSavedOrder(res.order);
      setCart([]);
      setCustomerName("");
      setCustomerPhone("");
      setSelectedTableNumbers([]);
      setActiveSeatCode("");
      setActiveCombinedGroupId("");
      setCombineMode(false);
      setIdempotencyKey(`ord-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save order");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (
    orderId: string,
    newPaymentStatus: "Paid" | "Pending" | "Refunded" | "Cancelled"
  ) => {
    try {
      const nextStatus =
        newPaymentStatus === "Cancelled"
          ? "Cancelled"
          : newPaymentStatus === "Paid"
          ? "Completed"
          : "Preparing";
      await updateAdminOrderStatus(orderId, {
        paymentStatus: newPaymentStatus,
        status: nextStatus,
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update order");
    }
  };

  const handleMarkOnlineCompleted = async (orderId: string) => {
    try {
      await updateAdminOrderStatus(orderId, {
        paymentStatus: "Paid",
        status: "Completed",
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not complete online order");
    }
  };

  const handleConfirmDeleteOrder = async () => {
    if (!deleteTarget) return;
    setDeletingOrder(true);
    setError(null);
    try {
      await deleteAdminOrder(deleteTarget._id);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete order");
    } finally {
      setDeletingOrder(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.24em] text-[var(--color-antique-gold)] uppercase">
            POS Billing &amp; Immutable Price Snapshots
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-black text-[var(--color-warm-ivory)]">
            Order Management &amp; Billing
          </h2>
        </div>

        <div className="inline-flex flex-wrap gap-1 rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] p-1">
          <button
            type="button"
            onClick={() => setViewTab("create")}
            className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-bold transition ${
              viewTab === "create"
                ? "bg-[var(--color-antique-gold)] text-[var(--color-deep-espresso)]"
                : "text-[var(--color-muted-beige)] hover:text-[var(--color-warm-ivory)]"
            }`}
          >
            + Create New Order
          </button>
          <button
            type="button"
            onClick={() => setViewTab("online")}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition ${
              viewTab === "online"
                ? "bg-[var(--color-antique-gold)] text-[var(--color-deep-espresso)]"
                : "text-[var(--color-muted-beige)] hover:text-[var(--color-warm-ivory)]"
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            <span>Customer Online Orders ({onlineTotalCount})</span>
            {onlinePendingCount > 0 && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                  viewTab === "online"
                    ? "bg-[var(--color-deep-espresso)] text-[var(--color-soft-gold)]"
                    : "bg-amber-500/25 text-amber-300"
                }`}
              >
                {onlinePendingCount} pending
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setViewTab("history")}
            className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-bold transition ${
              viewTab === "history"
                ? "bg-[var(--color-antique-gold)] text-[var(--color-deep-espresso)]"
                : "text-[var(--color-muted-beige)] hover:text-[var(--color-warm-ivory)]"
            }`}
          >
            All Orders ({viewTab === "history" ? orders.length : "POS + Online"})
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/60 p-4 text-xs text-rose-200">
          {error}
        </div>
      )}

      {lastSavedOrder && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/45 bg-emerald-950/45 p-4 text-xs text-emerald-200">
          <div className="flex items-center gap-2.5">
            <Check className="h-4 w-4 text-emerald-300" />
            <span>
              Order <strong>{lastSavedOrder.orderNumber}</strong> saved (Grand Total:{" "}
              <strong>₹{lastSavedOrder.grandTotal.toLocaleString("en-IN")}</strong>).
            </span>
          </div>
          <button
            type="button"
            onClick={() => onPrintOrder(lastSavedOrder)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[var(--color-antique-gold)] px-4 py-2 text-xs font-bold text-[var(--color-deep-espresso)] hover:bg-[var(--color-soft-gold)]"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Bill
          </button>
        </div>
      )}

      {viewTab === "create" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Food Picker & Custom Item */}
          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4">
              <div className="mb-3 flex flex-wrap gap-2.5">
                <div className="relative min-w-[180px] flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--color-antique-gold)]" />
                  <input
                    type="text"
                    placeholder="Search foods by name or category..."
                    value={foodSearch}
                    onChange={(e) => setFoodSearch(e.target.value)}
                    className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] py-2 pr-3 pl-9 text-xs text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
                  />
                </div>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  aria-label="Filter menu items by category"
                  className="rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs font-semibold text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
                >
                  <option value="All">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid max-h-[420px] grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
                {filteredFoods.map((food) => (
                  <button
                    key={food._id || food.id}
                    type="button"
                    onClick={() => addFoodToCart(food)}
                    className="flex cursor-pointer items-center gap-3 rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] p-2.5 text-left transition hover:border-[var(--color-antique-gold)]"
                  >
                    <img
                      src={food.image}
                      alt={food.name}
                      className="h-12 w-14 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-[var(--color-warm-ivory)]">
                        {food.name}
                      </p>
                      <p className="text-[10px] text-[var(--color-muted-beige)]">
                        {food.category}
                      </p>
                      <p className="text-xs font-black text-[var(--color-soft-gold)]">
                        ₹{food.price}
                      </p>
                    </div>
                    <Plus className="h-4 w-4 shrink-0 text-[var(--color-antique-gold)]" />
                  </button>
                ))}
              </div>
            </div>

            {/* Temporary Custom Order Item (not published to customer menu) */}
            <form
              onSubmit={handleAddCustomItem}
              className="rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4"
            >
              <p className="text-[10.5px] font-bold tracking-wider text-[var(--color-antique-gold)] uppercase">
                Add Temporary Custom Item (Bill Only — Not Published to Website)
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                <input
                  type="text"
                  placeholder="Custom item name (e.g. Extra Gravy / Bottled Water)"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="min-w-[180px] flex-1 rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
                />
                <input
                  type="number"
                  min="0"
                  step="1"
                  placeholder="Price ₹"
                  value={customPrice}
                  onChange={(e) => setCustomPrice(e.target.value)}
                  className="w-28 rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
                />
                <button
                  type="submit"
                  className="cursor-pointer rounded-lg border border-[var(--color-antique-gold)] px-4 py-2 text-xs font-bold text-[var(--color-soft-gold)] hover:bg-[var(--color-deep-espresso)]"
                >
                  + Add Item
                </button>
              </div>
            </form>
          </div>

          {/* Right: Live Order Cart & Billing Checkout */}
          <form
            onSubmit={handleSaveOrder}
            className="flex flex-col justify-between rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5 shadow-xl lg:col-span-5"
          >
            <div>
              <div className="mb-3 flex items-center justify-between border-b border-[var(--color-border-bronze)] pb-2.5">
                <span className="inline-flex items-center gap-2 font-display text-base font-black text-[var(--color-warm-ivory)]">
                  <ShoppingCart className="h-4 w-4 text-[var(--color-antique-gold)]" />
                  Current Bill Items ({cart.length})
                </span>
                {cart.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCart([])}
                    className="cursor-pointer text-[11px] font-semibold text-rose-300 hover:underline"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {cart.length === 0 ? (
                <p className="py-8 text-center text-xs text-[var(--color-muted-beige)]">
                  Click any dish on the left to add items to this bill.
                </p>
              ) : (
                <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                  {cart.map((line) => (
                    <div
                      key={line.key}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-bold text-[var(--color-warm-ivory)]">
                          {line.name}
                          {line.seatCode && (
                            <span className="ml-1.5 rounded bg-[var(--color-antique-gold)]/20 px-1.5 py-0.5 text-[9.5px] font-extrabold text-[var(--color-soft-gold)]">
                              [{line.seatCode}]
                            </span>
                          )}
                          {line.isCustom && (
                            <span className="ml-1.5 text-[9.5px] font-normal text-[var(--color-antique-gold)]">
                              (Custom)
                            </span>
                          )}
                        </p>
                        <div className="flex items-center gap-2 text-[10.5px] text-[var(--color-muted-beige)]">
                          <span>₹{line.unitPrice} each</span>
                          {orderType === "Dine-in" && availableChairCodes.length > 0 && (
                            <select
                              value={line.seatCode || ""}
                              onChange={(e) => {
                                const nextSeat = e.target.value;
                                setCart((prev) =>
                                  prev.map((c) =>
                                    c.key === line.key
                                      ? { ...c, seatCode: nextSeat }
                                      : c
                                  )
                                );
                              }}
                              aria-label={`Chair for ${line.name}`}
                              className="rounded border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] px-1 py-0.5 text-[9.5px] font-bold text-[var(--color-soft-gold)]"
                            >
                              <option value="">Table</option>
                              {availableChairCodes.map((sc) => (
                                <option key={sc} value={sc}>
                                  Chair {sc}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateCartQty(line.key, -1)}
                          aria-label={`Decrease ${line.name}`}
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] text-[var(--color-warm-ivory)]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-6 text-center font-bold text-[var(--color-warm-ivory)]">
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(line.key, 1)}
                          aria-label={`Increase ${line.name}`}
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] text-[var(--color-warm-ivory)]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="w-16 text-right font-bold text-[var(--color-soft-gold)]">
                        ₹{line.unitPrice * line.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          setCart((prev) => prev.filter((i) => i.key !== line.key))
                        }
                        aria-label={`Remove ${line.name}`}
                        className="cursor-pointer text-rose-300/80 hover:text-rose-200"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Dine-In Table & Chair Selector (e.g. 1.1, 4.3, or Combine Tables) */}
              {orderType === "Dine-in" && tables.length > 0 && (
                <div className="mt-4 rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-[var(--color-antique-gold)] uppercase">
                      <Armchair className="h-3.5 w-3.5" />
                      Table &amp; Chair (1.1, 4.3)
                    </span>
                    <button
                      type="button"
                      onClick={() => setCombineMode((v) => !v)}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold transition ${
                        combineMode
                          ? "border-[var(--color-antique-gold)] bg-[var(--color-antique-gold)] text-[var(--color-deep-espresso)]"
                          : "border-[var(--color-border-bronze)] text-[var(--color-soft-gold)] hover:border-[var(--color-antique-gold)]"
                      }`}
                    >
                      <Link2 className="h-3 w-3" />
                      {combineMode ? "Combining Tables" : "Combine Tables"}
                    </button>
                  </div>

                  {/* Table Pills */}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {tables.map((t) => {
                      const active = selectedTableNumbers.includes(t.tableNumber);
                      return (
                        <button
                          key={t._id}
                          type="button"
                          onClick={() => toggleTableSelect(t)}
                          className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-extrabold transition ${
                            active
                              ? "border-[var(--color-antique-gold)] bg-[var(--color-antique-gold)] text-[var(--color-deep-espresso)]"
                              : t.combinedGroupId
                              ? "border-[var(--color-antique-gold)]/45 bg-[var(--color-card-espresso)] text-[var(--color-soft-gold)]"
                              : "border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] text-[var(--color-warm-ivory)] hover:border-[var(--color-antique-gold)]"
                          }`}
                        >
                          T{t.tableNumber}
                          {t.combinedGroupId ? " (Joined)" : ""}
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Chair Chips */}
                  {availableChairCodes.length > 0 && (
                    <div className="mt-2.5 border-t border-[var(--color-border-bronze)]/60 pt-2">
                      <p className="mb-1.5 text-[10px] text-[var(--color-muted-beige)]">
                        Active Chair (items added now tag{" "}
                        <strong className="text-[var(--color-soft-gold)]">
                          {activeSeatCode || "Table only"}
                        </strong>
                        ):
                      </p>
                      <div className="flex flex-wrap gap-1">
                        <button
                          type="button"
                          onClick={() => setActiveSeatCode("")}
                          className={`cursor-pointer rounded border px-2 py-0.5 text-[10px] font-bold ${
                            !activeSeatCode
                              ? "border-[var(--color-antique-gold)] bg-[var(--color-antique-gold)] text-[var(--color-deep-espresso)]"
                              : "border-[var(--color-border-bronze)] text-[var(--color-muted-beige)]"
                          }`}
                        >
                          Whole Table
                        </button>
                        {availableChairCodes.map((code) => (
                          <button
                            key={code}
                            type="button"
                            onClick={() => setActiveSeatCode(code)}
                            className={`cursor-pointer rounded border px-2 py-0.5 text-[10px] font-extrabold transition ${
                              activeSeatCode === code
                                ? "border-[var(--color-antique-gold)] bg-[var(--color-antique-gold)] text-[var(--color-deep-espresso)]"
                                : "border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] text-[var(--color-warm-ivory)] hover:border-[var(--color-antique-gold)]"
                            }`}
                          >
                            {code}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {computedSeatLabel && (
                    <p className="mt-2 text-[10.5px] font-semibold text-[var(--color-soft-gold)]">
                      Bill Tag: {computedSeatLabel}
                    </p>
                  )}
                </div>
              )}

              {/* Optional Customer Info & Order Details */}
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--color-border-bronze)] pt-4">
                <div>
                  <label className="mb-1 block text-[10px] font-bold text-[var(--color-antique-gold)] uppercase">
                    Customer Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Walk-in Guest"
                    className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-2.5 py-2 text-xs text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-bold text-[var(--color-antique-gold)] uppercase">
                    Phone (Optional)
                  </label>
                  <input
                    type="text"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 / +65..."
                    className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-2.5 py-2 text-xs text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-bold text-[var(--color-antique-gold)] uppercase">
                    Order Type
                  </label>
                  <select
                    value={orderType}
                    onChange={(e) =>
                      setOrderType(e.target.value as "Dine-in" | "Takeaway" | "Delivery")
                    }
                    className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-2.5 py-2 text-xs font-semibold text-[var(--color-warm-ivory)]"
                  >
                    <option value="Dine-in">Dine-in</option>
                    <option value="Takeaway">Takeaway</option>
                    <option value="Delivery">Delivery</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-bold text-[var(--color-antique-gold)] uppercase">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) =>
                      setPaymentMethod(e.target.value as "Cash" | "UPI" | "Card")
                    }
                    className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-2.5 py-2 text-xs font-semibold text-[var(--color-warm-ivory)]"
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Card">Card</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="mb-1 block text-[10px] font-bold text-[var(--color-antique-gold)] uppercase">
                    Payment Status
                  </label>
                  <div className="flex gap-2">
                    {(["Paid", "Pending"] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setPaymentStatus(st)}
                        className={`flex-1 cursor-pointer rounded-lg border py-1.5 text-xs font-bold transition ${
                          paymentStatus === st
                            ? "border-[var(--color-antique-gold)] bg-[var(--color-antique-gold)] text-[var(--color-deep-espresso)]"
                            : "border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] text-[var(--color-muted-beige)]"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 border-t border-[var(--color-border-bronze)] pt-4">
              <div className="mb-3 flex items-baseline justify-between">
                <span className="text-xs font-bold tracking-wider text-[var(--color-muted-beige)] uppercase">
                  Grand Total
                </span>
                <span className="font-display text-2xl font-black text-[var(--color-soft-gold)]">
                  ₹{grandTotal.toLocaleString("en-IN")}
                </span>
              </div>
              <button
                type="submit"
                disabled={cart.length === 0 || submitting}
                className="w-full cursor-pointer rounded-xl bg-[var(--color-antique-gold)] py-3 text-xs font-extrabold tracking-[0.18em] text-[var(--color-deep-espresso)] uppercase shadow-lg transition hover:bg-[var(--color-soft-gold)] disabled:opacity-50"
              >
                {submitting ? "Saving Order..." : "Save Order & Generate Bill"}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="space-y-4 rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--color-antique-gold)]" />
              <input
                type="text"
                placeholder={
                  viewTab === "online"
                    ? "Search customer online orders by order #, customer name, phone, address, or dish..."
                    : "Search by order #, customer name, phone, or dish..."
                }
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                className="w-full rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] py-2 pr-3 pl-9 text-xs text-[var(--color-warm-ivory)] focus:border-[var(--color-antique-gold)] focus:outline-none"
              />
            </div>
            {viewTab === "online" && (
              <span className="rounded-lg border border-[var(--color-antique-gold)]/40 bg-[var(--color-deep-espresso)] px-3 py-2 text-[11px] font-semibold text-[var(--color-soft-gold)]">
                Showing Online Delivery Bookings from Customer Menu
              </span>
            )}
          </div>

          {loading ? (
            <p className="py-8 text-center text-xs text-[var(--color-muted-beige)]">
              Loading orders…
            </p>
          ) : orders.length === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--color-muted-beige)]">
              {viewTab === "online"
                ? "No customer online delivery orders yet."
                : "No matching orders found."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--color-border-bronze)] text-[10.5px] text-[var(--color-antique-gold)] uppercase">
                    <th className="py-2 pr-3">Order &amp; Customer</th>
                    <th className="py-2 px-3">IST Date</th>
                    <th className="py-2 px-3">Items (Snapshot)</th>
                    <th className="py-2 px-3">Source / Payment</th>
                    <th className="py-2 px-3">Status</th>
                    <th className="py-2 px-3 text-right">Total</th>
                    <th className="py-2 pl-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border-bronze)]/45">
                  {orders.map((ord) => (
                    <tr key={ord._id}>
                      <td className="py-3 pr-3 align-top">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[var(--color-warm-ivory)]">
                            {ord.orderNumber}
                          </span>
                          {ord.orderSource === "Customer Online" && (
                            <span className="rounded-full border border-[var(--color-antique-gold)]/55 bg-[var(--color-antique-gold)]/15 px-2 py-0.5 text-[9.5px] font-bold text-[var(--color-soft-gold)] uppercase">
                              Customer Online
                            </span>
                          )}
                        </div>
                        {ord.seatLabel && (
                          <span className="mt-1 inline-flex items-center gap-1 rounded border border-[var(--color-antique-gold)]/50 bg-[var(--color-antique-gold)]/15 px-2 py-0.5 text-[10px] font-bold text-[var(--color-soft-gold)]">
                            <Armchair className="h-3 w-3" />
                            {ord.seatLabel}
                          </span>
                        )}
                        {ord.customerName && (
                          <span className="mt-1 block text-[11px] font-semibold text-[var(--color-warm-ivory)]">
                            {ord.customerName}
                          </span>
                        )}
                        {ord.customerPhone && (
                          <span className="mt-0.5 flex items-center gap-1 text-[10.5px] text-[var(--color-muted-beige)]">
                            <Phone className="h-3 w-3 text-[var(--color-antique-gold)]" />
                            {ord.customerPhone}
                          </span>
                        )}
                        {ord.deliveryAddress && (
                          <span className="mt-0.5 flex max-w-[230px] items-start gap-1 text-[10.5px] leading-snug text-[var(--color-muted-beige)]">
                            <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-[var(--color-antique-gold)]" />
                            <span>{ord.deliveryAddress}</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 align-top text-[var(--color-muted-beige)]">
                        {ord.istDate}
                      </td>
                      <td className="max-w-xs py-3 px-3 align-top text-[var(--color-muted-beige)]">
                        {ord.items
                          .map(
                            (i) =>
                              `${i.quantity}× ${i.name}${
                                i.seatCode ? ` [${i.seatCode}]` : ""
                              } (₹${i.unitPrice})`
                          )
                          .join(", ")}
                      </td>
                      <td className="py-3 px-3 align-top text-[var(--color-muted-beige)]">
                        <span className="block font-semibold text-[var(--color-warm-ivory)]">
                          {ord.orderType} · {ord.paymentMethod}
                        </span>
                        <span className="text-[10px] text-[var(--color-muted-beige)]">
                          {ord.orderSource || "Admin POS"}
                        </span>
                      </td>
                      <td className="py-3 px-3 align-top">
                        <select
                          value={ord.paymentStatus}
                          onChange={(e) =>
                            handleStatusChange(
                              ord._id,
                              e.target.value as "Paid" | "Pending" | "Refunded" | "Cancelled"
                            )
                          }
                          aria-label={`Payment status for ${ord.orderNumber}`}
                          className="rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-2 py-1 text-[11px] font-semibold text-[var(--color-warm-ivory)]"
                        >
                          <option value="Paid">Paid</option>
                          <option value="Pending">Pending</option>
                          <option value="Refunded">Refunded</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="py-3 px-3 align-top text-right font-bold text-[var(--color-soft-gold)]">
                        ₹{ord.grandTotal.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 pl-3 align-top text-right">
                        <div className="flex flex-col items-end gap-1.5">
                          {ord.orderSource === "Customer Online" &&
                            ord.paymentStatus === "Pending" && (
                              <button
                                type="button"
                                onClick={() => handleMarkOnlineCompleted(ord._id)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[var(--color-antique-gold)] px-2.5 py-1 text-[10px] font-extrabold text-[var(--color-deep-espresso)] transition hover:bg-[var(--color-soft-gold)]"
                              >
                                <Check className="h-3 w-3" />
                                Mark Paid &amp; Complete
                              </button>
                            )}
                          <button
                            type="button"
                            onClick={() => onPrintOrder(ord)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-2.5 py-1 text-[10.5px] font-semibold text-[var(--color-soft-gold)] hover:border-[var(--color-antique-gold)]"
                          >
                            <Printer className="h-3 w-3" />
                            Print Bill
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(ord)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-950/50 px-2.5 py-1 text-[10.5px] font-semibold text-rose-200 hover:bg-rose-900/60"
                          >
                            <Trash2 className="h-3 w-3" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-rose-500/45 bg-[var(--color-card-espresso)] p-6 shadow-2xl">
            <h3 className="font-display text-lg font-black text-[var(--color-warm-ivory)]">
              Delete Order {deleteTarget.orderNumber}?
            </h3>
            <p className="mt-2 text-xs text-[var(--color-muted-beige)]">
              This permanently removes this bill (₹
              {deleteTarget.grandTotal.toLocaleString("en-IN")}) from Orders,
              Daily Accounts, and frees its table if unpaid.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="cursor-pointer rounded-xl border border-[var(--color-border-bronze)] px-4 py-2 text-xs font-semibold text-[var(--color-muted-beige)]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingOrder}
                onClick={handleConfirmDeleteOrder}
                className="cursor-pointer rounded-xl bg-rose-700 px-4 py-2 text-xs font-extrabold text-white uppercase hover:bg-rose-600 disabled:opacity-60"
              >
                {deletingOrder ? "Deleting..." : "Delete Order"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
