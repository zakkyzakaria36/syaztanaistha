"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { siteContent } from "@/content";

export function Preloader() {
  const [visible, setVisible] = useState(true);
  const shouldReduce = useReducedMotion();

  useEffect(() => {
    if (shouldReduce) {
      setVisible(false);
      return;
    }

    const hasSeen = typeof window !== "undefined" ? sessionStorage.getItem("syazta_intro_seen") : null;
    if (hasSeen) {
      setVisible(false);
      return;
    }

    // Snappy, non-blocking 850ms intro: cepat & tidak menunda LCP portofolio
    const timer = setTimeout(() => {
      setVisible(false);
      try {
        sessionStorage.setItem("syazta_intro_seen", "true");
      } catch {}
    }, 850);

    return () => clearTimeout(timer);
  }, [shouldReduce]);

  const displayName = "SYAZTA";
  const letters = displayName.split("");

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="preloader"
          initial={{ opacity: 1 }}
          exit={{
            y: "-100%",
            transition: { duration: 0.55, ease: [0.76, 0, 0.24, 1] },
          }}
          aria-hidden="true"
        >
          <div className="preloader-title">
            {letters.map((char, index) => (
              <motion.span
                key={index}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.35,
                  delay: 0.08 + index * 0.05,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {char}
              </motion.span>
            ))}
            <motion.span
              className="preloader-dot"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.45, duration: 0.25 }}
            />
          </div>
          <motion.p
            style={{
              color: "#999",
              fontSize: 11,
              letterSpacing: "0.22em",
              marginTop: 14,
              textTransform: "uppercase",
              fontWeight: 500,
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.35 }}
          >
            FREELANCE MODEL · PORTFOLIO
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
