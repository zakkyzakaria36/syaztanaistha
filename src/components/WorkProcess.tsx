import { siteContent } from "@/content";
import { Reveal } from "@/components/Reveal";

export function WorkProcess() {
  return (
    <section className="section process-section" id="process" aria-labelledby="process-title">
      <div className="shell">
        <Reveal className="section-heading-row">
          <div>
            <p className="eyebrow">SEAMLESS COLLABORATION</p>
            <h2 id="process-title">
              HOW WE WORK<span className="accent font-display">.</span>
            </h2>
          </div>
          <p className="section-aside">
            Tiga langkah terstruktur untuk memastikan setiap sesi foto dan produksi berjalan lancar.
          </p>
        </Reveal>

        <div className="process-grid">
          {siteContent.processSteps.map((step, index) => (
            <Reveal key={step.step} delay={index * 0.08}>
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
