"use client";

import Image from "next/image";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { siteContent as defaultContent } from "@/content";
import type { SiteContent } from "@/types/portfolio";
import { Reveal } from "@/components/Reveal";

export function About({ content = defaultContent }: { content?: SiteContent }) {
  const reduce = useReducedMotion();
  const stats = [
    { label: "Tinggi", value: content.stats.height },
    { label: "Domisili", value: content.stats.location },
    { label: "Ketersediaan", value: content.stats.availability },
  ].filter((item) => Boolean(item.value?.trim()));

  return (
    <section className="section shell about-section" id="about" aria-labelledby="about-title">
      {/* LEFT: PHOTO DISPLAY — PURE TRANSPARENT CUTOUT WITH CINEMATIC LIGHTING (NO BOX SHAPE) */}
      <Reveal className="about-photo-wrap" delay={0.04}>
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            minHeight: 720,
            background: "transparent",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
          }}
        >
          {/* Diffuse Cinematic Ambient Glow (Completely borderless & transparent) */}
          <motion.div
            aria-hidden="true"
            animate={
              reduce
                ? undefined
                : {
                    scale: [1, 1.15, 1],
                    opacity: [0.55, 0.8, 0.55],
                  }
            }
            transition={{
              repeat: Infinity,
              duration: 6,
              ease: "easeInOut",
            }}
            style={{
              position: "absolute",
              top: "35%",
              left: "50%",
              transform: "translate(-50%, -35%)",
              width: "480px",
              height: "480px",
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(255, 143, 184, 0.28) 0%, rgba(200, 80, 140, 0.1) 45%, rgba(0, 0, 0, 0) 70%)",
              filter: "blur(70px)",
              pointerEvents: "none",
              zIndex: 1,
            }}
          />

          {/* Model Cutout (Picture 2) — Free-standing on transparent canvas */}
          <motion.div
            animate={
              reduce
                ? undefined
                : {
                    y: [0, -8, 0],
                  }
            }
            transition={{
              repeat: Infinity,
              duration: 5.5,
              ease: "easeInOut",
            }}
            style={{
              position: "relative",
              width: "100%",
              height: "720px",
              minHeight: 650,
              zIndex: 2,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              maskImage:
                "linear-gradient(to bottom, rgba(0,0,0,1) 84%, rgba(0,0,0,0.45) 94%, rgba(0,0,0,0) 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, rgba(0,0,0,1) 84%, rgba(0,0,0,0.45) 94%, rgba(0,0,0,0) 100%)",
              filter: "drop-shadow(0 25px 45px rgba(0,0,0,0.85)) drop-shadow(0 5px 25px rgba(255,143,184,0.12))",
            }}
          >
            {/* CONTAINER KHUSUS ZOOM / SCALE FOTO (TIDAK BERTABRAKAN DENGAN ANIMASI) */}
            <div
              style={{
                position: "relative",
                width: "100%",
                height: "100%",
                /* >>> UBAH UKURAN FOTO DI SINI <<< */
                transform: "scale(1.25)",
                transformOrigin: "center bottom",
              }}
            >
              <Image
                src="/images/about-syazta.webp"
                alt={`${content.name} (${content.stageName}) — Portrait Editorial Pose`}
                fill
                sizes="(max-width: 768px) 95vw, 45vw"
                priority
                style={{
                  objectFit: "contain",
                  objectPosition: "center bottom",
                }}
              />
            </div>
          </motion.div>

          {/* Floating Editorial Pill Overlay (Minimalist glassmorphism accent) */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={reduce ? undefined : { opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            style={{
              position: "absolute",
              bottom: "20px",
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 10,
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "7px 16px",
              borderRadius: "999px",
              background: "rgba(16, 12, 16, 0.72)",
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
              border: "1px solid rgba(255, 143, 184, 0.2)",
              boxShadow: "0 10px 25px rgba(0, 0, 0, 0.5)",
              whiteSpace: "nowrap",
            }}
          >
            <Sparkles size={12} style={{ color: "var(--accent)" }} />
            <span
              style={{
                fontSize: "10.5px",
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: "rgba(255,255,255,0.92)",
                fontWeight: 500,
              }}
            >
              SYAZTA • {content.stageName}
            </span>
          </motion.div>
        </div>
      </Reveal>

      {/* RIGHT: NARRATIVE BIO & IDENTITY */}
      <Reveal className="about-copy" delay={0.08}>
        <p className="eyebrow">MUSE PROFILE & BIOGRAFI</p>
        <h2 id="about-title">
          {content.aboutTitle}
        </h2>

        {content.aboutBio.map((paragraph, idx) => (
          <p className="about-paragraph" key={idx}>
            {paragraph}
          </p>
        ))}

        {stats.length > 0 && (
          <div className="stats-grid">
            {stats.map((stat) => (
              <div className="stat-item" key={stat.label}>
                <span>{stat.label}</span>
                <strong>{stat.value}</strong>
              </div>
            ))}
          </div>
        )}

        <a className="button button-accent" href="#contact">
          Mari Bikin Sesuatu Bareng <ArrowUpRight size={16} />
        </a>
      </Reveal>
    </section>
  );
}
