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
  const quote = text(formData, "quote", 1200), displayName = text(formData, "display_name", 120), status = text(formData, "status", 20);
  if (!quote || !displayName) throw new Error("Review and display name are required.");
  if (!["draft", "published", "archived"].includes(status)) throw new Error("Invalid publishing status.");
  const consentVerified = formData.get("consent_verified") === "on";
  if (status === "published" && !consentVerified) throw new Error("Consent must be verified before publishing.");
  return { quote, display_name: displayName, learner_type: text(formData, "learner_type", 120), photo_url: text(formData, "photo_url", 1000) || null, consent_verified: consentVerified, status, updated_by: userId };
}
const refresh = () => { revalidatePath("/admin"); revalidatePath("/"); };
export async function createTestimonial(formData) {
  const { supabase, userId } = await requireAdmin();
  const { error } = await supabase.from("testimonials").insert({ ...payload(formData, userId), created_by: userId });
  if (error) throw new Error(error.message); refresh();
}
export async function updateTestimonial(formData) {
  const { supabase, userId } = await requireAdmin(); const id = text(formData, "id", 50);
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Invalid testimonial identifier.");
  const { error } = await supabase.from("testimonials").update(payload(formData, userId)).eq("id", id);
  if (error) throw new Error(error.message); refresh();
}
export async function deleteTestimonial(formData) {
  const { supabase } = await requireAdmin(); const id = text(formData, "id", 50);
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Invalid testimonial identifier.");
  const { error } = await supabase.from("testimonials").delete().eq("id", id);
  if (error) throw new Error(error.message); refresh();
}
