import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { BRAND_PLACEHOLDER } from "../../data/menuData";

interface SiteHeaderProps {
  onOpenMenuBook: () => void;
  onBookTable: () => void;
}

const NAV_LINKS = [
  { label: "HOME", target: "#hero" },
  { label: "EXPERIENCE", target: "#experience" },
  { label: "SIGNATURES", target: "#signatures" },
  { label: "GALLERY", target: "#gallery" },
  { label: "MENU", target: "menu" },
  { label: "ABOUT", target: "#about" },
  { label: "CONTACT", target: "#contact" },
] as const;

export function SiteHeader({ onOpenMenuBook, onBookTable }: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 56);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLinkClick = (target: string) => {
    setMobileOpen(false);
    if (target === "menu") {
      onOpenMenuBook();
      return;
    }
    const el = document.querySelector(target);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? "border-b border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)]/95 shadow-[0_10px_30px_rgba(24,13,10,0.65)] backdrop-blur-md"
          : "bg-gradient-to-b from-[var(--color-deep-espresso)]/85 via-[var(--color-deep-espresso)]/45 to-transparent backdrop-blur-[2px]"
      }`}
    >
      <div className="flex w-full items-center justify-between gap-4 px-5 py-3 sm:px-8 lg:px-14 xl:px-20">
        {/* Left Logo */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick("#hero");
          }}
          className="group flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-[var(--color-antique-gold)]"
        >
          <img
            src={BRAND_PLACEHOLDER.logo}
            alt="Singapore Mess logo"
            className="h-9 w-9 rounded-full object-contain drop-shadow-[0_2px_10px_rgba(24,13,10,0.65)] transition-transform duration-300 group-hover:scale-105 sm:h-10 sm:w-10"
          />
          <div className="flex flex-col">
            <span className="font-display text-sm font-black tracking-[0.14em] text-[var(--color-warm-ivory)] drop-shadow sm:text-base">
              SINGAPORE MESS
            </span>
            <span className="text-[9px] font-semibold tracking-[0.26em] text-[var(--color-antique-gold)] uppercase">
              Home Taste
            </span>
          </div>
        </a>

        {/* Center Navigation Links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-6 lg:flex xl:gap-8">
          {NAV_LINKS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleLinkClick(item.target)}
              className={`cursor-pointer text-[11px] font-semibold tracking-[0.2em] transition-colors xl:text-xs ${
                item.target === "menu"
                  ? "text-[var(--color-antique-gold)] underline decoration-[var(--color-antique-gold)] decoration-2 underline-offset-4 hover:text-[var(--color-soft-gold)]"
                  : "text-[var(--color-warm-ivory)] hover:text-[var(--color-soft-gold)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right Book A Table Pill */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBookTable}
            className="hidden cursor-pointer rounded-full border border-[var(--color-antique-gold)] bg-transparent px-5 py-2 text-[10.5px] font-bold tracking-[0.18em] text-[var(--color-warm-ivory)] uppercase transition-all duration-200 hover:border-[var(--color-soft-gold)] hover:bg-[var(--color-card-espresso)] sm:inline-flex"
          >
            BOOK A TABLE
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)]/80 text-[var(--color-warm-ivory)] backdrop-blur-sm transition hover:border-[var(--color-antique-gold)] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)]/96 px-6 py-4 backdrop-blur-md lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
            {NAV_LINKS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleLinkClick(item.target)}
                className="cursor-pointer rounded-lg px-3 py-2 text-left text-xs font-semibold tracking-[0.2em] text-[var(--color-warm-ivory)] hover:bg-[var(--color-card-espresso)] hover:text-[var(--color-soft-gold)]"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onBookTable();
              }}
              className="mt-2 cursor-pointer rounded-full border border-[var(--color-antique-gold)] bg-transparent px-4 py-2 text-center text-xs font-bold tracking-[0.18em] text-[var(--color-warm-ivory)] uppercase hover:bg-[var(--color-card-espresso)]"
            >
              BOOK A TABLE
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
