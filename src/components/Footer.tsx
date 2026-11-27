"use client";

import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { siteContent } from "@/content";

export function Footer() {
  const currentYear = new Date().getFullYear();

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <footer className="site-footer">
      <div className="shell">
        {/* Very Big Closing Name */}
        <div className="footer-big-name" aria-hidden="true">
          {siteContent.name}
        </div>

        <div className="footer-bottom-row">
          <div>
            <Link href="#top" className="wordmark">
              <span>{siteContent.name}</span>
              <span className="dot">.</span>
              <span className="wordmark-stage">{siteContent.stageName}</span>
            </Link>
            <p style={{ color: "var(--muted)", fontSize: 12, margin: "6px 0 0" }}>
              {siteContent.footerNote}
            </p>
          </div>

          <div className="footer-socials">
            <a
              href={`https://www.instagram.com/${siteContent.contact.instagramHandle}/`}
              target="_blank"
              rel="noreferrer"
            >
              Instagram <ArrowUpRight size={13} />
            </a>
            <a
              href={`https://www.tiktok.com/@${siteContent.contact.tiktokHandle}`}
              target="_blank"
              rel="noreferrer"
            >
              TikTok <ArrowUpRight size={13} />
            </a>
            <a href={`mailto:${siteContent.contact.email}`}>
              Email <ArrowUpRight size={13} />
            </a>
            <button
              type="button"
              onClick={scrollToTop}
              className="button button-dark"
              style={{ padding: "0 14px", minHeight: 36, fontSize: 11 }}
              aria-label="Kembali ke atas"
            >
              Top <ArrowUp size={12} />
            </button>
          </div>
        </div>

        <div style={{ marginTop: 24, fontSize: 11, color: "#666", textAlign: "center" }}>
          © {currentYear} {siteContent.name} ({siteContent.stageName}). All rights reserved.
        </div>
      </div>
    </footer>
  );
}
