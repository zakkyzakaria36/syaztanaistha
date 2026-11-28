"use client";

import { useState, useRef, type ChangeEvent, type DragEvent } from "react";
import Image from "next/image";
import {
  AlertCircle,
  CheckCircle,
  FileImage,
  ImagePlus,
  RefreshCw,
  Upload,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/utils";
import type { WorkCategory } from "@/types/portfolio";

export type UploadQueueItem = {
  id: string;
  file: File;
  previewUrl: string;
  name: string;
  size: number;
  width?: number;
  height?: number;
  category: WorkCategory;
  progress: number;
  status: "ready" | "uploading" | "success" | "error";
  errorMsg?: string;
};

export function MultiUploader({
  onUploadSuccess,
  notify,
}: {
  onUploadSuccess: () => void;
  notify: (msg: string, type?: "success" | "error") => void;
}) {
  const [queue, setQueue] = useState<UploadQueueItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function validateAndQueueFiles(incomingFiles: FileList | File[]) {
    const newItems: UploadQueueItem[] = [];

    Array.from(incomingFiles).forEach((file) => {
      const ext = file.name.split(".").pop()?.toLowerCase() || "";
      const isHeic = ext === "heic" || ext === "heif";

      if (isHeic) {
        notify(
          `File "${file.name}" berformat HEIC/HEIF. Harap ekspor sebagai JPG/PNG/WebP sebelum diunggah untuk kompatibilitas penuh browser web.`,
          "error"
        );
        return;
      }

      if (!file.type.startsWith("image/") && !["jpg", "jpeg", "png", "webp"].includes(ext)) {
        notify(`File "${file.name}" bukan format gambar yang didukung.`, "error");
        return;
      }

      if (file.size > 15 * 1024 * 1024) {
        notify(`File "${file.name}" melebihi batas ukuran 15 MB.`, "error");
        return;
      }

      const previewUrl = URL.createObjectURL(file);
      const queueItem: UploadQueueItem = {
        id: crypto.randomUUID(),
        file,
        previewUrl,
        name: file.name,
        size: file.size,
        category: "Fashion",
        progress: 0,
        status: "ready",
      };

      // Measure dimensions
      const img = new window.Image();
      img.onload = () => {
        setQueue((prev) =>
          prev.map((it) => (it.id === queueItem.id ? { ...it, width: img.width, height: img.height } : it))
        );
      };
      img.src = previewUrl;

      newItems.push(queueItem);
    });

    if (newItems.length > 0) {
      setQueue((prev) => [...prev, ...newItems]);
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndQueueFiles(e.dataTransfer.files);
    }
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files.length > 0) {
      validateAndQueueFiles(e.target.files);
      e.target.value = ""; // reset
    }
  }

  function removeItem(id: string) {
    setQueue((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  }

  async function uploadSingleItem(item: UploadQueueItem) {
    const supabase = createClient();
    if (!supabase) throw new Error("Supabase belum dikonfigurasi.");

    // Update status to uploading
    setQueue((prev) =>
      prev.map((it) => (it.id === item.id ? { ...it, status: "uploading", progress: 25 } : it))
    );

    const ext = item.file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `photos/${Date.now()}-${crypto.randomUUID()}-${slugify(
      item.file.name.replace(/\.[^.]+$/, "")
    )}.${ext}`;

    const { error: uploadError } = await supabase.storage.from("portfolio").upload(path, item.file, {
      contentType: item.file.type || "image/jpeg",
      cacheControl: "31536000",
      upsert: false,
    });

    if (uploadError) throw uploadError;

    setQueue((prev) =>
      prev.map((it) => (it.id === item.id ? { ...it, progress: 75 } : it))
    );

    const aspectRatio =
      item.width && item.height ? Math.round((item.width / item.height) * 100) / 100 : 0.67;

    const { error: insertError } = await supabase.from("photos").insert({
      title: item.file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
      category: item.category,
      alt_text: `Foto portfolio model Syazta`,
      storage_path: path,
      aspect_ratio: aspectRatio,
      focal_point: { x: 50, y: 35 },
      published: true,
      credit: {},
      is_featured: false,
      orientation: aspectRatio < 0.9 ? "portrait" : aspectRatio > 1.1 ? "landscape" : "square",
    });

    if (insertError) {
      await supabase.storage.from("portfolio").remove([path]);
      throw insertError;
    }

    setQueue((prev) =>
      prev.map((it) => (it.id === item.id ? { ...it, status: "success", progress: 100 } : it))
    );
  }

  async function startBatchUpload() {
    const pendingItems = queue.filter((i) => i.status === "ready" || i.status === "error");
    if (!pendingItems.length) return;

    setIsUploading(true);
    let successCount = 0;

    for (const item of pendingItems) {
      try {
        await uploadSingleItem(item);
        successCount++;
      } catch (err) {
        setQueue((prev) =>
          prev.map((it) =>
            it.id === item.id
              ? {
                  ...it,
                  status: "error",
                  errorMsg: err instanceof Error ? err.message : "Gagal mengunggah",
                }
              : it
          )
        );
      }
    }

    setIsUploading(false);

    if (successCount > 0) {
      notify(`${successCount} foto berhasil diunggah ke portfolio!`);
      onUploadSuccess();
    }
  }

  function clearCompleted() {
    setQueue((prev) => {
      const remaining = prev.filter((it) => it.status !== "success");
      prev.filter((it) => it.status === "success").forEach((it) => URL.revokeObjectURL(it.previewUrl));
      return remaining;
    });
  }

  const readyCount = queue.filter((i) => i.status === "ready" || i.status === "error").length;

  return (
    <section className="admin-panel" style={{ background: "#141414", border: "1px solid var(--border)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
        <div>
          <h2 style={{ fontSize: 18, color: "#fff", margin: 0 }}>Studio Multi-Upload Foto</h2>
          <p style={{ fontSize: 13, color: "var(--muted)", margin: "4px 0 0" }}>
            Tarik dan lepas banyak foto sekaligus dari laptop, iPhone, atau Android. Format JPG, PNG, WebP hingga 15 MB.
          </p>
        </div>
        {queue.some((i) => i.status === "success") && (
          <button
            type="button"
            onClick={clearCompleted}
            style={{
              background: "transparent",
              border: 0,
              color: "var(--accent)",
              fontSize: 12,
              cursor: "pointer",
            }}
          >
            Bersihkan yang Berhasil
          </button>
        )}
      </div>

      {/* DRAG AND DROP ZONE */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        style={{
          border: `2px dashed ${isDragging ? "var(--accent)" : "rgba(255,255,255,0.18)"}`,
          background: isDragging ? "rgba(255,143,184,0.06)" : "#0c0c0c",
          borderRadius: 12,
          padding: "36px 20px",
          textAlign: "center",
          cursor: "pointer",
          transition: "all 0.2s ease",
          marginBottom: 16,
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
          multiple
          onChange={handleFileChange}
          style={{ display: "none" }}
        />
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            background: "var(--surface)",
            display: "grid",
            placeItems: "center",
            margin: "0 auto 12px",
            color: "var(--accent)",
          }}
        >
          <Upload size={22} />
        </div>
        <p style={{ fontSize: 14, fontWeight: 600, color: "#fff", margin: "0 0 4px" }}>
          Tarik foto ke sini atau <span style={{ color: "var(--accent)", textDecoration: "underline" }}>Pilih dari Galeri/Komputer</span>
        </p>
        <p style={{ fontSize: 11, color: "var(--muted)", margin: 0 }}>
          Mendukung multi-select langsung dari iPhone, Android, dan PC.
        </p>
      </div>

      {/* QUEUE PREVIEW LIST */}
      {queue.length > 0 && (
        <div style={{ marginTop: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#e5e5e5" }}>
              Antrean Unggahan ({queue.length} file)
            </span>
            <button
              type="button"
              className="button button-accent"
              style={{ minHeight: 36, padding: "0 18px", fontSize: 12 }}
              onClick={startBatchUpload}
              disabled={isUploading || readyCount === 0}
            >
              {isUploading ? (
                <>
                  <RefreshCw size={13} className="animate-spin" /> Mengunggah...
                </>
              ) : (
                <>
                  <Upload size={13} /> Unggah {readyCount} Foto
                </>
              )}
            </button>
          </div>

          <div style={{ display: "grid", gap: 10, maxHeight: 320, overflowY: "auto", paddingRight: 6 }}>
            {queue.map((item) => (
              <div
                key={item.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "50px 1fr 140px 100px 36px",
                  alignItems: "center",
                  gap: 12,
                  background: "#181818",
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: "1px solid var(--border)",
                }}
              >
                {/* Thumbnail */}
                <div style={{ width: 50, height: 50, position: "relative", borderRadius: 6, overflow: "hidden", background: "#222" }}>
                  <img src={item.previewUrl} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>

                {/* Details */}
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: "#fff", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {item.name}
                  </p>
                  <p style={{ fontSize: 10, color: "var(--muted)", margin: "2px 0 0" }}>
                    {(item.size / 1024 / 1024).toFixed(2)} MB
                    {item.width && item.height ? ` · ${item.width}×${item.height}px` : ""}
                  </p>
                </div>

                {/* Category select for upload */}
                <div>
                  <select
                    value={item.category}
                    disabled={item.status !== "ready"}
                    onChange={(e) =>
                      setQueue((prev) =>
                        prev.map((it) =>
                          it.id === item.id ? { ...it, category: e.target.value as WorkCategory } : it
                        )
                      )
                    }
                    style={{
                      width: "100%",
                      background: "#222",
                      color: "#fff",
                      border: "1px solid var(--border)",
                      borderRadius: 4,
                      padding: "4px 8px",
                      fontSize: 11,
                    }}
                  >
                    <option value="Portrait">Portrait</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Beauty">Beauty</option>
                    <option value="Editorial">Editorial</option>
                    <option value="Casual">Casual</option>
                  </select>
                </div>

                {/* Status indicator */}
                <div style={{ fontSize: 11, textAlign: "right" }}>
                  {item.status === "ready" && <span style={{ color: "var(--muted)" }}>Siap</span>}
                  {item.status === "uploading" && (
                    <span style={{ color: "var(--accent)" }}>{item.progress}%</span>
                  )}
                  {item.status === "success" && (
                    <span style={{ color: "#79f2b0", display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <CheckCircle size={12} /> Selesai
                    </span>
                  )}
                  {item.status === "error" && (
                    <span style={{ color: "#ff8b8b", display: "inline-flex", alignItems: "center", gap: 4 }} title={item.errorMsg}>
                      <AlertCircle size={12} /> Gagal
                    </span>
                  )}
                </div>

                {/* Remove button */}
                <div style={{ textAlign: "right" }}>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    disabled={item.status === "uploading"}
                    style={{ background: "transparent", border: 0, color: "var(--muted)", cursor: "pointer" }}
                    title="Hapus dari antrean"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
