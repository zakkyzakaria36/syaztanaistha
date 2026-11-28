"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { siteContent as defaultContent } from "@/content";
import type { SiteContent } from "@/types/portfolio";
import { Reveal } from "@/components/Reveal";

export function FAQ({ content = defaultContent }: { content?: SiteContent }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  function toggle(index: number) {
    setOpenIndex(openIndex === index ? null : index);
  }

  return (
    <section className="section shell faq-section" id="faq" aria-labelledby="faq-title">
      <Reveal className="section-heading-row">
        <div>
          <p className="eyebrow">INFORMASI & BANTUAN</p>
          <h2 id="faq-title">
            PERTANYAAN UMUM (FAQ)<span className="accent font-display">.</span>
          </h2>
        </div>
        <p className="section-aside">
          Hal-hal yang sering ditanyakan seputar booking jadwal, sesi muse makeup, pemotretan luar kota, dan ketentuan kolaborasi.
        </p>
      </Reveal>

      <div className="faq-list">
        {content.faqs.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <Reveal key={index} delay={index * 0.04}>
              <div className={`faq-item ${isOpen ? "is-open" : ""}`}>
                <button
                  type="button"
                  className="faq-trigger"
                  onClick={() => toggle(index)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${index}`}
                >
                  <span>{faq.question}</span>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.25 }}
                    style={{ display: "inline-flex" }}
                  >
                    <ChevronDown size={18} />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-answer-${index}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <div className="faq-answer">{faq.answer}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
