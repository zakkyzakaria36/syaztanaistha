"use client";

import Image from "next/image";
import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckSquare,
  Crosshair,
  Edit3,
  Eye,
  EyeOff,
  Filter,
  Inbox,
  LogOut,
  Mail,
  Search,
  SlidersHorizontal,
  Sparkles,
  Square,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { PortfolioImage, WorkCategory, Inquiry } from "@/types/portfolio";
import { MultiUploader } from "./MultiUploader";
import { PhotoEditorModal } from "./PhotoEditorModal";

const categories: WorkCategory[] = ["Portrait", "Fashion", "Beauty", "Editorial", "Casual"];

export function AdminDashboard({
  initialPhotos,
  initialInquiries = [],
  adminEmail,
}: {
  initialPhotos: PortfolioImage[];
  initialInquiries?: Inquiry[];
  adminEmail: string;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"photos" | "inquiries">("photos");
  const [photos, setPhotos] = useState<PortfolioImage[]>(initialPhotos);
  const [inquiries, setInquiries] = useState<Inquiry[]>(initialInquiries);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  // Filter & Search & Sort states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [sortBy, setSortBy] = useState<"order" | "newest" | "oldest" | "title">("order");

  // Multi-select state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Modal editor state
  const [editingPhoto, setEditingPhoto] = useState<PortfolioImage | null>(null);

  useEffect(() => {
    setPhotos(initialPhotos);
  }, [initialPhotos]);

  useEffect(() => {
    setInquiries(initialInquiries);
  }, [initialInquiries]);

  const notify = (text: string, type: "success" | "error" = "success") => {
    setMessage(text);
    setMessageType(type);
    setTimeout(() => setMessage(""), 6000);
  };

  const client = () => {
    const supabase = createClient();
    if (!supabase) throw new Error("Konfigurasi Supabase belum tersedia.");
    return supabase;
  };

  // Filter & Sort photos
  const filteredAndSortedPhotos = useMemo(() => {
    let result = [...photos];

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.alt.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.credit?.photographer?.toLowerCase().includes(q) ||
          p.credit?.mua?.toLowerCase().includes(q)
      );
    }

    // Category filter
    if (selectedCategory !== "All") {
      result = result.filter((p) => p.category === selectedCategory);
    }

    // Sorting
    if (sortBy === "newest") {
      result.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    } else if (sortBy === "oldest") {
      result.sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());
    } else if (sortBy === "title") {
      result.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      // Custom sort_order
      result.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    }

    return result;
  }, [photos, searchQuery, selectedCategory, sortBy]);

  // Multi-select toggles
  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function selectAll() {
    if (selectedIds.size === filteredAndSortedPhotos.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredAndSortedPhotos.map((p) => p.id)));
    }
  }

  // Bulk Actions
  async function handleBulkPublish(published: boolean) {
    if (selectedIds.size === 0) return;
    setBusy(true);
    try {
      const supabase = client();
      const ids = Array.from(selectedIds);
      const { error } = await supabase.from("photos").update({ published }).in("id", ids);
      if (error) throw error;
      setPhotos((prev) => prev.map((p) => (selectedIds.has(p.id) ? { ...p, published } : p)));
      notify(`${ids.length} foto berhasil ${published ? "dipublikasikan" : "diubah ke draft"}.`);
      setSelectedIds(new Set());
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal memproses perubahan massal.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function handleBulkCategory(cat: WorkCategory) {
    if (selectedIds.size === 0) return;
    setBusy(true);
    try {
      const supabase = client();
      const ids = Array.from(selectedIds);
      const { error } = await supabase.from("photos").update({ category: cat }).in("id", ids);
      if (error) throw error;
      setPhotos((prev) => prev.map((p) => (selectedIds.has(p.id) ? { ...p, category: cat } : p)));
      notify(`Kategori ${ids.length} foto berhasil diubah ke ${cat}.`);
      setSelectedIds(new Set());
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal mengubah kategori massal.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function handleBulkDelete() {
    if (selectedIds.size === 0) return;
    const count = selectedIds.size;
    if (
      !window.confirm(
        `PERINGATAN: Hapus ${count} foto terpilih dari galeri dan Supabase Storage? Tindakan ini tidak dapat dibatalkan.`
      )
    )
      return;

    setBusy(true);
    try {
      const supabase = client();
      const ids = Array.from(selectedIds);
      const targetPhotos = photos.filter((p) => selectedIds.has(p.id));
      const storagePaths = targetPhotos.map((p) => p.storagePath).filter(Boolean) as string[];

      // Delete from DB
      const { error: dbError } = await supabase.from("photos").delete().in("id", ids);
      if (dbError) throw dbError;

      // Delete from Storage
      if (storagePaths.length > 0) {
        await supabase.storage.from("portfolio").remove(storagePaths);
      }

      setPhotos((prev) => prev.filter((p) => !selectedIds.has(p.id)));
      setSelectedIds(new Set());
      notify(`${count} foto dan file Storage terkait berhasil dihapus bersih.`);
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal menghapus foto massal.", "error");
    } finally {
      setBusy(false);
    }
  }

  // Single Save from Modal
  async function handleSavePhoto(updated: PortfolioImage) {
    setBusy(true);
    try {
      const supabase = client();
      const { error } = await supabase
        .from("photos")
        .update({
          title: updated.title.trim(),
          category: updated.category,
          alt_text: updated.alt.trim(),
          description: updated.description || "",
          credit: updated.credit || {},
          published: updated.published,
          aspect_ratio: updated.aspectRatio,
          focal_point: updated.focalPoint || { x: 50, y: 35 },
          is_featured: Boolean(updated.isFeatured),
          is_cover: Boolean(updated.isCover),
        })
        .eq("id", updated.id);

      if (error) throw error;

      setPhotos((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setEditingPhoto(null);
      notify(`Perubahan “${updated.title}” berhasil disimpan.`);
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal menyimpan perubahan.", "error");
    } finally {
      setBusy(false);
    }
  }

  // Delete Single Photo
  async function handleDeleteSingle(photo: PortfolioImage) {
    if (!window.confirm(`Hapus “${photo.title}” dan file Storage terkait secara permanen?`)) return;
    setBusy(true);
    try {
      const supabase = client();
      const { error: dbError } = await supabase.from("photos").delete().eq("id", photo.id);
      if (dbError) throw dbError;
      if (photo.storagePath) {
        await supabase.storage.from("portfolio").remove([photo.storagePath]);
      }
      setPhotos((prev) => prev.filter((p) => p.id !== photo.id));
      notify(`Foto “${photo.title}” berhasil dihapus.`);
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal menghapus foto.", "error");
    } finally {
      setBusy(false);
    }
  }

  // Reorder
  async function movePhoto(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= filteredAndSortedPhotos.length) return;

    const list = [...filteredAndSortedPhotos];
    const currentItem = list[index];
    const targetItem = list[target];

    // Swap order
    const firstOrder = targetItem.sortOrder ?? target;
    const secondOrder = currentItem.sortOrder ?? index;

    setBusy(true);
    try {
      const supabase = client();
      await Promise.all([
        supabase.from("photos").update({ sort_order: firstOrder }).eq("id", currentItem.id),
        supabase.from("photos").update({ sort_order: secondOrder }).eq("id", targetItem.id),
      ]);
      setPhotos((prev) =>
        prev.map((p) => {
          if (p.id === currentItem.id) return { ...p, sortOrder: firstOrder };
          if (p.id === targetItem.id) return { ...p, sortOrder: secondOrder };
          return p;
        })
      );
      notify("Urutan berhasil diperbarui.");
      router.refresh();
    } catch (err) {
      notify("Gagal memperbarui urutan.", "error");
    } finally {
      setBusy(false);
    }
  }

  // Inquiries status update
  async function updateInquiryStatus(id: string, status: "new" | "contacted" | "completed") {
    try {
      const supabase = client();
      const { error } = await supabase.from("inquiries").update({ status }).eq("id", id);
      if (error) throw error;
      setInquiries((prev) => prev.map((inq) => (inq.id === id ? { ...inq, status } : inq)));
      notify("Status booking diperbarui.");
    } catch (err) {
      notify("Gagal memperbarui status.", "error");
    }
  }

  async function deleteInquiry(id: string) {
    if (!window.confirm("Hapus permintaan booking ini?")) return;
    try {
      const supabase = client();
      const { error } = await supabase.from("inquiries").delete().eq("id", id);
      if (error) throw error;
      setInquiries((prev) => prev.filter((inq) => inq.id !== id));
      notify("Pesan booking dihapus.");
    } catch (err) {
      notify("Gagal menghapus pesan.", "error");
    }
  }

  async function signOut() {
    const supabase = createClient();
    await supabase?.auth.signOut();
    window.location.href = "/admin/login";
  }

  return (
    <>
      {/* ADMIN TOPBAR */}
      <div className="admin-topbar">
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <a href="/" className="admin-brand">
            SYAZTA<span>.</span> <small style={{ fontSize: 11, color: "var(--accent)" }}>STUDIO ADMIN</small>
          </a>
          <a
            href="/admin/preview"
            className="button button-accent"
            style={{ minHeight: 32, padding: "0 14px", fontSize: 11 }}
          >
            <SlidersHorizontal size={13} /> Interactive Device Preview
          </a>
        </div>

        <div className="admin-top-actions">
          <span>{adminEmail}</span>
          <a href="/" target="_blank" rel="noreferrer" style={{ color: "var(--text)" }}>
            Lihat Website ↗
          </a>
          <button type="button" onClick={signOut}>
            <LogOut size={14} /> Keluar
          </button>
        </div>
      </div>

      <main className="admin-main">
        {/* HEADER & TABS */}
        <div className="admin-header">
          <div>
            <p className="eyebrow">PORTFOLIO WORKSPACE</p>
            <h1>Photo Management Studio</h1>
            <p style={{ color: "var(--muted)", margin: "8px 0 0", fontSize: 14 }}>
              Upload foto massal, atur titik fokus wajah (focal point), dan kelola pesan booking model.
            </p>
          </div>

          <div className="admin-tabs">
            <button
              type="button"
              className={`admin-tab ${activeTab === "photos" ? "is-active" : ""}`}
              onClick={() => setActiveTab("photos")}
            >
              Foto Galeri ({photos.length})
            </button>
            <button
              type="button"
              className={`admin-tab ${activeTab === "inquiries" ? "is-active" : ""}`}
              onClick={() => setActiveTab("inquiries")}
            >
              <Inbox size={14} style={{ display: "inline", marginRight: 4 }} />
              Permintaan Booking ({inquiries.length})
            </button>
          </div>
        </div>

        {/* NOTIFICATION MESSAGE */}
        {message && (
          <div className={`admin-message ${messageType}`} role="status">
            {message}
          </div>
        )}

        {/* TAB 1: PHOTOS */}
        {activeTab === "photos" && (
          <>
            {/* MULTI-UPLOADER WORKSPACE */}
            <MultiUploader
              onUploadSuccess={() => router.refresh()}
              notify={notify}
            />

            {/* GALLERY ORGANIZATION TOOLBAR */}
            <div
              style={{
                background: "#141414",
                border: "1px solid var(--border)",
                borderRadius: 12,
                padding: "16px 20px",
                marginBottom: 20,
                display: "flex",
                flexDirection: "column",
                gap: 14,
              }}
            >
              {/* Row 1: Search, Filter Category, Sort */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                {/* Search */}
                <div style={{ position: "relative", minWidth: 260, flex: "1 1 260px" }}>
                  <Search
                    size={14}
                    style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--muted)" }}
                  />
                  <input
                    type="text"
                    placeholder="Cari foto berdasarkan judul, MUA, fotografer..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{
                      width: "100%",
                      background: "#1e1e1e",
                      border: "1px solid var(--border)",
                      borderRadius: 8,
                      padding: "8px 12px 8px 34px",
                      fontSize: 12,
                      color: "#fff",
                      outline: "none",
                    }}
                  />
                </div>

                {/* Categories */}
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("All")}
                    className={`filter-pill ${selectedCategory === "All" ? "is-active" : ""}`}
                    style={{ minHeight: 32, padding: "0 12px", fontSize: 11 }}
                  >
                    Semua ({photos.length})
                  </button>
                  {categories.map((cat) => {
                    const count = photos.filter((p) => p.category === cat).length;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`filter-pill ${selectedCategory === cat ? "is-active" : ""}`}
                        style={{ minHeight: 32, padding: "0 12px", fontSize: 11 }}
                      >
                        {cat} ({count})
                      </button>
                    );
                  })}
                </div>

                {/* Sort */}
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 11, color: "var(--muted)", textTransform: "uppercase" }}>Urutkan:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    style={{
                      background: "#1e1e1e",
                      color: "#fff",
                      border: "1px solid var(--border)",
                      borderRadius: 6,
                      padding: "6px 10px",
                      fontSize: 12,
                    }}
                  >
                    <option value="order">Urutan Khusus (Default)</option>
                    <option value="newest">Terbaru Diunggah</option>
                    <option value="oldest">Terlama</option>
                    <option value="title">Judul (A-Z)</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Multi-select & Bulk Operations Bar */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderTop: "1px solid var(--border)",
                  paddingTop: 12,
                  flexWrap: "wrap",
                  gap: 12,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <button
                    type="button"
                    onClick={selectAll}
                    className="admin-button"
                    style={{ minHeight: 32, padding: "0 12px", fontSize: 11 }}
                  >
                    {selectedIds.size === filteredAndSortedPhotos.length && filteredAndSortedPhotos.length > 0 ? (
                      <>
                        <CheckSquare size={14} color="var(--accent)" /> Batal Pilih Semua
                      </>
                    ) : (
                      <>
                        <Square size={14} /> Pilih Semua ({filteredAndSortedPhotos.length})
                      </>
                    )}
                  </button>
                  {selectedIds.size > 0 && (
                    <span style={{ fontSize: 12, color: "var(--accent)", fontWeight: 600 }}>
                      {selectedIds.size} foto dipilih
                    </span>
                  )}
                </div>

                {/* Bulk Actions */}
                {selectedIds.size > 0 && (
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 11, color: "var(--muted)" }}>Aksi Massal:</span>

                    <select
                      onChange={(e) => {
                        if (e.target.value) {
                          handleBulkCategory(e.target.value as WorkCategory);
                          e.target.value = "";
                        }
                      }}
                      style={{
                        background: "#222",
                        color: "#fff",
                        border: "1px solid var(--border)",
                        borderRadius: 6,
                        padding: "4px 8px",
                        fontSize: 11,
                      }}
                    >
                      <option value="">Ubah Kategori...</option>
                      {categories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      className="admin-button"
                      onClick={() => handleBulkPublish(true)}
                      style={{ minHeight: 30, padding: "0 10px", fontSize: 11 }}
                      title="Publikasikan semua yang dipilih"
                    >
                      <Eye size={12} /> Publikasikan
                    </button>

                    <button
                      type="button"
                      className="admin-button"
                      onClick={() => handleBulkPublish(false)}
                      style={{ minHeight: 30, padding: "0 10px", fontSize: 11 }}
                      title="Ubah semua yang dipilih ke Draft"
                    >
                      <EyeOff size={12} /> Set Draft
                    </button>

                    <button
                      type="button"
                      className="admin-button danger"
                      onClick={handleBulkDelete}
                      style={{ minHeight: 30, padding: "0 10px", fontSize: 11 }}
                    >
                      <Trash2 size={12} /> Hapus ({selectedIds.size})
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* PHOTOS GRID */}
            <section aria-label="Daftar foto portfolio">
              {!filteredAndSortedPhotos.length ? (
                <div className="admin-panel" style={{ textAlign: "center", padding: "60px 20px" }}>
                  <p style={{ color: "var(--muted)", margin: 0, fontSize: 14 }}>
                    Tidak ada foto yang cocok dengan pencarian atau filter yang dipilih.
                  </p>
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
                  {filteredAndSortedPhotos.map((photo, index) => {
                    const isSelected = selectedIds.has(photo.id);
                    const focalX = photo.focalPoint?.x ?? 50;
                    const focalY = photo.focalPoint?.y ?? 35;

                    return (
                      <div
                        key={photo.id}
                        style={{
                          background: "#141414",
                          border: `1px solid ${isSelected ? "var(--accent)" : "var(--border)"}`,
                          borderRadius: 10,
                          overflow: "hidden",
                          display: "flex",
                          flexDirection: "column",
                          transition: "border-color 0.2s ease",
                        }}
                      >
                        {/* Image Preview with Focal Point Overlay */}
                        <div
                          style={{
                            position: "relative",
                            aspectRatio: photo.aspectRatio || 0.67,
                            maxHeight: 220,
                            background: "#0c0c0c",
                          }}
                        >
                          <Image
                            src={photo.src}
                            alt={photo.alt || photo.title}
                            fill
                            style={{
                              objectFit: "cover",
                              objectPosition: `${focalX}% ${focalY}%`,
                            }}
                            sizes="280px"
                          />

                          {/* Selection Checkbox */}
                          <div
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSelect(photo.id);
                            }}
                            style={{
                              position: "absolute",
                              top: 8,
                              left: 8,
                              cursor: "pointer",
                              background: "rgba(0,0,0,0.7)",
                              borderRadius: 4,
                              padding: 4,
                              display: "grid",
                              placeItems: "center",
                              zIndex: 5,
                            }}
                          >
                            {isSelected ? (
                              <CheckSquare size={18} color="var(--accent)" />
                            ) : (
                              <Square size={18} color="#fff" />
                            )}
                          </div>

                          {/* Status Badges */}
                          <div
                            style={{
                              position: "absolute",
                              top: 8,
                              right: 8,
                              display: "flex",
                              gap: 4,
                              zIndex: 5,
                            }}
                          >
                            {photo.isFeatured && (
                              <span
                                style={{
                                  background: "rgba(255,143,184,0.9)",
                                  color: "#000",
                                  fontSize: 9,
                                  fontWeight: 700,
                                  padding: "2px 6px",
                                  borderRadius: 4,
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 2,
                                }}
                              >
                                <Sparkles size={10} /> FEATURED
                              </span>
                            )}
                            <span
                              style={{
                                background: photo.published ? "rgba(16,185,129,0.85)" : "rgba(100,100,100,0.85)",
                                color: "#fff",
                                fontSize: 9,
                                fontWeight: 700,
                                padding: "2px 6px",
                                borderRadius: 4,
                              }}
                            >
                              {photo.published ? "PUBLISHED" : "DRAFT"}
                            </span>
                          </div>

                          {/* Focal Point Indicator */}
                          <div
                            style={{
                              position: "absolute",
                              bottom: 8,
                              left: 8,
                              background: "rgba(0,0,0,0.7)",
                              color: "var(--accent)",
                              fontSize: 9,
                              padding: "2px 6px",
                              borderRadius: 4,
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                            }}
                          >
                            <Crosshair size={10} /> {focalX}% {focalY}%
                          </div>
                        </div>

                        {/* Card Content */}
                        <div style={{ padding: 14, flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                          <div>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
                              <h4 style={{ fontSize: 14, fontWeight: 700, color: "#fff", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {photo.title}
                              </h4>
                              <span style={{ fontSize: 10, color: "var(--accent)", border: "1px solid rgba(255,143,184,0.3)", padding: "1px 6px", borderRadius: 4 }}>
                                {photo.category}
                              </span>
                            </div>

                            <p style={{ fontSize: 11, color: "var(--muted)", margin: "0 0 10px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {photo.credit?.photographer ? `Photo: ${photo.credit.photographer}` : "Belum ada credit fotografer"}
                            </p>
                          </div>

                          {/* Action Buttons */}
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--border)", paddingTop: 10 }}>
                            <button
                              type="button"
                              className="button button-accent"
                              style={{ minHeight: 30, padding: "0 12px", fontSize: 11 }}
                              onClick={() => setEditingPhoto(photo)}
                            >
                              <Edit3 size={12} /> Edit & Presentation
                            </button>

                            <div style={{ display: "flex", gap: 4 }}>
                              <button
                                type="button"
                                className="admin-button secondary"
                                disabled={busy || index === 0}
                                onClick={() => movePhoto(index, -1)}
                                style={{ minHeight: 30, padding: "0 6px" }}
                                title="Geser ke atas"
                              >
                                <ArrowUp size={12} />
                              </button>
                              <button
                                type="button"
                                className="admin-button secondary"
                                disabled={busy || index === filteredAndSortedPhotos.length - 1}
                                onClick={() => movePhoto(index, 1)}
                                style={{ minHeight: 30, padding: "0 6px" }}
                                title="Geser ke bawah"
                              >
                                <ArrowDown size={12} />
                              </button>
                              <button
                                type="button"
                                className="admin-button danger"
                                disabled={busy}
                                onClick={() => handleDeleteSingle(photo)}
                                style={{ minHeight: 30, padding: "0 6px" }}
                                title="Hapus foto"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}

        {/* TAB 2: INQUIRIES */}
        {activeTab === "inquiries" && (
          <section>
            {!inquiries.length ? (
              <div className="admin-panel" style={{ textAlign: "center", padding: "50px 20px" }}>
                <Mail size={36} style={{ color: "var(--muted)", margin: "0 auto 14px" }} />
                <h3 style={{ color: "#fff", fontSize: 18, margin: "0 0 6px" }}>Belum Ada Pesan Masuk</h3>
                <p style={{ color: "var(--muted)", fontSize: 13, margin: 0 }}>
                  Semua formulir booking yang dikirim pengunjung website akan muncul di sini.
                </p>
              </div>
            ) : (
              inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="admin-panel"
                  style={{
                    borderLeft: `4px solid ${
                      inq.status === "new"
                        ? "var(--accent)"
                        : inq.status === "contacted"
                        ? "#f59e0b"
                        : "#10b981"
                    }`,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                    <div>
                      <h3 style={{ color: "#fff", fontSize: 18, margin: "0 0 4px" }}>{inq.name}</h3>
                      <p style={{ color: "var(--accent)", fontSize: 13, margin: 0 }}>
                        {inq.contact} {inq.brand ? `· ${inq.brand}` : ""}
                      </p>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <select
                        value={inq.status}
                        onChange={(e) =>
                          inq.id && updateInquiryStatus(inq.id, e.target.value as any)
                        }
                        style={{
                          background: "#1e1e1e",
                          color: "#fff",
                          border: "1px solid var(--border)",
                          borderRadius: 6,
                          padding: "6px 10px",
                          fontSize: 12,
                        }}
                      >
                        <option value="new">Status: Baru</option>
                        <option value="contacted">Status: Dihubungi</option>
                        <option value="completed">Status: Selesai</option>
                      </select>
                      {inq.id && (
                        <button
                          type="button"
                          className="admin-button danger"
                          onClick={() => inq.id && deleteInquiry(inq.id)}
                          style={{ minHeight: 32, padding: "0 10px" }}
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: 16, fontSize: 12, color: "var(--muted)", marginBottom: 14 }}>
                    <span>
                      <strong style={{ color: "#ddd" }}>Layanan:</strong> {inq.project_type}
                    </span>
                    {inq.estimated_date && (
                      <span>
                        <strong style={{ color: "#ddd" }}>Jadwal & Lokasi:</strong> {inq.estimated_date}
                      </span>
                    )}
                  </div>

                  <div
                    style={{
                      background: "#1c1c1c",
                      padding: 14,
                      borderRadius: 8,
                      fontSize: 13,
                      lineHeight: 1.6,
                      color: "#e5e5e5",
                    }}
                  >
                    {inq.message}
                  </div>
                </div>
              ))
            )}
          </section>
        )}
      </main>

      {/* PHOTO EDITOR & PRESENTATION MODAL */}
      {editingPhoto && (
        <PhotoEditorModal
          photo={editingPhoto}
          onClose={() => setEditingPhoto(null)}
          onSave={handleSavePhoto}
          busy={busy}
        />
      )}
    </>
  );
}
