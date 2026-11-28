import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { requirePortfolioAdmin } from "@/lib/admin";
import { normalizeCredit, normalizeFocalPoint } from "@/lib/utils";
import { fallbackImages } from "@/content";
import type { PortfolioImage, WorkCategory, Inquiry, SiteContent } from "@/types/portfolio";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const { supabase } = await requirePortfolioAdmin();

  const [
    { data: userData },
    { data: photoData, error: photoError },
    { data: inquiryData },
    { data: settingsData },
  ] = await Promise.all([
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
    supabase
      .from("site_settings")
      .select("content")
      .eq("id", "primary_config")
      .maybeSingle(),
  ]);

  if (photoError) {
    console.warn("Notice: photos table query notice:", photoError.message);
  }

  const dbPhotos: PortfolioImage[] = (photoData ?? []).map((row) => {
    const isLocalOrAbsolute =
      row.storage_path.startsWith("/") || row.storage_path.startsWith("http");

    const srcUrl = isLocalOrAbsolute
      ? row.storage_path
      : supabase.storage.from("portfolio").getPublicUrl(row.storage_path).data.publicUrl;

    return {
      id: row.id,
      title: row.title,
      category: row.category as WorkCategory,
      alt: row.alt_text,
      src: srcUrl,
      storagePath: row.storage_path,
      aspectRatio: Number(row.aspect_ratio) || 0.67,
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

  // Guarantee all 32 curated photos appear in Admin alongside any uploaded photos
  const existingSrcs = new Set(dbPhotos.map((p) => p.src));
  const uninsertedLocals = fallbackImages.filter((f) => !existingSrcs.has(f.src));
  const allPhotos = [...dbPhotos, ...uninsertedLocals];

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

  const initialSettings = (settingsData?.content as SiteContent) || null;

  return (
    <AdminDashboard
      initialPhotos={allPhotos}
      initialInquiries={inquiries}
      initialSettings={initialSettings}
      adminEmail={userData.user?.email ?? "Admin"}
    />
  );
}
