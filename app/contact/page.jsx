import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Clock3,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Play
} from "lucide-react";
import PageHero from "@/components/PageHero";
import ContactForm from "@/components/ContactForm";
import GoogleMapEmbed from "@/components/GoogleMapEmbed";
import { getPublicSiteSettings } from "@/lib/site-settings";

export const metadata = {
  title: "Contact",
  description:
    "Contact Sri School of Art about classes, trial sessions, workshops, camps and creative events."
};

function getContactItems(settings) {
return [
  {
    icon: MapPin,
    label: "Studio location",
    value: settings.address || "Location pinned below",
    note: "Open the map for directions",
    tone: "yellow"
  },
  {
    icon: Phone,
    label: "Phone",
    value: settings.phoneNumber || "Number to be added",
    note: settings.phoneNumber ? "Tap to call the school" : "Add a verified click-to-call number",
    tone: "coral",
    href: settings.phoneNumber ? `tel:${settings.phoneNumber.replace(/[^+\d]/g, "")}` : undefined
  },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: settings.whatsappDisplay,
    note: "Tap to start a WhatsApp conversation",
    tone: "mint",
    id: "whatsapp",
    href: settings.whatsappUrl
  },
  {
    icon: Mail,
    label: "Email",
    value: settings.email || "Email to be added",
    note: "Add the school’s monitored inbox",
    tone: "sky",
    href: settings.email ? `mailto:${settings.email}` : undefined
  }
];
}

export default async function ContactPage() {
  const settings = await getPublicSiteSettings();
  const contactItems = getContactItems(settings);
  return (
    <main id="main-content">
      <PageHero
        eyebrow="Contact Sri School of Art"
        title="Questions are welcome. Curiosity is"
        highlight="encouraged."
        text="Ask about a class, workshop, trial session or creative event. We’ll point you in the right direction."
        tone="sky"
        cta={{ label: "Book a trial", href: "/registration/" }}
      />

      <section className="section contact-options" id="page-content">
        <div className="container">
          <div className="contact-card-grid">
            {contactItems.map((item) => {
              const Card = item.href ? "a" : "article";
              return (
              <Card
                className={`contact-card tone-${item.tone}`}
                key={item.label}
                id={item.id}
                href={item.href}
                target={item.href ? "_blank" : undefined}
                rel={item.href ? "noreferrer" : undefined}
              >
                <item.icon size={24} aria-hidden="true" />
                <small>{item.label}</small>
                <strong>{item.value}</strong>
                <span>{item.note}</span>
              </Card>
              );
            })}
          </div>
          {!settings.phoneNumber || !settings.email || !settings.address ? (
            <p className="content-disclaimer">Some public contact details have not yet been added by the school.</p>
          ) : null}
        </div>
      </section>

      <section className="section contact-main-section">
        <div className="container contact-main-grid">
          <div className="contact-form-panel">
            <p className="eyebrow">Send an enquiry</p>
            <h2>Tell us how we can help.</h2>
            <p>
              Complete the form below. Your response is recorded in the
              school&apos;s Google Form so the team can follow up with the
              right class, timing or workshop information.
            </p>
            <ContactForm />
          </div>
          <div className="contact-side">
            <GoogleMapEmbed large />
            <div className="hours-card">
              <div className="hours-heading">
                <Clock3 size={22} aria-hidden="true" />
                <div>
                  <small>Working hours</small>
                  <strong>{settings.schoolName}</strong>
                </div>
              </div>
              <p style={{ whiteSpace: "pre-line" }}>{settings.workingHours || "Contact the school to confirm current hours."}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section faq-section" id="faq">
        <div className="container faq-grid">
          <div>
            <p className="eyebrow">Common questions</p>
            <h2>A few things learners often ask.</h2>
            <p>
              Still unsure? Send an enquiry and we’ll help you choose without
              pressure.
            </p>
          </div>
          <div className="faq-list">
            <details>
              <summary>Do I need previous art experience?</summary>
              <p>
                No. Several classes are designed for complete beginners, and we
                recommend a starting level based on age and goals.
              </p>
            </details>
            <details>
              <summary>Are materials included?</summary>
              <p>
                It depends on the class. Every course card states whether
                materials are included, shared or purchased separately.
              </p>
            </details>
            <details>
              <summary>Can adults join as beginners?</summary>
              <p>
                Absolutely. Adult hobby classes are paced for relaxed learning
                and do not assume prior training.
              </p>
            </details>
            <details>
              <summary>Are online classes available?</summary>
              <p>
                Selected programmes can be offered online. Confirm the current
                schedule and materials setup when registering.
              </p>
            </details>
          </div>
        </div>
      </section>

      <section className="section social-band">
        <div className="container social-band-inner">
          <div>
            <p className="eyebrow">Follow the making</p>
            <h2>New artwork, workshops and studio moments.</h2>
          </div>
          <div className="social-band-links">
            <a href={settings.instagramUrl || "#instagram"} target={settings.instagramUrl ? "_blank" : undefined} rel={settings.instagramUrl ? "noreferrer" : undefined}>
              <Camera size={19} aria-hidden="true" /> Instagram
            </a>
            <a href={settings.youtubeUrl || "#youtube"} target={settings.youtubeUrl ? "_blank" : undefined} rel={settings.youtubeUrl ? "noreferrer" : undefined}>
              <Play size={19} aria-hidden="true" /> YouTube
            </a>
            <Link href="/gallery/">
              Gallery <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
