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

    // Durasi total 4.0 detik: tempo sinematik lambat & berkelas sebagai hook psikologis
    const timer = setTimeout(() => {
      setVisible(false);
    }, 4000);

    return () => clearTimeout(timer);
  }, [shouldReduce]);

  // Menggunakan nama panggilan "SYAZTA" agar fokus & kuat sebagai hook visual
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
            transition: { duration: 1.25, ease: [0.77, 0, 0.175, 1] },
          }}
          aria-hidden="true"
        >
          <div className="preloader-title">
            {letters.map((char, index) => (
              <motion.span
                key={index}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.95,
                  delay: 0.35 + index * 0.18,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                {char}
              </motion.span>
            ))}
            <motion.span
              className="preloader-dot"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.35 + letters.length * 0.18 + 0.2, duration: 0.6 }}
            />
          </div>
          <motion.p
            style={{
              color: "#999",
              fontSize: 12,
              letterSpacing: "0.26em",
              marginTop: 22,
              textTransform: "uppercase",
              fontWeight: 500,
            }}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.85, duration: 0.75, ease: "easeOut" }}
          >
            {siteContent.stageName} · MODEL PORTFOLIO
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
