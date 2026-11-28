"use client";

import Image from "next/image";
import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckSquare,
  CloudDownload,
  Crosshair,
  Edit3,
  Eye,
  EyeOff,
  Filter,
  Inbox,
  LogOut,
  Mail,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Square,
  Trash2,
  User,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { siteContent as defaultSiteContent } from "@/content";
import type {
  PortfolioImage,
  WorkCategory,
  Inquiry,
  SiteContent,
  ServiceItem,
  ProcessStep,
  FaqItem,
} from "@/types/portfolio";
import { MultiUploader } from "./MultiUploader";
import { PhotoEditorModal } from "./PhotoEditorModal";

const categories: WorkCategory[] = ["Portrait", "Fashion", "Beauty", "Editorial", "Casual"];

export function AdminDashboard({
  initialPhotos,
  initialInquiries = [],
  initialSettings = null,
  adminEmail,
}: {
  initialPhotos: PortfolioImage[];
  initialInquiries?: Inquiry[];
  initialSettings?: SiteContent | null;
  adminEmail: string;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"photos" | "settings" | "inquiries">("photos");
  const [photos, setPhotos] = useState<PortfolioImage[]>(initialPhotos);
  const [inquiries, setInquiries] = useState<Inquiry[]>(initialInquiries);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  // Dynamic Site Settings state
  const [settings, setSettings] = useState<SiteContent>(initialSettings || defaultSiteContent);
  const [settingsSaving, setSettingsSaving] = useState(false);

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

  useEffect(() => {
    if (initialSettings) setSettings(initialSettings);
  }, [initialSettings]);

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

    if (selectedCategory !== "All") {
      result = result.filter((p) => p.category === selectedCategory);
    }

    if (sortBy === "newest") {
      result.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    } else if (sortBy === "oldest") {
      result.sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());
    } else if (sortBy === "title") {
      result.sort((a, b) => a.title.localeCompare(b.title));
    } else {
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

  // Import local photos to Supabase
  async function handleImportLocalPhotos() {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/photos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "import_local" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyinkronkan foto.");
      notify(data.message || "Foto lokal berhasil disinkronkan ke Supabase database!");
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal impor foto.", "error");
    } finally {
      setBusy(false);
    }
  }

  // Bulk Actions
  async function handleBulkPublish(published: boolean) {
    if (selectedIds.size === 0) return;
    setBusy(true);
    try {
      const supabase = client();
      const ids = Array.from(selectedIds);
      // Update in state
      setPhotos((prev) => prev.map((p) => (selectedIds.has(p.id) ? { ...p, published } : p)));

      // Filter only UUIDs for DB update
      const uuidIds = ids.filter((id) =>
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
      );
      if (uuidIds.length > 0) {
        await supabase.from("photos").update({ published }).in("id", uuidIds);
      }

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
      setPhotos((prev) => prev.map((p) => (selectedIds.has(p.id) ? { ...p, category: cat } : p)));

      const uuidIds = ids.filter((id) =>
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
      );
      if (uuidIds.length > 0) {
        await supabase.from("photos").update({ category: cat }).in("id", uuidIds);
      }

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
      const ids = Array.from(selectedIds);
      for (const id of ids) {
        const target = photos.find((p) => p.id === id);
        await fetch("/api/admin/photos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "delete",
            id,
            storagePath: target?.storagePath,
          }),
        });
      }

      setPhotos((prev) => prev.filter((p) => !selectedIds.has(p.id)));
      setSelectedIds(new Set());
      notify(`${count} foto berhasil dihapus bersih.`);
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal menghapus foto massal.", "error");
    } finally {
      setBusy(false);
    }
  }

  // Single Save from Modal via Server API (Safe for both UUIDs and local photos)
  async function handleSavePhoto(updated: PortfolioImage) {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/photos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "upsert", photo: updated }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan perubahan.");

      const finalUpdated = data.newId ? { ...updated, id: data.newId } : updated;
      setPhotos((prev) => prev.map((p) => (p.id === updated.id ? finalUpdated : p)));
      setEditingPhoto(null);
      notify(`Perubahan “${updated.title}” berhasil disimpan.`);
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal menyimpan perubahan.", "error");
    } finally {
      setBusy(false);
    }
  }

  // Delete Single Photo via Server API
  async function handleDeleteSingle(photo: PortfolioImage) {
    if (!window.confirm(`Hapus “${photo.title}” secara permanen?`)) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/photos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete",
          id: photo.id,
          storagePath: photo.storagePath,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menghapus foto.");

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

    const firstOrder = targetItem.sortOrder ?? target;
    const secondOrder = currentItem.sortOrder ?? index;

    setBusy(true);
    try {
      setPhotos((prev) =>
        prev.map((p) => {
          if (p.id === currentItem.id) return { ...p, sortOrder: firstOrder };
          if (p.id === targetItem.id) return { ...p, sortOrder: secondOrder };
          return p;
        })
      );

      const supabase = client();
      const isCurrentUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(currentItem.id);
      const isTargetUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(targetItem.id);

      if (isCurrentUuid) {
        await supabase.from("photos").update({ sort_order: firstOrder }).eq("id", currentItem.id);
      }
      if (isTargetUuid) {
        await supabase.from("photos").update({ sort_order: secondOrder }).eq("id", targetItem.id);
      }

      notify("Urutan berhasil diperbarui.");
    } catch {
      notify("Gagal memperbarui urutan di server.", "error");
    } finally {
      setBusy(false);
    }
  }

  // Save Site Settings
  async function saveSiteSettings() {
    setSettingsSaving(true);
    try {
      // Merge dengan defaultSiteContent untuk field yang belum diisi form
      // Gunakan nullish coalescing agar nilai kosong yang valid (string kosong) tetap tersimpan
      const completeSettings: SiteContent = {
        // Field identitas — ambil dari state, fallback ke default hanya jika undefined
        name: settings.name ?? defaultSiteContent.name,
        stageName: settings.stageName ?? defaultSiteContent.stageName,
        role: settings.role ?? defaultSiteContent.role,
        label: settings.label ?? defaultSiteContent.label,
        greeting: settings.greeting ?? defaultSiteContent.greeting,
        tagline: settings.tagline ?? defaultSiteContent.tagline,
        intro: settings.intro ?? defaultSiteContent.intro,
        aboutTitle: settings.aboutTitle ?? defaultSiteContent.aboutTitle,
        aboutBio: Array.isArray(settings.aboutBio) && settings.aboutBio.length > 0
          ? settings.aboutBio
          : defaultSiteContent.aboutBio,
        stats: {
          height: settings.stats?.height ?? defaultSiteContent.stats.height,
          location: settings.stats?.location ?? defaultSiteContent.stats.location,
          availability: settings.stats?.availability ?? defaultSiteContent.stats.availability,
        },
        contact: {
          whatsappNumber: settings.contact?.whatsappNumber ?? defaultSiteContent.contact.whatsappNumber,
          whatsappMessage: settings.contact?.whatsappMessage ?? defaultSiteContent.contact.whatsappMessage,
          email: settings.contact?.email ?? defaultSiteContent.contact.email,
          instagramHandle: settings.contact?.instagramHandle ?? defaultSiteContent.contact.instagramHandle,
          tiktokHandle: settings.contact?.tiktokHandle ?? defaultSiteContent.contact.tiktokHandle,
          compCardPath: settings.contact?.compCardPath ?? defaultSiteContent.contact.compCardPath,
        },
        // Field array — pertahankan nilai dari state, fallback ke default jika kosong/undefined
        marqueeKeywords: Array.isArray(settings.marqueeKeywords) && settings.marqueeKeywords.length > 0
          ? settings.marqueeKeywords
          : defaultSiteContent.marqueeKeywords,
        categories: Array.isArray(settings.categories) && settings.categories.length > 0
          ? settings.categories
          : defaultSiteContent.categories,
        services: Array.isArray(settings.services) && settings.services.length > 0
          ? settings.services
          : defaultSiteContent.services,
        processSteps: Array.isArray(settings.processSteps) && settings.processSteps.length > 0
          ? settings.processSteps
          : defaultSiteContent.processSteps,
        faqs: Array.isArray(settings.faqs)
          ? settings.faqs
          : defaultSiteContent.faqs,
        footerNote: settings.footerNote ?? defaultSiteContent.footerNote,
      };

      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: completeSettings }),
      });

      let data: { error?: string; message?: string } = {};
      try {
        data = await res.json();
      } catch {
        // response bukan JSON
      }

      if (!res.ok) {
        throw new Error(data.error || `Server error ${res.status}`);
      }

      notify(data.message || "Pengaturan profil & konten website berhasil disimpan!");
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal menyimpan pengaturan.", "error");
    } finally {
      setSettingsSaving(false);
    }
  }

  // Inquiries handlers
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
            {settings.name}<span>.</span> <small style={{ fontSize: 11, color: "var(--accent)" }}>STUDIO ADMIN</small>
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
            <h1>Studio Pengontrol Lengkap</h1>
            <p style={{ color: "var(--muted)", margin: "8px 0 0", fontSize: 14 }}>
              Kelola galeri foto, ubah identitas & rules modeling klien, serta tinjau pesan booking brand.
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
              className={`admin-tab ${activeTab === "settings" ? "is-active" : ""}`}
              onClick={() => setActiveTab("settings")}
            >
              <Settings size={14} style={{ display: "inline", marginRight: 4 }} />
              Konten & Profil Model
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
            <MultiUploader
              onUploadSuccess={() => router.refresh()}
              notify={notify}
            />

            {/* GALLERY TOOLBAR */}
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
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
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

                  <button
                    type="button"
                    className="admin-button"
                    style={{ minHeight: 32, padding: "0 10px", fontSize: 11 }}
                    onClick={handleImportLocalPhotos}
                    disabled={busy}
                    title="Sinkronkan semua foto lokal ke Supabase agar bisa diedit online"
                  >
                    <CloudDownload size={13} /> Sinkron ke Cloud
                  </button>
                </div>
              </div>

              {/* Bulk Operations Bar */}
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
                    >
                      <Eye size={12} /> Publikasikan
                    </button>

                    <button
                      type="button"
                      className="admin-button"
                      onClick={() => handleBulkPublish(false)}
                      style={{ minHeight: 30, padding: "0 10px", fontSize: 11 }}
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

                          <div style={{ position: "absolute", top: 8, right: 8, display: "flex", gap: 4, zIndex: 5 }}>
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

        {/* TAB 2: SETTINGS (KONTEN, NAMA, RULES, BIO, LAYANAN, FAQ) */}
        {activeTab === "settings" && (
          <section style={{ display: "grid", gap: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <h2 style={{ fontSize: 20, color: "#fff", margin: 0 }}>Pengaturan Profil, Nama & Rules Model</h2>
                <p style={{ fontSize: 13, color: "var(--muted)", margin: "4px 0 0" }}>
                  Klien dapat mengubah identitas, biografi, aturan kerja sama, kontak WhatsApp, dan daftar layanan secara mandiri.
                </p>
              </div>
              <button
                type="button"
                className="button button-accent"
                onClick={saveSiteSettings}
                disabled={settingsSaving}
                style={{ minHeight: 40, padding: "0 22px" }}
              >
                <Save size={15} /> {settingsSaving ? "Menyimpan..." : "Simpan Semua Pengaturan"}
              </button>
            </div>

            {/* 1. IDENTITAS UTAMA & HERO */}
            <div className="admin-panel">
              <h3 style={{ fontSize: 16, color: "var(--accent)", margin: "0 0 16px" }}>1. Identitas Personal & Hero Cover</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div className="field">
                  <label htmlFor="set-name">Nama Utama</label>
                  <input
                    id="set-name"
                    value={settings.name}
                    onChange={(e) => setSettings({ ...settings, name: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="set-stagename">Nama Panggung / Alias</label>
                  <input
                    id="set-stagename"
                    value={settings.stageName}
                    onChange={(e) => setSettings({ ...settings, stageName: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="set-greeting">Sapaan Hero</label>
                  <input
                    id="set-greeting"
                    value={settings.greeting}
                    onChange={(e) => setSettings({ ...settings, greeting: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="set-role">Profesi / Headline Kecil</label>
                  <input
                    id="set-role"
                    value={settings.role}
                    onChange={(e) => setSettings({ ...settings, role: e.target.value })}
                  />
                </div>
                <div className="field full">
                  <label htmlFor="set-tagline">Tagline Utama</label>
                  <input
                    id="set-tagline"
                    value={settings.tagline}
                    onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                  />
                </div>
                <div className="field full">
                  <label htmlFor="set-intro">Intro Singkat Hero</label>
                  <textarea
                    id="set-intro"
                    rows={2}
                    value={settings.intro}
                    onChange={(e) => setSettings({ ...settings, intro: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* 2. SPESIFIKASI & RULES KERJA SAMA */}
            <div className="admin-panel">
              <h3 style={{ fontSize: 16, color: "var(--accent)", margin: "0 0 16px" }}>2. Spesifikasi Fisik & Rules Kerja Sama</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
                <div className="field">
                  <label htmlFor="set-height">Tinggi Badan</label>
                  <input
                    id="set-height"
                    placeholder="Contoh: 165 cm"
                    value={settings.stats.height || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        stats: { ...settings.stats, height: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="set-location">Domisili / Wilayah</label>
                  <input
                    id="set-location"
                    placeholder="Contoh: Jawa Tengah (Siap Luar Kota)"
                    value={settings.stats.location || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        stats: { ...settings.stats, location: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="set-avail">Status Ketersediaan</label>
                  <input
                    id="set-avail"
                    placeholder="Contoh: Available for Collaboration"
                    value={settings.stats.availability || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        stats: { ...settings.stats, availability: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
            </div>

            {/* 3. BIO LENGKAP MODEL */}
            <div className="admin-panel">
              <h3 style={{ fontSize: 16, color: "var(--accent)", margin: "0 0 16px" }}>3. Narasi Bio Lengkap (Section About)</h3>
              <div style={{ display: "grid", gap: 14 }}>
                <div className="field">
                  <label htmlFor="about-title">Judul Bagian About</label>
                  <input
                    id="about-title"
                    placeholder="Contoh: HI, SAYA SYAZTA."
                    value={settings.aboutTitle || ""}
                    onChange={(e) => setSettings({ ...settings, aboutTitle: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="bio-1">Paragraf 1: Perkenalan & Pengalaman</label>
                  <textarea
                    id="bio-1"
                    rows={3}
                    value={settings.aboutBio[0] || ""}
                    onChange={(e) => {
                      const newBio = [...settings.aboutBio];
                      newBio[0] = e.target.value;
                      setSettings({ ...settings, aboutBio: newBio });
                    }}
                  />
                </div>
                <div className="field">
                  <label htmlFor="bio-2">Paragraf 2: Eksplorasi Visual & Mood Busana</label>
                  <textarea
                    id="bio-2"
                    rows={3}
                    value={settings.aboutBio[1] || ""}
                    onChange={(e) => {
                      const newBio = [...settings.aboutBio];
                      newBio[1] = e.target.value;
                      setSettings({ ...settings, aboutBio: newBio });
                    }}
                  />
                </div>
                <div className="field">
                  <label htmlFor="bio-3">Paragraf 3: Karakter Profesionalisme & Kolaborasi</label>
                  <textarea
                    id="bio-3"
                    rows={3}
                    value={settings.aboutBio[2] || ""}
                    onChange={(e) => {
                      const newBio = [...settings.aboutBio];
                      newBio[2] = e.target.value;
                      setSettings({ ...settings, aboutBio: newBio });
                    }}
                  />
                </div>
              </div>
            </div>

            {/* 4. KONTAK & MEDIA SOSIAL */}
            <div className="admin-panel">
              <h3 style={{ fontSize: 16, color: "var(--accent)", margin: "0 0 16px" }}>4. Kontak & Media Sosial</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div className="field">
                  <label htmlFor="set-wa">Nomor WhatsApp (dengan kode negara tanpa +)</label>
                  <input
                    id="set-wa"
                    placeholder="Contoh: 6287847628580"
                    value={settings.contact.whatsappNumber}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        contact: { ...settings.contact, whatsappNumber: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="set-email">Alamat Email</label>
                  <input
                    id="set-email"
                    type="email"
                    value={settings.contact.email}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        contact: { ...settings.contact, email: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="set-ig">Username Instagram (tanpa @)</label>
                  <input
                    id="set-ig"
                    value={settings.contact.instagramHandle}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        contact: { ...settings.contact, instagramHandle: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="set-tiktok">Username TikTok (tanpa @)</label>
                  <input
                    id="set-tiktok"
                    value={settings.contact.tiktokHandle}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        contact: { ...settings.contact, tiktokHandle: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="field full">
                  <label htmlFor="set-wamsg">Template Pesan Otomatis WhatsApp</label>
                  <textarea
                    id="set-wamsg"
                    rows={2}
                    value={settings.contact.whatsappMessage}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        contact: { ...settings.contact, whatsappMessage: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
            </div>

            {/* 5. DAFTAR FAQ (TANYA JAWAB) */}
            <div className="admin-panel">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <h3 style={{ fontSize: 16, color: "var(--accent)", margin: 0 }}>5. FAQ (Tanya Jawab Klien)</h3>
                <button
                  type="button"
                  className="admin-button"
                  onClick={() => {
                    setSettings({
                      ...settings,
                      faqs: [
                        ...settings.faqs,
                        { question: "Pertanyaan Baru?", answer: "Jawaban pertanyaan..." },
                      ],
                    });
                  }}
                  style={{ minHeight: 30, fontSize: 11 }}
                >
                  <Plus size={13} /> Tambah FAQ
                </button>
              </div>

              <div style={{ display: "grid", gap: 14 }}>
                {settings.faqs.map((faq, idx) => (
                  <div
                    key={idx}
                    style={{
                      background: "#1c1c1c",
                      padding: 14,
                      borderRadius: 8,
                      border: "1px solid var(--border)",
                      display: "grid",
                      gap: 8,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: "var(--accent)" }}>
                        FAQ #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSettings({
                            ...settings,
                            faqs: settings.faqs.filter((_, i) => i !== idx),
                          });
                        }}
                        style={{ background: "transparent", border: 0, color: "#ff7878", cursor: "pointer" }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                    <input
                      placeholder="Pertanyaan..."
                      value={faq.question}
                      onChange={(e) => {
                        const newFaqs = [...settings.faqs];
                        newFaqs[idx].question = e.target.value;
                        setSettings({ ...settings, faqs: newFaqs });
                      }}
                      style={{ background: "#252525", border: "1px solid var(--border)", borderRadius: 6, padding: "8px 12px", color: "#fff", fontSize: 12 }}
                    />
                    <textarea
                      rows={2}
                      placeholder="Jawaban..."
                      value={faq.answer}
                      onChange={(e) => {
                        const newFaqs = [...settings.faqs];
                        newFaqs[idx].answer = e.target.value;
                        setSettings({ ...settings, faqs: newFaqs });
                      }}
                      style={{ background: "#252525", border: "1px solid var(--border)", borderRadius: 6, padding: "8px 12px", color: "#fff", fontSize: 12 }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* 6. CATATAN FOOTER */}
            <div className="admin-panel">
              <h3 style={{ fontSize: 16, color: "var(--accent)", margin: "0 0 16px" }}>6. Catatan Footer Website</h3>
              <div className="field">
                <label htmlFor="footer-note">Teks Footer Note</label>
                <input
                  id="footer-note"
                  placeholder="Contoh: Terbuka untuk kolaborasi kreatif bersama MUA, fotografer..."
                  value={settings.footerNote || ""}
                  onChange={(e) => setSettings({ ...settings, footerNote: e.target.value })}
                />
              </div>
            </div>

            {/* SAVE BUTTON AT BOTTOM */}
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                type="button"
                className="button button-accent"
                onClick={saveSiteSettings}
                disabled={settingsSaving}
                style={{ minHeight: 44, padding: "0 28px", fontSize: 13 }}
              >
                <Save size={16} /> {settingsSaving ? "Menyimpan..." : "Simpan Semua Pengaturan"}
              </button>
            </div>
          </section>
        )}

        {/* TAB 3: INQUIRIES */}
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
