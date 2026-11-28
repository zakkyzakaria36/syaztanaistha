"use client";

import { ArrowUpRight } from "lucide-react";
import { siteContent as defaultContent } from "@/content";
import type { SiteContent } from "@/types/portfolio";
import { Reveal } from "@/components/Reveal";

export function Services({ content = defaultContent }: { content?: SiteContent }) {
  return (
    <section className="section shell services-section" id="services" aria-labelledby="services-title">
      <Reveal className="section-heading-row">
        <div>
          <p className="eyebrow">LAYANAN & SPESIALISASI</p>
          <h2 id="services-title">
            KOLABORASI KREATIF<span className="accent font-display">.</span>
          </h2>
        </div>
        <p className="section-aside">
          Layanan muse model dan pemotretan profesional yang diselaraskan dengan visi artistik MUA, desainer, fotografer, serta brand.
        </p>
      </Reveal>

      <div className="services-list">
        {content.services.map((service, index) => (
          <Reveal key={service.number || index} delay={index * 0.04}>
            <div className="service-item">
              <span className="service-num font-display">{service.number}</span>
              <h3 className="service-title">{service.title}</h3>
              <p className="service-desc">{service.description}</p>
              <div className="service-arrow" aria-hidden="true">
                <ArrowUpRight size={20} strokeWidth={2.2} />
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
