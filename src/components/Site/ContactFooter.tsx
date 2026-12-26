import { MapPin, MessageCircle, Navigation as NavArrow, ShieldCheck } from "lucide-react";
import locationStorefrontImg from "../../assets/singapore-mess-location.webp";
import { MENU_CATEGORIES, type Dish, type MenuCategory } from "../../data/menuData";
import { Testimonials } from "./Testimonials";

const GOOGLE_MAPS_DIRECTIONS_URL =
  "https://www.google.com/maps/dir/?api=1&destination=" +
  encodeURIComponent(
    "Singapore Mess, Vaigai Colony, 80 Feet Road, Anna Nagar, Madurai, Tamil Nadu 625020"
  ) +
  "&travelmode=driving";

interface ContactFooterProps {
  categories?: MenuCategory[];
  foods?: Dish[];
  onOpenMenuBook: () => void;
  onOpenCategoryPage: (category: MenuCategory) => void;
  onAdminLogin?: () => void;
}

export function ContactFooter({
  categories = MENU_CATEGORIES,
  foods,
  onOpenMenuBook,
  onOpenCategoryPage,
  onAdminLogin,
}: ContactFooterProps) {
  return (
    <footer id="contact" className="w-full text-[var(--color-warm-ivory)]">
      {/* Customer Reviews Band — Heritage Espresso (#21130F) */}
      <div className="w-full bg-[var(--color-espresso)] px-5 pt-10 pb-12 sm:px-8 lg:px-14 xl:px-20 sm:pt-12">
        <Testimonials foods={foods} />
      </div>

      {/* 4-Column Footer Band — Deep Espresso (#180D0A) */}
      <div className="w-full border-t border-[var(--color-border-bronze)] bg-[var(--color-deep-espresso)] px-5 pt-10 pb-10 sm:px-8 lg:px-14 xl:px-20">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <h4 className="text-[11px] font-bold tracking-[0.22em] text-[var(--color-warm-ivory)] uppercase">
              CONTACT
            </h4>
            <p className="mt-3 text-xs leading-relaxed text-[var(--color-muted-beige)]">
              Singapore Mess, Vaigai Colony, 80 Feet Road, Anna Nagar, Madurai.
              <br />
              Contact Number :{" "}
              <a
                href="tel:9842107474"
                className="transition-colors hover:text-[var(--color-soft-gold)]"
              >
                9842107474
              </a>{" "}
              ,{" "}
              <a
                href="tel:9894371914"
                className="transition-colors hover:text-[var(--color-soft-gold)]"
              >
                9894371914
              </a>
              .
            </p>

            <div className="mt-4 flex items-center gap-2.5">
              <a
                href="#contact"
                aria-label="Instagram Placeholder"
                onClick={(e) => e.preventDefault()}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border-bronze)] bg-[var(--color-espresso)] text-[var(--color-antique-gold)] transition-colors hover:border-[var(--color-antique-gold)] hover:bg-[var(--color-card-espresso)] hover:text-[var(--color-soft-gold)]"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="#contact"
                aria-label="Facebook Placeholder"
                onClick={(e) => e.preventDefault()}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border-bronze)] bg-[var(--color-espresso)] text-[var(--color-antique-gold)] transition-colors hover:border-[var(--color-antique-gold)] hover:bg-[var(--color-card-espresso)] hover:text-[var(--color-soft-gold)]"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a
                href="#contact"
                aria-label="WhatsApp Placeholder"
                onClick={(e) => e.preventDefault()}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border-bronze)] bg-[var(--color-espresso)] text-[var(--color-antique-gold)] transition-colors hover:border-[var(--color-antique-gold)] hover:bg-[var(--color-card-espresso)] hover:text-[var(--color-soft-gold)]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-3">
            <h4 className="text-[11px] font-bold tracking-[0.22em] text-[var(--color-warm-ivory)] uppercase">
              OUR MENU
            </h4>
            <ul className="mt-3 space-y-1.5 text-xs text-[var(--color-muted-beige)]">
              {categories.slice(0, 5).map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => onOpenCategoryPage(cat)}
                    className="cursor-pointer transition-colors hover:text-[var(--color-antique-gold)] hover:underline"
                  >
                    {cat.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="text-[11px] font-bold tracking-[0.22em] text-[var(--color-warm-ivory)] uppercase">
              OPENING HOURS
            </h4>
            <ul className="mt-3 space-y-1.5 text-xs text-[var(--color-muted-beige)]">
              <li>Lunch: 12:00 PM – 5:00 PM</li>
              <li>Dinner: 5:00 PM – 11:00 PM</li>
              <li>Open All 7 Days</li>
              <li className="pt-1">
                <button
                  type="button"
                  onClick={onOpenMenuBook}
                  className="cursor-pointer font-bold text-[var(--color-antique-gold)] underline underline-offset-4 transition-colors hover:text-[var(--color-soft-gold)]"
                >
                  Open Interactive Menu Book →
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <a
              href={GOOGLE_MAPS_DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Get directions to Singapore Mess on Google Maps"
              className="group relative block h-36 w-full overflow-hidden rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-espresso)] shadow-md transition-all hover:border-[var(--color-antique-gold)] hover:shadow-[0_10px_28px_rgba(0,0,0,0.65)]"
            >
              <img
                src={locationStorefrontImg}
                alt="Singapore Mess — Vaigai Colony, 80 Feet Road, Anna Nagar, Madurai"
                className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120907]/90 via-[#120907]/25 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 truncate rounded-md bg-[var(--color-deep-espresso)]/88 px-2 py-1 text-[10px] font-semibold text-[var(--color-warm-ivory)] backdrop-blur-xs">
                  <MapPin className="h-3 w-3 shrink-0 text-[var(--color-antique-gold)]" />
                  <span className="truncate">Anna Nagar, Madurai</span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--color-antique-gold)] px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-[var(--color-deep-espresso)] uppercase shadow transition-colors group-hover:bg-[var(--color-soft-gold)]">
                  <NavArrow className="h-3 w-3" />
                  Get Location
                </span>
              </div>
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[var(--color-border-bronze)] pt-5 text-[11px] text-[var(--color-muted-beige)] sm:flex-row">
          <span>Singapore Mess — Home Taste · Authentic Tamil Nadu Restaurant</span>
          <div className="flex items-center gap-4">
            <span>Interactive 3D Digital Menu Book Preserved</span>
            {onAdminLogin && (
              <button
                type="button"
                onClick={onAdminLogin}
                aria-label="Staff & Admin Portal Login"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)]/80 px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-[var(--color-antique-gold)] uppercase transition-colors hover:border-[var(--color-antique-gold)] hover:text-[var(--color-soft-gold)]"
              >
                <ShieldCheck className="h-3 w-3" />
                Admin
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
