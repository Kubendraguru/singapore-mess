import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  ArrowLeft,
  CalendarClock,
  Check,
  Clock,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { Dish, MenuCategory } from "../../data/menuData";
import type { DeliveryDetails, DeliveryItem } from "../Navigation/Navigation";
import { submitPublicOnlineOrder } from "../../services/api";

interface FoodDetailsProps {
  dish: Dish;
  category: MenuCategory;
  reducedMotion: boolean;
  onBack: () => void;
  onAddToDelivery: (dish: Dish, quantity: number) => void;
  onUpdateDeliveryQty?: (dishId: string, delta: number) => void;
  onRemoveDeliveryItem?: (dishId: string) => void;
  onReserveDish: (dish: Dish, quantity: number, timeSlot: string, guests: number) => void;
  deliveryItems?: DeliveryItem[];
  deliveryDetails?: DeliveryDetails;
  onUpdateDeliveryDetails?: (details: DeliveryDetails) => void;
  onClearDeliveryBag?: () => void;
}

const TIME_SLOTS = ["7:00 PM", "7:45 PM", "8:30 PM", "9:15 PM"];

export function FoodDetails({
  dish,
  category,
  reducedMotion,
  onBack,
  onAddToDelivery,
  onUpdateDeliveryQty,
  onRemoveDeliveryItem,
  onReserveDish,
  deliveryItems = [],
  deliveryDetails,
  onUpdateDeliveryDetails,
  onClearDeliveryBag,
}: FoodDetailsProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const rightFrameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const deliveryPanelRef = useRef<HTMLDivElement>(null);

  const [quantity, setQuantity] = useState(
    () => deliveryItems.find((item) => item.dish.id === dish.id)?.quantity ?? 1
  );
  const [bagAddedToast, setBagAddedToast] = useState(false);
  const [showDeliveryPanel, setShowDeliveryPanel] = useState(false);
  const [includeCurrentDishWithBag, setIncludeCurrentDishWithBag] = useState(true);
  const [localDeliveryDetails, setLocalDeliveryDetails] = useState<DeliveryDetails>({
    customerName: "",
    customerPhone: "",
    deliveryAddress: "",
    paymentMethod: "Cash",
  });
  const activeDetails = deliveryDetails ?? localDeliveryDetails;
  const customerName = activeDetails.customerName;
  const customerPhone = activeDetails.customerPhone;
  const deliveryAddress = activeDetails.deliveryAddress;
  const deliveryPayment = activeDetails.paymentMethod;
  const patchDetails = (patch: Partial<DeliveryDetails>) => {
    const next = { ...activeDetails, ...patch };
    if (onUpdateDeliveryDetails) {
      onUpdateDeliveryDetails(next);
    } else {
      setLocalDeliveryDetails(next);
    }
  };
  const setCustomerName = (v: string) => patchDetails({ customerName: v });
  const setCustomerPhone = (v: string) => patchDetails({ customerPhone: v });
  const setDeliveryAddress = (v: string) => patchDetails({ deliveryAddress: v });
  const setDeliveryPayment = (v: "Cash" | "UPI" | "Card") => patchDetails({ paymentMethod: v });
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [placingDelivery, setPlacingDelivery] = useState(false);
  const [deliveryError, setDeliveryError] = useState<string | null>(null);
  const [placedOrderNumber, setPlacedOrderNumber] = useState<string | null>(null);
  const [placedWhatsappUrl, setPlacedWhatsappUrl] = useState<string | null>(null);
  const [placedAdminPhone, setPlacedAdminPhone] = useState<string>("917338790574");
  const [idempotencyKey, setIdempotencyKey] = useState(
    () => `online-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  );

  const [showReservePanel, setShowReservePanel] = useState(false);
  const [reserveSlot, setReserveSlot] = useState(TIME_SLOTS[1]);
  const [reserveGuests, setReserveGuests] = useState(2);
  const [reservedConfirmed, setReservedConfirmed] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const imgSrc = dish.image;

  // GSAP Entrance animation
  useEffect(() => {
    if (reducedMotion || !rootRef.current) return;
    const ctx = gsap.context(() => {
      const leftItems = leftColRef.current?.querySelectorAll(".detail-stagger");
      gsap.fromTo(
        rootRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.35, ease: "power2.out" }
      );

      if (leftItems && leftItems.length) {
        gsap.from(leftItems, {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.065,
          ease: "power3.out",
        });
      }

      if (rightFrameRef.current) {
        gsap.from(rightFrameRef.current, {
          scale: 0.94,
          opacity: 0,
          clipPath: "inset(8% 8% 8% 8% round 18px)",
          duration: 0.85,
          delay: 0.1,
          ease: "power3.out",
        });
      }

      if (imgRef.current) {
        gsap.from(imgRef.current, {
          scale: 1.09,
          duration: 1.0,
          delay: 0.1,
          ease: "power2.out",
        });
      }
    }, rootRef);

    return () => ctx.revert();
  }, [dish.id, reducedMotion]);

  // Escape key returns to menu
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleBack();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handleBack = () => {
    if (isExiting) return;
    if (reducedMotion || !rootRef.current) {
      onBack();
      return;
    }
    setIsExiting(true);
    gsap.to(rootRef.current, {
      opacity: 0,
      y: 14,
      duration: 0.32,
      ease: "power2.in",
      onComplete: onBack,
    });
  };

  const handleDeliveryClick = () => {
    setPlacedOrderNumber(null);
    setDeliveryError(null);
    setShowReservePanel(false);
    setIncludeCurrentDishWithBag(true);
    setShowDeliveryPanel((prev) => {
      const next = !prev;
      if (next) {
        setTimeout(() => {
          deliveryPanelRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "end",
          });
        }, 60);
      }
      return next;
    });
    if (!reducedMotion && leftColRef.current) {
      gsap.fromTo(
        ".delivery-btn",
        { scale: 0.96 },
        { scale: 1, duration: 0.35, ease: "back.out(2)" }
      );
    }
  };

  const handleSaveToBagAndBrowse = () => {
    onAddToDelivery(dish, quantity);
    setBagAddedToast(true);
    setTimeout(() => {
      setBagAddedToast(false);
      handleBack();
    }, 350);
  };

  const dishAlreadyInBag = deliveryItems.some((item) => item.dish.id === dish.id);
  const activeBagItems: DeliveryItem[] =
    deliveryItems.length > 0
      ? [
          ...deliveryItems.map((item) =>
            item.dish.id === dish.id ? { dish, quantity } : item
          ),
          ...(!dishAlreadyInBag && includeCurrentDishWithBag
            ? [{ dish, quantity }]
            : []),
        ]
      : [{ dish, quantity }];

  const activeBagTotal = activeBagItems.reduce(
    (sum, item) => sum + item.dish.price * item.quantity,
    0
  );

  const handleConfirmOnlineDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeliveryError(null);
    if (!customerName.trim() || !customerPhone.trim() || !deliveryAddress.trim()) {
      setDeliveryError("Please enter your name, phone number, and delivery address.");
      return;
    }

    setPlacingDelivery(true);
    try {
      const res = await submitPublicOnlineOrder({
        items: activeBagItems.map((item) => ({
          foodId: (item.dish as Dish & { _id?: string })._id || item.dish.id,
          id: item.dish.id,
          quantity: item.quantity,
        })),
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        deliveryAddress: deliveryAddress.trim(),
        paymentMethod: deliveryPayment,
        notes: deliveryNotes.trim(),
        idempotencyKey,
      });

      setPlacedOrderNumber(res.order.orderNumber);
      setPlacedWhatsappUrl(res.whatsappUrl || null);
      if (res.adminWhatsappNumber) {
        setPlacedAdminPhone(res.adminWhatsappNumber);
      }
      if (res.whatsappUrl) {
        try {
          window.open(res.whatsappUrl, "_blank", "noopener,noreferrer");
        } catch {
          // Safe fallback: button stays visible in confirmation card
        }
      }
      onClearDeliveryBag?.();
      patchDetails({
        customerName: "",
        customerPhone: "",
        deliveryAddress: "",
      });
      setDeliveryNotes("");
      setIdempotencyKey(`online-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
    } catch (err) {
      setDeliveryError(
        err instanceof Error ? err.message : "Could not place online delivery order."
      );
    } finally {
      setPlacingDelivery(false);
    }
  };

  const handleConfirmReserve = () => {
    onReserveDish(dish, quantity, reserveSlot, reserveGuests);
    setReservedConfirmed(true);
    setShowReservePanel(false);
  };

  return (
    <section
      ref={rootRef}
      aria-label={`${dish.name} details`}
      className="fixed inset-0 z-30 flex flex-col overflow-y-auto touch-pan-y overscroll-y-contain px-5 py-6 sm:px-8 sm:py-8"
    >
      {/* Ambient Deep Espresso backdrop over receding menu */}
      <div
        className="pointer-events-none fixed inset-0 bg-[var(--color-deep-espresso)]/85 backdrop-blur-md"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto my-auto grid w-full max-w-6xl grid-cols-1 items-start gap-6 pb-8 md:grid-cols-12 md:items-center md:gap-10 md:pb-4">
        {/* LEFT COLUMN: Dish Information & Actions */}
        <div ref={leftColRef} className="order-2 flex flex-col md:order-1 md:col-span-6">
          {/* Back to Menu Button */}
          <div className="detail-stagger mb-5">
            <button
              type="button"
              onMouseDown={(e) => e.stopPropagation()}
              onMouseUp={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                handleBack();
              }}
              className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[var(--color-antique-gold)] bg-transparent px-4 py-2 text-xs font-semibold tracking-[0.16em] text-[var(--color-warm-ivory)] uppercase transition-all hover:border-[var(--color-soft-gold)] hover:bg-[var(--color-card-espresso)]"
            >
              <ArrowLeft className="h-4 w-4 text-[var(--color-antique-gold)] transition-transform group-hover:-translate-x-1 group-hover:text-[var(--color-soft-gold)]" />
              Back to Menu
            </button>
          </div>

          {/* Category & Dietary Badges */}
          <div className="detail-stagger flex flex-wrap items-center gap-2">
            <span className="font-script text-2xl text-[var(--color-antique-gold)]">
              Page 0{category.pageNumber} · {category.title}
            </span>
            {dish.dietary.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] px-2.5 py-0.5 text-[10.5px] font-semibold tracking-wider text-[var(--color-antique-gold)] uppercase"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Food Name */}
          <h1 className="detail-stagger mt-2 font-display text-3xl font-black tracking-tight text-[var(--color-warm-ivory)] sm:text-5xl">
            {dish.name}
          </h1>

          {/* Price & Meta */}
          <div className="detail-stagger mt-3 flex flex-wrap items-baseline gap-5">
            <span className="font-display text-3xl font-black text-[var(--color-soft-gold)]">
              {dish.currency}
              {dish.price}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--color-muted-beige)]">
              <Clock className="h-3.5 w-3.5 text-[var(--color-antique-gold)]" />
              {dish.prepTime}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--color-muted-beige)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--color-antique-gold)]" />
              {dish.servingNote}
            </span>
          </div>

          <div className="detail-stagger my-5 h-px w-full bg-gradient-to-r from-[var(--color-border-bronze)] via-[var(--color-border-bronze)]/35 to-transparent" />

          {/* Description */}
          <p className="detail-stagger text-sm leading-relaxed text-[var(--color-muted-beige)] sm:text-base sm:leading-7">
            {dish.fullDescription}
          </p>

          {/* Quantity Selector */}
          <div className="detail-stagger mt-6 flex flex-wrap items-center gap-6">
            <div>
              <span className="mb-1.5 block text-[11px] font-semibold tracking-[0.2em] text-[var(--color-antique-gold)] uppercase">
                Quantity
              </span>
              <div className="inline-flex items-center rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] p-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[var(--color-warm-ivory)] transition-colors hover:bg-[var(--color-card-espresso)] disabled:opacity-35"
                  disabled={quantity <= 1}
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span
                  className="w-10 text-center font-display text-lg font-black text-[var(--color-warm-ivory)]"
                  aria-live="polite"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  aria-label="Increase quantity"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[var(--color-warm-ivory)] transition-colors hover:bg-[var(--color-card-espresso)]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-[11px] font-semibold tracking-[0.2em] text-[var(--color-antique-gold)] uppercase">
                Subtotal
              </span>
              <span className="font-display text-2xl font-black text-[var(--color-soft-gold)]">
                {dish.currency}
                {dish.price * quantity}
              </span>
            </div>
          </div>

          {/* Primary Actions: Booking/Reserve & Online Delivery */}
          <div className="detail-stagger mt-7 flex flex-col gap-3 pb-6 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5 md:pb-0">
            <button
              type="button"
              onClick={handleDeliveryClick}
              className="delivery-btn inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[var(--color-antique-gold)] px-6 py-3.5 text-sm font-bold tracking-wide text-[var(--color-deep-espresso)] shadow-[0_10px_24px_rgba(24,13,10,0.45)] transition-colors hover:bg-[var(--color-soft-gold)] sm:w-auto"
            >
              {bagAddedToast ? (
                <>
                  <Check className="h-4 w-4" />
                  Added to Bag
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  {showDeliveryPanel ? "Hide Delivery Checkout" : "Order Online Delivery"}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowReservePanel((prev) => !prev)}
              className={`inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border px-6 py-3.5 text-sm font-semibold tracking-wide transition-colors sm:w-auto ${
                reservedConfirmed
                  ? "border-[var(--color-soft-gold)] bg-[var(--color-card-espresso)] text-[var(--color-soft-gold)]"
                  : "border-[var(--color-antique-gold)] bg-transparent text-[var(--color-warm-ivory)] hover:bg-[var(--color-card-espresso)]"
              }`}
            >
              {reservedConfirmed ? (
                <>
                  <Check className="h-4 w-4 text-[var(--color-soft-gold)]" />
                  Table Reserved ({reserveSlot})
                </>
              ) : (
                <>
                  <CalendarClock className="h-4 w-4 text-[var(--color-antique-gold)]" />
                  Book / Reserve Table
                </>
              )}
            </button>
          </div>

          {/* Online Delivery Booking Form (enters directly into Admin Customer Online Orders) */}
          {showDeliveryPanel && (
            <div
              ref={deliveryPanelRef}
              className="mt-4 scroll-mb-6 rounded-xl border border-[var(--color-antique-gold)]/55 bg-[var(--color-card-espresso)] p-4 shadow-xl"
            >
              {placedOrderNumber ? (
                <div className="space-y-3 text-xs text-emerald-200">
                  <div className="flex items-center gap-2 font-bold text-[var(--color-soft-gold)]">
                    <Check className="h-4 w-4 text-emerald-300" />
                    Online Delivery Order Confirmed!
                  </div>
                  <p>
                    Order Number:{" "}
                    <strong className="text-[var(--color-warm-ivory)]">{placedOrderNumber}</strong>.
                    Saved to Singapore Mess Admin Panel.
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {placedWhatsappUrl && (
                      <a
                        href={placedWhatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-[11px] font-bold text-white shadow transition hover:bg-emerald-500"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Send Booked Details on WhatsApp (+{placedAdminPhone})
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setPlacedOrderNumber(null);
                        setPlacedWhatsappUrl(null);
                        setShowDeliveryPanel(false);
                      }}
                      className="cursor-pointer rounded-lg border border-[var(--color-border-bronze)] px-3 py-2 text-[11px] font-semibold text-[var(--color-warm-ivory)] hover:border-[var(--color-antique-gold)]"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleConfirmOnlineDelivery} className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-bronze)] pb-2 text-xs">
                    <span className="font-bold tracking-wider text-[var(--color-antique-gold)] uppercase">
                      Complete Online Delivery ({activeBagItems.length} item{activeBagItems.length !== 1 ? "s" : ""})
                    </span>
                    <div className="flex items-center gap-3">
                      {deliveryItems.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            onClearDeliveryBag?.();
                            setIncludeCurrentDishWithBag(true);
                          }}
                          className="cursor-pointer text-[11px] font-semibold text-rose-300 underline hover:text-rose-200"
                        >
                          Clear Previous Items
                        </button>
                      )}
                      <span className="font-display font-black text-[var(--color-soft-gold)]">
                        ₹{activeBagTotal}
                      </span>
                    </div>
                  </div>

                  {/* Interactive Line Items with Remove / Quantity Controls */}
                  <div className="max-h-36 space-y-1.5 overflow-y-auto pr-1">
                    {activeBagItems.length === 0 ? (
                      <div className="flex items-center justify-between rounded-lg border border-dashed border-[var(--color-border-bronze)] px-3 py-2 text-[11px] text-[var(--color-muted-beige)]">
                        <span>No dishes selected.</span>
                        <button
                          type="button"
                          onClick={() => setIncludeCurrentDishWithBag(true)}
                          className="cursor-pointer font-bold text-[var(--color-soft-gold)] underline"
                        >
                          + Add {dish.name}
                        </button>
                      </div>
                    ) : (
                      activeBagItems.map((item) => {
                        const isCurrent = item.dish.id === dish.id;
                        return (
                          <div
                            key={item.dish.id}
                            className="flex items-center justify-between gap-2 rounded-lg border border-[var(--color-border-bronze)]/70 bg-[var(--color-deep-espresso)]/70 px-2.5 py-1.5 text-[11px]"
                          >
                            <span className="min-w-0 flex-1 truncate font-semibold text-[var(--color-warm-ivory)]">
                              {item.dish.name}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                aria-label={`Decrease ${item.dish.name}`}
                                onClick={() => {
                                  if (isCurrent) {
                                    setQuantity((q) => Math.max(1, q - 1));
                                    if (dishAlreadyInBag) {
                                      onUpdateDeliveryQty?.(item.dish.id, -1);
                                    }
                                  } else {
                                    onUpdateDeliveryQty?.(item.dish.id, -1);
                                  }
                                }}
                                className="flex h-5 w-5 cursor-pointer items-center justify-center rounded border border-[var(--color-border-bronze)] text-[var(--color-warm-ivory)] hover:border-[var(--color-antique-gold)]"
                              >
                                <Minus className="h-2.5 w-2.5" />
                              </button>
                              <span className="w-5 text-center font-bold text-[var(--color-warm-ivory)]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label={`Increase ${item.dish.name}`}
                                onClick={() => {
                                  if (isCurrent) {
                                    setQuantity((q) => Math.min(20, q + 1));
                                    if (dishAlreadyInBag) {
                                      onUpdateDeliveryQty?.(item.dish.id, 1);
                                    }
                                  } else {
                                    onUpdateDeliveryQty?.(item.dish.id, 1);
                                  }
                                }}
                                className="flex h-5 w-5 cursor-pointer items-center justify-center rounded border border-[var(--color-border-bronze)] text-[var(--color-warm-ivory)] hover:border-[var(--color-antique-gold)]"
                              >
                                <Plus className="h-2.5 w-2.5" />
                              </button>
                            </div>
                            <span className="w-14 text-right font-bold text-[var(--color-soft-gold)]">
                              ₹{item.dish.price * item.quantity}
                            </span>
                            {(deliveryItems.length > 0 || !isCurrent) && (
                              <button
                                type="button"
                                aria-label={`Remove ${item.dish.name} from order`}
                                onClick={() => {
                                  if (isCurrent && !dishAlreadyInBag) {
                                    setIncludeCurrentDishWithBag(false);
                                  } else {
                                    onRemoveDeliveryItem?.(item.dish.id);
                                    if (isCurrent) setIncludeCurrentDishWithBag(false);
                                  }
                                }}
                                className="cursor-pointer p-0.5 text-rose-300/80 hover:text-rose-200"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      placeholder="Your Full Name *"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs text-[var(--color-warm-ivory)] placeholder:text-[var(--color-muted-beige)]/55 focus:border-[var(--color-antique-gold)] focus:outline-none"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Mobile Phone Number *"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs text-[var(--color-warm-ivory)] placeholder:text-[var(--color-muted-beige)]/55 focus:border-[var(--color-antique-gold)] focus:outline-none"
                    />
                  </div>

                  <textarea
                    rows={2}
                    required
                    placeholder="Full Delivery Address & Landmark *"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full resize-none rounded-lg border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-3 py-2 text-xs text-[var(--color-warm-ivory)] placeholder:text-[var(--color-muted-beige)]/55 focus:border-[var(--color-antique-gold)] focus:outline-none"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {(["Cash", "UPI", "Card"] as const).map((pm) => (
                        <button
                          key={pm}
                          type="button"
                          onClick={() => setDeliveryPayment(pm)}
                          className={`cursor-pointer rounded-md border px-2.5 py-1 text-[11px] font-bold transition ${
                            deliveryPayment === pm
                              ? "border-[var(--color-antique-gold)] bg-[var(--color-antique-gold)] text-[var(--color-deep-espresso)]"
                              : "border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] text-[var(--color-muted-beige)]"
                          }`}
                        >
                          {pm === "Cash" ? "Cash on Delivery" : pm}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleSaveToBagAndBrowse}
                        className="cursor-pointer rounded-lg border border-[var(--color-border-bronze)] px-2.5 py-1.5 text-xs font-semibold text-[var(--color-soft-gold)] hover:border-[var(--color-antique-gold)]"
                      >
                        + Add More Dishes
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowDeliveryPanel(false)}
                        className="cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[var(--color-muted-beige)] hover:text-[var(--color-warm-ivory)]"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={placingDelivery || activeBagItems.length === 0}
                        className="cursor-pointer rounded-lg bg-[var(--color-antique-gold)] px-4 py-1.5 text-xs font-bold text-[var(--color-deep-espresso)] hover:bg-[var(--color-soft-gold)] disabled:opacity-60"
                      >
                        {placingDelivery ? "Placing..." : `Place Online Order (₹${activeBagTotal})`}
                      </button>
                    </div>
                  </div>

                  {deliveryError && (
                    <p className="text-[11px] font-medium text-rose-300" role="alert">
                      {deliveryError}
                    </p>
                  )}
                </form>
              )}
            </div>
          )}

          {/* Inline Reservation Selector */}
          {showReservePanel && (
            <div className="mt-4 rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-4 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="block text-[10.5px] font-semibold tracking-[0.18em] text-[var(--color-antique-gold)] uppercase">
                    Select Seating Time
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {TIME_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setReserveSlot(slot)}
                        className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          reserveSlot === slot
                            ? "border-[var(--color-antique-gold)] bg-[var(--color-antique-gold)] text-[var(--color-deep-espresso)]"
                            : "border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] text-[var(--color-warm-ivory)] hover:border-[var(--color-antique-gold)]"
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-[10.5px] font-semibold tracking-[0.18em] text-[var(--color-antique-gold)] uppercase">
                    Guests
                  </span>
                  <div className="mt-2 flex items-center gap-2">
                    {[2, 4, 6].map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setReserveGuests(g)}
                        className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          reserveGuests === g
                            ? "border-[var(--color-antique-gold)] bg-[var(--color-antique-gold)] text-[var(--color-deep-espresso)]"
                            : "border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] text-[var(--color-warm-ivory)] hover:border-[var(--color-antique-gold)]"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowReservePanel(false)}
                  className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold text-[var(--color-muted-beige)] hover:text-[var(--color-warm-ivory)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReserve}
                  className="cursor-pointer rounded-lg bg-[var(--color-antique-gold)] px-4 py-1.5 text-xs font-bold text-[var(--color-deep-espresso)] hover:bg-[var(--color-soft-gold)]"
                >
                  Confirm Reservation
                </button>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Large Dish Photography Presentation */}
        <div className="order-1 md:order-2 md:col-span-6">
          <div
            ref={rightFrameRef}
            className="relative mx-auto max-w-lg overflow-hidden rounded-2xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] p-3 shadow-[0_32px_68px_rgba(24,13,10,0.7)]"
          >
            {/* Warm Studio Rim Light */}
            <div
              className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[var(--color-antique-gold)]/15 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)]">
              <img
                ref={imgRef}
                src={imgSrc}
                alt={dish.name}
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
              {/* Soft vignette lighting overlay */}
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--color-dark-overlay)]/60 via-transparent to-transparent"
                aria-hidden="true"
              />
            </div>
            <div className="flex items-center justify-between px-2 pt-2.5 pb-1 text-[10.5px] font-semibold tracking-[0.18em] text-[var(--color-muted-beige)] uppercase">
              <span>{category.title}</span>
              <span className="text-[var(--color-antique-gold)]">Tamil Nadu Kitchen</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
