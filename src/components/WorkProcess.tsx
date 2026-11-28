import { siteContent as defaultContent } from "@/content";
import type { SiteContent } from "@/types/portfolio";
import { Reveal } from "@/components/Reveal";

export function WorkProcess({ content = defaultContent }: { content?: SiteContent }) {
  return (
    <section className="section process-section" id="process" aria-labelledby="process-title">
      <div className="shell">
        <Reveal className="section-heading-row">
          <div>
            <p className="eyebrow">ALUR KERJA SAMA</p>
            <h2 id="process-title">
              CARA KITA BERKOLABORASI<span className="accent font-display">.</span>
            </h2>
          </div>
          <p className="section-aside">
            Tiga langkah mudah untuk memastikan setiap sesi pemotretan dan produksi konten berjalan lancar dari awal hingga selesai.
          </p>
        </Reveal>

        <div className="process-grid">
          {content.processSteps.map((step, index) => (
            <Reveal key={step.step || index} delay={index * 0.08}>
              <div className="process-card">
                <span className="process-step-num font-display">{step.step} — STEP</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
