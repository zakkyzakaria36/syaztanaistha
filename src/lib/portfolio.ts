import "server-only";

import { fallbackImages } from "@/content";
import { normalizeCredit } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";
import type { PortfolioImage, WorkCategory } from "@/types/portfolio";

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
};

export async function getPortfolioImages(): Promise<PortfolioImage[]> {
  const supabase = await createClient();
  if (!supabase) return fallbackImages;

  try {
    const { data, error } = await supabase
      .from("photos")
      .select("id,title,category,alt_text,storage_path,aspect_ratio,credit,sort_order,published")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error || !data?.length) return fallbackImages;

    return (data as PhotoRow[]).map((row) => {
      const { data: publicFile } = supabase.storage.from("portfolio").getPublicUrl(row.storage_path);
      return {
        id: row.id,
        title: row.title,
        category: row.category,
        alt: row.alt_text,
        src: publicFile.publicUrl,
        storagePath: row.storage_path,
        aspectRatio: Number(row.aspect_ratio) || 0.8,
        credit: normalizeCredit(row.credit),
        published: row.published,
        sortOrder: row.sort_order,
      };
    });
  } catch {
    // Galeri publik tetap menyala memakai foto lokal jika Supabase belum siap.
    return fallbackImages;
  }
}
