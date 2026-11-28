export const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ndhmzlyeoqsufbhlubsv.supabase.co";

export const supabasePublishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  "sb_publishable_QitlalSDidN9MVsaxEYkAQ_4sp6JXbZ";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);
