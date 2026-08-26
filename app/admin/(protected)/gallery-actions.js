"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const BUCKET = "gallery";
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Map([["image/jpeg", "jpg"], ["image/png", "png"], ["image/webp", "webp"]]);

async function requireAdmin() {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) throw new Error("You must sign in again.");
  const { data: admin } = await supabase.from("admin_users").select("active").eq("user_id", userId).maybeSingle();
  if (!admin?.active) throw new Error("Administrator access is required.");
  return userId;
}

const text = (formData, key, max = 500) => String(formData.get(key) || "").trim().slice(0, max);

function basePayload(formData, userId) {
  const title = text(formData, "title", 120);
  const category = text(formData, "category", 80);
  const altText = text(formData, "alt_text", 240);
  const status = text(formData, "status", 20);
  if (!title || !category || !altText) throw new Error("Title, category and alternative text are required.");
  if (!["draft", "published", "archived"].includes(status)) throw new Error("Invalid publishing status.");
  return { title, category, alt_text: altText, caption: text(formData, "caption", 500), status, updated_by: userId };
}

function getImage(formData, required) {
  const image = formData.get("image");
  if (!(image instanceof File) || image.size === 0) {
    if (required) throw new Error("Choose an image to upload.");
    return null;
  }
  if (!ALLOWED_TYPES.has(image.type)) throw new Error("Upload a JPG, PNG or WebP image.");
  if (image.size > MAX_IMAGE_BYTES) throw new Error("The image must be 5 MB or smaller.");
  return image;
}

async function uploadImage(storage, image) {
  const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${ALLOWED_TYPES.get(image.type)}`;
  const { error } = await storage.from(BUCKET).upload(path, await image.arrayBuffer(), { contentType: image.type, upsert: false });
  if (error) throw new Error(`Image upload failed: ${error.message}`);
  return { path };
}

const refresh = () => { revalidatePath("/admin"); revalidatePath("/gallery"); revalidatePath("/"); };

export async function createGalleryItem(formData) {
  const userId = await requireAdmin();
  const admin = createAdminClient();
  const uploaded = await uploadImage(admin.storage, getImage(formData, true));
  const { error } = await admin.from("gallery_items").insert({ ...basePayload(formData, userId), image_url: uploaded.path, image_public_id: uploaded.path, created_by: userId });
  if (error) {
    await admin.storage.from(BUCKET).remove([uploaded.path]);
    throw new Error(error.message);
  }
  refresh();
}

export async function updateGalleryItem(formData) {
  const userId = await requireAdmin();
  const id = text(formData, "id", 50);
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Invalid gallery item identifier.");
  const admin = createAdminClient();
  const { data: current, error: readError } = await admin.from("gallery_items").select("image_url,image_public_id").eq("id", id).single();
  if (readError) throw new Error(readError.message);
  const image = getImage(formData, false);
  const uploaded = image ? await uploadImage(admin.storage, image) : null;
  const { error } = await admin.from("gallery_items").update({ ...basePayload(formData, userId), image_url: uploaded?.path || current.image_url, image_public_id: uploaded?.path || current.image_public_id }).eq("id", id);
  if (error) {
    if (uploaded) await admin.storage.from(BUCKET).remove([uploaded.path]);
    throw new Error(error.message);
  }
  if (uploaded && current.image_public_id) await admin.storage.from(BUCKET).remove([current.image_public_id]);
  refresh();
}

export async function deleteGalleryItem(formData) {
  await requireAdmin();
  const id = text(formData, "id", 50);
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Invalid gallery item identifier.");
  const admin = createAdminClient();
  const { data: current } = await admin.from("gallery_items").select("image_public_id").eq("id", id).maybeSingle();
  const { error } = await admin.from("gallery_items").delete().eq("id", id);
  if (error) throw new Error(error.message);
  if (current?.image_public_id) await admin.storage.from(BUCKET).remove([current.image_public_id]);
  refresh();
}
