import React, { useCallback, useEffect, useRef } from "react";
import HTMLFlipBook from "react-pageflip";
import gsap from "gsap";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MENU_CATEGORIES, type Dish, type MenuCategory } from "../../data/menuData";
import type { ViewportState } from "../../hooks/useViewport";
import { useBookTilt } from "../../hooks/useBookTilt";
import { IndexPage } from "../MenuPage/IndexPage";
import { CategoryPage } from "../MenuPage/CategoryPage";

export interface FlipBookHandle {
  pageFlip: () => {
    flipNext: (corner?: "top" | "bottom") => void;
    flipPrev: (corner?: "top" | "bottom") => void;
    flip: (pageNum: number, corner?: "top" | "bottom") => void;
    turnToPage: (pageNum: number) => void;
    getCurrentPageIndex: () => number;
    getPageCount: () => number;
    getSettings: () => { disableFlipByClick: boolean };
  };
}

export function triggerSafeFlip(
  flipBookRef: React.RefObject<FlipBookHandle | null>,
  direction: "prev" | "next"
) {
  const api = flipBookRef.current?.pageFlip();
  if (!api) return;
  const settings = api.getSettings?.();
  if (settings) settings.disableFlipByClick = false;
  if (direction === "prev") api.flipPrev();
  else api.flipNext();
  if (settings) settings.disableFlipByClick = true;
}

interface MenuBookProps {
  viewport: ViewportState;
  categories?: MenuCategory[];
  currentPage: number;
  onPageChange: (pageIndex: number) => void;
  onSelectDish: (dish: Dish, category: MenuCategory) => void;
  flipBookRef: React.RefObject<FlipBookHandle | null>;
  isDimmed: boolean;
}

export const MenuBook = React.memo(function MenuBook({
  viewport,
  categories = MENU_CATEGORIES,
  currentPage,
  onPageChange,
  onSelectDish,
  flipBookRef,
  isDimmed,
}: MenuBookProps) {
  const shellRef = useRef<HTMLDivElement>(null);
  const isDimmedRef = useRef(isDimmed);
  isDimmedRef.current = isDimmed;

  const { isMobile, isReducedMotion, bookScale, mobilePageWidth, mobilePageHeight } =
    viewport;

  const pageWidth = isMobile ? mobilePageWidth : 460;
  const pageHeight = isMobile ? mobilePageHeight : 610;
  const totalPages = categories.length + 1;

  const canGoPrev = currentPage > 0;
  const canGoNext = isMobile
    ? currentPage < totalPages - 1
    : currentPage < totalPages - 2;

  // Gentle 3D tilt parallax on desktop/tablet when menu book is active; keep mobile scale 1
  useBookTilt(shellRef, {
    enabled: !isMobile && !isReducedMotion && !isDimmed,
    maxTiltX: 4.5,
    maxTiltY: 6.5,
    baseRotateX: isMobile ? 0 : 5.5,
    baseRotateY: 0,
    baseRotateZ: 0,
    scale: isMobile ? 1 : bookScale,
  });

  // Entrance settle animation right after the closed cover opens
  useEffect(() => {
    const el = shellRef.current;
    if (!el || isReducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0.4, y: 12 },
        { opacity: 1, y: 0, duration: 0.55, ease: "power2.out" }
      );
    }, el);
    return () => ctx.revert();
  }, [isReducedMotion]);

  // Keyboard Left / Right navigation
  useEffect(() => {
    if (isDimmed) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        triggerSafeFlip(flipBookRef, "next");
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        triggerSafeFlip(flipBookRef, "prev");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [flipBookRef, isDimmed]);

  // Mobile directional touch gesture isolation:
  // vertical swipe = scroll food list smoothly; horizontal swipe anywhere on page = trigger real page flip
  useEffect(() => {
    const shell = shellRef.current;
    if (!shell || !isMobile || isDimmed) return;

    let gesture: {
      startX: number;
      startY: number;
      startTime: number;
      lock: "vertical" | "horizontal" | null;
    } | null = null;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) {
        gesture = null;
        return;
      }
      const t = e.touches[0];
      gesture = {
        startX: t.clientX,
        startY: t.clientY,
        startTime: Date.now(),
        lock: null,
      };
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!gesture || e.touches.length !== 1) return;
      const t = e.touches[0];
      const dx = t.clientX - gesture.startX;
      const dy = t.clientY - gesture.startY;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);

      if (!gesture.lock && (absX > 10 || absY > 10)) {
        if (absX > absY * 1.25) {
          gesture.lock = "horizontal";
        } else {
          gesture.lock = "vertical";
        }
      }

      if (gesture.lock === "horizontal" && e.cancelable) {
        e.preventDefault();
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (!gesture || e.changedTouches.length === 0) {
        gesture = null;
        return;
      }
      const t = e.changedTouches[0];
      const dx = t.clientX - gesture.startX;
      const dy = t.clientY - gesture.startY;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);
      const elapsed = Date.now() - gesture.startTime;

      const isHorizontalSwipe =
        (gesture.lock === "horizontal" && absX >= 36) ||
        (!gesture.lock && elapsed < 320 && absX >= 40 && absX > absY * 1.3);

      gesture = null;

      if (isHorizontalSwipe) {
        triggerSafeFlip(flipBookRef, dx < 0 ? "next" : "prev");
      }
    };

    const onTouchCancel = () => {
      gesture = null;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      gesture = {
        startX: e.clientX,
        startY: e.clientY,
        startTime: Date.now(),
        lock: null,
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || !gesture) return;
      const dx = e.clientX - gesture.startX;
      const dy = e.clientY - gesture.startY;
      if (!gesture.lock && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
        gesture.lock = Math.abs(dx) > Math.abs(dy) * 1.25 ? "horizontal" : "vertical";
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === "touch" || !gesture) return;
      const dx = e.clientX - gesture.startX;
      const dy = e.clientY - gesture.startY;
      const elapsed = Date.now() - gesture.startTime;
      const isHorizontalSwipe =
        (gesture.lock === "horizontal" && Math.abs(dx) >= 36) ||
        (!gesture.lock && elapsed < 320 && Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.3);
      gesture = null;
      if (isHorizontalSwipe) {
        triggerSafeFlip(flipBookRef, dx < 0 ? "next" : "prev");
      }
    };

    shell.addEventListener("touchstart", onTouchStart, { passive: true });
    shell.addEventListener("touchmove", onTouchMove, { passive: false });
    shell.addEventListener("touchend", onTouchEnd, { passive: true });
    shell.addEventListener("touchcancel", onTouchCancel, { passive: true });
    shell.addEventListener("pointerdown", onPointerDown, { passive: true });
    shell.addEventListener("pointermove", onPointerMove, { passive: true });
    shell.addEventListener("pointerup", onPointerUp, { passive: true });

    return () => {
      shell.removeEventListener("touchstart", onTouchStart);
      shell.removeEventListener("touchmove", onTouchMove);
      shell.removeEventListener("touchend", onTouchEnd);
      shell.removeEventListener("touchcancel", onTouchCancel);
      shell.removeEventListener("pointerdown", onPointerDown);
      shell.removeEventListener("pointermove", onPointerMove);
      shell.removeEventListener("pointerup", onPointerUp);
    };
  }, [flipBookRef, isDimmed, isMobile]);

  const handleJumpToCategory = useCallback(
    (pageNumber: number) => {
      const api = flipBookRef.current?.pageFlip();
      if (!api) return;
      const settings = api.getSettings?.();
      if (settings) settings.disableFlipByClick = false;
      api.flip(pageNumber);
      if (settings) settings.disableFlipByClick = true;
    },
    [flipBookRef]
  );

  return (
    <div
      className={`book-stage-3d relative z-10 flex w-full flex-1 items-center justify-center transition-all duration-300 ${
        isDimmed ? "pointer-events-none scale-95 opacity-0 blur-sm" : "opacity-100"
      }`}
    >
      <div
        ref={shellRef}
        className="open-book-shell relative flex items-center justify-center"
        style={{
          width: isMobile ? `${pageWidth}px` : `${pageWidth * 2}px`,
          height: `${pageHeight}px`,
          transform: isMobile
            ? "none"
            : `rotateX(5.5deg) scale(${bookScale})`,
        }}
      >
        {/* 3D Book Board & Page Thickness Layers */}
        <div className="open-book-shadow" aria-hidden="true" />
        <div className="open-edge-board" aria-hidden="true" />
        <div className="open-edge-pages-1" aria-hidden="true" />
        <div className="open-edge-pages-2" aria-hidden="true" />

        {/* Left Side Page-Turn Diamond Tab (Desktop/Tablet) */}
        {!isMobile && (
          <button
            type="button"
            disabled={!canGoPrev}
            onClick={() => triggerSafeFlip(flipBookRef, "prev")}
            aria-label="Previous spread"
            className="group absolute -left-16 top-1/2 z-20 flex -translate-y-1/2 cursor-pointer flex-col items-center gap-1.5 disabled:cursor-default disabled:opacity-35"
          >
            <span className="flex h-12 w-9 items-center justify-center rounded-md border-2 border-[var(--color-antique-gold)] bg-[var(--color-deep-espresso)] text-[var(--color-warm-ivory)] shadow-[0_6px_14px_rgba(24,13,10,0.55)] transition-transform duration-300 group-hover:not-disabled:scale-110 group-hover:not-disabled:border-[var(--color-soft-gold)]">
              <ChevronLeft className="h-5 w-5" />
            </span>
            <span className="rounded border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)]/95 px-2 py-0.5 text-[10px] font-bold tracking-wider text-[var(--color-antique-gold)] uppercase">
              Prev
            </span>
          </button>
        )}

        {/* Right Side Page-Turn Diamond Tab (Desktop/Tablet) */}
        {!isMobile && (
          <button
            type="button"
            disabled={!canGoNext}
            onClick={() => triggerSafeFlip(flipBookRef, "next")}
            aria-label="Next spread"
            className="group absolute -right-16 top-1/2 z-20 flex -translate-y-1/2 cursor-pointer flex-col items-center gap-1.5 disabled:cursor-default disabled:opacity-35"
          >
            <span className="flex h-12 w-9 items-center justify-center rounded-md border-2 border-[var(--color-antique-gold)] bg-[var(--color-deep-espresso)] text-[var(--color-warm-ivory)] shadow-[0_6px_14px_rgba(24,13,10,0.55)] transition-transform duration-300 group-hover:not-disabled:scale-110 group-hover:not-disabled:border-[var(--color-soft-gold)]">
              <ChevronRight className="h-5 w-5" />
            </span>
            <span className="rounded border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)]/95 px-2 py-0.5 text-[10px] font-bold tracking-wider text-[var(--color-antique-gold)] uppercase">
              Next
            </span>
          </button>
        )}

        {/* Interactive react-pageflip Flipbook */}
        <HTMLFlipBook
          key={`${isMobile ? `mobile-${Math.round(pageWidth / 20)}` : "desktop-spread"}-${categories.length}`}
          ref={flipBookRef}
          width={pageWidth}
          height={pageHeight}
          size="fixed"
          minWidth={260}
          maxWidth={560}
          minHeight={360}
          maxHeight={760}
          startPage={currentPage}
          drawShadow={true}
          flippingTime={isReducedMotion ? 150 : isMobile ? 480 : 820}
          usePortrait={isMobile}
          startZIndex={5}
          autoSize={false}
          maxShadowOpacity={isMobile ? 0.28 : 0.55}
          showCover={false}
          mobileScrollSupport={true}
          clickEventForward={true}
          useMouseEvents={!isMobile}
          swipeDistance={28}
          showPageCorners={false}
          disableFlipByClick={true}
          renderOnlyPageLengthChange={true}
          className="rounded-lg shadow-2xl"
          style={{}}
          onFlip={(e) => {
            if (typeof e?.data === "number" && !isDimmedRef.current) {
              onPageChange(e.data);
            }
          }}
        >
          <IndexPage
            categories={categories}
            onSelectCategory={handleJumpToCategory}
            compact={isMobile}
          />
          {categories.map((category) => (
            <CategoryPage
              key={category.id}
              category={category}
              side={category.pageNumber % 2 === 1 ? "right" : "left"}
              onSelectDish={onSelectDish}
              compact={isMobile}
            />
          ))}
        </HTMLFlipBook>
      </div>
    </div>
  );
});
