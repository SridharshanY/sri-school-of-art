"use client";

import { useState } from "react";

export default function ContactForm() {
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    setPending(true);
    setFeedback(null);
    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new URLSearchParams(new FormData(form))
      });
      const result = await response.json();
      if (response.ok && result.ok) {
        form.reset();
        setFeedback({ message: "Thank you! The school received your enquiry." });
      } else {
        setFeedback({ error: true, message: result.error || "Please try again." });
      }
    } catch {
      setFeedback({ error: true, message: "We couldn't confirm receipt. Check your connection and try again." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="trial-form enquiry-form" action="/api/enquiries/" method="post" onSubmit={submit}>
      <fieldset className="form-grid" disabled={pending}>
        <label className="span-2"><span>Your name</span>
          <input name="name" autoComplete="name" required maxLength={120} />
        </label>
        <label><span>Phone or WhatsApp</span>
          <input name="phone" type="tel" autoComplete="tel" maxLength={30} />
        </label>
        <label><span>Email</span>
          <input name="email" type="email" autoComplete="email" maxLength={200} />
        </label>
        <label className="span-2"><span>Message</span>
          <textarea name="message" rows={5} required maxLength={2000} placeholder="Which class or workshop interests you?" />
        </label>
        <input hidden name="website" autoComplete="off" />
      </fieldset>
      <button className="btn btn-primary" disabled={pending} type="submit">
        {pending ? "Sending…" : "Send enquiry"}
      </button>
      {feedback && <p role={feedback.error ? "alert" : "status"}>{feedback.message}</p>}
    </form>
  );
}
