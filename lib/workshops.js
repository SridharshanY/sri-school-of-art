import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const tones = ["sky", "yellow", "coral", "purple", "mint", "pink"];

function formatTime(value) {
  if (!value) return "Time to be announced";
  const [hour, minute] = value.split(":").map(Number);
  return new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" })
    .format(new Date(2000, 0, 1, hour, minute));
}

function toEvent(row, index) {
  const date = row.event_date ? new Date(`${row.event_date}T00:00:00`) : null;
  const time = row.start_time
    ? `${formatTime(row.start_time)}${row.end_time ? `–${formatTime(row.end_time)}` : ""}`
    : "Time to be announced";

  return {
    id: row.slug,
    date: date ? String(date.getDate()).padStart(2, "0") : "TBA",
    month: date ? date.toLocaleString("en-IN", { month: "short" }).toUpperCase() : "",
    fullDate: date ? date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "Date to be announced",
    title: row.title,
    time,
    age: row.age_group,
    fee: row.fee == null ? "Ask for fee" : `₹${Number(row.fee).toLocaleString("en-IN")}`,
    seats: row.available_seats ?? 0,
    category: "Creative",
    tone: tones[index % tones.length],
    description: row.description
  };
}

export async function getPublishedWorkshops() {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("workshops")
    .select("slug,title,description,event_date,start_time,end_time,age_group,fee,available_seats")
    .eq("status", "published")
    .order("event_date");
  if (error) {
    console.error("Published workshops query failed:", error.message);
    return [];
  }
  return data.map(toEvent);
}
