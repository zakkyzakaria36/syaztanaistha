"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { siteContent } from "@/content";
import type { PortfolioImage } from "@/types/portfolio";
import { Reveal } from "@/components/Reveal";
import { Lightbox } from "@/components/Lightbox";

const blurPlaceholder =
  "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDACEXGR0ZFSEdGx0lIyEoMlM2Mi4uMmZJTTxTeWp/fXdqdHKFlr+ihY21kHJ0puOotcbM1tjWgaDr/OnQ+r/S1s7/2wBDASMlJTIsMmI2NmLOiXSJzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7/wAARCAAwACQDASIAAhEBAxEB/8QAGAABAQEBAQAAAAAAAAAAAAAAAwIAAQT/xAAaEAEAAwEBAQAAAAAAAAAAAAAAAQIRIQMS/8QAFgEBAQEAAAAAAAAAAAAAAAAAAAEC/8QAFhEBAQEAAAAAAAAAAAAAAAAAABEB/9oADAMBAAIRAxEAPwAvl2Kkxp4CJrwN6mmw7ToBxlsD060zxxHpOQoP0t1EW1F79TFyJTsOLsK9X0P0tqftMzoAuPer9Bb1WcJFmTDI0//Z";

export function Gallery({ images }: { images: PortfolioImage[] }) {
  const [filter, setFilter] = useState("All");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const filtered = useMemo(
    () => (filter === "All" ? images : images.filter((img) => img.category === filter)),
    [filter, images]
  );

  return (
    <section className="section shell work-section" id="work" aria-labelledby="work-title">
      <Reveal className="section-heading-row">
        <div>
          <p className="eyebrow">GALERI & PORTOFOLIO</p>
          <h2 id="work-title">
            KARYA VISUAL<span className="accent font-display">.</span>
          </h2>
        </div>
        <p className="section-aside">
          Koleksi ekspresi autentik, tata rias muse makeup, dan eksplorasi gaya melintasi beauty portrait, bridal, fashion lookbook, dan editorial.
        </p>
      </Reveal>

      <div className="gallery-toolbar">
        <div className="filter-list" role="group" aria-label="Filter kategori foto">
          {siteContent.categories.map((category) => (
            <button
              key={category}
              type="button"
              className={`filter-pill ${filter === category ? "is-active" : ""}`}
              aria-pressed={filter === category}
              onClick={() => setFilter(category)}
            >
              {category === "All" ? "Semua Foto" : category}
            </button>
          ))}
        </div>
        <span className="gallery-count">{String(filtered.length).padStart(2, "0")} KARYA DITAMPILKAN</span>
      </div>

      <motion.div layout className="masonry-grid">
        <AnimatePresence>
          {filtered.map((image, index) => {
            const focalX = image.focalPoint?.x ?? 50;
            const focalY = image.focalPoint?.y ?? 35;

            return (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.35, delay: (index % 4) * 0.04 }}
                className="masonry-item"
                key={image.id}
              >
                <button
                  className="work-card"
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Buka foto ${image.title}`}
                >
                  <span className="work-image-frame" style={{ aspectRatio: image.aspectRatio || 0.67 }}>
                    <Image
                      src={image.src}
                      alt={image.alt}
                      fill
                      sizes="(max-width: 768px) 48vw, (max-width: 1200px) 31vw, 24vw"
                      className="work-image"
                      style={{ objectPosition: `${focalX}% ${focalY}%` }}
                      placeholder="blur"
                      blurDataURL={blurPlaceholder}
                    />
                    <span className="work-overlay">
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                        {image.title}
                        {image.isFeatured && <Sparkles size={13} color="var(--accent)" />}
                      </span>
                      <span className="work-open">
                        <ArrowUpRight size={18} strokeWidth={2.5} />
                      </span>
                    </span>
                  </span>
                  <span className="work-meta">
                    <span>{image.title}</span>
                    <span>{image.category}</span>
                  </span>
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>

      <Lightbox
        images={filtered}
        activeIndex={activeIndex}
        onClose={() => setActiveIndex(null)}
        onChange={setActiveIndex}
      />
    </section>
  );
}
