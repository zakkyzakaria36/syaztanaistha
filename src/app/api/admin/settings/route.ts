import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase tidak terhubung." }, { status: 400 });
    }

    // Verifikasi admin session
    const { data: userData, error: authError } = await supabase.auth.getUser();
    if (authError || !userData?.user?.id) {
      return NextResponse.json({ error: "Sesi tidak valid. Silakan login kembali." }, { status: 401 });
    }

    // Pastikan user adalah admin
    const { data: adminRow, error: adminError } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", userData.user.id)
      .maybeSingle();

    if (adminError || !adminRow) {
      return NextResponse.json({ error: "Akses ditolak. Hanya admin yang dapat menyimpan pengaturan." }, { status: 403 });
    }

    const body = await request.json();
    const { content } = body;

    if (!content || typeof content !== "object") {
      return NextResponse.json({ error: "Data konten tidak valid." }, { status: 400 });
    }

    // Upsert ke tabel site_settings
    const { error } = await supabase
      .from("site_settings")
      .upsert(
        {
          id: "primary_config",
          content,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    if (error) {
      console.error("Supabase upsert error:", error);
      throw new Error(error.message);
    }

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

export async function GET() {
  try {
    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase tidak terhubung." }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("site_settings")
      .select("content, updated_at")
      .eq("id", "primary_config")
      .maybeSingle();

    if (error) throw error;

    return NextResponse.json({ content: data?.content ?? null, updated_at: data?.updated_at ?? null });
  } catch (error) {
    console.error("Site settings GET error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Gagal mengambil pengaturan." },
      { status: 500 }
    );
  }
}
