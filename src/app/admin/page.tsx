import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { requirePortfolioAdmin } from "@/lib/admin";
import { normalizeCredit, normalizeFocalPoint } from "@/lib/utils";
import type { PortfolioImage, WorkCategory, Inquiry } from "@/types/portfolio";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const { supabase } = await requirePortfolioAdmin();

  const [{ data: userData }, { data: photoData, error: photoError }, { data: inquiryData }] =
    await Promise.all([
      supabase.auth.getUser(),
      supabase
        .from("photos")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false }),
      supabase
        .from("inquiries")
        .select("id,name,contact,brand,project_type,estimated_date,message,status,created_at")
        .order("created_at", { ascending: false }),
    ]);

  if (photoError) {
    return (
      <>
        <div className="admin-topbar">
          <a href="/" className="admin-brand">
            SYAZTA<span>.</span>
          </a>
        </div>
        <main className="admin-main">
          <div className="admin-message error">
            Gagal membaca tabel photos: {photoError.message}. Pastikan migration Supabase sudah dijalankan.
          </div>
        </main>
      </>
    );
  }

  const photos: PortfolioImage[] = (photoData ?? []).map((row) => {
    const { data: publicFile } = supabase.storage.from("portfolio").getPublicUrl(row.storage_path);
    return {
      id: row.id,
      title: row.title,
      category: row.category as WorkCategory,
      alt: row.alt_text,
      src: publicFile.publicUrl,
      storagePath: row.storage_path,
      aspectRatio: Number(row.aspect_ratio) || 0.8,
      credit: normalizeCredit(row.credit),
      published: Boolean(row.published),
      sortOrder: row.sort_order ?? 0,
      description: row.description || "",
      isFeatured: Boolean(row.is_featured),
      focalPoint: normalizeFocalPoint(row.focal_point),
      orientation: row.orientation || "portrait",
      isCover: Boolean(row.is_cover),
      createdAt: row.created_at,
    };
  });

  const inquiries: Inquiry[] = (inquiryData ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    contact: row.contact,
    brand: row.brand,
    project_type: row.project_type,
    estimated_date: row.estimated_date,
    message: row.message,
    status: row.status,
    created_at: row.created_at,
  }));

  return (
    <AdminDashboard
      initialPhotos={photos}
      initialInquiries={inquiries}
      adminEmail={userData.user?.email ?? "Admin"}
    />
  );
}
