"use client";

import Image from "next/image";
import { useState, useRef } from "react";
import {
  Check,
  Crosshair,
  Smartphone,
  Monitor,
  RotateCcw,
  Save,
  Sparkles,
  Tablet,
  X,
} from "lucide-react";
import type { PortfolioImage, PhotoCredit, WorkCategory, FocalPoint } from "@/types/portfolio";

const categories: WorkCategory[] = ["Portrait", "Fashion", "Beauty", "Editorial", "Casual"];

export function PhotoEditorModal({
  photo,
  onSave,
  onClose,
  busy,
}: {
  photo: PortfolioImage;
  onSave: (updated: PortfolioImage) => Promise<void>;
  onClose: () => void;
  busy: boolean;
}) {
  const [formData, setFormData] = useState<PortfolioImage>({
    ...photo,
    focalPoint: photo.focalPoint || { x: 50, y: 35 },
    description: photo.description || "",
    isFeatured: Boolean(photo.isFeatured),
    isCover: Boolean(photo.isCover),
    orientation: photo.orientation || "portrait",
    aspectRatio: photo.aspectRatio || 0.67,
  });

  const [activePreviewDevice, setActivePreviewDevice] = useState<"desktop" | "tablet" | "mobile" | "square">("mobile");
  const imageRef = useRef<HTMLDivElement>(null);

  function handleImageClick(e: React.MouseEvent<HTMLDivElement>) {
    if (!imageRef.current) return;
    const rect = imageRef.current.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setFormData((prev) => ({
      ...prev,
      focalPoint: {
        x: Math.min(100, Math.max(0, x)),
        y: Math.min(100, Math.max(0, y)),
      },
    }));
  }

  function resetFocalPoint() {
    setFormData((prev) => ({ ...prev, focalPoint: { x: 50, y: 35 } }));
  }

  const focalPointStyle = `${formData.focalPoint?.x ?? 50}% ${formData.focalPoint?.y ?? 35}%`;

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      style={{
        zIndex: 2000,
        padding: "24px 16px",
        overflowY: "auto",
        alignItems: "flex-start",
      }}
    >
      <div
        className="admin-panel"
        style={{
          width: "min(1100px, 100%)",
          margin: "20px auto",
          background: "#121212",
          border: "1px solid var(--border)",
          borderRadius: 14,
          padding: 28,
          boxShadow: "0 25px 60px rgba(0,0,0,0.8)",
          color: "#fff",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div>
            <span className="eyebrow" style={{ margin: 0 }}>PRESENTATION STUDIO</span>
            <h2 style={{ fontSize: 24, margin: "4px 0 0", color: "#fff" }}>
              Edit Foto & Titik Fokus Presentasi
            </h2>
          </div>
          <button
            type="button"
            className="lightbox-close"
            style={{ position: "static", width: 38, height: 38 }}
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: 32, alignItems: "start" }}>
          {/* LEFT: INTERACTIVE FOCAL POINT & DEVICE PREVIEW */}
          <div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#e5e5e5", display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <Crosshair size={15} color="var(--accent)" /> Titik Fokus Wajah (Focal Point)
                </span>
                <button
                  type="button"
                  onClick={resetFocalPoint}
                  style={{
                    background: "transparent",
                    border: 0,
                    color: "var(--muted)",
                    fontSize: 11,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <RotateCcw size={12} /> Reset Tengah
                </button>
              </div>
              <p style={{ fontSize: 11, color: "var(--muted)", margin: "0 0 12px" }}>
                Klik pada wajah model atau area utama. Posisi ini memastikan wajah Syazta tidak terpotong saat ditampilkan di layar HP atau tablet.
              </p>

              {/* Clickable Image Container */}
              <div
                ref={imageRef}
                onClick={handleImageClick}
                style={{
                  position: "relative",
                  width: "100%",
                  aspectRatio: formData.aspectRatio || 0.67,
                  maxHeight: 380,
                  background: "#1a1a1a",
                  borderRadius: 10,
                  overflow: "hidden",
                  cursor: "crosshair",
                  border: "2px dashed rgba(255,143,184,0.3)",
                }}
                title="Klik untuk menentukan titik fokus"
              >
                <Image
                  src={formData.src}
                  alt={formData.title}
                  fill
                  style={{ objectFit: "contain" }}
                  sizes="500px"
                />
                {/* Target Marker Pin */}
                <div
                  style={{
                    position: "absolute",
                    left: `${formData.focalPoint?.x ?? 50}%`,
                    top: `${formData.focalPoint?.y ?? 35}%`,
                    transform: "translate(-50%, -50%)",
                    pointerEvents: "none",
                    zIndex: 10,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                  }}
                >
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      border: "2px solid #fff",
                      backgroundColor: "rgba(255,143,184,0.6)",
                      boxShadow: "0 0 14px var(--accent)",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <div style={{ width: 4, height: 4, background: "#fff", borderRadius: "50%" }} />
                  </div>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      background: "rgba(0,0,0,0.8)",
                      color: "var(--accent)",
                      padding: "2px 6px",
                      borderRadius: 4,
                      marginTop: 4,
                      whiteSpace: "nowrap",
                    }}
                  >
                    X:{formData.focalPoint?.x}% Y:{formData.focalPoint?.y}%
                  </span>
                </div>
              </div>
            </div>

            {/* LIVE DEVICE CROP PREVIEWS (NON-DESTRUCTIVE) */}
            <div style={{ marginTop: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#fff" }}>
                  Pratinjau Responsif Non-Destructive
                </span>
                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    type="button"
                    onClick={() => setActivePreviewDevice("mobile")}
                    className={`admin-tab ${activePreviewDevice === "mobile" ? "is-active" : ""}`}
                    style={{ padding: "4px 8px", fontSize: 11 }}
                  >
                    <Smartphone size={13} style={{ display: "inline", marginRight: 3 }} /> Mobile
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePreviewDevice("tablet")}
                    className={`admin-tab ${activePreviewDevice === "tablet" ? "is-active" : ""}`}
                    style={{ padding: "4px 8px", fontSize: 11 }}
                  >
                    <Tablet size={13} style={{ display: "inline", marginRight: 3 }} /> Tablet
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePreviewDevice("desktop")}
                    className={`admin-tab ${activePreviewDevice === "desktop" ? "is-active" : ""}`}
                    style={{ padding: "4px 8px", fontSize: 11 }}
                  >
                    <Monitor size={13} style={{ display: "inline", marginRight: 3 }} /> Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePreviewDevice("square")}
                    className={`admin-tab ${activePreviewDevice === "square" ? "is-active" : ""}`}
                    style={{ padding: "4px 8px", fontSize: 11 }}
                  >
                    1:1 Square
                  </button>
                </div>
              </div>

              {/* Preview Window Box */}
              <div
                style={{
                  background: "#080808",
                  padding: 16,
                  borderRadius: 10,
                  border: "1px solid var(--border)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    position: "relative",
                    overflow: "hidden",
                    borderRadius: 8,
                    border: "1px solid rgba(255,255,255,0.15)",
                    transition: "all 0.3s ease",
                    width:
                      activePreviewDevice === "mobile"
                        ? "170px"
                        : activePreviewDevice === "tablet"
                        ? "220px"
                        : activePreviewDevice === "square"
                        ? "210px"
                        : "310px",
                    aspectRatio:
                      activePreviewDevice === "mobile"
                        ? "9/16"
                        : activePreviewDevice === "tablet"
                        ? "3/4"
                        : activePreviewDevice === "square"
                        ? "1/1"
                        : "16/9",
                  }}
                >
                  <Image
                    src={formData.src}
                    alt={formData.title}
                    fill
                    style={{
                      objectFit: "cover",
                      objectPosition: focalPointStyle,
                    }}
                    sizes="350px"
                  />
                  <div
                    style={{
                      position: "absolute",
                      bottom: 8,
                      left: 8,
                      fontSize: 9,
                      background: "rgba(0,0,0,0.75)",
                      color: "#fff",
                      padding: "2px 6px",
                      borderRadius: 4,
                    }}
                  >
                    {activePreviewDevice.toUpperCase()} CROP
                  </div>
                </div>
                <span style={{ fontSize: 10, color: "var(--muted)", marginTop: 8 }}>
                  Objek tetap terpusat pada titik fokus tanpa merusak resolusi foto asli.
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT: METADATA & SETTINGS */}
          <div style={{ display: "grid", gap: 14 }}>
            <div className="field">
              <label htmlFor="edit-title">Judul Foto</label>
              <input
                id="edit-title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div className="field">
                <label htmlFor="edit-category">Kategori Utama</label>
                <select
                  id="edit-category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as WorkCategory })}
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="edit-aspect">Aspek Rasio Dasar</label>
                <select
                  id="edit-aspect"
                  value={formData.aspectRatio}
                  onChange={(e) => setFormData({ ...formData, aspectRatio: parseFloat(e.target.value) })}
                >
                  <option value={0.56}>9:16 Ultra Portrait (0.56)</option>
                  <option value={0.67}>2:3 Classic Editorial (0.67)</option>
                  <option value={0.75}>3:4 Standard Portrait (0.75)</option>
                  <option value={0.8}>4:5 Modern Feed (0.80)</option>
                  <option value={1.0}>1:1 Square (1.00)</option>
                  <option value={1.33}>4:3 Landscape (1.33)</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="edit-alt">Alt Text / Deskripsi Aksesibilitas</label>
              <textarea
                id="edit-alt"
                rows={2}
                value={formData.alt}
                onChange={(e) => setFormData({ ...formData, alt: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="edit-desc">Deskripsi Konsep / Catatan Editorial</label>
              <textarea
                id="edit-desc"
                rows={2}
                placeholder="Catatan konsep pemotretan, tema makeup, atau koleksi busana..."
                value={formData.description || ""}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            {/* CREDITS SECTION */}
            <div style={{ background: "rgba(255,255,255,0.03)", padding: 14, borderRadius: 8, border: "1px solid var(--border)" }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: "var(--accent)", letterSpacing: "0.1em", textTransform: "uppercase", display: "block", marginBottom: 10 }}>
                Credit Tim Kreatif
              </span>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div className="field">
                  <label htmlFor="credit-p">Fotografer</label>
                  <input
                    id="credit-p"
                    placeholder="@fotografer"
                    value={formData.credit?.photographer || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        credit: { ...formData.credit, photographer: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="credit-p-url">Instagram Fotografer</label>
                  <input
                    id="credit-p-url"
                    placeholder="https://instagram.com/..."
                    value={formData.credit?.photographer_url || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        credit: { ...formData.credit, photographer_url: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="credit-m">MUA</label>
                  <input
                    id="credit-m"
                    placeholder="@mua"
                    value={formData.credit?.mua || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        credit: { ...formData.credit, mua: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="credit-m-url">Instagram MUA</label>
                  <input
                    id="credit-m-url"
                    placeholder="https://instagram.com/..."
                    value={formData.credit?.mua_url || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        credit: { ...formData.credit, mua_url: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="credit-s">Hijab / Hair Stylist</label>
                  <input
                    id="credit-s"
                    placeholder="@stylist"
                    value={formData.credit?.stylist || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        credit: { ...formData.credit, stylist: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="credit-s-url">Instagram Stylist</label>
                  <input
                    id="credit-s-url"
                    placeholder="https://instagram.com/..."
                    value={formData.credit?.stylist_url || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        credit: { ...formData.credit, stylist_url: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
            </div>

            {/* PRESENTATION TOGGLES */}
            <div style={{ display: "flex", gap: 18, flexWrap: "wrap", padding: "8px 0" }}>
              <label style={{ display: "inline-flex", gap: 8, alignItems: "center", fontSize: 13, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={formData.published}
                  onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                />
                Publikasikan ke Galeri
              </label>

              <label style={{ display: "inline-flex", gap: 8, alignItems: "center", fontSize: 13, cursor: "pointer", color: "var(--accent)" }}>
                <input
                  type="checkbox"
                  checked={formData.isFeatured}
                  onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                />
                <Sparkles size={14} /> Foto Unggulan (Featured)
              </label>

              <label style={{ display: "inline-flex", gap: 8, alignItems: "center", fontSize: 13, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={formData.isCover}
                  onChange={(e) => setFormData({ ...formData, isCover: e.target.checked })}
                />
                Cover Series
              </label>
            </div>

            {/* ACTION BUTTONS */}
            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 12 }}>
              <button
                type="button"
                className="admin-button"
                onClick={onClose}
                disabled={busy}
              >
                Batal
              </button>
              <button
                type="button"
                className="button button-accent"
                onClick={() => onSave(formData)}
                disabled={busy}
                style={{ minHeight: 40, padding: "0 22px" }}
              >
                <Save size={15} /> {busy ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
