"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims(); const userId = claimsData?.claims?.sub;
  if (!userId) throw new Error("You must sign in again.");
  const { data: admin } = await supabase.from("admin_users").select("active").eq("user_id", userId).maybeSingle();
  if (!admin?.active) throw new Error("Administrator access is required.");
  return supabase;
}
export async function updateEnquiry(formData) {
  const id = String(formData.get("id") || ""), status = String(formData.get("status") || ""), adminNotes = String(formData.get("admin_notes") || "").trim().slice(0, 2000);
  if (!/^[0-9a-f-]{36}$/i.test(id) || !["new", "in_progress", "resolved", "closed"].includes(status)) throw new Error("Invalid enquiry update.");
  const supabase = await requireAdmin(); const { error } = await supabase.from("enquiries").update({ status, admin_notes: adminNotes }).eq("id", id);
  if (error) throw new Error(error.message); revalidatePath("/admin");
}
export async function deleteEnquiry(formData) {
  const id = String(formData.get("id") || ""); if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Invalid enquiry identifier.");
  const supabase = await requireAdmin(); const { error } = await supabase.from("enquiries").delete().eq("id", id);
  if (error) throw new Error(error.message); revalidatePath("/admin");
}
export async function markAllEnquiriesInProgress() {
  const supabase = await requireAdmin(); const { error } = await supabase.from("enquiries").update({ status: "in_progress" }).eq("status", "new");
  if (error) throw new Error(error.message); revalidatePath("/admin");
}
