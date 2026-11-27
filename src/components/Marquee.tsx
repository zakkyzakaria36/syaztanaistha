"use client";

import { siteContent } from "@/content";

export function Marquee() {
  const keywords = [...siteContent.marqueeKeywords, ...siteContent.marqueeKeywords];

  return (
    <div className="marquee-container" aria-hidden="true">
      <div className="marquee-track">
        {keywords.map((word, index) => (
          <span className="marquee-item" key={index}>
            <span>{word}</span>
            <span className="dot" />
          </span>
        ))}
      </div>
    </div>
  );
}
