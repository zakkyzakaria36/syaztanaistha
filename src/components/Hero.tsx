"use client";

import Image from "next/image";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight, Sparkles } from "lucide-react";
import { siteContent } from "@/content";

export function Hero() {
  const reduce = useReducedMotion();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (reduce) return;
    const { clientX, clientY, currentTarget } = e;
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    const x = ((clientX - left) / width - 0.5) * 16;
    const y = ((clientY - top) / height - 0.5) * 16;
    setMousePos({ x, y });
  }

  return (
    <section className="hero shell" id="top" aria-labelledby="hero-title">
      <div className="hero-meta">
        <span>{siteContent.label}</span>
        <span>BASED IN CENTRAL JAVA</span>
        <span>AVAILABLE FOR COLLABORATION</span>
      </div>

      <div
        className="hero-stage"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setMousePos({ x: 0, y: 0 })}
      >
        {/* Ambient subtle pink glow behind subject */}
        <div className="hero-glow" aria-hidden="true" />

        {/* Big Background Name */}
        <div className="hero-name-back font-display" aria-hidden="true">
          {siteContent.name}
        </div>

        {/* Hero Copy */}
        <motion.div
          className="hero-copy"
          initial={reduce ? false : { opacity: 0, y: 28 }}
          animate={reduce ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Prominent Personal Greeting */}
          <div className="hero-greeting-badge">
            <Sparkles size={14} />
            <span>{siteContent.greeting}</span>
          </div>

          <h1 id="hero-title">
            MUSE <span className="accent font-display">/</span> {siteContent.name}
          </h1>

          <p className="hero-tagline">{siteContent.tagline}</p>
          <p className="hero-intro">{siteContent.intro}</p>

          <div className="hero-actions">
            <a href="#work" className="button button-accent">
              Lihat Karya <ArrowUpRight size={16} />
            </a>
            <a href="#contact" className="button button-outline">
              Booking Model
            </a>
          </div>
        </motion.div>

        {/* Hero Portrait with Subtle Parallax */}
        <motion.div
          className="hero-portrait"
          initial={reduce ? false : { opacity: 0, scale: 0.96 }}
          animate={
            reduce
              ? undefined
              : {
                  opacity: 1,
                  scale: 1,
                  x: mousePos.x * -0.6,
                  y: mousePos.y * -0.6,
                }
          }
          transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <Image
            src="/images/musse-cutout.webp"
            alt="Syazta (Muse) — High Fashion Model Portfolio"
            fill
            priority
            sizes="(max-width: 768px) 95vw, 55vw"
            className="hero-image"
          />
        </motion.div>
      </div>

      <div className="hero-bottom">
        <span>JAWA TENGAH · FREELANCE MODEL</span>
        <a href="#work">
          <span>Gulir untuk melihat karya</span>
          <ArrowDown size={14} />
        </a>
      </div>
    </section>
  );
}
