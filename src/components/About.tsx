"use client";

import Image from "next/image";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useState, useEffect } from "react";
import { siteContent as defaultContent } from "@/content";
import type { SiteContent } from "@/types/portfolio";
import { Reveal } from "@/components/Reveal";

export function About({ content = defaultContent }: { content?: SiteContent }) {
  const reduce = useReducedMotion();
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    // Move device detection to client-side effect to avoid SSR hydration mismatch
    setIsTouchDevice(window.matchMedia("(pointer: coarse)").matches);
  }, []);

  // Matikan animasi kontinyu di touch/mobile device
  const noFloat = reduce || isTouchDevice;

  const stats = [
    { label: "Tinggi", value: content.stats.height },
    { label: "Domisili", value: content.stats.location },
    { label: "Ketersediaan", value: content.stats.availability },
  ].filter((item) => Boolean(item.value?.trim()));

  return (
    <section className="section shell about-section" id="about" aria-labelledby="about-title">
      {/* LEFT: PHOTO DISPLAY */}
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
          {/* Ambient Glow — hanya desktop, disable di mobile/touch */}
          {!noFloat && (
            <motion.div
              aria-hidden="true"
              animate={{
                scale: [1, 1.12, 1],
                opacity: [0.5, 0.75, 0.5],
              }}
              transition={{
                repeat: Infinity,
                duration: 7,
                ease: "easeInOut",
              }}
              style={{
                position: "absolute",
                top: "35%",
                left: "50%",
                transform: "translate(-50%, -35%)",
                width: "400px",
                height: "400px",
                borderRadius: "50%",
                background:
                  "radial-gradient(circle, rgba(255, 143, 184, 0.22) 0%, rgba(200, 80, 140, 0.08) 45%, rgba(0, 0, 0, 0) 70%)",
                filter: "blur(60px)",
                pointerEvents: "none",
                zIndex: 1,
                willChange: "transform, opacity",
              }}
            />
          )}

          {/* Static glow untuk mobile/touch — tidak ada animasi kontinyu */}
          {noFloat && (
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                top: "35%",
                left: "50%",
                transform: "translate(-50%, -35%)",
                width: "320px",
                height: "320px",
                borderRadius: "50%",
                background:
                  "radial-gradient(circle, rgba(255, 143, 184, 0.18) 0%, rgba(0,0,0,0) 70%)",
                filter: "blur(50px)",
                pointerEvents: "none",
                zIndex: 1,
              }}
            />
          )}

          {/* Model Cutout — floating hanya di desktop */}
          <motion.div
            animate={
              noFloat
                ? undefined
                : { y: [0, -8, 0] }
            }
            transition={
              noFloat
                ? undefined
                : { repeat: Infinity, duration: 6, ease: "easeInOut" }
            }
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
                "linear-gradient(to bottom, rgba(0,0,0,1) 84%, rgba(0,0,0,0.4) 94%, rgba(0,0,0,0) 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, rgba(0,0,0,1) 84%, rgba(0,0,0,0.4) 94%, rgba(0,0,0,0) 100%)",
              // drop-shadow tanpa animasi — aman untuk performa
              filter: "drop-shadow(0 20px 40px rgba(0,0,0,0.8)) drop-shadow(0 4px 20px rgba(255,143,184,0.1))",
            }}
          >
            <div
              style={{
                position: "relative",
                width: "100%",
                height: "100%",
                transform: "scale(1.22)",
                transformOrigin: "center bottom",
              }}
            >
              <Image
                src="/images/about-syazta.webp"
                alt={`${content.name} (${content.stageName}) — Portrait Editorial`}
                fill
                loading="lazy"
                quality={85}
                sizes="(max-width: 767px) 92vw, 44vw"
                style={{
                  objectFit: "contain",
                  objectPosition: "center bottom",
                }}
                placeholder="blur"
                blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
              />
            </div>
          </motion.div>

          {/* Floating Pill */}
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
              boxShadow: "0 8px 20px rgba(0, 0, 0, 0.45)",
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

      {/* RIGHT: NARRATIVE BIO */}
      <Reveal className="about-copy" delay={0.08}>
        <p className="eyebrow">MUSE PROFILE &amp; BIOGRAFI</p>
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
