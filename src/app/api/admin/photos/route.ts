import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { fallbackImages } from "@/content";
import type { PortfolioImage } from "@/types/portfolio";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase tidak terhubung." }, { status: 400 });
    }

    const body = await request.json();
    const action = body.action;

    // Action: IMPORT ALL LOCAL PHOTOS INTO SUPABASE
    if (action === "import_local") {
      const { data: existing } = await supabase.from("photos").select("storage_path");
      const existingPaths = new Set((existing ?? []).map((r) => r.storage_path));

      const toInsert = fallbackImages
        .filter((img) => !existingPaths.has(img.src))
        .map((img, idx) => ({
          title: img.title,
          category: img.category,
          alt_text: img.alt,
          storage_path: img.src, // Store local path
          aspect_ratio: img.aspectRatio || 0.67,
          focal_point: img.focalPoint || { x: 50, y: 35 },
          published: Boolean(img.published ?? true),
          sort_order: idx + 1,
          is_featured: Boolean(img.isFeatured ?? false),
          credit: img.credit || {},
          description: img.description || "",
        }));

      if (toInsert.length > 0) {
        const { error: insertError } = await supabase.from("photos").insert(toInsert);
        if (insertError) throw insertError;
      }

      return NextResponse.json({
        success: true,
        message: `${toInsert.length} foto berhasil disinkronkan ke cloud database Supabase.`,
      });
    }

    // Action: UPSERT PHOTO (Handles both database photos & local photos)
    if (action === "upsert") {
      const photo: PortfolioImage = body.photo;
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(photo.id);

      if (isUuid) {
        // Standard UUID row update
        const { error } = await supabase
          .from("photos")
          .update({
            title: photo.title.trim(),
            category: photo.category,
            alt_text: photo.alt.trim(),
            description: photo.description || "",
            credit: photo.credit || {},
            published: photo.published,
            aspect_ratio: photo.aspectRatio,
            focal_point: photo.focalPoint || { x: 50, y: 35 },
            is_featured: Boolean(photo.isFeatured),
            is_cover: Boolean(photo.isCover),
          })
          .eq("id", photo.id);

        if (error) throw error;
      } else {
        // Local photo converted to database record
        const { data: inserted, error } = await supabase
          .from("photos")
          .insert({
            title: photo.title.trim(),
            category: photo.category,
            alt_text: photo.alt.trim(),
            storage_path: photo.storagePath || photo.src,
            aspect_ratio: photo.aspectRatio || 0.67,
            focal_point: photo.focalPoint || { x: 50, y: 35 },
            published: photo.published,
            credit: photo.credit || {},
            description: photo.description || "",
            is_featured: Boolean(photo.isFeatured),
            sort_order: photo.sortOrder ?? 0,
          })
          .select("id")
          .single();

        if (error) throw error;
        return NextResponse.json({ success: true, newId: inserted?.id });
      }

      return NextResponse.json({ success: true });
    }

    // Action: DELETE PHOTO
    if (action === "delete") {
      const { id, storagePath } = body;
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

      if (isUuid) {
        const { error } = await supabase.from("photos").delete().eq("id", id);
        if (error) throw error;
      }

      // If it's a storage uploaded file, clean storage
      if (storagePath && !storagePath.startsWith("/")) {
        await supabase.storage.from("portfolio").remove([storagePath]);
      }

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Aksi tidak dikenal." }, { status: 400 });
  } catch (error) {
    console.error("Admin photos API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
