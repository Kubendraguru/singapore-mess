import { useRef } from "react";
import biryaniLollipopComboImg from "../../assets/foods/biryani-lollipop-combo.webp";
import tandooriComboImg from "../../assets/foods/tandoori-combo.webp";
import malaiKebabImg from "../../assets/foods/malai-kebab.webp";
import friedRiceLollipopImg from "../../assets/foods/fried-rice-lollipop.webp";
import butterChickenNaanImg from "../../assets/foods/butter-chicken-naan.webp";
import bbqComboImg from "../../assets/foods/bbq-combo.webp";
import parottaEggThokkuImg from "../../assets/foods/parotta-egg-thokku.webp";
import hariyaliKebabImg from "../../assets/foods/hariyali-kebab.webp";
import { useSectionReveal } from "../../hooks/useSectionReveal";
import type { ApiGalleryPhoto } from "../../services/api";

const FALLBACK_GALLERY_TILES = [
  {
    src: biryaniLollipopComboImg,
    title: "Basmati Chicken Biryani Combo",
    tag: "Biryani & Lollipop",
    span: "md:col-span-6 md:row-span-2",
  },
  {
    src: tandooriComboImg,
    title: "Tandoori + Egg Rice / Noodles",
    tag: "Tandoori Combo",
    span: "md:col-span-3",
  },
  {
    src: malaiKebabImg,
    title: "Malai & Reshmi Kebabs (5 Pcs)",
    tag: "₹99 Charcoal Kebabs",
    span: "md:col-span-3",
  },
  {
    src: friedRiceLollipopImg,
    title: "Chicken Fried Rice + Lollipop",
    tag: "Wok Combo",
    span: "md:col-span-3",
  },
  {
    src: butterChickenNaanImg,
    title: "Butter Chicken Gravy + Mini Naan",
    tag: "500ml Gravy Combo",
    span: "md:col-span-3",
  },
  {
    src: bbqComboImg,
    title: "BBQ Chicken + Egg Noodles",
    tag: "BBQ Combo",
    span: "md:col-span-4",
  },
  {
    src: parottaEggThokkuImg,
    title: "Parotta (5 Pcs) + Egg Thokku",
    tag: "Madurai Parotta",
    span: "md:col-span-4",
  },
  {
    src: hariyaliKebabImg,
    title: "Hariyali & Chicken Tikka (5 Pcs)",
    tag: "₹99 Kebabs",
    span: "md:col-span-4",
  },
];

export function GallerySection({
  photos,
  onOpenMenuBook,
  reducedMotion,
}: {
  photos?: ApiGalleryPhoto[];
  onOpenMenuBook: () => void;
  reducedMotion: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  useSectionReveal(sectionRef, ".gal-tile", reducedMotion);

  const tiles =
    photos && photos.length > 0
      ? photos.map((p) => ({
          src: p.image,
          title: p.title,
          tag: p.tag,
          span: p.span,
        }))
      : FALLBACK_GALLERY_TILES;

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="relative w-full bg-gradient-to-b from-[var(--color-espresso)] via-[var(--color-espresso)] to-[var(--color-deep-espresso)] px-5 pt-8 pb-10 text-[var(--color-warm-ivory)] sm:px-8 lg:px-14 lg:pt-10 lg:pb-12 xl:px-20"
    >
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-[var(--color-border-bronze)]" />
            <span className="text-[11px] font-bold tracking-[0.3em] text-[var(--color-antique-gold)] uppercase">
              From Our Kitchen
            </span>
          </div>
          <h2 className="mt-2 font-display text-3xl font-black tracking-tight text-[var(--color-warm-ivory)] sm:text-5xl">
            Food Gallery
          </h2>
        </div>

        <p className="max-w-md text-xs text-[var(--color-muted-beige)] sm:text-sm">
          Tandoori &amp; BBQ combos, ₹99 charcoal kebabs, 500ml gravies with mini naan, lollipop combos &amp; Madurai parotta specials.
        </p>
      </div>

      {/* Tight Edge-to-Edge Bento Mosaic */}
      <div className="mt-7 grid auto-rows-[200px] grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-12 md:auto-rows-[225px] xl:auto-rows-[255px]">
        {tiles.map((tile, idx) => (
          <div
            key={`${tile.title}-${idx}`}
            onClick={onOpenMenuBook}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onOpenMenuBook();
              }
            }}
            className={`gal-tile group relative cursor-pointer overflow-hidden rounded-xl border border-[var(--color-border-bronze)] bg-[var(--color-card-espresso)] shadow-lg transition-colors duration-300 hover:border-[var(--color-antique-gold)] ${tile.span}`}
          >
            <img
              src={tile.src}
              alt={tile.title}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[rgba(24,13,10,0.88)] via-[var(--color-dark-overlay)]/25 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute inset-x-0 bottom-0 p-4">
              <span className="block text-[9.5px] font-bold tracking-[0.22em] text-[var(--color-antique-gold)] uppercase">
                {tile.tag}
              </span>
              <h3 className="mt-0.5 font-display text-base font-black text-[var(--color-warm-ivory)] transition-colors group-hover:text-[var(--color-soft-gold)] sm:text-lg">
                {tile.title}
              </h3>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
