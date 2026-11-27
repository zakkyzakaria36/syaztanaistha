import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, contact, brand, project_type, estimated_date, message, honeypot } = body;

    // Honeypot check for bots
    if (honeypot) {
      return NextResponse.json({ success: true, message: "Inquiry received" });
    }

    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json({ error: "Nama wajib diisi." }, { status: 400 });
    }
    if (!contact || typeof contact !== "string" || !contact.trim()) {
      return NextResponse.json({ error: "Kontak WhatsApp atau Email wajib diisi." }, { status: 400 });
    }
    if (!message || typeof message !== "string" || !message.trim()) {
      return NextResponse.json({ error: "Pesan brief project wajib diisi." }, { status: 400 });
    }

    const supabase = await createClient();
    if (supabase) {
      const { error } = await supabase.from("inquiries").insert({
        name: name.trim().slice(0, 150),
        contact: contact.trim().slice(0, 150),
        brand: brand ? String(brand).trim().slice(0, 150) : null,
        project_type: project_type ? String(project_type).trim().slice(0, 100) : "Fashion Photoshoot",
        estimated_date: estimated_date ? String(estimated_date).trim().slice(0, 150) : null,
        message: message.trim().slice(0, 3000),
        status: "new",
      });

      if (error) {
        console.warn("Supabase insert inquiries warning:", error.message);
        // If table doesn't exist yet, we still return success gracefully to user
      }
    }

    return NextResponse.json({
      success: true,
      message: "Formulir booking berhasil dikirim. Terima kasih!",
    });
  } catch (error) {
    console.error("Inquiry API error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server. Silakan coba kembali." },
      { status: 500 }
    );
  }
}
