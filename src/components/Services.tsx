"use client";

import { ArrowUpRight } from "lucide-react";
import { siteContent } from "@/content";
import { Reveal } from "@/components/Reveal";

export function Services() {
  return (
    <section className="section shell services-section" id="services" aria-labelledby="services-title">
      <Reveal className="section-heading-row">
        <div>
          <p className="eyebrow">CAPABILITIES & EXPERTISE</p>
          <h2 id="services-title">
            WHAT I DO<span className="accent font-display">.</span>
          </h2>
        </div>
        <p className="section-aside">
          Layanan modeling profesional yang disesuaikan dengan visi kreatif brand, agensi, dan fotografer.
        </p>
      </Reveal>

      <div className="services-list">
        {siteContent.services.map((service, index) => (
          <Reveal key={service.number} delay={index * 0.04}>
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
