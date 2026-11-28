"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { siteContent as defaultContent } from "@/content";
import type { SiteContent } from "@/types/portfolio";

const links = [
  { href: "#work", label: "Karya" },
  { href: "#about", label: "Tentang" },
  { href: "#services", label: "Layanan" },
  { href: "#process", label: "Proses" },
  { href: "#faq", label: "FAQ" },
  { href: "#contact", label: "Kontak" },
];

export function Navbar({ content = defaultContent }: { content?: SiteContent }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="site-nav">
      <div className="nav-inner shell">
        <Link href="#top" className="wordmark" aria-label={`${content.name}, kembali ke atas`}>
          <span>{content.name.split(" ")[0]}</span>
          <span className="dot">.</span>
          <span className="wordmark-stage">{content.stageName}</span>
        </Link>
        <nav className="desktop-nav" aria-label="Navigasi utama">
          {links.map((link) => (
            <a href={link.href} key={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
        <a className="button button-accent nav-booking" href="#contact">
          Booking <ArrowUpRight size={15} strokeWidth={2.5} />
        </a>
        <button
          className="mobile-menu-button"
          type="button"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {open && (
        <nav className="mobile-nav" aria-label="Navigasi mobile">
          {links.map((link) => (
            <a href={link.href} key={link.href} onClick={close}>
              <span>{link.label}</span>
              <ArrowUpRight size={14} />
            </a>
          ))}
          <a href="#contact" onClick={close}>
            <span>Booking Model</span>
            <ArrowUpRight size={15} />
          </a>
        </nav>
      )}
    </header>
  );
}
