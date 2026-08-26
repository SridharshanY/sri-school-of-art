import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function getPublishedGalleryItems() {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data, error } = await supabase.from("gallery_items").select("id,title,category,image_url,alt_text,caption").eq("status", "published").order("sort_order").order("created_at", { ascending: false });
  if (error) {
    console.error("Published gallery query failed:", error.message);
    return [];
  }
  return data.map((item) => ({ ...item, image: item.image_url, alt: item.alt_text }));
}
