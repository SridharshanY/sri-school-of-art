"use server";

import { createClient } from "@/lib/supabase/server";

const text = (formData, key, max = 500) => String(formData.get(key) || "").trim().slice(0, max);

export async function submitRegistration(formData) {
  if (text(formData, "website", 100)) return { ok: true };
  const studentName = text(formData, "studentName", 120);
  const phone = text(formData, "phone", 30);
  if (!studentName || phone.length < 8) throw new Error("Enter a valid name and phone number.");
  const ageValue = text(formData, "age", 3);
  const age = ageValue ? Number.parseInt(ageValue, 10) : null;
  if (age !== null && (age < 3 || age > 100)) throw new Error("Enter a valid age.");
  const email = text(formData, "email", 200);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email address.");
  const full = formData.get("formType") === "full";
  const referenceCode = `SSA-${crypto.randomUUID().replaceAll("-", "").slice(0, 8).toUpperCase()}`;
  const supabase = await createClient();
  const { error } = await supabase.from("registrations").insert({
    reference_code: referenceCode,
    student_name: studentName,
    age,
    guardian_name: text(formData, "guardianName", 120) || null,
    phone,
    email: email || null,
    selected_class_name: full ? text(formData, "selectedClass", 160) : text(formData, "interest", 160),
    preferred_batch: full ? text(formData, "preferredBatch", 120) : "Trial class",
    learning_mode: text(formData, "mode", 80) || "offline",
    previous_experience: full ? text(formData, "experience", 240) : text(formData, "ageGroup", 80),
    message: text(formData, "message", 1200)
  });
  if (error) throw new Error("We could not save your request. Please try again or use WhatsApp.");
  return { ok: true, referenceCode };
}
