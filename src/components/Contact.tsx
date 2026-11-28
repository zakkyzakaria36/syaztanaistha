"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, CheckCircle2, Mail, MessageCircle, Music2, Send } from "lucide-react";
import { siteContent as defaultContent } from "@/content";
import type { SiteContent } from "@/types/portfolio";
import { Reveal } from "@/components/Reveal";

function InstagramIcon() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="18" cy="6" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Contact({ content = defaultContent }: { content?: SiteContent }) {
  const { contact } = content;
  const whatsappHref = `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(
    contact.whatsappMessage
  )}`;
  const instagramHref = `https://www.instagram.com/${contact.instagramHandle}/`;
  const tiktokHref = `https://www.tiktok.com/@${contact.tiktokHandle}`;

  const [form, setForm] = useState({
    name: "",
    contact: "",
    brand: "",
    projectType: "Fashion Photoshoot",
    estimatedDate: "",
    message: "",
    honeypot: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (form.honeypot) return;

    setSubmitting(true);
    setStatus("idle");
    setErrorMsg("");

    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          contact: form.contact,
          brand: form.brand,
          project_type: form.projectType,
          estimated_date: form.estimatedDate,
          message: form.message,
          honeypot: form.honeypot,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengirim formulir.");

      setStatus("success");
      setForm({
        name: "",
        contact: "",
        brand: "",
        projectType: "Fashion Photoshoot",
        estimatedDate: "",
        message: "",
        honeypot: "",
      });
    } catch (err: unknown) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Terjadi kesalahan. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="section contact-section" id="contact" aria-labelledby="contact-title">
      <div className="shell contact-inner">
        <Reveal className="contact-left">
          <p className="eyebrow">HUBUNGI & BOOKING JADWAL</p>
          <h2 id="contact-title">
            MARI BIKIN SESUATU <span className="accent font-display">BARENG</span>.
          </h2>
          <p className="contact-copy">
            Punya ide kreatif, butuh muse model untuk sesi riasan MUA, kampanye brand fashion, atau photoshoot komersial? Ceritakan konsepmu atau hubungi langsung kontak di bawah.
          </p>

          <div className="direct-contact-list">
            <a className="direct-item" href={whatsappHref} target="_blank" rel="noreferrer">
              <span className="icon-box">
                <MessageCircle size={18} />
              </span>
              <span>
                <strong>Chat WhatsApp</strong> · Respon Cepat (+{contact.whatsappNumber})
              </span>
            </a>

            <a className="direct-item" href={`mailto:${contact.email}`}>
              <span className="icon-box">
                <Mail size={18} />
              </span>
              <span>
                <strong>Kirim Email</strong> · {contact.email}
              </span>
            </a>

            <a className="direct-item" href={instagramHref} target="_blank" rel="noreferrer">
              <span className="icon-box">
                <InstagramIcon />
              </span>
              <span>
                <strong>Instagram</strong> · @{contact.instagramHandle}
              </span>
            </a>

            <a className="direct-item" href={tiktokHref} target="_blank" rel="noreferrer">
              <span className="icon-box">
                <Music2 size={18} />
              </span>
              <span>
                <strong>TikTok</strong> · @{contact.tiktokHandle}
              </span>
            </a>

            {contact.compCardPath?.trim() && (
              <a className="button button-outline" href={contact.compCardPath} download style={{ marginTop: 12 }}>
                Unduh Comp Card (PDF) <ArrowUpRight size={15} />
              </a>
            )}
          </div>
        </Reveal>

        <Reveal className="contact-right" delay={0.08}>
          <div className="booking-form-card">
            <h3>Kirim Formulir Booking</h3>
            <p>Isi rincian pemotretan Anda. Saya akan segera menghubungi balik.</p>

            {status === "success" && (
              <div className="admin-message success" role="status" style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <CheckCircle2 size={18} />
                <span>Terima kasih! Brief booking Anda berhasil terkirim. Saya akan segera menghubungi Anda.</span>
              </div>
            )}

            {status === "error" && (
              <div className="admin-message error" role="alert">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="form-grid">
              <input
                type="text"
                name="honeypot"
                value={form.honeypot}
                onChange={(e) => setForm({ ...form, honeypot: e.target.value })}
                className="honeypot-field"
                tabIndex={-1}
                autoComplete="off"
              />

              <div className="input-group">
                <label htmlFor="name">Nama Lengkap *</label>
                <input
                  id="name"
                  required
                  placeholder="Nama Anda / Perwakilan"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="input-group">
                <label htmlFor="contact">WhatsApp atau Email *</label>
                <input
                  id="contact"
                  required
                  placeholder="08xxxxxxxx / email@domain.com"
                  value={form.contact}
                  onChange={(e) => setForm({ ...form, contact: e.target.value })}
                />
              </div>

              <div className="input-group">
                <label htmlFor="brand">Brand / Instansi / Media</label>
                <input
                  id="brand"
                  placeholder="Nama Brand atau Project"
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                />
              </div>

              <div className="input-group">
                <label htmlFor="projectType">Jenis Layanan</label>
                <select
                  id="projectType"
                  value={form.projectType}
                  onChange={(e) => setForm({ ...form, projectType: e.target.value })}
                >
                  <option value="Fashion Photoshoot">Fashion Photoshoot</option>
                  <option value="Beauty & Makeup Shoot">Beauty & Makeup Shoot</option>
                  <option value="Editorial Modeling">Editorial Modeling</option>
                  <option value="Promotional Video">Promotional Video</option>
                  <option value="Transition Video">Transition Video</option>
                  <option value="Live Session">Live Session</option>
                  <option value="Muslim Fashion Modeling">Muslim Fashion Modeling</option>
                  <option value="Kolaborasi Kreatif">Kolaborasi Kreatif (TFP)</option>
                </select>
              </div>

              <div className="input-group full">
                <label htmlFor="estimatedDate">Perkiraan Tanggal & Lokasi</label>
                <input
                  id="estimatedDate"
                  placeholder="Contoh: 15–16 Desember 2026, Semarang / Solo / Jakarta"
                  value={form.estimatedDate}
                  onChange={(e) => setForm({ ...form, estimatedDate: e.target.value })}
                />
              </div>

              <div className="input-group full">
                <label htmlFor="message">Pesan / Brief Project *</label>
                <textarea
                  id="message"
                  required
                  rows={4}
                  placeholder="Jelaskan konsep moodboard, jumlah outfit, durasi pemotretan, dan detail lainnya..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
              </div>

              <div className="full">
                <button
                  type="submit"
                  className="button button-accent"
                  style={{ width: "100%", justifyContent: "center" }}
                  disabled={submitting}
                >
                  {submitting ? (
                    "Mengirimkan brief..."
                  ) : (
                    <>
                      Kirim Formulir Booking <Send size={15} />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
