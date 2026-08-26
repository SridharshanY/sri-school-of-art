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

const text = (formData, key, max = 300) => String(formData.get(key) || "").trim().slice(0, max);

function payload(formData, userId) {
  const title = text(formData, "title", 120);
  const status = text(formData, "status", 20);
  if (!title) throw new Error("Workshop title is required.");
  if (!["draft", "published", "archived"].includes(status)) throw new Error("Invalid publishing status.");
  const fee = text(formData, "fee", 20);
  const seats = text(formData, "available_seats", 10);
  return {
    title,
    description: text(formData, "description", 1200),
    event_date: text(formData, "event_date", 10) || null,
    start_time: text(formData, "start_time", 8) || null,
    end_time: text(formData, "end_time", 8) || null,
    age_group: text(formData, "age_group", 80) || "All ages",
    fee: fee ? Math.max(0, Number(fee)) : null,
    available_seats: seats ? Math.max(0, Number.parseInt(seats, 10)) : null,
    status,
    updated_by: userId
  };
}

function refresh() {
  revalidatePath("/admin");
  revalidatePath("/workshops");
  revalidatePath("/registration");
  revalidatePath("/");
}

export async function createWorkshop(formData) {
  const { supabase, userId } = await requireAdmin();
  const values = payload(formData, userId);
  const slug = values.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "workshop";
  const { error } = await supabase.from("workshops").insert({ ...values, slug: `${slug}-${Date.now().toString(36)}`, created_by: userId });
  if (error) throw new Error(error.message);
  refresh();
}

export async function updateWorkshop(formData) {
  const { supabase, userId } = await requireAdmin();
  const id = text(formData, "id", 50);
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Invalid workshop identifier.");
  const { error } = await supabase.from("workshops").update(payload(formData, userId)).eq("id", id);
  if (error) throw new Error(error.message);
  refresh();
}

export async function deleteWorkshop(formData) {
  const { supabase } = await requireAdmin();
  const id = text(formData, "id", 50);
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Invalid workshop identifier.");
  const { error } = await supabase.from("workshops").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refresh();
}
