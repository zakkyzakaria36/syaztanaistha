import "server-only";

import { fallbackImages, siteContent } from "@/content";
import { normalizeCredit, normalizeFocalPoint } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";
import type { PortfolioImage, SiteContent, WorkCategory } from "@/types/portfolio";

type PhotoRow = {
  id: string;
  title: string;
  category: WorkCategory;
  alt_text: string;
  storage_path: string;
  aspect_ratio: number | string;
  credit: unknown;
  sort_order: number;
  published: boolean;
  description?: string;
  is_featured?: boolean;
  focal_point?: unknown;
  orientation?: "portrait" | "landscape" | "square";
  is_cover?: boolean;
  created_at?: string;
};

export async function getPortfolioImages(): Promise<PortfolioImage[]> {
  const supabase = await createClient();
  if (!supabase) return fallbackImages;

  try {
    const { data, error } = await supabase
      .from("photos")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error || !data) return fallbackImages;

    const dbPhotos: PortfolioImage[] = data.map((row: PhotoRow) => {
      const isLocalOrAbsolute =
        row.storage_path.startsWith("/") || row.storage_path.startsWith("http");

      const srcUrl = isLocalOrAbsolute
        ? row.storage_path
        : supabase.storage.from("portfolio").getPublicUrl(row.storage_path).data.publicUrl;

      return {
        id: row.id,
        title: row.title,
        category: row.category,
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

    // Only display published photos on public site
    const publishedDbPhotos = dbPhotos.filter((p) => p.published);

    // Merge strategy:
    // If database has photos, combine published DB photos with fallback images whose source path
    // is not already represented in the database photos. This guarantees newly uploaded photos
    // do NOT cause existing curated photos to vanish!
    const existingSrcs = new Set(dbPhotos.map((p) => p.src));
    const nonDuplicatedFallbacks = fallbackImages.filter(
      (f) => !existingSrcs.has(f.src)
    );

    const merged = [...publishedDbPhotos, ...nonDuplicatedFallbacks];
    merged.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

    return merged.length > 0 ? merged : fallbackImages;
  } catch {
    return fallbackImages;
  }
}

export async function getSiteSettings(): Promise<SiteContent> {
  const supabase = await createClient();
  if (!supabase) return siteContent;

  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select("content")
      .eq("id", "primary_config")
      .maybeSingle();

    if (error || !data?.content) return siteContent;

    const custom = data.content as Partial<SiteContent>;
    return {
      ...siteContent,
      ...custom,
      stats: {
        ...siteContent.stats,
        ...(custom.stats || {}),
      },
      contact: {
        ...siteContent.contact,
        ...(custom.contact || {}),
      },
    };
  } catch {
    return siteContent;
  }
}
