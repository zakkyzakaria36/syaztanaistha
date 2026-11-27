import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { siteContent } from "@/content";
import { Reveal } from "@/components/Reveal";

export function About() {
  const stats = [
    { label: "Tinggi", value: siteContent.stats.height },
    { label: "Domisili", value: siteContent.stats.location },
    { label: "Ketersediaan", value: siteContent.stats.availability },
  ].filter((item) => Boolean(item.value?.trim()));

  return (
    <section className="section shell about-section" id="about" aria-labelledby="about-title">
      <Reveal className="about-photo-wrap">
        <Image
          src="/images/work/01-teal-side-profile.webp"
          alt="Syazta (Muse) — Portrait Profil Editorial"
          fill
          sizes="(max-width: 768px) 95vw, 45vw"
          className="about-photo"
          placeholder="blur"
          blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDACEXGR0ZFSEdGx0lIyEoMlM2Mi4uMmZJTTxTeWp/fXdqdHKFlr+ihY21kHJ0puOotcbM1tjWgaDr/OnQ+r/S1s7/2wBDASMlJTIsMmI2NmLOiXSJzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7/wAARCAAwACQDASIAAhEBAxEB/8QAGAABAQEBAQAAAAAAAAAAAAAAAwIAAQT/xAAaEAEAAwEBAQAAAAAAAAAAAAAAAQIRIQMS/8QAFgEBAQEAAAAAAAAAAAAAAAAAAAEC/8QAFhEBAQEAAAAAAAAAAAAAAAAAABEB/9oADAMBAAIRAxEAPwAvl2Kkxp4CJrwN6mmw7ToBxlsD060zxxHpOQoP0t1EW1F79TFyJTsOLsK9X0P0tqftMzoAuPer9Bb1WcJFmTDI0//Z"
        />
        <span className="about-photo-label">{siteContent.name} / {siteContent.stageName}</span>
      </Reveal>

      <Reveal className="about-copy" delay={0.08}>
        <p className="eyebrow">ABOUT THE MODEL</p>
        <h2 id="about-title">
          {siteContent.aboutTitle}
        </h2>

        {siteContent.aboutBio.map((paragraph, idx) => (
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
