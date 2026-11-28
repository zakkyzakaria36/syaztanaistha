"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, ExternalLink, Sparkles, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { PortfolioImage } from "@/types/portfolio";
import { safeExternalUrl } from "@/lib/utils";

function CreditLink({ label, name, href }: { label: string; name?: string; href?: string }) {
  if (!name) return null;
  const url = safeExternalUrl(href);
  return (
    <span>
      {label}:{" "}
      {url ? (
        <a href={url} target="_blank" rel="noreferrer">
          {name} <ExternalLink size={11} />
        </a>
      ) : (
        <strong>{name}</strong>
      )}
    </span>
  );
}

export function Lightbox({
  images,
  activeIndex,
  onClose,
  onChange,
}: {
  images: PortfolioImage[];
  activeIndex: number | null;
  onClose: () => void;
  onChange: (index: number) => void;
}) {
  const touchStart = useRef<number | null>(null);
  const current = activeIndex === null ? null : images[activeIndex];

  const next = useCallback(() => {
    if (activeIndex !== null) onChange((activeIndex + 1) % images.length);
  }, [activeIndex, images.length, onChange]);

  const prev = useCallback(() => {
    if (activeIndex !== null) onChange((activeIndex - 1 + images.length) % images.length);
  }, [activeIndex, images.length, onChange]);

  useEffect(() => {
    if (!current) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") prev();
    };

    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [current, next, onClose, prev]);

  if (!current) return null;
  const credits = current.credit;
  const currentIndexFormatted = String((activeIndex ?? 0) + 1).padStart(2, "0");
  const totalFormatted = String(images.length).padStart(2, "0");

  return (
    <AnimatePresence>
      <motion.div
        className="lightbox"
        role="dialog"
        aria-modal="true"
        aria-label={`Foto ${current.title}`}
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <button className="lightbox-close" type="button" onClick={onClose} aria-label="Tutup preview foto">
          <X size={22} />
        </button>

        <button
          className="lightbox-arrow lightbox-prev"
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            prev();
          }}
          aria-label="Foto sebelumnya"
        >
          <ArrowLeft size={22} />
        </button>

        <motion.div
          className="lightbox-content"
          onClick={(e) => e.stopPropagation()}
          onTouchStart={(e) => {
            touchStart.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            const start = touchStart.current;
            const end = e.changedTouches[0]?.clientX;
            if (start !== null && end !== undefined && Math.abs(start - end) > 48) {
              if (start > end) next();
              else prev();
            }
            touchStart.current = null;
          }}
          initial={{ scale: 0.96, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          <div className="lightbox-image-wrap">
            <Image
              src={current.src}
              alt={current.alt}
              fill
              sizes="95vw"
              priority
              className="lightbox-image"
            />
          </div>

          <div className="lightbox-caption">
            <div>
              <p className="eyebrow">
                {current.category} · {currentIndexFormatted} / {totalFormatted}
                {current.isFeatured && (
                  <span
                    style={{
                      marginLeft: 8,
                      color: "var(--accent)",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <Sparkles size={11} /> FEATURED
                  </span>
                )}
              </p>
              <h3>{current.title}</h3>
              {current.description && (
                <p style={{ color: "#aaa", fontSize: 13, marginTop: 4, maxWidth: 540 }}>
                  {current.description}
                </p>
              )}
            </div>

            <div className="lightbox-credits">
              <CreditLink label="Photo" name={credits?.photographer} href={credits?.photographer_url} />
              <CreditLink label="MUA" name={credits?.mua} href={credits?.mua_url} />
              <CreditLink label="Stylist" name={credits?.stylist} href={credits?.stylist_url} />
            </div>
          </div>
        </motion.div>

        <button
          className="lightbox-arrow lightbox-next"
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            next();
          }}
          aria-label="Foto berikutnya"
        >
          <ArrowRight size={22} />
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
