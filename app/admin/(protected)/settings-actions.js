"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const text = (formData, key, max = 1000) => String(formData.get(key) || "").trim().slice(0, max);
const checked = (formData, key) => formData.get(key) === "on";

function safeUrl(formData, key) {
  const value = text(formData, key, 1000);
  if (value && !/^https:\/\//i.test(value)) throw new Error("Social links must begin with https://");
  return value;
}

export async function saveSiteSettings(formData) {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) throw new Error("You must sign in again.");

  const { data: admin } = await supabase.from("admin_users").select("active").eq("user_id", userId).maybeSingle();
  if (!admin?.active) throw new Error("Administrator access is required.");

  const whatsappDisplay = text(formData, "whatsapp_number", 30);
  const whatsappNumber = whatsappDisplay.replace(/\D/g, "");
  if (whatsappNumber.length < 10 || whatsappNumber.length > 15) throw new Error("Enter a valid WhatsApp number including country code.");

  const settingValue = {
    schoolName: text(formData, "school_name", 120) || "Sri School of Art",
    whatsappNumber,
    whatsappDisplay: whatsappDisplay || `+${whatsappNumber}`,
    phoneNumber: text(formData, "phone_number", 30),
    email: text(formData, "email", 254),
    address: text(formData, "address", 1000),
    workingHours: text(formData, "working_hours", 1000),
    instagramUrl: safeUrl(formData, "instagram_url"),
    facebookUrl: safeUrl(formData, "facebook_url"),
    youtubeUrl: safeUrl(formData, "youtube_url"),
    showSeatAvailability: checked(formData, "show_seat_availability"),
    acceptTrialRequests: checked(formData, "accept_trial_requests"),
    showWhatsAppButton: checked(formData, "show_whatsapp_button"),
    publishGoogleForm: checked(formData, "publish_google_form")
  };

  const { error } = await supabase.from("site_settings").upsert({
    setting_key: "contact",
    setting_value: settingValue,
    is_public: true,
    updated_by: userId,
    updated_at: new Date().toISOString()
  });
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
  return { ok: true };
}
