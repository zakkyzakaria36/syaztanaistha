import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase tidak terhubung." }, { status: 400 });
    }

    const { content } = await request.json();
    if (!content || typeof content !== "object") {
      return NextResponse.json({ error: "Data konten tidak valid." }, { status: 400 });
    }

    // Upsert to site_settings table
    const { error } = await supabase
      .from("site_settings")
      .upsert({
        id: "primary_config",
        content,
        updated_at: new Date().toISOString(),
      });

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: "Pengaturan profil & konten website berhasil disimpan!",
    });
  } catch (error) {
    console.error("Site settings API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Gagal menyimpan pengaturan." },
      { status: 500 }
    );
  }
}
