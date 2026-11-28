"use client";

import Image from "next/image";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight, Sparkles } from "lucide-react";
import { siteContent as defaultContent } from "@/content";
import type { SiteContent } from "@/types/portfolio";

export function Hero({ content = defaultContent }: { content?: SiteContent }) {
  const reduce = useReducedMotion();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (reduce) return;
    const { clientX, clientY, currentTarget } = e;
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    const x = ((clientX - left) / width - 0.5) * 20;
    const y = ((clientY - top) / height - 0.5) * 20;
    setMousePos({ x, y });
  }

  return (
    <section className="hero shell" id="top" aria-labelledby="hero-title">
      <div className="hero-meta">
        <span>{content.label}</span>
        <span>{content.stats.location || "JAWA TENGAH (SIAP LUAR KOTA)"}</span>
        <span>{content.stats.availability || "TERBUKA UNTUK KOLABORASI"}</span>
      </div>

      <div
        className="hero-stage"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setMousePos({ x: 0, y: 0 })}
        style={{
          background:
            "radial-gradient(circle at 68% 45%, #1f141b 0%, #120d12 40%, #0A0A0A 80%)",
        }}
      >
        {/* Dynamic Multi-Layer Glow (Atmospheric Cinematic Blender Lighting) */}
        <motion.div
          className="hero-glow"
          aria-hidden="true"
          animate={
            reduce
              ? undefined
              : {
                  scale: [1, 1.08, 1],
                  opacity: [0.75, 0.95, 0.75],
                }
          }
          transition={{
            repeat: Infinity,
            duration: 6,
            ease: "easeInOut",
          }}
          style={{
            background:
              "radial-gradient(circle, rgba(255, 143, 184, 0.35) 0%, rgba(255, 143, 184, 0.12) 40%, transparent 70%)",
            filter: "blur(65px)",
          }}
        />

        {/* Big Background Architectural Typography */}
        <div className="hero-name-back font-display" aria-hidden="true">
          {content.name}
        </div>

        {/* Hero Copy Content */}
        <motion.div
          className="hero-copy"
          initial={reduce ? false : { opacity: 0, y: 32 }}
          animate={reduce ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Prominent Personal Identity Greeting */}
          <motion.div
            className="hero-greeting-badge"
            initial={reduce ? false : { scale: 0.9, opacity: 0 }}
            animate={reduce ? undefined : { scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <Sparkles size={14} />
            <span>{content.greeting}</span>
          </motion.div>

          <h1 id="hero-title">
            {content.name}
          </h1>

          <p className="hero-tagline">{content.tagline}</p>
          <p className="hero-intro">{content.intro}</p>

          <div className="hero-actions">
            <a href="#work" className="button button-accent">
              Lihat Karya <ArrowUpRight size={16} />
            </a>
            <a href="#contact" className="button button-outline">
              Booking Model
            </a>
          </div>
        </motion.div>

        {/* Hero Portrait: New Syazta Cutout with Smooth Gradient Blender Fade & Parallax */}
        <motion.div
          className="hero-portrait"
          initial={reduce ? false : { opacity: 0, scale: 0.94, y: 30 }}
          animate={
            reduce
              ? undefined
              : {
                  opacity: 1,
                  scale: 1,
                  x: mousePos.x * -0.7,
                  y: mousePos.y * -0.7,
                }
          }
          transition={{ duration: 0.95, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          style={{
            position: "absolute",
            zIndex: 3,
            right: "2%",
            bottom: 0,
            width: "56%",
            height: "100%",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "flex-end",
            pointerEvents: "none",
            maskImage:
              "linear-gradient(to bottom, rgba(0,0,0,1) 80%, rgba(0,0,0,0.5) 92%, rgba(0,0,0,0) 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, rgba(0,0,0,1) 80%, rgba(0,0,0,0.5) 92%, rgba(0,0,0,0) 100%)",
          }}
        >
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              filter: "drop-shadow(0 20px 45px rgba(0,0,0,0.75))",
            }}
          >
            <Image
              src="/images/hero-cover.png"
              alt={`${content.name} (${content.stageName}) — High Fashion Editorial Model Portfolio`}
              fill
              priority
              sizes="(max-width: 768px) 95vw, 56vw"
              className="hero-image"
              style={{
                objectFit: "contain",
                objectPosition: "right bottom",
              }}
            />
          </div>
        </motion.div>
      </div>

      <div className="hero-bottom">
        <span>{content.role}</span>
        <a href="#work">
          <span>Gulir untuk melihat karya</span>
          <ArrowDown size={14} />
        </a>
      </div>
    </section>
  );
}
