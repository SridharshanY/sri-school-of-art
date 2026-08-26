import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function validSecret(received) {
  const expected = process.env.GOOGLE_FORM_WEBHOOK_SECRET;
  if (!expected || !received) return false;
  const a = Buffer.from(received), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

const clean = (value, max = 1000) => String(value || "").trim().slice(0, max);

function firstResponse(responses, titles) {
  for (const title of titles) {
    const value = responses?.[title];
    if (Array.isArray(value) && value[0]) return clean(value[0]);
    if (value) return clean(value);
  }
  return "";
}

function parseFallbackResponses(message) {
  try {
    const responses = JSON.parse(message);
    if (!responses || typeof responses !== "object" || Array.isArray(responses)) return null;
    return responses;
  } catch {
    return null;
  }
}

export async function POST(request) {
  if (!validSecret(request.headers.get("x-webhook-secret"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const rawMessage = clean(body.message, 5000);
  const responses = parseFallbackResponses(rawMessage);
  const name = clean(body.name, 120) || firstResponse(responses, ["Name", "Student name", "Your name"]);
  const phone = clean(body.phone, 30) || firstResponse(responses, ["Phone number(What's App)", "Phone number", "Phone / WhatsApp", "WhatsApp number"]);
  const email = clean(body.email, 200) || firstResponse(responses, ["Email ID", "Email address", "Email"]);
  const student = firstResponse(responses, ["Student name"]);
  const age = firstResponse(responses, ["Age"]);
  const subject = clean(body.subject, 200) || (student ? `Student enquiry: ${student}` : "General enquiry");
  const message = responses
    ? Object.entries(responses).filter(([key]) => key !== "Timestamp").map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(", ") : value}`).join("\n").slice(0, 2000)
    : rawMessage;
  if (!name || !message) return NextResponse.json({ error: "Name and message are required" }, { status: 400 });
  const admin = createAdminClient();
  const { error } = await admin.from("enquiries").insert({ name, phone: phone || null, email: email || null, subject: age && !body.subject ? `${subject} (Age ${age})` : subject, message, source: "google_form" });
  if (error) return NextResponse.json({ error: "Could not save enquiry" }, { status: 500 });
  return NextResponse.json({ ok: true }, { status: 201 });
}
