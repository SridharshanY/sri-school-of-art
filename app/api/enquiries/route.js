import { createAdminClient } from "@/lib/supabase/admin";

function reject(error, status = 400) {
  return Response.json({ error }, { status });
}

export async function POST(request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return reject("Please submit through the school website.", 403);
  }
  if (request.headers.get("content-type")?.split(";")[0] !== "application/x-www-form-urlencoded") {
    return reject("Expected form data.", 415);
  }
  const length = Number(request.headers.get("content-length"));
  if (!length || length > 32000) return reject("Invalid form size.", 413);

  const fields = new URLSearchParams(await request.text());
  const read = key => (fields.get(key) || "").trim();
  const name = read("name");
  const phone = read("phone");
  const email = read("email");
  const message = read("message");
  if (read("website") || !name || !message || name.length > 120 || message.length > 2000) {
    return reject("Enter your name and a message of up to 2,000 characters.");
  }
  if (!phone && !email) return reject("Enter a phone number or email so we can reply.");
  if (phone && (phone.length > 30 || !/^\+?[\d ().-]+$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g, "")))) {
    return reject("Enter a phone number with 7 to 15 digits.");
  }
  if (email && (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    return reject("Enter a valid email address.");
  }

  try {
    const { error } = await createAdminClient().from("enquiries").insert({
      name, phone: phone || null, email: email || null,
      message, subject: "General enquiry", source: "website"
    });
    if (!error) return Response.json({ ok: true }, { status: 201 });
  } catch {
    // Keep configuration and database details private.
  }
  return reject("We couldn't save your enquiry. Please try again later or contact us on WhatsApp.", 503);
}
