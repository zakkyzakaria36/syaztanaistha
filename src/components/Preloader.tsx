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
    const hasSeen = sessionStorage.getItem("syazta_intro_seen");
    if (hasSeen) {
      setVisible(false);
      return;
    }
    const timer = setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem("syazta_intro_seen", "true");
    }, 1500);

    return () => clearTimeout(timer);
  }, [shouldReduce]);

  const letters = siteContent.name.split("");

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="preloader"
          initial={{ opacity: 1 }}
          exit={{ y: "-100%", transition: { duration: 0.65, ease: [0.76, 0, 0.24, 1] } }}
          aria-hidden="true"
        >
          <div className="preloader-title">
            {letters.map((char, index) => (
              <motion.span
                key={index}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.08,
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
              transition={{ delay: 0.65, duration: 0.3 }}
            />
          </div>
          <motion.p
            style={{
              color: "#888",
              fontSize: 11,
              letterSpacing: "0.2em",
              marginTop: 18,
              textTransform: "uppercase",
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.4 }}
          >
            {siteContent.stageName} · MODEL PORTFOLIO
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
