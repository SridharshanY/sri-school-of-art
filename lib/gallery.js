import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createAdminClient } from "@/lib/supabase/admin";

async function withSignedImages(items, admin) {
  return Promise.all(items.map(async (item) => {
    if (!item.image_public_id) return { ...item, image: item.image_url, alt: item.alt_text };
    const { data, error } = await admin.storage.from("gallery").createSignedUrl(item.image_public_id, 3600);
    return { ...item, image: error ? "" : data.signedUrl, alt: item.alt_text };
  }));
}

export async function getPublishedGalleryItems() {
  if (!isSupabaseConfigured()) return [];
  const admin = createAdminClient();
  const { data, error } = await admin.from("gallery_items").select("id,title,category,image_url,image_public_id,alt_text,caption").eq("status", "published").order("sort_order").order("created_at", { ascending: false });
  if (error) {
    console.error("Published gallery query failed:", error.message);
    return [];
  }
  return withSignedImages(data, admin);
}

export async function getAdminGalleryItems() {
  if (!isSupabaseConfigured()) return [];
  const admin = createAdminClient();
  const { data, error } = await admin.from("gallery_items").select("*").order("sort_order").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  const signed = await withSignedImages(data, admin);
  return signed.map((item) => ({ ...item, preview_url: item.image }));
}
