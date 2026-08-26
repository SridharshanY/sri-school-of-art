import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function getActiveAnnouncement() {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const now = new Date().toISOString();
  const { data, error } = await supabase.from("announcements").select("id,title,message,link_label,link_url").eq("status", "published").or(`starts_at.is.null,starts_at.lte.${now}`).or(`ends_at.is.null,ends_at.gte.${now}`).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (error) {
    console.error("Active announcement query failed:", error.message);
    return null;
  }
  return data;
}
