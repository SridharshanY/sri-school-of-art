import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const tones = ["yellow", "sky", "coral", "purple", "mint", "pink"];

export async function getPublishedTestimonials() {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data, error } = await supabase.from("testimonials").select("id,quote,display_name,learner_type,photo_url").eq("status", "published").eq("consent_verified", true).order("sort_order").order("created_at", { ascending: false });
  if (error) {
    console.error("Published testimonials query failed:", error.message);
    return [];
  }
  return data.map((item, index) => ({ ...item, name: item.display_name, type: item.learner_type, tone: tones[index % tones.length] }));
}
