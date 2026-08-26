"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims(); const userId = claimsData?.claims?.sub;
  if (!userId) throw new Error("You must sign in again.");
  const { data: admin } = await supabase.from("admin_users").select("active").eq("user_id", userId).maybeSingle();
  if (!admin?.active) throw new Error("Administrator access is required.");
  return { supabase, userId };
}
const text = (formData, key, max = 500) => String(formData.get(key) || "").trim().slice(0, max);
function dateValue(formData, key) {
  const value = text(formData, key, 30); if (!value) return null;
  const date = new Date(value); if (Number.isNaN(date.getTime())) throw new Error("Invalid announcement date.");
  return date.toISOString();
}
function payload(formData, userId) {
  const title = text(formData, "title", 120), status = text(formData, "status", 20), linkUrl = text(formData, "link_url", 1000);
  if (!title) throw new Error("Announcement title is required.");
  if (!["draft", "published", "archived"].includes(status)) throw new Error("Invalid publishing status.");
  if (linkUrl && !linkUrl.startsWith("/") && !/^https:\/\//i.test(linkUrl)) throw new Error("Use an HTTPS link or an internal /page link.");
  const startsAt = dateValue(formData, "starts_at"), endsAt = dateValue(formData, "ends_at");
  if (startsAt && endsAt && new Date(endsAt) <= new Date(startsAt)) throw new Error("End date must be after the start date.");
  return { title, message: text(formData, "message", 500), link_label: text(formData, "link_label", 80) || null, link_url: linkUrl || null, starts_at: startsAt, ends_at: endsAt, status, updated_by: userId };
}
const refresh = () => revalidatePath("/", "layout");
export async function createAnnouncement(formData) {
  const { supabase, userId } = await requireAdmin(); const { error } = await supabase.from("announcements").insert({ ...payload(formData, userId), created_by: userId });
  if (error) throw new Error(error.message); refresh();
}
export async function updateAnnouncement(formData) {
  const { supabase, userId } = await requireAdmin(); const id = text(formData, "id", 50);
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Invalid announcement identifier.");
  const { error } = await supabase.from("announcements").update(payload(formData, userId)).eq("id", id);
  if (error) throw new Error(error.message); refresh();
}
export async function deleteAnnouncement(formData) {
  const { supabase } = await requireAdmin(); const id = text(formData, "id", 50);
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Invalid announcement identifier.");
  const { error } = await supabase.from("announcements").delete().eq("id", id);
  if (error) throw new Error(error.message); refresh();
}
