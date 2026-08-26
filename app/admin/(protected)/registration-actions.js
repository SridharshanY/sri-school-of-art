"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function updateRegistrationStatus(id, status) {
  const allowed = ["new", "contacted", "trial_booked", "enrolled", "closed"];
  if (!/^[0-9a-f-]{36}$/i.test(String(id)) || !allowed.includes(status)) throw new Error("Invalid registration update.");
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims(); const userId = claimsData?.claims?.sub;
  if (!userId) throw new Error("You must sign in again.");
  const { data: admin } = await supabase.from("admin_users").select("active").eq("user_id", userId).maybeSingle();
  if (!admin?.active) throw new Error("Administrator access is required.");
  const { error } = await supabase.from("registrations").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
}
