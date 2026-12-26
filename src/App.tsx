import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowLeft } from "lucide-react";
import type { Dish, MenuCategory } from "./data/menuData";
import { useViewport } from "./hooks/useViewport";
import { usePathname } from "./hooks/usePathname";
import { useMenuCatalog } from "./hooks/useMenuCatalog";
import { AdminLoginPage } from "./admin/AdminLoginPage";
import { AdminDashboard } from "./admin/AdminDashboard";
import { Atmosphere } from "./components/Atmosphere/Atmosphere";
import { ClosedBookCover } from "./components/MenuBook/ClosedBookCover";
import {
  MenuBook,
  triggerSafeFlip,
  type FlipBookHandle,
} from "./components/MenuBook/MenuBook";
import { FoodDetails } from "./components/FoodDetails/FoodDetails";
import {
  Navigation,
  type DeliveryDetails,
  type DeliveryItem,
  type ReservationItem,
} from "./components/Navigation/Navigation";
import { SiteHeader } from "./components/Site/SiteHeader";
import { HeroSection } from "./components/Site/HeroSection";
import { ExperienceSection } from "./components/Site/ExperienceSection";
import { SignatureDishesSection } from "./components/Site/SignatureDishesSection";
import { GallerySection } from "./components/Site/GallerySection";
import { InteractiveMenuSection } from "./components/Site/InteractiveMenuSection";
import { AboutSection } from "./components/Site/AboutSection";
import { ContactFooter } from "./components/Site/ContactFooter";

export function App() {
  const { pathname, navigate } = usePathname();
  const { categories, foods, galleryPhotos, refreshCatalog } = useMenuCatalog();
  const viewport = useViewport();
  const flipBookRef = useRef<FlipBookHandle | null>(null);
  const menuOverlayRef = useRef<HTMLDivElement>(null);

  const isAdminLoginRoute = pathname === "/admin" || pathname === "/admin/login";
  const isAdminDashboardRoute = pathname.startsWith("/admin/dashboard");

  const [isMenuViewOpen, setIsMenuViewOpen] = useState(false);
  const [isBookOpen, setIsBookOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [selected, setSelected] = useState<{
    dish: Dish;
    category: MenuCategory;
  } | null>(null);

  const [deliveryItems, setDeliveryItems] = useState<DeliveryItem[]>([]);
  const [deliveryDetails, setDeliveryDetails] = useState<DeliveryDetails>({
    customerName: "",
    customerPhone: "",
    deliveryAddress: "",
    paymentMethod: "Cash",
  });
  const [reservations, setReservations] = useState<ReservationItem[]>([]);

  useEffect(() => {
    if (isMenuViewOpen) {
      document.documentElement.classList.add("menu-book-locked");
      document.body.classList.add("menu-book-locked");
    } else {
      document.documentElement.classList.remove("menu-book-locked");
      document.body.classList.remove("menu-book-locked");
    }
    return () => {
      document.documentElement.classList.remove("menu-book-locked");
      document.body.classList.remove("menu-book-locked");
    };
  }, [isMenuViewOpen]);

  useEffect(() => {
    if (!isMenuViewOpen || viewport.isReducedMotion || !menuOverlayRef.current) {
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        menuOverlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.38, ease: "power2.out" }
      );
    }, menuOverlayRef);
    return () => ctx.revert();
  }, [isMenuViewOpen, viewport.isReducedMotion]);

  const openMenuBookExperience = useCallback(() => {
    setSelected(null);
    setIsBookOpen(false);
    setCurrentPage(0);
    setIsMenuViewOpen(true);
  }, []);

  const openMenuBookToCategory = useCallback((category: MenuCategory) => {
    setSelected(null);
    setCurrentPage(category.pageNumber);
    setIsBookOpen(true);
    setIsMenuViewOpen(true);
  }, []);

  const openMenuBookToDish = useCallback(
    (dish: Dish, category: MenuCategory) => {
      setCurrentPage(category.pageNumber);
      setIsBookOpen(true);
      setSelected({ dish, category });
      setIsMenuViewOpen(true);
    },
    []
  );

  const closeMenuBookExperience = useCallback(() => {
    if (viewport.isReducedMotion || !menuOverlayRef.current) {
      setSelected(null);
      setIsBookOpen(false);
      setIsMenuViewOpen(false);
      return;
    }
    gsap.to(menuOverlayRef.current, {
      opacity: 0,
      duration: 0.28,
      ease: "power2.in",
      onComplete: () => {
        setSelected(null);
        setIsBookOpen(false);
        setIsMenuViewOpen(false);
      },
    });
  }, [viewport.isReducedMotion]);

  const handleSelectDish = useCallback((dish: Dish, category: MenuCategory) => {
    setSelected({ dish, category });
  }, []);

  const handleSetDeliveryItem = useCallback((dish: Dish, quantity: number) => {
    setDeliveryItems((prev) => {
      const existing = prev.find((item) => item.dish.id === dish.id);
      if (existing) {
        return prev.map((item) =>
          item.dish.id === dish.id ? { ...item, quantity } : item
        );
      }
      return [...prev, { dish, quantity }];
    });
  }, []);

  const handleUpdateDeliveryQty = useCallback((dishId: string, delta: number) => {
    setDeliveryItems((prev) =>
      prev
        .map((item) =>
          item.dish.id === dishId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveDeliveryItem = useCallback((dishId: string) => {
    setDeliveryItems((prev) => prev.filter((item) => item.dish.id !== dishId));
  }, []);

  const handleReserveDish = (
    dish: Dish,
    quantity: number,
    timeSlot: string,
    guests: number
  ) => {
    setReservations((prev) => [
      ...prev,
      { dishName: dish.name, quantity, timeSlot, guests },
    ]);
  };

  const scrollToReservation = useCallback(() => {
    document.querySelector("#contact")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  if (isAdminLoginRoute) {
    return (
      <AdminLoginPage
        onLoginSuccess={() => navigate("/admin/dashboard")}
        onBackToWebsite={() => navigate("/")}
      />
    );
  }

  if (isAdminDashboardRoute) {
    return (
      <AdminDashboard
        onRequireLogin={() => navigate("/admin/login")}
        onBackToWebsite={() => navigate("/")}
        onMenuUpdated={refreshCatalog}
      />
    );
  }

  return (
    <div className="min-h-screen w-full bg-[var(--color-espresso)] text-[var(--color-warm-ivory)]">
      <SiteHeader
        onOpenMenuBook={openMenuBookExperience}
        onBookTable={scrollToReservation}
      />

      <main className="w-full">
        {/* 1. Hero (full-bleed video flush behind transparent navbar) */}
        <HeroSection reducedMotion={viewport.isReducedMotion} />

        {/* 2. Restaurant Experience */}
        <ExperienceSection reducedMotion={viewport.isReducedMotion} />

        {/* 3. Signature Dishes */}
        <SignatureDishesSection
          categories={categories}
          onOpenMenuBook={openMenuBookExperience}
          onSelectSignatureDish={openMenuBookToDish}
          reducedMotion={viewport.isReducedMotion}
        />

        {/* 4. Food Gallery */}
        <GallerySection
          photos={galleryPhotos}
          onOpenMenuBook={openMenuBookExperience}
          reducedMotion={viewport.isReducedMotion}
        />

        {/* 5. Interactive Menu Showcase (3D Plinths + Menu Book Launch) */}
        <InteractiveMenuSection
          categories={categories}
          onOpenMenuBook={openMenuBookExperience}
          onSelectDish={openMenuBookToDish}
          reducedMotion={viewport.isReducedMotion}
        />

        {/* 6. About Us & Guest Reviews */}
        <AboutSection
          onOpenMenuBook={openMenuBookExperience}
          reducedMotion={viewport.isReducedMotion}
        />
      </main>

      {/* 7. Contact, Customer Reviews & Admin Entry Footer */}
      <ContactFooter
        categories={categories}
        foods={foods}
        onOpenMenuBook={openMenuBookExperience}
        onOpenCategoryPage={openMenuBookToCategory}
        onAdminLogin={() => navigate("/admin/login")}
      />

      {/* Dedicated Full-Screen Interactive Menu Book Experience (Preserved Intact) */}
      {isMenuViewOpen && (
        <div
          ref={menuOverlayRef}
          role="dialog"
          aria-modal="true"
          aria-label="Singapore Mess Interactive Menu Book"
          className="fixed inset-0 z-50 flex h-full w-full flex-col items-center justify-between overflow-hidden overscroll-none touch-none"
        >
          <Atmosphere reducedMotion={viewport.isReducedMotion} />

          {selected === null && (
            <button
              type="button"
              onClick={closeMenuBookExperience}
              className="fixed top-3 left-3 z-40 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--color-antique-gold)] bg-[var(--color-deep-espresso)]/90 px-4 py-2 text-[11px] font-semibold tracking-[0.16em] text-[var(--color-warm-ivory)] uppercase shadow-lg backdrop-blur-sm transition hover:border-[var(--color-soft-gold)] hover:bg-[var(--color-card-espresso)] sm:top-5 sm:left-5"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[var(--color-antique-gold)]" />
              Back to Website
            </button>
          )}

          {!isBookOpen ? (
            <ClosedBookCover
              reducedMotion={viewport.isReducedMotion}
              isMobile={viewport.isMobile}
              onOpenComplete={() => {
                setCurrentPage(0);
                setIsBookOpen(true);
              }}
            />
          ) : (
            <>
              <MenuBook
                viewport={viewport}
                categories={categories}
                currentPage={currentPage}
                onPageChange={setCurrentPage}
                onSelectDish={handleSelectDish}
                flipBookRef={flipBookRef}
                isDimmed={selected !== null}
              />

              <div
                className={`flex w-full justify-center transition-opacity duration-200 ${
                  selected !== null ? "pointer-events-none opacity-0" : "opacity-100"
                }`}
              >
                <Navigation
                  categories={categories}
                  currentPage={currentPage}
                  isMobile={viewport.isMobile}
                  onPrev={() => triggerSafeFlip(flipBookRef, "prev")}
                  onNext={() => triggerSafeFlip(flipBookRef, "next")}
                  onCloseCover={() => {
                    setSelected(null);
                    setIsBookOpen(false);
                  }}
                  deliveryItems={deliveryItems}
                  deliveryDetails={deliveryDetails}
                  reservations={reservations}
                  onUpdateDeliveryDetails={setDeliveryDetails}
                  onUpdateBagQty={handleUpdateDeliveryQty}
                  onRemoveBagItem={handleRemoveDeliveryItem}
                  onClearBag={() => setDeliveryItems([])}
                />
              </div>
            </>
          )}

          {selected && (
            <FoodDetails
              key={selected.dish.id}
              dish={selected.dish}
              category={selected.category}
              reducedMotion={viewport.isReducedMotion}
              onBack={() => setSelected(null)}
              onAddToDelivery={handleSetDeliveryItem}
              onUpdateDeliveryQty={handleUpdateDeliveryQty}
              onRemoveDeliveryItem={handleRemoveDeliveryItem}
              onReserveDish={handleReserveDish}
              deliveryItems={deliveryItems}
              deliveryDetails={deliveryDetails}
              onUpdateDeliveryDetails={setDeliveryDetails}
              onClearDeliveryBag={() => setDeliveryItems([])}
            />
          )}
        </div>
      )}
    </div>
  );
}

export default App;
