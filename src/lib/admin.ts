import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requirePortfolioAdmin() {
  const supabase = await createClient();
  if (!supabase) redirect("/admin/login?setup=missing");

  const { data: claims, error: claimsError } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (claimsError || typeof userId !== "string") redirect("/admin/login");

  const { data: admin, error } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (error || !admin) redirect("/admin/login?setup=not-allowed");

  return { supabase, userId };
}
