import AdminPortal from "@/components/AdminPortal";
import { createClient } from "@/lib/supabase/server";
import { getAdminGalleryItems } from "@/lib/gallery";
import { normaliseSiteSettings } from "@/lib/site-settings";

export const metadata = {
  title: "Admin Portal",
  description: "Administration portal for Sri School of Art.",
  robots: {
    index: false,
    follow: false
  }
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();
  const [{ data: classes = [] }, { data: workshops = [] }, gallery, { data: testimonials = [] }, { data: announcements = [] }, { data: registrations = [] }, { data: enquiries = [] }, { data: settingsRow }] = await Promise.all([
    supabase.from("classes").select("*").order("sort_order").order("created_at"),
    supabase.from("workshops").select("*").order("event_date"),
    getAdminGalleryItems(),
    supabase.from("testimonials").select("*").order("sort_order").order("created_at", { ascending: false }),
    supabase.from("announcements").select("*").order("created_at", { ascending: false }),
    supabase.from("registrations").select("*").order("created_at", { ascending: false }),
    supabase.from("enquiries").select("*").order("created_at", { ascending: false }),
    supabase.from("site_settings").select("setting_value").eq("setting_key", "contact").maybeSingle()
  ]);

  return <AdminPortal databaseClasses={classes} databaseWorkshops={workshops} databaseGallery={gallery} databaseTestimonials={testimonials} databaseAnnouncements={announcements} databaseRegistrations={registrations} databaseEnquiries={enquiries} databaseSettings={normaliseSiteSettings(settingsRow?.setting_value)} />;
}
