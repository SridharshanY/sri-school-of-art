"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) throw new Error("You must sign in again.");
  const { data: admin } = await supabase.from("admin_users").select("active").eq("user_id", userId).maybeSingle();
  if (!admin?.active) throw new Error("Administrator access is required.");
  return { supabase, userId };
}

const text = (formData, key, max = 500) => String(formData.get(key) || "").trim().slice(0, max);

function payload(formData, userId) {
  const title = text(formData, "title", 120);
  const category = text(formData, "category", 80);
  const imageUrl = text(formData, "image_url", 1000);
  const altText = text(formData, "alt_text", 240);
  const status = text(formData, "status", 20);
  if (!title || !category || !imageUrl || !altText) throw new Error("Title, category, image URL and alternative text are required.");
  if (!imageUrl.startsWith("/") && !/^https:\/\//i.test(imageUrl)) throw new Error("Use an HTTPS image URL or an existing /images path.");
  if (!["draft", "published", "archived"].includes(status)) throw new Error("Invalid publishing status.");
  return { title, category, image_url: imageUrl, alt_text: altText, caption: text(formData, "caption", 500), status, updated_by: userId };
}

const refresh = () => { revalidatePath("/admin"); revalidatePath("/gallery"); revalidatePath("/"); };

export async function createGalleryItem(formData) {
  const { supabase, userId } = await requireAdmin();
  const { error } = await supabase.from("gallery_items").insert({ ...payload(formData, userId), created_by: userId });
  if (error) throw new Error(error.message);
  refresh();
}

export async function updateGalleryItem(formData) {
  const { supabase, userId } = await requireAdmin();
  const id = text(formData, "id", 50);
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Invalid gallery item identifier.");
  const { error } = await supabase.from("gallery_items").update(payload(formData, userId)).eq("id", id);
  if (error) throw new Error(error.message);
  refresh();
}

export async function deleteGalleryItem(formData) {
  const { supabase } = await requireAdmin();
  const id = text(formData, "id", 50);
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Invalid gallery item identifier.");
  const { error } = await supabase.from("gallery_items").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refresh();
}
