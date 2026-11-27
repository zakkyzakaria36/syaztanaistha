"use client";

import Image from "next/image";
import { useEffect, useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle,
  Clock,
  ImagePlus,
  Inbox,
  LogOut,
  Mail,
  Save,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { PortfolioImage, PhotoCredit, WorkCategory, Inquiry } from "@/types/portfolio";
import { slugify } from "@/lib/utils";

const categories: WorkCategory[] = ["Portrait", "Fashion", "Beauty", "Editorial", "Casual"];
type EditablePhoto = PortfolioImage & {
  credit: PhotoCredit;
  alt: string;
  storagePath: string;
  published: boolean;
  sortOrder: number;
};

export function AdminDashboard({
  initialPhotos,
  initialInquiries = [],
  adminEmail,
}: {
  initialPhotos: EditablePhoto[];
  initialInquiries?: Inquiry[];
  adminEmail: string;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"photos" | "inquiries">("photos");
  const [photos, setPhotos] = useState(initialPhotos);
  const [inquiries, setInquiries] = useState<Inquiry[]>(initialInquiries);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  useEffect(() => {
    setPhotos(initialPhotos);
  }, [initialPhotos]);

  useEffect(() => {
    setInquiries(initialInquiries);
  }, [initialInquiries]);

  const notify = (text: string, type: "success" | "error" = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  const client = () => {
    const supabase = createClient();
    if (!supabase) throw new Error("Konfigurasi Supabase belum tersedia.");
    return supabase;
  };

  async function uploadFiles() {
    if (!selectedFiles.length) return;
    setBusy(true);
    setMessage("");
    try {
      const supabase = client();
      for (const file of selectedFiles) {
        if (!file.type.startsWith("image/")) throw new Error(`${file.name} bukan file gambar.`);
        if (file.size > 15 * 1024 * 1024) throw new Error(`${file.name} lebih dari 15 MB.`);
        const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `photos/${Date.now()}-${crypto.randomUUID()}-${slugify(
          file.name.replace(/\.[^.]+$/, "")
        )}.${ext}`;
        const { error: uploadError } = await supabase.storage.from("portfolio").upload(path, file, {
          contentType: file.type,
          cacheControl: "31536000",
          upsert: false,
        });
        if (uploadError) throw uploadError;
        const { error: insertError } = await supabase.from("photos").insert({
          title: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
          category: "Fashion",
          alt_text: `Foto portfolio model Syazta`,
          storage_path: path,
          aspect_ratio: 0.8,
          sort_order: Math.max(-1, ...photos.map((p) => p.sortOrder ?? -1)) + 1,
          published: true,
          credit: {},
        });
        if (insertError) {
          await supabase.storage.from("portfolio").remove([path]);
          throw insertError;
        }
      }
      setSelectedFiles([]);
      notify(`${selectedFiles.length} foto berhasil diunggah.`);
      router.refresh();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Upload gagal. Coba lagi.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function savePhoto(photo: EditablePhoto) {
    setBusy(true);
    try {
      const supabase = client();
      const { error } = await supabase
        .from("photos")
        .update({
          title: photo.title.trim(),
          category: photo.category,
          alt_text: photo.alt.trim(),
          credit: photo.credit,
          published: photo.published,
          aspect_ratio: photo.aspectRatio,
        })
        .eq("id", photo.id);
      if (error) throw error;
      notify(`Perubahan “${photo.title}” tersimpan.`);
      router.refresh();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Gagal menyimpan perubahan.", "error");
    } finally {
      setBusy(false);
    }
  }

  function updatePhoto(id: string, patch: Partial<EditablePhoto>) {
    setPhotos((current) => current.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  function updateCredit(id: string, key: keyof PhotoCredit, value: string) {
    setPhotos((current) =>
      current.map((p) => (p.id === id ? { ...p, credit: { ...p.credit, [key]: value } } : p))
    );
  }

  async function movePhoto(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= photos.length) return;
    const reordered = [...photos];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setPhotos(reordered);
    try {
      const supabase = client();
      const first = reordered[index];
      const second = reordered[target];
      const results = await Promise.all([
        supabase.from("photos").update({ sort_order: target }).eq("id", first.id),
        supabase.from("photos").update({ sort_order: index }).eq("id", second.id),
      ]);
      const failed = results.find((r) => r.error);
      if (failed?.error) throw failed.error;
      notify("Urutan galeri diperbarui.");
      router.refresh();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Urutan gagal diperbarui.", "error");
      router.refresh();
    }
  }

  async function deletePhoto(photo: EditablePhoto) {
    if (!window.confirm(`Hapus “${photo.title}” dari galeri? Tindakan ini tidak dapat dibatalkan.`))
      return;
    setBusy(true);
    try {
      const supabase = client();
      const { error: rowError } = await supabase.from("photos").delete().eq("id", photo.id);
      if (rowError) throw rowError;
      await supabase.storage.from("portfolio").remove([photo.storagePath]);
      notify("Foto berhasil dihapus.");
      setPhotos((current) => current.filter((item) => item.id !== photo.id));
      router.refresh();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Foto gagal dihapus.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function updateInquiryStatus(id: string, status: "new" | "contacted" | "completed") {
    try {
      const supabase = client();
      const { error } = await supabase.from("inquiries").update({ status }).eq("id", id);
      if (error) throw error;
      setInquiries((current) => current.map((inq) => (inq.id === id ? { ...inq, status } : inq)));
      notify("Status booking diperbarui.");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Gagal memperbarui status.", "error");
    }
  }

  async function deleteInquiry(id: string) {
    if (!window.confirm("Hapus permintaan booking ini?")) return;
    try {
      const supabase = client();
      const { error } = await supabase.from("inquiries").delete().eq("id", id);
      if (error) throw error;
      setInquiries((current) => current.filter((inq) => inq.id !== id));
      notify("Permintaan booking dihapus.");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Gagal menghapus pesan.", "error");
    }
  }

  async function signOut() {
    const supabase = createClient();
    await supabase?.auth.signOut();
    window.location.href = "/admin/login";
  }

  function fileChange(event: ChangeEvent<HTMLInputElement>) {
    setSelectedFiles(Array.from(event.target.files ?? []));
  }

  return (
    <>
      <div className="admin-topbar">
        <a href="/" className="admin-brand">
          SYAZTA<span>.</span> <small style={{ fontSize: 11, color: "var(--accent)" }}>STUDIO ADMIN</small>
        </a>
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
        <div className="admin-header">
          <div>
            <p className="eyebrow">STUDIO MANAGEMENT</p>
            <h1>Kelola Portfolio & Booking</h1>
            <p style={{ color: "var(--muted)", margin: "8px 0 0", fontSize: 14 }}>
              Manajemen galeri foto dan permintaan kerja sama model dari klien.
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

        {message && (
          <div className={`admin-message ${messageType}`} role="status">
            {message}
          </div>
        )}

        {/* TAB 1: PHOTOS */}
        {activeTab === "photos" && (
          <>
            <section className="admin-panel">
              <h2 style={{ fontSize: 18, color: "#fff", margin: "0 0 6px" }}>Upload Foto Baru</h2>
              <p style={{ fontSize: 13, color: "var(--muted)", margin: "0 0 18px" }}>
                Format JPG, PNG, atau WebP. Maksimal 15 MB per foto. Foto langsung tersimpan ke Supabase Storage.
              </p>
              <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
                <label className="admin-button" style={{ cursor: "pointer" }}>
                  <ImagePlus size={16} /> Pilih File Foto
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={fileChange}
                    style={{ display: "none" }}
                  />
                </label>
                <span style={{ fontSize: 13, color: "var(--muted)" }}>
                  {selectedFiles.length ? `${selectedFiles.length} foto dipilih` : "Belum ada file dipilih"}
                </span>
                <button
                  type="button"
                  className="button button-accent"
                  style={{ minHeight: 38, padding: "0 18px", fontSize: 12 }}
                  onClick={uploadFiles}
                  disabled={!selectedFiles.length || busy}
                >
                  {busy ? "Memproses..." : "Mulai Upload"}
                </button>
              </div>
            </section>

            <section aria-label="Daftar foto portfolio">
              {photos.map((photo, index) => (
                <article className="admin-photo-card" key={photo.id}>
                  <div className="admin-photo-thumb">
                    <Image src={photo.src} alt={photo.alt || photo.title} fill sizes="140px" style={{ objectFit: "cover" }} />
                  </div>
                  <div className="admin-fields">
                    <div className="field">
                      <label htmlFor={`title-${photo.id}`}>Judul Foto</label>
                      <input
                        id={`title-${photo.id}`}
                        value={photo.title}
                        onChange={(e) => updatePhoto(photo.id, { title: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor={`cat-${photo.id}`}>Kategori</label>
                      <select
                        id={`cat-${photo.id}`}
                        value={photo.category}
                        onChange={(e) => updatePhoto(photo.id, { category: e.target.value as WorkCategory })}
                      >
                        {categories.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="field full">
                      <label htmlFor={`alt-${photo.id}`}>Alt Text / Aksesibilitas</label>
                      <input
                        id={`alt-${photo.id}`}
                        value={photo.alt}
                        onChange={(e) => updatePhoto(photo.id, { alt: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor={`p-${photo.id}`}>Fotografer</label>
                      <input
                        id={`p-${photo.id}`}
                        placeholder="@fotografer"
                        value={photo.credit?.photographer ?? ""}
                        onChange={(e) => updateCredit(photo.id, "photographer", e.target.value)}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor={`m-${photo.id}`}>MUA</label>
                      <input
                        id={`m-${photo.id}`}
                        placeholder="@mua"
                        value={photo.credit?.mua ?? ""}
                        onChange={(e) => updateCredit(photo.id, "mua", e.target.value)}
                      />
                    </div>
                    <div className="field full" style={{ display: "flex", gap: 10, alignItems: "center", paddingTop: 8 }}>
                      <button
                        type="button"
                        className="admin-button"
                        onClick={() => savePhoto(photo)}
                        disabled={busy}
                      >
                        <Save size={14} /> Simpan
                      </button>
                      <label style={{ display: "inline-flex", gap: 6, alignItems: "center", fontSize: 12, color: "var(--muted)" }}>
                        <input
                          type="checkbox"
                          checked={photo.published}
                          onChange={(e) => updatePhoto(photo.id, { published: e.target.checked })}
                        />
                        Publikasikan
                      </label>
                      <button
                        type="button"
                        className="admin-button"
                        disabled={busy || index === 0}
                        onClick={() => movePhoto(index, -1)}
                        title="Geser ke atas"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        className="admin-button"
                        disabled={busy || index === photos.length - 1}
                        onClick={() => movePhoto(index, 1)}
                        title="Geser ke bawah"
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        type="button"
                        className="admin-button danger"
                        onClick={() => deletePhoto(photo)}
                        disabled={busy}
                        style={{ marginLeft: "auto" }}
                      >
                        <Trash2 size={14} /> Hapus
                      </button>
                    </div>
                  </div>
                </article>
              ))}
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
                    {inq.created_at && (
                      <span>
                        <Clock size={12} style={{ display: "inline", marginRight: 4 }} />
                        {new Date(inq.created_at).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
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
    </>
  );
}
