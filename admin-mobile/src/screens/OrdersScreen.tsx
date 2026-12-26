import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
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
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react-native";
import {
  createAdminOrder,
  deleteAdminOrder,
  fetchAdminFoods,
  fetchAdminOrders,
  fetchAdminTables,
  resolveImageUrl,
  updateAdminOrderStatus,
  type ApiFood,
  type ApiOrder,
  type ApiTable,
} from "../services/api";
import { formatINR, THEME } from "../theme";
import { Badge, Card, EmptyState, OutlineButton, PrimaryButton } from "../components/UI";
import type { TableOrderPreset } from "./TablesScreen";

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

export function OrdersScreen({
  initialTab = "create",
  tablePreset,
  onPrintOrder,
}: {
  initialTab?: "create" | "online" | "history";
  tablePreset?: TableOrderPreset | null;
  onPrintOrder: (order: ApiOrder) => void;
}) {
  const [tab, setTab] = useState<"create" | "online" | "history">(initialTab);
  const [foods, setFoods] = useState<ApiFood[]>([]);
  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [tables, setTables] = useState<ApiTable[]>([]);
  const [onlinePending, setOnlinePending] = useState(0);
  const [onlineTotal, setOnlineTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters
  const [foodSearch, setFoodSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [orderSearch, setOrderSearch] = useState("");

  // Cart & Billing State
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [orderType, setOrderType] = useState<"Dine-in" | "Takeaway" | "Delivery">("Dine-in");
  const [selectedTableNumbers, setSelectedTableNumbers] = useState<number[]>([]);
  const [activeSeatCode, setActiveSeatCode] = useState("");
  const [combineMode, setCombineMode] = useState(false);
  const [combinedGroupId, setCombinedGroupId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"Cash" | "UPI" | "Card">("Cash");
  const [paymentStatus, setPaymentStatus] = useState<"Paid" | "Pending">("Paid");
  const [submitting, setSubmitting] = useState(false);

  // Custom item
  const [customName, setCustomName] = useState("");
  const [customPrice, setCustomPrice] = useState("");

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!tablePreset) return;
    setTab("create");
    setOrderType("Dine-in");
    setSelectedTableNumbers(tablePreset.tableNumbers || []);
    setActiveSeatCode(tablePreset.activeSeatCode || "");
    setCombinedGroupId(tablePreset.combinedGroupId || "");
    setCombineMode((tablePreset.tableNumbers || []).length > 1);
  }, [tablePreset]);

  const load = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      try {
        const [fRes, oRes, tRes] = await Promise.all([
          fetchAdminFoods({ availability: "available" }),
          fetchAdminOrders({
            search: orderSearch.trim(),
            orderSource: tab === "online" ? "Customer Online" : undefined,
          }),
          fetchAdminTables(),
        ]);
        setFoods(fRes.foods);
        setOrders(oRes.orders);
        setTables(tRes.tables);
        setOnlinePending(oRes.onlinePendingCount ?? 0);
        setOnlineTotal(oRes.onlineTotalCount ?? 0);
      } catch (err) {
        Alert.alert("Orders Error", err instanceof Error ? err.message : "Load failed");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [orderSearch, tab]
  );

  useEffect(() => {
    load();
  }, [load]);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(foods.map((f) => f.category)))],
    [foods]
  );

  const filteredFoods = useMemo(() => {
    const q = foodSearch.trim().toLowerCase();
    return foods.filter((f) => {
      if (catFilter !== "All" && f.category !== catFilter) return false;
      if (!q) return true;
      return f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q);
    });
  }, [foods, catFilter, foodSearch]);

  const availableChairCodes = useMemo(() => {
    return tables
      .filter((t) => selectedTableNumbers.includes(t.tableNumber))
      .flatMap((t) =>
        Array.from({ length: t.chairCount }, (_, i) => `${t.tableNumber}.${i + 1}`)
      );
  }, [tables, selectedTableNumbers]);

  const computedSeatCodes = useMemo(
    () =>
      Array.from(
        new Set(
          [...cart.map((c) => c.seatCode), activeSeatCode].filter(Boolean) as string[]
        )
      ),
    [cart, activeSeatCode]
  );

  const computedSeatLabel = useMemo(() => {
    if (orderType !== "Dine-in" || selectedTableNumbers.length === 0) return "";
    const sorted = [...selectedTableNumbers].sort((a, b) => a - b);
    if (sorted.length > 1) {
      const base = sorted.map((n) => `Table ${n}`).join(" + ");
      return computedSeatCodes.length > 0
        ? `${base} (${computedSeatCodes.join(", ")})`
        : `${base} (Combined)`;
    }
    if (computedSeatCodes.length > 0) return `Table ${computedSeatCodes.join(", ")}`;
    return `Table ${sorted[0]}`;
  }, [orderType, selectedTableNumbers, computedSeatCodes]);

  const toggleTable = (t: ApiTable) => {
    if (!combineMode && t.combinedGroupId) {
      const grpNums = tables
        .filter((x) => x.combinedGroupId === t.combinedGroupId)
        .map((x) => x.tableNumber)
        .sort((a, b) => a - b);
      const same =
        grpNums.length === selectedTableNumbers.length &&
        grpNums.every((n) => selectedTableNumbers.includes(n));
      if (same) {
        setSelectedTableNumbers([]);
        setActiveSeatCode("");
        setCombinedGroupId("");
      } else {
        setSelectedTableNumbers(grpNums);
        setActiveSeatCode(`${grpNums[0]}.1`);
        setCombinedGroupId(t.combinedGroupId);
      }
      return;
    }

    if (combineMode) {
      setCombinedGroupId("");
      setSelectedTableNumbers((prev) => {
        const next = prev.includes(t.tableNumber)
          ? prev.filter((n) => n !== t.tableNumber)
          : [...prev, t.tableNumber].sort((a, b) => a - b);
        if (next.length === 0) setActiveSeatCode("");
        else if (!activeSeatCode || !next.some((n) => activeSeatCode.startsWith(`${n}.`))) {
          setActiveSeatCode(`${next[0]}.1`);
        }
        return next;
      });
    } else {
      setCombinedGroupId("");
      if (selectedTableNumbers.length === 1 && selectedTableNumbers[0] === t.tableNumber) {
        setSelectedTableNumbers([]);
        setActiveSeatCode("");
      } else {
        setSelectedTableNumbers([t.tableNumber]);
        setActiveSeatCode(`${t.tableNumber}.1`);
      }
    }
  };

  const addFood = (food: ApiFood) => {
    const baseKey = food._id || food.id;
    const seatSuffix = orderType === "Dine-in" && activeSeatCode ? activeSeatCode : "";
    const key = seatSuffix ? `${baseKey}::${seatSuffix}` : baseKey;
    setCart((prev) => {
      const ex = prev.find((l) => l.key === key);
      if (ex) {
        return prev.map((l) => (l.key === key ? { ...l, quantity: l.quantity + 1 } : l));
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
          seatCode: seatSuffix,
        },
      ];
    });
  };

  const addCustom = () => {
    const clean = customName.trim();
    const pr = Number(customPrice);
    if (!clean || !Number.isFinite(pr) || pr < 0) return;
    const seatSuffix = orderType === "Dine-in" && activeSeatCode ? activeSeatCode : "";
    setCart((prev) => [
      ...prev,
      {
        key: `cust-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        foodId: null,
        name: clean,
        category: "Custom Item",
        unitPrice: pr,
        quantity: 1,
        isCustom: true,
        seatCode: seatSuffix,
      },
    ]);
    setCustomName("");
    setCustomPrice("");
  };

  const updateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.key === key ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const grandTotal = cart.reduce((s, c) => s + c.unitPrice * c.quantity, 0);
  const totalItemsCount = cart.reduce((s, c) => s + c.quantity, 0);

  const handleSaveOrder = async () => {
    if (cart.length === 0 || submitting) return;
    setSubmitting(true);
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
        idempotencyKey: `mob-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        seatLabel: computedSeatLabel,
        tableNumbers: orderType === "Dine-in" ? selectedTableNumbers : [],
        seatCodes: orderType === "Dine-in" ? computedSeatCodes : [],
        combinedGroupId: orderType === "Dine-in" ? combinedGroupId : "",
      });

      setCart([]);
      setCartOpen(false);
      setCustomerName("");
      setCustomerPhone("");
      setSelectedTableNumbers([]);
      setActiveSeatCode("");
      setCombineMode(false);
      await load(true);
      onPrintOrder(res.order);
    } catch (err) {
      Alert.alert("Save Failed", err instanceof Error ? err.message : "Order failed");
    } finally {
      setSubmitting(false);
    }
  };

  const markOnlinePaid = async (orderId: string) => {
    try {
      await updateAdminOrderStatus(orderId, {
        paymentStatus: "Paid",
        status: "Completed",
      });
      await load(true);
    } catch (err) {
      Alert.alert("Error", err instanceof Error ? err.message : "Update failed");
    }
  };

  const cyclePaymentStatus = async (ord: ApiOrder) => {
    const statuses: ApiOrder["paymentStatus"][] = [
      "Paid",
      "Pending",
      "Refunded",
      "Cancelled",
    ];
    const next = statuses[(statuses.indexOf(ord.paymentStatus) + 1) % statuses.length];
    try {
      await updateAdminOrderStatus(ord._id, {
        paymentStatus: next,
        status:
          next === "Cancelled" || next === "Refunded"
            ? "Cancelled"
            : next === "Paid"
            ? "Completed"
            : "Preparing",
      });
      await load(true);
    } catch {
      // ignore
    }
  };

  const handleDeleteOrder = (ord: ApiOrder) => {
    const runDelete = async () => {
      try {
        await deleteAdminOrder(ord._id);
        await load(true);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Could not delete order";
        if (Platform.OS === "web" && typeof window !== "undefined") {
          window.alert(msg);
        } else {
          Alert.alert("Delete Failed", msg);
        }
      }
    };

    if (Platform.OS === "web" && typeof window !== "undefined") {
      if (
        window.confirm(
          `Delete order ${ord.orderNumber} (${formatINR(ord.grandTotal)})?`
        )
      ) {
        void runDelete();
      }
      return;
    }

    Alert.alert(
      `Delete ${ord.orderNumber}?`,
      `Removes this bill (${formatINR(ord.grandTotal)}) permanently and frees its table if unpaid.`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => void runDelete() },
      ]
    );
  };

  return (
    <View style={styles.root}>
      {/* Segmented Header */}
      <View style={styles.topWrap}>
        <Text style={styles.kicker}>POS BILLING &amp; ONLINE ORDERS</Text>
        <Text style={styles.pageTitle}>Order Management</Text>

        <View style={styles.segBar}>
          <TouchableOpacity
            onPress={() => setTab("create")}
            style={[styles.segBtn, tab === "create" && styles.segBtnActive]}
          >
            <Text style={[styles.segText, tab === "create" && styles.segTextActive]}>
              + New Order
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setTab("online")}
            style={[styles.segBtn, tab === "online" && styles.segBtnActive]}
          >
            <Text style={[styles.segText, tab === "online" && styles.segTextActive]}>
              Online ({onlineTotal})
              {onlinePending > 0 ? ` · ${onlinePending}!` : ""}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setTab("history")}
            style={[styles.segBtn, tab === "history" && styles.segBtnActive]}
          >
            <Text style={[styles.segText, tab === "history" && styles.segTextActive]}>
              All Bills
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {tab === "create" ? (
        <>
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 110 }}
            showsVerticalScrollIndicator={false}
          >
            {/* Order Type + Table/Chair Selector */}
            <Card>
              <View style={{ flexDirection: "row", gap: 6 }}>
                {(["Dine-in", "Takeaway", "Delivery"] as const).map((ot) => (
                  <TouchableOpacity
                    key={ot}
                    onPress={() => setOrderType(ot)}
                    style={[
                      styles.pill,
                      { flex: 1, alignItems: "center" },
                      orderType === ot && styles.pillActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.pillText,
                        orderType === ot && styles.pillTextActive,
                      ]}
                    >
                      {ot}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {orderType === "Dine-in" ? (
                <View style={{ marginTop: 12 }}>
                  <View style={styles.tableRowHead}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                      <Armchair size={14} color={THEME.orangeDark} />
                      <Text style={styles.tableHeadText}>
                        Table &amp; Chair (1.1, 4.3)
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => setCombineMode((v) => !v)}
                      style={[
                        styles.combineChip,
                        combineMode && { backgroundColor: THEME.orange, borderColor: THEME.orange },
                      ]}
                    >
                      <Link2 size={12} color={combineMode ? "#FFF" : THEME.orangeDark} />
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: "800",
                          color: combineMode ? "#FFF" : THEME.orangeDark,
                        }}
                      >
                        {combineMode ? "Combining" : "Combine"}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={{ flexDirection: "row", gap: 6, marginTop: 8 }}>
                      {tables.map((t) => {
                        const active = selectedTableNumbers.includes(t.tableNumber);
                        return (
                          <TouchableOpacity
                            key={t._id}
                            onPress={() => toggleTable(t)}
                            style={[
                              styles.tPill,
                              active && styles.tPillActive,
                            ]}
                          >
                            <Text
                              style={[
                                styles.tPillText,
                                active && { color: "#FFF" },
                              ]}
                            >
                              T{t.tableNumber}
                              {t.combinedGroupId ? "•" : ""}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </ScrollView>

                  {availableChairCodes.length > 0 ? (
                    <View style={{ marginTop: 8 }}>
                      <Text style={styles.activeChairLabel}>
                        Active Chair:{" "}
                        <Text style={{ color: THEME.orangeDark, fontWeight: "800" }}>
                          {activeSeatCode || "Whole Table"}
                        </Text>
                      </Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        <View style={{ flexDirection: "row", gap: 6, marginTop: 5 }}>
                          <TouchableOpacity
                            onPress={() => setActiveSeatCode("")}
                            style={[
                              styles.seatChip,
                              !activeSeatCode && styles.seatChipActive,
                            ]}
                          >
                            <Text
                              style={[
                                styles.seatChipText,
                                !activeSeatCode && { color: "#FFF" },
                              ]}
                            >
                              Whole Table
                            </Text>
                          </TouchableOpacity>
                          {availableChairCodes.map((sc) => (
                            <TouchableOpacity
                              key={sc}
                              onPress={() => setActiveSeatCode(sc)}
                              style={[
                                styles.seatChip,
                                activeSeatCode === sc && styles.seatChipActive,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.seatChipText,
                                  activeSeatCode === sc && { color: "#FFF" },
                                ]}
                              >
                                {sc}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      </ScrollView>
                    </View>
                  ) : null}

                  {computedSeatLabel ? (
                    <Text style={styles.billTagPreview}>
                      Bill Tag: {computedSeatLabel}
                    </Text>
                  ) : null}
                </View>
              ) : null}
            </Card>

            {/* Food Search + Categories */}
            <View style={styles.searchWrap}>
              <Search size={16} color={THEME.inkMuted} />
              <TextInput
                value={foodSearch}
                onChangeText={setFoodSearch}
                placeholder="Search dishes to add..."
                placeholderTextColor={THEME.inkLight}
                style={styles.searchInput}
              />
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: "row", gap: 7 }}>
                {categories.map((c) => (
                  <TouchableOpacity
                    key={c}
                    onPress={() => setCatFilter(c)}
                    style={[styles.pill, catFilter === c && styles.pillActive]}
                  >
                    <Text
                      style={[
                        styles.pillText,
                        catFilter === c && styles.pillTextActive,
                      ]}
                    >
                      {c}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            {/* Food Cards */}
            {filteredFoods.map((food) => {
              const imgUri = resolveImageUrl(food.image);
              return (
                <TouchableOpacity
                  key={food._id || food.id}
                  activeOpacity={0.85}
                  onPress={() => addFood(food)}
                >
                  <Card style={styles.foodRow}>
                    {imgUri ? (
                      <Image source={{ uri: imgUri }} style={styles.foodImg} />
                    ) : (
                      <View style={[styles.foodImg, { backgroundColor: THEME.peachTint }]} />
                    )}
                    <View style={{ flex: 1 }}>
                      <Text style={styles.foodName} numberOfLines={1}>
                        {food.name}
                      </Text>
                      <Text style={styles.foodCat}>{food.category}</Text>
                      <Text style={styles.foodPrice}>{formatINR(food.price)}</Text>
                    </View>
                    <View style={styles.plusCircle}>
                      <Plus size={16} color="#FFF" />
                    </View>
                  </Card>
                </TouchableOpacity>
              );
            })}

            {/* Temporary Custom Item */}
            <Card>
              <Text style={styles.customTitle}>
                Add Temporary Custom Item (Bill Only)
              </Text>
              <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
                <TextInput
                  value={customName}
                  onChangeText={setCustomName}
                  placeholder="Item name (e.g. Water)"
                  placeholderTextColor={THEME.inkLight}
                  style={[styles.input, { flex: 1 }]}
                />
                <TextInput
                  value={customPrice}
                  onChangeText={setCustomPrice}
                  placeholder="₹"
                  keyboardType="numeric"
                  placeholderTextColor={THEME.inkLight}
                  style={[styles.input, { width: 70 }]}
                />
                <TouchableOpacity onPress={addCustom} style={styles.customAddBtn}>
                  <Text style={styles.customAddText}>Add</Text>
                </TouchableOpacity>
              </View>
            </Card>
          </ScrollView>

          {/* Sticky Bottom Cart Bar */}
          {cart.length > 0 ? (
            <View style={styles.stickyCartWrap}>
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => setCartOpen(true)}
                style={styles.stickyCartBtn}
              >
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <View style={styles.cartCountPill}>
                    <ShoppingBag size={14} color={THEME.orangeDark} />
                    <Text style={styles.cartCountText}>{totalItemsCount}</Text>
                  </View>
                  <View>
                    <Text style={styles.stickyTotal}>{formatINR(grandTotal)}</Text>
                    <Text style={styles.stickySub} numberOfLines={1}>
                      {computedSeatLabel || orderType} · Tap to checkout
                    </Text>
                  </View>
                </View>
                <Text style={styles.stickyCta}>Review Bill →</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </>
      ) : (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 30 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => load(true)}
              tintColor={THEME.orange}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.searchWrap}>
            <Search size={16} color={THEME.inkMuted} />
            <TextInput
              value={orderSearch}
              onChangeText={setOrderSearch}
              placeholder="Search order #, phone, seat (1.1), dish..."
              placeholderTextColor={THEME.inkLight}
              style={styles.searchInput}
            />
          </View>

          {loading && orders.length === 0 ? (
            <ActivityIndicator size="large" color={THEME.orange} />
          ) : orders.length === 0 ? (
            <EmptyState
              title="No matching orders"
              subtitle={
                tab === "online"
                  ? "Customer online bookings will appear here."
                  : "Create your first POS bill from + New Order."
              }
            />
          ) : (
            orders.map((ord) => (
              <Card key={ord._id}>
                <View style={styles.ordHead}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <Text style={styles.ordNum}>{ord.orderNumber}</Text>
                      {ord.orderSource === "Customer Online" ? (
                        <Badge label="Online" tone="sky" />
                      ) : null}
                      {ord.seatLabel ? (
                        <Badge label={ord.seatLabel} tone="orange" />
                      ) : null}
                    </View>
                    <Text style={styles.ordMeta}>
                      {ord.istDate} · {ord.orderType} · {ord.paymentMethod}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => cyclePaymentStatus(ord)}>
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
                  </TouchableOpacity>
                </View>

                {ord.customerName || ord.customerPhone ? (
                  <View style={{ marginTop: 6, gap: 2 }}>
                    {ord.customerName ? (
                      <Text style={styles.custLine}>{ord.customerName}</Text>
                    ) : null}
                    {ord.customerPhone ? (
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                        <Phone size={12} color={THEME.orange} />
                        <Text style={styles.custSub}>{ord.customerPhone}</Text>
                      </View>
                    ) : null}
                    {ord.deliveryAddress ? (
                      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 4 }}>
                        <MapPin size={12} color={THEME.orange} style={{ marginTop: 2 }} />
                        <Text style={styles.custSub}>{ord.deliveryAddress}</Text>
                      </View>
                    ) : null}
                  </View>
                ) : null}

                <Text style={styles.itemsLine}>
                  {ord.items
                    .map(
                      (i) =>
                        `${i.quantity}× ${i.name}${i.seatCode ? ` [${i.seatCode}]` : ""}`
                    )
                    .join(", ")}
                </Text>

                <View style={styles.ordFoot}>
                  <Text style={styles.ordTotal}>{formatINR(ord.grandTotal)}</Text>
                  <View style={{ flexDirection: "row", gap: 8 }}>
                    {ord.orderSource === "Customer Online" &&
                    ord.paymentStatus === "Pending" ? (
                      <TouchableOpacity
                        onPress={() => markOnlinePaid(ord._id)}
                        style={styles.markPaidBtn}
                      >
                        <Check size={13} color="#FFF" />
                        <Text style={styles.markPaidText}>Mark Paid</Text>
                      </TouchableOpacity>
                    ) : null}
                    <OutlineButton
                      title="Print Bill"
                      onPress={() => onPrintOrder(ord)}
                      icon={<Printer size={13} color={THEME.ink} />}
                      style={{ paddingVertical: 7, paddingHorizontal: 12 }}
                    />
                    <OutlineButton
                      title="Delete"
                      danger
                      onPress={() => handleDeleteOrder(ord)}
                      icon={<Trash2 size={13} color={THEME.redText} />}
                      style={{ paddingVertical: 7, paddingHorizontal: 11 }}
                    />
                  </View>
                </View>
              </Card>
            ))
          )}
        </ScrollView>
      )}

      {/* Checkout / Cart Bottom Sheet */}
      <Modal
        visible={cartOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setCartOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHead}>
              <View>
                <Text style={styles.modalTitle}>Current Bill ({cart.length})</Text>
                {computedSeatLabel ? (
                  <Text style={{ fontSize: 12, fontWeight: "700", color: THEME.orangeDark }}>
                    {computedSeatLabel}
                  </Text>
                ) : null}
              </View>
              <TouchableOpacity onPress={() => setCartOpen(false)}>
                <X size={20} color={THEME.ink} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 260 }}>
              {cart.map((line) => (
                <View key={line.key} style={styles.cartItem}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cartItemName}>
                      {line.name}{" "}
                      {line.seatCode ? (
                        <Text style={{ color: THEME.orangeDark }}>[{line.seatCode}]</Text>
                      ) : null}
                    </Text>
                    <Text style={styles.cartItemSub}>
                      ₹{line.unitPrice} × {line.quantity} ={" "}
                      {formatINR(line.unitPrice * line.quantity)}
                    </Text>
                  </View>
                  <View style={styles.qtyWrap}>
                    <TouchableOpacity
                      onPress={() => updateQty(line.key, -1)}
                      style={styles.qtyBtn}
                    >
                      <Minus size={13} color={THEME.ink} />
                    </TouchableOpacity>
                    <Text style={styles.qtyNum}>{line.quantity}</Text>
                    <TouchableOpacity
                      onPress={() => updateQty(line.key, 1)}
                      style={styles.qtyBtn}
                    >
                      <Plus size={13} color={THEME.ink} />
                    </TouchableOpacity>
                  </View>
                  <TouchableOpacity
                    onPress={() =>
                      setCart((prev) => prev.filter((c) => c.key !== line.key))
                    }
                  >
                    <Trash2 size={15} color={THEME.redText} />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>

            <View style={{ flexDirection: "row", gap: 8, marginTop: 12 }}>
              <TextInput
                value={customerName}
                onChangeText={setCustomerName}
                placeholder="Guest Name (Optional)"
                placeholderTextColor={THEME.inkLight}
                style={[styles.input, { flex: 1 }]}
              />
              <TextInput
                value={customerPhone}
                onChangeText={setCustomerPhone}
                placeholder="Phone"
                keyboardType="phone-pad"
                placeholderTextColor={THEME.inkLight}
                style={[styles.input, { flex: 1 }]}
              />
            </View>

            <View style={{ flexDirection: "row", gap: 6, marginTop: 10 }}>
              {(["Cash", "UPI", "Card"] as const).map((pm) => (
                <TouchableOpacity
                  key={pm}
                  onPress={() => setPaymentMethod(pm)}
                  style={[
                    styles.pill,
                    { flex: 1, alignItems: "center" },
                    paymentMethod === pm && styles.pillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.pillText,
                      paymentMethod === pm && styles.pillTextActive,
                    ]}
                  >
                    {pm}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={{ flexDirection: "row", gap: 6, marginTop: 8 }}>
              {(["Paid", "Pending"] as const).map((ps) => (
                <TouchableOpacity
                  key={ps}
                  onPress={() => setPaymentStatus(ps)}
                  style={[
                    styles.pill,
                    { flex: 1, alignItems: "center" },
                    paymentStatus === ps && styles.pillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.pillText,
                      paymentStatus === ps && styles.pillTextActive,
                    ]}
                  >
                    {ps}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.grandRow}>
              <Text style={styles.grandLabel}>GRAND TOTAL</Text>
              <Text style={styles.grandAmt}>{formatINR(grandTotal)}</Text>
            </View>

            <PrimaryButton
              title={submitting ? "Saving..." : "Save Order & Print Bill"}
              loading={submitting}
              onPress={handleSaveOrder}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: THEME.bg },
  topWrap: {
    backgroundColor: THEME.card,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  kicker: { fontSize: 10.5, fontWeight: "800", color: THEME.orange, letterSpacing: 1 },
  pageTitle: { fontSize: 21, fontWeight: "900", color: THEME.ink, marginTop: 2 },
  segBar: {
    flexDirection: "row",
    backgroundColor: THEME.inputBg,
    borderRadius: 99,
    padding: 4,
    marginTop: 10,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 99,
    alignItems: "center",
  },
  segBtnActive: { backgroundColor: THEME.orange },
  segText: { fontSize: 11.5, fontWeight: "700", color: THEME.inkMuted },
  segTextActive: { color: "#FFF", fontWeight: "800" },
  pill: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 99,
    backgroundColor: THEME.inputBg,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  pillActive: { backgroundColor: THEME.orange, borderColor: THEME.orange },
  pillText: { fontSize: 12, fontWeight: "700", color: THEME.ink },
  pillTextActive: { color: "#FFF", fontWeight: "800" },
  tableRowHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tableHeadText: { fontSize: 12, fontWeight: "800", color: THEME.ink },
  combineChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
    backgroundColor: THEME.peachTint,
    borderWidth: 1,
    borderColor: "#FAD9C1",
  },
  tPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: THEME.inputBg,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  tPillActive: { backgroundColor: THEME.orange, borderColor: THEME.orange },
  tPillText: { fontSize: 12, fontWeight: "800", color: THEME.ink },
  activeChairLabel: { fontSize: 11, color: THEME.inkMuted },
  seatChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: THEME.bg,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  seatChipActive: { backgroundColor: THEME.orange, borderColor: THEME.orange },
  seatChipText: { fontSize: 11.5, fontWeight: "800", color: THEME.ink },
  billTagPreview: {
    marginTop: 8,
    fontSize: 11.5,
    fontWeight: "800",
    color: THEME.orangeDark,
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: THEME.card,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: THEME.border,
    paddingHorizontal: 14,
    paddingVertical: 9,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 13, color: THEME.ink, fontWeight: "600" },
  foodRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 11,
  },
  foodImg: { width: 58, height: 58, borderRadius: 12 },
  foodName: { fontSize: 14, fontWeight: "800", color: THEME.ink },
  foodCat: { fontSize: 11, color: THEME.inkMuted, marginTop: 1 },
  foodPrice: { fontSize: 13.5, fontWeight: "900", color: THEME.orangeDark, marginTop: 3 },
  plusCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: THEME.orange,
    alignItems: "center",
    justifyContent: "center",
  },
  customTitle: { fontSize: 12, fontWeight: "800", color: THEME.ink },
  input: {
    backgroundColor: THEME.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.border,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: THEME.ink,
    fontWeight: "600",
  },
  customAddBtn: {
    backgroundColor: THEME.peachTint,
    borderRadius: 12,
    paddingHorizontal: 14,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#FAD9C1",
  },
  customAddText: { fontSize: 12.5, fontWeight: "800", color: THEME.orangeDark },
  stickyCartWrap: {
    position: "absolute",
    left: 14,
    right: 14,
    bottom: 12,
  },
  stickyCartBtn: {
    backgroundColor: THEME.orange,
    borderRadius: 999,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: THEME.orange,
    shadowOpacity: 0.32,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
  },
  cartCountPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#FFF",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 99,
  },
  cartCountText: { fontSize: 12.5, fontWeight: "900", color: THEME.orangeDark },
  stickyTotal: { fontSize: 16, fontWeight: "900", color: "#FFF" },
  stickySub: { fontSize: 11, color: "#FFF1E6", maxWidth: 170 },
  stickyCta: { fontSize: 13, fontWeight: "900", color: "#FFF" },
  ordHead: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  ordNum: { fontSize: 14, fontWeight: "900", color: THEME.ink },
  ordMeta: { fontSize: 11.5, color: THEME.inkMuted, marginTop: 2 },
  custLine: { fontSize: 12.5, fontWeight: "700", color: THEME.ink },
  custSub: { fontSize: 11.5, color: THEME.inkMuted, flex: 1 },
  itemsLine: {
    marginTop: 8,
    fontSize: 12,
    color: THEME.ink,
    backgroundColor: THEME.bg,
    padding: 9,
    borderRadius: 10,
  },
  ordFoot: {
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  ordTotal: { fontSize: 16, fontWeight: "900", color: THEME.orangeDark },
  markPaidBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: THEME.orange,
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  markPaidText: { fontSize: 11.5, fontWeight: "800", color: "#FFF" },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(17,24,39,0.5)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: THEME.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
    paddingBottom: 28,
  },
  modalHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  modalTitle: { fontSize: 17, fontWeight: "900", color: THEME.ink },
  cartItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  cartItemName: { fontSize: 13, fontWeight: "800", color: THEME.ink },
  cartItemSub: { fontSize: 11, color: THEME.inkMuted, marginTop: 1 },
  qtyWrap: { flexDirection: "row", alignItems: "center", gap: 6 },
  qtyBtn: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: THEME.inputBg,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyNum: { width: 18, textAlign: "center", fontWeight: "800", color: THEME.ink },
  grandRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 14,
  },
  grandLabel: { fontSize: 13, fontWeight: "800", color: THEME.inkMuted },
  grandAmt: { fontSize: 22, fontWeight: "900", color: THEME.orangeDark },
});
