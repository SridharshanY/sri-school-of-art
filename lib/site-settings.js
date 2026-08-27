import { createClient } from "@/lib/supabase/server";
import { createWhatsAppUrl, WHATSAPP_DISPLAY, WHATSAPP_NUMBER } from "@/lib/contact";

export const DEFAULT_SITE_SETTINGS = {
  schoolName: "Sri School of Art",
  whatsappNumber: WHATSAPP_NUMBER,
  whatsappDisplay: WHATSAPP_DISPLAY,
  phoneNumber: "",
  email: "",
  address: "",
  workingHours: "Wednesday–Friday: 3:00 PM–7:00 PM\nSaturday–Sunday: 9:00 AM–7:00 PM",
  instagramUrl: "",
  facebookUrl: "",
  youtubeUrl: "",
  showSeatAvailability: true,
  acceptTrialRequests: true,
  showWhatsAppButton: true,
  publishGoogleForm: true
};

export function normaliseSiteSettings(value = {}) {
  const settings = { ...DEFAULT_SITE_SETTINGS, ...(value || {}) };
  const digits = String(settings.whatsappNumber || "").replace(/\D/g, "") || WHATSAPP_NUMBER;
  return {
    ...settings,
    whatsappNumber: digits,
    whatsappDisplay: settings.whatsappDisplay || `+${digits}`,
    whatsappUrl: createWhatsAppUrl(
      "Hello Sri School of Art, I'd like to know more about your classes.",
      digits
    )
  };
}

export async function getPublicSiteSettings() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("setting_value")
      .eq("setting_key", "contact")
      .eq("is_public", true)
      .maybeSingle();
    if (error) return normaliseSiteSettings();
    return normaliseSiteSettings(data?.setting_value);
  } catch {
    return normaliseSiteSettings();
  }
}
