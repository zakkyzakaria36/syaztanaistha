"use client";

import Image from "next/image";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { siteContent as defaultContent } from "@/content";
import type { SiteContent } from "@/types/portfolio";

export function Hero({ content = defaultContent }: { content?: SiteContent }) {
  const reduce = useReducedMotion();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (reduce) return;
    // Hanya aktifkan parallax pada desktop mouse (pointer: fine) agar menghemat CPU & baterai mobile
    if (typeof window !== "undefined" && !window.matchMedia("(pointer: fine)").matches) {
      return;
    }
    const { clientX, clientY, currentTarget } = e;
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    const x = ((clientX - left) / width - 0.5) * 16;
    const y = ((clientY - top) / height - 0.5) * 16;
    setMousePos({ x, y });
  }

  return (
    <section className="hero shell" id="top" aria-labelledby="hero-title">
      {/* Editorial Meta Bar: Ringkas & rapi di semua ukuran layar */}
      <div className="hero-meta">
        <span className="hero-meta-item">JAWA TENGAH (SIAP LUAR KOTA)</span>
        <span className="hero-meta-item">TERBUKA UNTUK KOLABORASI</span>
      </div>

      <div
        className="hero-stage"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setMousePos({ x: 0, y: 0 })}
      >
        {/* Subtle Ambient Studio Light - Disable animation on mobile for performance */}
        <motion.div
          className="hero-glow"
          aria-hidden="true"
          animate={
            reduce || (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches)
              ? undefined
              : {
                  scale: [1, 1.08, 1],
                  opacity: [0.65, 0.85, 0.65],
                }
          }
          transition={{
            repeat: Infinity,
            duration: 6,
            ease: "easeInOut",
          }}
        />

        {/* Hero Copy Content — Hierarki visual bersih & proporsional */}
        <motion.div
          className="hero-copy"
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={reduce ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* 1. Project Label */}
          <div className="hero-eyebrow">{content.label}</div>

          {/* 2. Main Display Name */}
          <h1 id="hero-title" className="hero-headline">
            {content.name}
          </h1>

          {/* 3. Categories & Services */}
          <div className="hero-role-category">
            <span className="hero-category-list">Fashion · Beauty · Portrait · Editorial</span>
            <span className="hero-services-list">Photoshoot · Video Promosi · Live Session</span>
          </div>

          {/* 4. Short Introduction */}
          <p className="hero-intro">
            Menghadirkan karakter kuat, keanggunan, dan ekspresi autentik untuk menghidupkan visi artistik para kreator dan brand di setiap frame.
          </p>

          {/* 5. CTAs */}
          <div className="hero-actions">
            <a href="#work" className="button button-accent">
              Lihat Karya <ArrowUpRight size={16} />
            </a>
            <a href="#contact" className="button button-outline">
              Booking Model
            </a>
          </div>
        </motion.div>

        {/* Hero Portrait: Cutout Model Dominan, Terang & Proporsional - Optimized loading */}
        <motion.div
          className="hero-portrait"
          initial={reduce ? false : { opacity: 0, scale: 0.95 }}
          animate={
            reduce
              ? undefined
              : {
                  opacity: 1,
                  scale: 1,
                  x: mousePos.x * -0.5,
                  y: mousePos.y * -0.5,
                }
          }
          transition={{ duration: 0.85, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="hero-portrait-inner">
            <Image
              src="/images/hero-cover.webp"
              alt="Syazta — Freelance Model High Fashion Editorial Portfolio"
              fill
              priority
              quality={90}
              sizes="(max-width: 768px) 90vw, 52vw"
              className="hero-image"
              placeholder="blur"
              blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
            />
          </div>
        </motion.div>
      </div>

      <div className="hero-bottom">
        <span>FREELANCE MODEL · BEAUTY, BRIDAL, FASHION & EDITORIAL</span>
        <a href="#work">
          <span>Gulir untuk melihat karya</span>
          <ArrowDown size={14} />
        </a>
      </div>
    </section>
  );
}
