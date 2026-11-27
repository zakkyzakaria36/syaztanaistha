"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { siteContent } from "@/content";
import { Reveal } from "@/components/Reveal";

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  function toggle(index: number) {
    setOpenIndex(openIndex === index ? null : index);
  }

  return (
    <section className="section shell faq-section" id="faq" aria-labelledby="faq-title">
      <Reveal className="section-heading-row">
        <div>
          <p className="eyebrow">COMMONLY ASKED</p>
          <h2 id="faq-title">
            FREQUENTLY ASKED QUESTIONS<span className="accent font-display">.</span>
          </h2>
        </div>
        <p className="section-aside">
          Informasi seputar ketersediaan jadwal, prosedur booking, kolaborasi, dan penggunaan credit foto.
        </p>
      </Reveal>

      <div className="faq-list">
        {siteContent.faqs.map((faq, index) => {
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
