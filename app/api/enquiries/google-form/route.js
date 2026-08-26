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

export async function POST(request) {
  if (!validSecret(request.headers.get("x-webhook-secret"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const name = clean(body.name, 120), message = clean(body.message, 2000);
  if (!name || !message) return NextResponse.json({ error: "Name and message are required" }, { status: 400 });
  const admin = createAdminClient();
  const { error } = await admin.from("enquiries").insert({ name, phone: clean(body.phone, 30) || null, email: clean(body.email, 200) || null, subject: clean(body.subject, 200), message, source: "google_form" });
  if (error) return NextResponse.json({ error: "Could not save enquiry" }, { status: 500 });
  return NextResponse.json({ ok: true }, { status: 201 });
}
