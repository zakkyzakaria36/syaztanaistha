import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requirePortfolioAdmin() {
  const supabase = await createClient();
  if (!supabase) redirect("/admin/login?setup=missing");

  const { data, error: userError } = await supabase.auth.getUser();
  const user = data?.user;
  if (userError || !user?.id) redirect("/admin/login");

  const { data: admin, error } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !admin) redirect("/admin/login?setup=not-allowed");

  return { supabase, userId: user.id };
}
