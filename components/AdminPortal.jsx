"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClass, deleteClass, updateClass } from "@/app/admin/(protected)/classes/actions";
import { createWorkshop, deleteWorkshop, updateWorkshop } from "@/app/admin/(protected)/workshop-actions";
import { createGalleryItem, deleteGalleryItem, updateGalleryItem } from "@/app/admin/(protected)/gallery-actions";
import { createTestimonial, deleteTestimonial, updateTestimonial } from "@/app/admin/(protected)/testimonial-actions";
import { createAnnouncement, deleteAnnouncement, updateAnnouncement } from "@/app/admin/(protected)/announcement-actions";
import { updateRegistrationStatus } from "@/app/admin/(protected)/registration-actions";
import { deleteEnquiry, markAllEnquiriesInProgress, updateEnquiry } from "@/app/admin/(protected)/enquiry-actions";
import { saveSiteSettings } from "@/app/admin/(protected)/settings-actions";
import {
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  ExternalLink,
  Eye,
  FileText,
  Image,
  Inbox,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquareQuote,
  MoreHorizontal,
  Palette,
  Pencil,
  Plus,
  Search,
  Settings,
  Sparkles,
  Trash2,
  Upload,
  UserRound,
  UsersRound,
  X
} from "lucide-react";
import styles from "@/app/admin/admin.module.css";

const navigation = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "classes", label: "Classes", icon: BookOpen },
  { id: "workshops", label: "Workshops", icon: CalendarDays },
  { id: "gallery", label: "Gallery", icon: Image },
  { id: "registrations", label: "Registrations", icon: FileText },
  { id: "testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { id: "enquiries", label: "Enquiries", icon: Inbox },
  { id: "announcements", label: "Announcements", icon: Megaphone },
  { id: "settings", label: "Site settings", icon: Settings }
];

const initialClasses = [
  {
    id: 1,
    name: "Drawing Foundations",
    group: "Ages 6–12",
    schedule: "Sat & Sun · 10:00 AM",
    fee: "₹1,800",
    seats: "5 seats",
    state: "Open"
  },
  {
    id: 2,
    name: "Watercolour Explorations",
    group: "Ages 10+",
    schedule: "Sunday · 4:00 PM",
    fee: "₹2,200",
    seats: "2 seats",
    state: "Open"
  },
  {
    id: 3,
    name: "Acrylic & Canvas",
    group: "Ages 13+",
    schedule: "Saturday · 3:00 PM",
    fee: "₹2,800",
    seats: "Full",
    state: "Full"
  },
  {
    id: 4,
    name: "Craft & Clay Studio",
    group: "Ages 6–11",
    schedule: "Saturday · 11:30 AM",
    fee: "₹2,000",
    seats: "8 seats",
    state: "Open"
  },
  {
    id: 5,
    name: "Adult Hobby Art",
    group: "Ages 18+",
    schedule: "Wednesday · 5:00 PM",
    fee: "₹2,400",
    seats: "4 seats",
    state: "Open"
  },
  {
    id: 6,
    name: "Portfolio Development",
    group: "Ages 13+",
    schedule: "By appointment",
    fee: "₹3,600",
    seats: "Draft",
    state: "Draft"
  }
];

const initialWorkshops = [
  {
    id: 1,
    name: "Monsoon Watercolour Landscapes",
    date: "02 Aug 2026",
    group: "Ages 12+",
    fee: "₹750",
    seats: 8,
    state: "Published"
  },
  {
    id: 2,
    name: "Independence Day Paper Craft",
    date: "15 Aug 2026",
    group: "Ages 6–11",
    fee: "₹450",
    seats: 12,
    state: "Published"
  },
  {
    id: 3,
    name: "Palette Knife Painting",
    date: "23 Aug 2026",
    group: "Ages 16+",
    fee: "₹950",
    seats: 6,
    state: "Draft"
  }
];

const galleryItems = [
  { id: 1, title: "Colourful Rainy Day", category: "Kids’ artwork", tone: "yellow" },
  { id: 2, title: "Quiet Afternoon", category: "Paintings", tone: "purple" },
  { id: 3, title: "Botanical Calm", category: "Watercolour", tone: "mint" },
  { id: 4, title: "Clay Garden Friends", category: "Craft projects", tone: "coral" },
  { id: 5, title: "City at Sunset", category: "Paintings", tone: "sky" },
  { id: 6, title: "Festival Lanterns", category: "Workshop photos", tone: "pink" }
];

const initialRegistrations = [
  {
    id: "SSA-1042",
    name: "Aarav K.",
    detail: "Age 9 · Drawing Foundations",
    date: "Today, 10:42 AM",
    status: "New"
  },
  {
    id: "SSA-1041",
    name: "Meera S.",
    detail: "Adult · Watercolour Explorations",
    date: "Today, 9:15 AM",
    status: "Contacted"
  },
  {
    id: "SSA-1040",
    name: "Pranav R.",
    detail: "Age 14 · Portfolio Development",
    date: "Yesterday",
    status: "Trial booked"
  },
  {
    id: "SSA-1039",
    name: "Nila M.",
    detail: "Age 7 · Craft & Clay Studio",
    date: "29 Jul 2026",
    status: "Enrolled"
  }
];

const testimonials = [
  {
    id: 1,
    quote:
      "The classes are patient, joyful and thoughtfully structured. My child looks forward to every weekend.",
    author: "Parent of a young learner",
    state: "Published"
  },
  {
    id: 2,
    quote:
      "I learned how to develop my own ideas instead of simply copying a picture.",
    author: "Teen learner",
    state: "Published"
  },
  {
    id: 3,
    quote:
      "The pace felt comfortable, and finishing my first canvas was genuinely special.",
    author: "Adult beginner",
    state: "Draft"
  }
];

const enquiries = [
  {
    id: 1,
    person: "Kavitha",
    subject: "Weekend batch for an 8-year-old",
    channel: "Google Form",
    time: "18 minutes ago",
    unread: true
  },
  {
    id: 2,
    person: "Rahul",
    subject: "Adult acrylic class availability",
    channel: "WhatsApp",
    time: "1 hour ago",
    unread: true
  },
  {
    id: 3,
    person: "Priya",
    subject: "Birthday art workshop enquiry",
    channel: "Google Form",
    time: "Yesterday",
    unread: false
  }
];

const announcements = [
  {
    id: 1,
    title: "New August weekend batches",
    detail: "Shown on the homepage announcement bar.",
    state: "Live"
  },
  {
    id: 2,
    title: "Holiday camp registrations opening soon",
    detail: "Scheduled for 05 August 2026.",
    state: "Scheduled"
  }
];

const viewCopy = {
  dashboard: {
    title: "Good morning, Sri.",
    description: "Here’s what is happening across the school today."
  },
  classes: {
    title: "Classes",
    description: "Manage courses, fees, batches and seat availability."
  },
  workshops: {
    title: "Workshops & events",
    description: "Create and publish camps, workshops and special sessions."
  },
  gallery: {
    title: "Gallery",
    description: "Organise the artwork and activity photos shown publicly."
  },
  registrations: {
    title: "Registrations",
    description: "Review trial-class and course registration requests."
  },
  testimonials: {
    title: "Testimonials",
    description: "Review and publish approved student and parent feedback."
  },
  enquiries: {
    title: "Enquiries",
    description: "Track questions received through forms and WhatsApp."
  },
  announcements: {
    title: "Announcements",
    description: "Control important notices displayed on the public website."
  },
  settings: {
    title: "Site settings",
    description: "Preview the contact, social and general website controls."
  }
};

function StatusPill({ children, state }) {
  const normalized = state.toLowerCase().replaceAll(" ", "-");
  return (
    <span className={`${styles.status} ${styles[`status_${normalized}`] || ""}`}>
      <span />
      {children}
    </span>
  );
}

function EmptyAction({ icon: Icon, title, text, action, onClick }) {
  return (
    <div className={styles.emptyAction}>
      <span className={styles.emptyIcon}>
        <Icon size={22} aria-hidden="true" />
      </span>
      <div>
        <strong>{title}</strong>
        <p>{text}</p>
      </div>
      <button type="button" className={styles.secondaryButton} onClick={onClick}>
        {action}
      </button>
    </div>
  );
}

export default function AdminPortal({ databaseClasses = [], databaseWorkshops = [], databaseGallery = [], databaseTestimonials = [], databaseAnnouncements = [], databaseRegistrations = [], databaseEnquiries = [], databaseSettings = {} }) {
  const router = useRouter();
  const [isSaving, startSaving] = useTransition();
  const [activeView, setActiveView] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [classes, setClasses] = useState(databaseClasses);
  const [classEditor, setClassEditor] = useState(null);
  const normaliseWorkshops = (items) => items.map((item) => ({ ...item, group: item.age_group, fee_value: item.fee, fee: item.fee == null ? "Fee TBA" : `₹${Number(item.fee).toLocaleString("en-IN")}` }));
  const [workshops, setWorkshops] = useState(normaliseWorkshops(databaseWorkshops));
  const [workshopEditor, setWorkshopEditor] = useState(null);
  const normaliseRegistrations = (items) => items.map((item) => ({ ...item, name: item.student_name, detail: `${item.age ? `Age ${item.age} · ` : ""}${item.selected_class_name || "Class recommendation"}`, date: new Date(item.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) }));
  const [registrations, setRegistrations] = useState(normaliseRegistrations(databaseRegistrations));
  const [gallery, setGallery] = useState(databaseGallery);
  const [galleryEditor, setGalleryEditor] = useState(null);
  const [testimonialItems, setTestimonialItems] = useState(databaseTestimonials);
  const [testimonialEditor, setTestimonialEditor] = useState(null);
  const [announcementItems, setAnnouncementItems] = useState(databaseAnnouncements);
  const [announcementEditor, setAnnouncementEditor] = useState(null);
  const normaliseEnquiries = (items) => items.map((item) => ({ ...item, person: item.name, channel: item.source === "google_form" ? "Google Form" : item.source, time: new Date(item.created_at).toLocaleString("en-IN"), unread: item.status === "new" }));
  const [enquiryItems, setEnquiryItems] = useState(normaliseEnquiries(databaseEnquiries));
  const [enquiryEditor, setEnquiryEditor] = useState(null);
  const [toast, setToast] = useState("");

  const currentCopy = viewCopy[activeView];

  useEffect(() => setClasses(databaseClasses), [databaseClasses]);
  useEffect(() => setWorkshops(normaliseWorkshops(databaseWorkshops)), [databaseWorkshops]);
  useEffect(() => setGallery(databaseGallery), [databaseGallery]);
  useEffect(() => setTestimonialItems(databaseTestimonials), [databaseTestimonials]);
  useEffect(() => setAnnouncementItems(databaseAnnouncements), [databaseAnnouncements]);
  useEffect(() => setRegistrations(normaliseRegistrations(databaseRegistrations)), [databaseRegistrations]);
  useEffect(() => setEnquiryItems(normaliseEnquiries(databaseEnquiries)), [databaseEnquiries]);

  const filteredClasses = useMemo(
    () =>
      classes.filter((item) =>
        `${item.name} ${item.age_group} ${item.schedule_summary}`
          .toLowerCase()
          .includes(query.toLowerCase())
      ),
    [classes, query]
  );

  const filteredRegistrations = useMemo(
    () =>
      registrations.filter((item) =>
        `${item.name} ${item.detail} ${item.id}`
          .toLowerCase()
          .includes(query.toLowerCase())
      ),
    [registrations, query]
  );

  function notify(message) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2800);
  }

  function changeView(id) {
    setActiveView(id);
    setSidebarOpen(false);
    setQuery("");
  }

  function addClass() {
    setClassEditor({ status: "draft", mode: "offline" });
  }

  function toggleClass(id) {
    setClasses((items) =>
      items.map((item) =>
        item.id === id
          ? {
              ...item,
              state: item.state === "Full" ? "Open" : "Full",
              seats: item.state === "Full" ? "6 seats" : "Full"
            }
          : item
      )
    );
    notify("Batch availability updated locally.");
  }

  function saveClass(formData) {
    startSaving(async () => {
      try {
        await (classEditor.id ? updateClass(formData) : createClass(formData));
        setClassEditor(null);
        notify(classEditor.id ? "Class updated." : "Class created.");
        router.refresh();
      } catch (error) {
        notify(error.message || "Could not save the class.");
      }
    });
  }

  function removeClass(item) {
    if (!window.confirm(`Delete ${item.name}? This cannot be undone.`)) return;
    const formData = new FormData();
    formData.set("id", item.id);
    startSaving(async () => {
      try {
        await deleteClass(formData);
        notify("Class deleted.");
        router.refresh();
      } catch (error) {
        notify(error.message || "Could not delete the class.");
      }
    });
  }

  function addWorkshop() {
    setWorkshopEditor({ status: "draft", age_group: "All ages" });
  }

  function saveWorkshop(formData) {
    startSaving(async () => {
      try {
        await (workshopEditor.id ? updateWorkshop(formData) : createWorkshop(formData));
        setWorkshopEditor(null);
        notify(workshopEditor.id ? "Workshop updated." : "Workshop created.");
        router.refresh();
      } catch (error) {
        notify(error.message || "Could not save the workshop.");
      }
    });
  }

  function removeWorkshop(item) {
    if (!window.confirm(`Delete ${item.title}? This cannot be undone.`)) return;
    const formData = new FormData();
    formData.set("id", item.id);
    startSaving(async () => {
      try {
        await deleteWorkshop(formData);
        notify("Workshop deleted.");
        router.refresh();
      } catch (error) {
        notify(error.message || "Could not delete the workshop.");
      }
    });
  }

  function addGalleryItem() {
    setGalleryEditor({ status: "draft" });
  }

  function saveGalleryItem(formData) {
    startSaving(async () => {
      try {
        await (galleryEditor.id ? updateGalleryItem(formData) : createGalleryItem(formData));
        setGalleryEditor(null);
        notify(galleryEditor.id ? "Gallery item updated." : "Gallery item created.");
        router.refresh();
      } catch (error) {
        notify(error.message || "Could not save the gallery item.");
      }
    });
  }

  function removeGalleryItem(item) {
    if (!window.confirm(`Delete ${item.title}? This cannot be undone.`)) return;
    const formData = new FormData();
    formData.set("id", item.id);
    startSaving(async () => {
      try {
        await deleteGalleryItem(formData);
        notify("Gallery item deleted.");
        router.refresh();
      } catch (error) {
        notify(error.message || "Could not delete the gallery item.");
      }
    });
  }

  function updateRegistration(id, status) {
    startSaving(async () => {
      try {
        await updateRegistrationStatus(id, status);
        setRegistrations((items) => items.map((item) => item.id === id ? { ...item, status } : item));
        notify("Registration status updated.");
        router.refresh();
      } catch (error) {
        notify(error.message || "Could not update the registration.");
      }
    });
    return;
    setRegistrations((items) =>
      items.map((item) => (item.id === id ? { ...item, status } : item))
    );
    notify(`Registration ${id} marked “${status}”.`);
  }

  function saveTestimonial(formData) {
    startSaving(async () => {
      try {
        await (testimonialEditor.id ? updateTestimonial(formData) : createTestimonial(formData));
        setTestimonialEditor(null); notify(testimonialEditor.id ? "Testimonial updated." : "Testimonial created."); router.refresh();
      } catch (error) { notify(error.message || "Could not save the testimonial."); }
    });
  }

  function removeTestimonial(item) {
    if (!window.confirm(`Delete testimonial from ${item.display_name}?`)) return;
    const formData = new FormData(); formData.set("id", item.id);
    startSaving(async () => {
      try { await deleteTestimonial(formData); notify("Testimonial deleted."); router.refresh(); }
      catch (error) { notify(error.message || "Could not delete the testimonial."); }
    });
  }

  function saveAnnouncement(formData) {
    startSaving(async () => {
      try { await (announcementEditor.id ? updateAnnouncement(formData) : createAnnouncement(formData)); setAnnouncementEditor(null); notify(announcementEditor.id ? "Announcement updated." : "Announcement created."); router.refresh(); }
      catch (error) { notify(error.message || "Could not save the announcement."); }
    });
  }

  function removeAnnouncement(item) {
    if (!window.confirm(`Delete ${item.title}?`)) return;
    const formData = new FormData(); formData.set("id", item.id);
    startSaving(async () => {
      try { await deleteAnnouncement(formData); notify("Announcement deleted."); router.refresh(); }
      catch (error) { notify(error.message || "Could not delete the announcement."); }
    });
  }

  function saveEnquiry(formData) {
    startSaving(async () => {
      try { await updateEnquiry(formData); setEnquiryEditor(null); notify("Enquiry updated."); router.refresh(); }
      catch (error) { notify(error.message || "Could not update the enquiry."); }
    });
  }

  function removeEnquiry(item) {
    if (!window.confirm(`Delete enquiry from ${item.name}?`)) return;
    const formData = new FormData(); formData.set("id", item.id);
    startSaving(async () => {
      try { await deleteEnquiry(formData); setEnquiryEditor(null); notify("Enquiry deleted."); router.refresh(); }
      catch (error) { notify(error.message || "Could not delete the enquiry."); }
    });
  }

  function markEnquiriesRead() {
    startSaving(async () => {
      try { await markAllEnquiriesInProgress(); notify("New enquiries marked in progress."); router.refresh(); }
      catch (error) { notify(error.message || "Could not update enquiries."); }
    });
  }

  function renderDashboard() {
    return (
      <>
        <section className={styles.metricsGrid} aria-label="School overview">
          {[
            {
              label: "Active learners",
              value: "128",
              note: "+12 this month",
              icon: UsersRound,
              tone: "purple"
            },
            {
              label: "New registrations",
              value: "12",
              note: "4 need a response",
              icon: FileText,
              tone: "coral"
            },
            {
              label: "Available batches",
              value: "9",
              note: "2 almost full",
              icon: Clock3,
              tone: "yellow"
            },
            {
              label: "Monthly fees",
              value: "₹84.6K",
              note: "Placeholder total",
              icon: CircleDollarSign,
              tone: "mint"
            }
          ].map((metric) => (
            <article className={styles.metricCard} key={metric.label}>
              <span className={`${styles.metricIcon} ${styles[metric.tone]}`}>
                <metric.icon size={21} aria-hidden="true" />
              </span>
              <small>{metric.label}</small>
              <strong>{metric.value}</strong>
              <p>{metric.note}</p>
            </article>
          ))}
        </section>

        <div className={styles.dashboardGrid}>
          <section className={styles.panel}>
            <div className={styles.panelHeading}>
              <div>
                <p className={styles.kicker}>Today</p>
                <h2>Class schedule</h2>
              </div>
              <button
                type="button"
                className={styles.textButton}
                onClick={() => changeView("classes")}
              >
                View all <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
            <div className={styles.scheduleList}>
              {[
                {
                  time: "10:00",
                  period: "AM",
                  name: "Drawing Foundations",
                  meta: "Kids Studio · 8 learners",
                  tone: "yellow"
                },
                {
                  time: "03:00",
                  period: "PM",
                  name: "Acrylic & Canvas",
                  meta: "Main Studio · Batch full",
                  tone: "coral"
                },
                {
                  time: "05:00",
                  period: "PM",
                  name: "Adult Hobby Art",
                  meta: "Studio 2 · 6 learners",
                  tone: "purple"
                }
              ].map((item) => (
                <article className={styles.scheduleItem} key={item.name}>
                  <div className={styles.scheduleTime}>
                    <strong>{item.time}</strong>
                    <small>{item.period}</small>
                  </div>
                  <span className={`${styles.scheduleMarker} ${styles[item.tone]}`} />
                  <div>
                    <strong>{item.name}</strong>
                    <p>{item.meta}</p>
                  </div>
                  <button
                    type="button"
                    className={styles.iconButton}
                    aria-label={`Options for ${item.name}`}
                    onClick={() => notify("Schedule options are a demo placeholder.")}
                  >
                    <MoreHorizontal size={19} aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHeading}>
              <div>
                <p className={styles.kicker}>Attention</p>
                <h2>Things to review</h2>
              </div>
            </div>
            <div className={styles.reviewList}>
              <EmptyAction
                icon={Inbox}
                title="4 unanswered enquiries"
                text="Oldest received yesterday"
                action="Review"
                onClick={() => changeView("enquiries")}
              />
              <EmptyAction
                icon={MessageSquareQuote}
                title="1 testimonial awaiting approval"
                text="Consent status needs confirmation"
                action="Review"
                onClick={() => changeView("testimonials")}
              />
              <EmptyAction
                icon={BookOpen}
                title="Acrylic batch is full"
                text="Waitlist has 3 learners"
                action="Manage"
                onClick={() => changeView("classes")}
              />
            </div>
          </section>
        </div>

        <section className={styles.panel}>
          <div className={styles.panelHeading}>
            <div>
              <p className={styles.kicker}>Latest activity</p>
              <h2>Recent registrations</h2>
            </div>
            <button
              type="button"
              className={styles.textButton}
              onClick={() => changeView("registrations")}
            >
              View all <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
          {renderRegistrationTable(registrations.slice(0, 4), false)}
        </section>
      </>
    );
  }

  function renderClassTable() {
    return (
      <section className={styles.panel}>
        <div className={styles.panelHeading}>
          <div>
            <p className={styles.kicker}>Course catalogue</p>
            <h2>{classes.length} classes</h2>
          </div>
          <button type="button" className={styles.primaryButton} onClick={addClass}>
            <Plus size={17} aria-hidden="true" /> Add class
          </button>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.dataTable}>
            <thead>
              <tr>
                <th>Class</th>
                <th>Schedule</th>
                <th>Fee</th>
                <th>Availability</th>
                <th>Status</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredClasses.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.name}</strong>
                    <small>{item.age_group}</small>
                  </td>
                  <td>{item.schedule_summary || "Not set"}</td>
                  <td>{item.fee_label || (item.fee == null ? "Not set" : `₹${Number(item.fee).toLocaleString("en-IN")}`)}</td>
                  <td>{item.available_seats == null ? "Not set" : `${item.available_seats} seats`}</td>
                  <td>
                    <StatusPill state={item.status}>{item.status}</StatusPill>
                  </td>
                  <td>
                    <div className={styles.rowActions}>
                      <button
                        type="button"
                        className={styles.iconButton}
                        aria-label={`Edit ${item.name}`}
                        onClick={() => setClassEditor(item)}
                      >
                        <Pencil size={16} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className={`${styles.iconButton} ${styles.dangerButton}`}
                        aria-label={`Delete ${item.name}`}
                        onClick={() => removeClass(item)}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!classes.length ? <p className={styles.inlineEmpty}>No classes yet. Add the first Supabase class above.</p> : null}
        </div>
      </section>
    );
  }

  function renderWorkshops() {
    return (
      <section className={styles.panel}>
        <div className={styles.panelHeading}>
          <div>
            <p className={styles.kicker}>Events calendar</p>
            <h2>Upcoming workshops</h2>
          </div>
          <button type="button" className={styles.primaryButton} onClick={addWorkshop}>
            <Plus size={17} aria-hidden="true" /> Create workshop
          </button>
        </div>
        <div className={styles.workshopGrid}>
          {workshops.map((item) => (
            <article className={styles.workshopCard} key={item.id}>
              <div className={styles.workshopDate}>
                <CalendarDays size={19} aria-hidden="true" />
                {item.event_date || "Date TBA"}
              </div>
              <StatusPill state={item.status}>{item.status}</StatusPill>
              <h3>{item.title}</h3>
              <p>
                {item.group} · {item.fee}
              </p>
              <div className={styles.workshopFooter}>
                <span>
                  <UsersRound size={16} aria-hidden="true" /> {item.available_seats ?? 0} seats
                </span>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={() => setWorkshopEditor(item)}
                >
                  Edit
                </button>
                <button type="button" className={`${styles.iconButton} ${styles.dangerButton}`} aria-label={`Delete ${item.title}`} onClick={() => removeWorkshop(item)}><Trash2 size={16} /></button>
              </div>
            </article>
          ))}
        </div>
        {!workshops.length ? <p className={styles.inlineEmpty}>No workshops yet. Create the first Supabase workshop above.</p> : null}
      </section>
    );
  }

  function renderGallery() {
    return (
      <section className={styles.panel}>
        <div className={styles.panelHeading}>
          <div>
            <p className={styles.kicker}>Media library</p>
            <h2>{gallery.length} gallery items</h2>
          </div>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={addGalleryItem}
          >
            <Upload size={17} aria-hidden="true" /> Add artwork
          </button>
        </div>
        <div className={styles.galleryAdminGrid}>
          {gallery.map((item) => (
            <article className={styles.galleryAdminCard} key={item.id}>
              <div className={styles.galleryPlaceholder}><img src={item.preview_url || item.image_url} alt={item.alt_text} /></div>
              <div>
                <strong>{item.title}</strong>
                <p>{item.category}</p>
              </div>
              <button
                type="button"
                className={styles.iconButton}
                aria-label={`Options for ${item.title}`}
                onClick={() => setGalleryEditor(item)}
              >
                <MoreHorizontal size={18} aria-hidden="true" />
              </button>
              <button type="button" className={`${styles.iconButton} ${styles.dangerButton}`} aria-label={`Delete ${item.title}`} onClick={() => removeGalleryItem(item)}><Trash2 size={16} /></button>
            </article>
          ))}
        </div>
        {!gallery.length ? <p className={styles.inlineEmpty}>No gallery items yet. Add the first Supabase artwork above.</p> : null}
      </section>
    );
  }

  function renderRegistrationTable(items, showHeading = true) {
    return (
      <>
        {showHeading && (
          <div className={styles.panelHeading}>
            <div>
              <p className={styles.kicker}>Enrolment pipeline</p>
              <h2>{registrations.length} registration requests</h2>
            </div>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={() => notify("CSV export is a demo placeholder.")}
            >
              Export CSV
            </button>
          </div>
        )}
        <div className={styles.tableWrap}>
          <table className={styles.dataTable}>
            <thead>
              <tr>
                <th>Reference</th>
                <th>Learner</th>
                <th>Received</th>
                <th>Status</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.reference_code}</strong>
                  </td>
                  <td>
                    <strong>{item.name}</strong>
                    <small>{item.detail}</small>
                  </td>
                  <td>{item.date}</td>
                  <td>
                    <select
                      className={styles.statusSelect}
                      value={item.status}
                      onChange={(event) =>
                        updateRegistration(item.id, event.target.value)
                      }
                      aria-label={`Status for ${item.name}`}
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="trial_booked">Trial booked</option>
                      <option value="enrolled">Enrolled</option>
                      <option value="closed">Closed</option>
                    </select>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={styles.iconButton}
                      aria-label={`View ${item.name} registration`}
                      onClick={() => notify("Registration details are demo data.")}
                    >
                      <ChevronRight size={18} aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    );
  }

  function renderTestimonials() {
    return (
      <section className={styles.panel}>
        <div className={styles.panelHeading}>
          <div>
            <p className={styles.kicker}>Social proof</p>
            <h2>{testimonialItems.length} student and parent reviews</h2>
          </div>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => setTestimonialEditor({ status: "draft", consent_verified: false })}
          >
            <Plus size={17} aria-hidden="true" /> Add testimonial
          </button>
        </div>
        <div className={styles.testimonialAdminGrid}>
          {testimonialItems.map((item) => (
            <article className={styles.testimonialAdminCard} key={item.id}>
              <MessageSquareQuote size={24} aria-hidden="true" />
              <blockquote>“{item.quote}”</blockquote>
              <div>
                <strong>{item.display_name}</strong>
                <StatusPill state={item.status}>{item.status}</StatusPill>
              </div>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => setTestimonialEditor(item)}
              >
                Edit
              </button>
              <button type="button" className={`${styles.iconButton} ${styles.dangerButton}`} aria-label={`Delete testimonial from ${item.display_name}`} onClick={() => removeTestimonial(item)}><Trash2 size={16} /></button>
            </article>
          ))}
        </div>
        {!testimonialItems.length ? <p className={styles.inlineEmpty}>No testimonials yet. Add a consented review above.</p> : null}
      </section>
    );
  }

  function renderEnquiries() {
    return (
      <section className={styles.panel}>
        <div className={styles.panelHeading}>
          <div>
            <p className={styles.kicker}>Inbox</p>
            <h2>Recent enquiries</h2>
          </div>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={markEnquiriesRead}
          >
            <Check size={16} aria-hidden="true" /> Mark all read
          </button>
        </div>
        <div className={styles.enquiryList}>
          {enquiryItems.map((item) => (
            <article
              className={`${styles.enquiryItem} ${
                item.unread ? styles.enquiryUnread : ""
              }`}
              key={item.id}
            >
              <span className={styles.avatar}>{item.person.charAt(0)}</span>
              <div>
                <strong>{item.person}</strong>
                <p>{item.subject}</p>
                <small>
                  {item.channel} · {item.time}
                </small>
              </div>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => setEnquiryEditor(item)}
              >
                Reply
              </button>
            </article>
          ))}
        </div>
        {!enquiryItems.length ? <p className={styles.inlineEmpty}>No synced enquiries yet. Complete the Google Form webhook setup to receive new responses here.</p> : null}
      </section>
    );
  }

  function renderAnnouncements() {
    return (
      <section className={styles.panel}>
        <div className={styles.panelHeading}>
          <div>
            <p className={styles.kicker}>Public notices</p>
            <h2>{announcementItems.length} announcements</h2>
          </div>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => setAnnouncementEditor({ status: "draft" })}
          >
            <Plus size={17} aria-hidden="true" /> New announcement
          </button>
        </div>
        <div className={styles.announcementList}>
          {announcementItems.map((item) => (
            <article className={styles.announcementCard} key={item.id}>
              <span className={styles.announcementIcon}>
                <Megaphone size={20} aria-hidden="true" />
              </span>
              <div>
                <strong>{item.title}</strong>
                <p>{item.message || "No additional message"}</p>
              </div>
              <StatusPill state={item.status}>{item.status}</StatusPill>
              <button
                type="button"
                className={styles.iconButton}
                aria-label={`Edit ${item.title}`}
                onClick={() => setAnnouncementEditor(item)}
              >
                <Pencil size={16} aria-hidden="true" />
              </button>
              <button type="button" className={`${styles.iconButton} ${styles.dangerButton}`} aria-label={`Delete ${item.title}`} onClick={() => removeAnnouncement(item)}><Trash2 size={16} /></button>
            </article>
          ))}
        </div>
        {!announcementItems.length ? <p className={styles.inlineEmpty}>No announcements yet. Create a public notice above.</p> : null}
      </section>
    );
  }

  function renderSettings() {
    return (
      <form
        className={styles.settingsGrid}
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          startSaving(async () => {
            try {
              await saveSiteSettings(formData);
              notify("Site settings saved and published.");
              router.refresh();
            } catch (error) {
              notify(error.message || "Could not save site settings.");
            }
          });
        }}
      >
        <section className={styles.panel}>
          <div className={styles.panelHeading}>
            <div>
              <p className={styles.kicker}>School details</p>
              <h2>Public contact information</h2>
            </div>
          </div>
          <div className={styles.formGrid}>
            <label>
              <span>School name</span>
              <input name="school_name" defaultValue={databaseSettings.schoolName || "Sri School of Art"} required />
            </label>
            <label>
              <span>WhatsApp number</span>
              <input name="whatsapp_number" defaultValue={databaseSettings.whatsappDisplay || "+91 99761 46493"} required />
            </label>
            <label>
              <span>Phone number</span>
              <input name="phone_number" defaultValue={databaseSettings.phoneNumber || ""} placeholder="Add verified phone number" />
            </label>
            <label>
              <span>Email address</span>
              <input name="email" type="email" defaultValue={databaseSettings.email || ""} placeholder="Add monitored email address" />
            </label>
            <label className={styles.fullField}>
              <span>Studio address</span>
              <textarea
                name="address"
                rows="3"
                defaultValue={databaseSettings.address || ""}
                placeholder="Add the complete verified studio address"
              />
            </label>
            <label className={styles.fullField}>
              <span>Working hours</span>
              <textarea name="working_hours" rows="3" defaultValue={databaseSettings.workingHours || ""} placeholder="One line per day or schedule" />
            </label>
            <label><span>Instagram URL</span><input name="instagram_url" type="url" defaultValue={databaseSettings.instagramUrl || ""} placeholder="https://instagram.com/..." /></label>
            <label><span>Facebook URL</span><input name="facebook_url" type="url" defaultValue={databaseSettings.facebookUrl || ""} placeholder="https://facebook.com/..." /></label>
            <label><span>YouTube URL</span><input name="youtube_url" type="url" defaultValue={databaseSettings.youtubeUrl || ""} placeholder="https://youtube.com/..." /></label>
          </div>
        </section>
        <section className={styles.panel}>
          <div className={styles.panelHeading}>
            <div>
              <p className={styles.kicker}>Website controls</p>
              <h2>Visibility and integrations</h2>
            </div>
          </div>
          <div className={styles.settingRows}>
            {[
              ["Show seat availability", "Display remaining seats on course cards", "show_seat_availability", databaseSettings.showSeatAvailability],
              ["Accept trial requests", "Keep registration calls-to-action active", "accept_trial_requests", databaseSettings.acceptTrialRequests],
              ["Show WhatsApp button", "Display the floating WhatsApp shortcut", "show_whatsapp_button", databaseSettings.showWhatsAppButton],
              ["Publish Google Form", "Embed the connected enquiry form", "publish_google_form", databaseSettings.publishGoogleForm]
            ].map(([title, detail, name, enabled]) => (
              <label className={styles.toggleRow} key={title}>
                <span>
                  <strong>{title}</strong>
                  <small>{detail}</small>
                </span>
                <input name={name} type="checkbox" defaultChecked={enabled !== false} />
                <span className={styles.toggleTrack} aria-hidden="true" />
              </label>
            ))}
          </div>
          <button type="submit" className={styles.primaryButton} disabled={isSaving}>
            {isSaving ? "Saving..." : "Save and publish settings"}
          </button>
        </section>
      </form>
    );
  }

  function renderActiveView() {
    switch (activeView) {
      case "classes":
        return renderClassTable();
      case "workshops":
        return renderWorkshops();
      case "gallery":
        return renderGallery();
      case "registrations":
        return (
          <section className={styles.panel}>
            {renderRegistrationTable(filteredRegistrations)}
          </section>
        );
      case "testimonials":
        return renderTestimonials();
      case "enquiries":
        return renderEnquiries();
      case "announcements":
        return renderAnnouncements();
      case "settings":
        return renderSettings();
      default:
        return renderDashboard();
    }
  }

  return (
    <div className={styles.adminRoot}>
      <aside
        className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ""}`}
      >
        <div className={styles.brand}>
          <span className={styles.brandMark}>
            <Palette size={23} aria-hidden="true" />
          </span>
          <span>
            <strong>Sri</strong>
            <small>School of Art · Admin</small>
          </span>
          <button
            type="button"
            className={styles.closeSidebar}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close admin navigation"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className={styles.demoBadge}>
          <Sparkles size={16} aria-hidden="true" />
          <span>
            <strong>Static demo mode</strong>
            <small>Changes reset on refresh</small>
          </span>
        </div>

        <nav className={styles.adminNav} aria-label="Admin sections">
          {navigation.map((item) => (
            <button
              type="button"
              key={item.id}
              className={activeView === item.id ? styles.navActive : ""}
              onClick={() => changeView(item.id)}
              aria-current={activeView === item.id ? "page" : undefined}
            >
              <item.icon size={18} aria-hidden="true" />
              <span>{item.label}</span>
              {item.count ? <small>{item.count}</small> : null}
            </button>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <Link href="/" target="_blank">
            <ExternalLink size={17} aria-hidden="true" />
            View public website
          </Link>
          <div className={styles.adminProfile}>
            <span>
              <UserRound size={18} aria-hidden="true" />
            </span>
            <div>
              <strong>School administrator</strong>
              <small>Demo account</small>
            </div>
          </div>
          <form action="/auth/signout/" method="post">
            <button className={styles.signOutButton} type="submit">
              <LogOut size={17} aria-hidden="true" />
              Sign out
            </button>
          </form>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          type="button"
          className={styles.sidebarBackdrop}
          onClick={() => setSidebarOpen(false)}
          aria-label="Close admin navigation"
        />
      )}

      <div className={styles.adminWorkspace}>
        <header className={styles.topbar}>
          <button
            type="button"
            className={styles.menuButton}
            onClick={() => setSidebarOpen(true)}
            aria-label="Open admin navigation"
          >
            <Menu size={21} aria-hidden="true" />
          </button>
          <div className={styles.searchBox}>
            <Search size={18} aria-hidden="true" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search this section"
              aria-label="Search current admin section"
            />
          </div>
          <div className={styles.topbarActions}>
            <span className={styles.savedState}>
              <Check size={15} aria-hidden="true" /> Demo ready
            </span>
            <button
              type="button"
              className={styles.notificationButton}
              aria-label="View notifications"
              onClick={() => notify("You have 3 placeholder notifications.")}
            >
              <Bell size={19} aria-hidden="true" />
              <span>3</span>
            </button>
          </div>
        </header>

        <main className={styles.adminMain} id="main-content">
          <div className={styles.pageHeading}>
            <div>
              <p className={styles.breadcrumb}>
                Admin portal <ChevronRight size={14} aria-hidden="true" />{" "}
                {activeView === "dashboard" ? "Overview" : currentCopy.title}
              </p>
              <h1>{currentCopy.title}</h1>
              <p>{currentCopy.description}</p>
            </div>
            {activeView === "dashboard" && (
              <button
                type="button"
                className={styles.primaryButton}
                onClick={() => changeView("classes")}
              >
                <Plus size={17} aria-hidden="true" /> Quick add
              </button>
            )}
          </div>
          {renderActiveView()}
        </main>
      </div>

      {toast && (
        <div className={styles.toast} role="status">
          <Check size={17} aria-hidden="true" />
          {toast}
        </div>
      )}
      {classEditor && (
        <div className={styles.editorBackdrop} onMouseDown={() => setClassEditor(null)}>
          <section className={styles.editorModal} role="dialog" aria-modal="true" aria-labelledby="class-editor-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className={styles.editorHeading}>
              <div><p className={styles.kicker}>Supabase class</p><h2 id="class-editor-title">{classEditor.id ? "Edit class" : "Add class"}</h2></div>
              <button type="button" className={styles.iconButton} onClick={() => setClassEditor(null)} aria-label="Close class editor"><X size={20} /></button>
            </div>
            <form action={saveClass} className={styles.classEditorForm}>
              {classEditor.id ? <input type="hidden" name="id" value={classEditor.id} /> : null}
              <label><span>Class name</span><input name="name" defaultValue={classEditor.name || ""} required /></label>
              <label><span>Category</span><input name="category" defaultValue={classEditor.category || ""} required /></label>
              <label><span>Age group</span><input name="age_group" defaultValue={classEditor.age_group || ""} required /></label>
              <label><span>Skill level</span><input name="skill_level" defaultValue={classEditor.skill_level || "All levels"} /></label>
              <label><span>Duration</span><input name="duration" defaultValue={classEditor.duration || ""} /></label>
              <label><span>Schedule</span><input name="schedule_summary" defaultValue={classEditor.schedule_summary || ""} /></label>
              <label><span>Fee (₹)</span><input name="fee" type="number" min="0" defaultValue={classEditor.fee ?? ""} /></label>
              <label><span>Available seats</span><input name="available_seats" type="number" min="0" defaultValue={classEditor.available_seats ?? ""} /></label>
              <label><span>Mode</span><select name="mode" defaultValue={classEditor.mode || "offline"}><option value="offline">Studio</option><option value="online">Online</option><option value="hybrid">Studio + online</option></select></label>
              <label><span>Status</span><select name="status" defaultValue={classEditor.status || "draft"}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></label>
              <label className={styles.editorWide}><span>Materials</span><input name="materials" defaultValue={classEditor.materials || ""} /></label>
              <label className={styles.editorWide}><span>Fee label</span><input name="fee_label" defaultValue={classEditor.fee_label || ""} placeholder="e.g. From ₹1,800 / month" /></label>
              <label className={styles.editorWide}><span>Description</span><textarea name="description" rows="4" defaultValue={classEditor.description || ""} /></label>
              <div className={styles.editorActions}><button type="button" className={styles.secondaryButton} onClick={() => setClassEditor(null)}>Cancel</button><button type="submit" className={styles.primaryButton} disabled={isSaving}>{isSaving ? "Saving…" : "Save class"}</button></div>
            </form>
          </section>
        </div>
      )}
      {workshopEditor && (
        <div className={styles.editorBackdrop} onMouseDown={() => setWorkshopEditor(null)}>
          <section className={styles.editorModal} role="dialog" aria-modal="true" aria-labelledby="workshop-editor-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className={styles.editorHeading}>
              <div><p className={styles.kicker}>Supabase workshop</p><h2 id="workshop-editor-title">{workshopEditor.id ? "Edit workshop" : "Create workshop"}</h2></div>
              <button type="button" className={styles.iconButton} onClick={() => setWorkshopEditor(null)} aria-label="Close workshop editor"><X size={20} /></button>
            </div>
            <form action={saveWorkshop} className={styles.classEditorForm}>
              {workshopEditor.id ? <input type="hidden" name="id" value={workshopEditor.id} /> : null}
              <label className={styles.editorWide}><span>Workshop title</span><input name="title" defaultValue={workshopEditor.title || ""} required /></label>
              <label><span>Date</span><input name="event_date" type="date" defaultValue={workshopEditor.event_date || ""} /></label>
              <label><span>Age group</span><input name="age_group" defaultValue={workshopEditor.age_group || "All ages"} /></label>
              <label><span>Start time</span><input name="start_time" type="time" defaultValue={workshopEditor.start_time?.slice(0, 5) || ""} /></label>
              <label><span>End time</span><input name="end_time" type="time" defaultValue={workshopEditor.end_time?.slice(0, 5) || ""} /></label>
              <label><span>Fee (₹)</span><input name="fee" type="number" min="0" defaultValue={workshopEditor.fee_value ?? ""} /></label>
              <label><span>Available seats</span><input name="available_seats" type="number" min="0" defaultValue={workshopEditor.available_seats ?? ""} /></label>
              <label><span>Status</span><select name="status" defaultValue={workshopEditor.status || "draft"}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></label>
              <label className={styles.editorWide}><span>Description</span><textarea name="description" rows="4" defaultValue={workshopEditor.description || ""} /></label>
              <div className={styles.editorActions}><button type="button" className={styles.secondaryButton} onClick={() => setWorkshopEditor(null)}>Cancel</button><button type="submit" className={styles.primaryButton} disabled={isSaving}>{isSaving ? "Saving…" : "Save workshop"}</button></div>
            </form>
          </section>
        </div>
      )}
      {galleryEditor && (
        <div className={styles.editorBackdrop} onMouseDown={() => setGalleryEditor(null)}>
          <section className={styles.editorModal} role="dialog" aria-modal="true" aria-labelledby="gallery-editor-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className={styles.editorHeading}><div><p className={styles.kicker}>Supabase gallery</p><h2 id="gallery-editor-title">{galleryEditor.id ? "Edit artwork" : "Add artwork"}</h2></div><button type="button" className={styles.iconButton} onClick={() => setGalleryEditor(null)} aria-label="Close gallery editor"><X size={20} /></button></div>
            <form action={saveGalleryItem} className={styles.classEditorForm}>
              {galleryEditor.id ? <input type="hidden" name="id" value={galleryEditor.id} /> : null}
              <label><span>Title</span><input name="title" defaultValue={galleryEditor.title || ""} required /></label>
              <label><span>Category</span><input name="category" defaultValue={galleryEditor.category || ""} required /></label>
              <label className={styles.editorWide}><span>{galleryEditor.id ? "Replace image (optional)" : "Choose image"}</span><input name="image" type="file" accept="image/jpeg,image/png,image/webp" required={!galleryEditor.id} /><small>JPG, PNG or WebP, up to 5 MB.</small></label>
              <label className={styles.editorWide}><span>Alternative text</span><input name="alt_text" defaultValue={galleryEditor.alt_text || ""} placeholder="Describe the artwork for visitors using screen readers" required /></label>
              <label><span>Status</span><select name="status" defaultValue={galleryEditor.status || "draft"}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></label>
              <label className={styles.editorWide}><span>Caption</span><textarea name="caption" rows="3" defaultValue={galleryEditor.caption || ""} /></label>
              <div className={styles.editorActions}><button type="button" className={styles.secondaryButton} onClick={() => setGalleryEditor(null)}>Cancel</button><button type="submit" className={styles.primaryButton} disabled={isSaving}>{isSaving ? "Saving…" : "Save artwork"}</button></div>
            </form>
          </section>
        </div>
      )}
      {testimonialEditor && (
        <div className={styles.editorBackdrop} onMouseDown={() => setTestimonialEditor(null)}>
          <section className={styles.editorModal} role="dialog" aria-modal="true" aria-labelledby="testimonial-editor-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className={styles.editorHeading}><div><p className={styles.kicker}>Supabase testimonial</p><h2 id="testimonial-editor-title">{testimonialEditor.id ? "Edit testimonial" : "Add testimonial"}</h2></div><button type="button" className={styles.iconButton} onClick={() => setTestimonialEditor(null)} aria-label="Close testimonial editor"><X size={20} /></button></div>
            <form action={saveTestimonial} className={styles.classEditorForm}>
              {testimonialEditor.id ? <input type="hidden" name="id" value={testimonialEditor.id} /> : null}
              <label><span>Display name</span><input name="display_name" defaultValue={testimonialEditor.display_name || ""} placeholder="e.g. Parent of a young learner" required /></label>
              <label><span>Learner type</span><input name="learner_type" defaultValue={testimonialEditor.learner_type || ""} placeholder="Parent, teen learner, adult learner" /></label>
              <label className={styles.editorWide}><span>Review</span><textarea name="quote" rows="5" defaultValue={testimonialEditor.quote || ""} required /></label>
              <label><span>Status</span><select name="status" defaultValue={testimonialEditor.status || "draft"}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></label>
              <label className={styles.toggleRow}><span><strong>Consent verified</strong><small>Required before this review can be published</small></span><input name="consent_verified" type="checkbox" defaultChecked={testimonialEditor.consent_verified} /><span className={styles.toggleTrack} aria-hidden="true" /></label>
              <label className={styles.editorWide}><span>Optional photo URL</span><input name="photo_url" defaultValue={testimonialEditor.photo_url || ""} /></label>
              <div className={styles.editorActions}><button type="button" className={styles.secondaryButton} onClick={() => setTestimonialEditor(null)}>Cancel</button><button type="submit" className={styles.primaryButton} disabled={isSaving}>{isSaving ? "Saving…" : "Save testimonial"}</button></div>
            </form>
          </section>
        </div>
      )}
      {announcementEditor && (
        <div className={styles.editorBackdrop} onMouseDown={() => setAnnouncementEditor(null)}>
          <section className={styles.editorModal} role="dialog" aria-modal="true" aria-labelledby="announcement-editor-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className={styles.editorHeading}><div><p className={styles.kicker}>Supabase announcement</p><h2 id="announcement-editor-title">{announcementEditor.id ? "Edit announcement" : "New announcement"}</h2></div><button type="button" className={styles.iconButton} onClick={() => setAnnouncementEditor(null)} aria-label="Close announcement editor"><X size={20} /></button></div>
            <form action={saveAnnouncement} className={styles.classEditorForm}>
              {announcementEditor.id ? <input type="hidden" name="id" value={announcementEditor.id} /> : null}
              <label className={styles.editorWide}><span>Headline</span><input name="title" defaultValue={announcementEditor.title || ""} required /></label>
              <label className={styles.editorWide}><span>Message</span><textarea name="message" rows="3" defaultValue={announcementEditor.message || ""} /></label>
              <label><span>Link label</span><input name="link_label" defaultValue={announcementEditor.link_label || ""} placeholder="e.g. Book now" /></label>
              <label><span>Link</span><input name="link_url" defaultValue={announcementEditor.link_url || ""} placeholder="/registration/" /></label>
              <label><span>Starts at (optional)</span><input name="starts_at" type="datetime-local" defaultValue={announcementEditor.starts_at?.slice(0, 16) || ""} /></label>
              <label><span>Ends at (optional)</span><input name="ends_at" type="datetime-local" defaultValue={announcementEditor.ends_at?.slice(0, 16) || ""} /></label>
              <label><span>Status</span><select name="status" defaultValue={announcementEditor.status || "draft"}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></label>
              <div className={styles.editorActions}><button type="button" className={styles.secondaryButton} onClick={() => setAnnouncementEditor(null)}>Cancel</button><button type="submit" className={styles.primaryButton} disabled={isSaving}>{isSaving ? "Saving…" : "Save announcement"}</button></div>
            </form>
          </section>
        </div>
      )}
      {enquiryEditor && (
        <div className={styles.editorBackdrop} onMouseDown={() => setEnquiryEditor(null)}>
          <section className={styles.editorModal} role="dialog" aria-modal="true" aria-labelledby="enquiry-editor-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className={styles.editorHeading}><div><p className={styles.kicker}>Google Form enquiry</p><h2 id="enquiry-editor-title">{enquiryEditor.name}</h2></div><button type="button" className={styles.iconButton} onClick={() => setEnquiryEditor(null)} aria-label="Close enquiry"><X size={20} /></button></div>
            <form action={saveEnquiry} className={styles.classEditorForm}>
              <input type="hidden" name="id" value={enquiryEditor.id} />
              <div><strong>Phone</strong><p>{enquiryEditor.phone || "Not provided"}</p></div>
              <div><strong>Email</strong><p>{enquiryEditor.email || "Not provided"}</p></div>
              <div className={styles.editorWide}><strong>Subject</strong><p>{enquiryEditor.subject || "General enquiry"}</p></div>
              <div className={styles.editorWide}><strong>Message</strong><p>{enquiryEditor.message}</p></div>
              <label><span>Status</span><select name="status" defaultValue={enquiryEditor.status}><option value="new">New</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option><option value="closed">Closed</option></select></label>
              <label className={styles.editorWide}><span>Private admin notes</span><textarea name="admin_notes" rows="4" defaultValue={enquiryEditor.admin_notes || ""} /></label>
              <div className={styles.editorActions}><button type="button" className={`${styles.secondaryButton} ${styles.dangerButton}`} onClick={() => removeEnquiry(enquiryEditor)}>Delete</button><button type="button" className={styles.secondaryButton} onClick={() => setEnquiryEditor(null)}>Cancel</button><button type="submit" className={styles.primaryButton} disabled={isSaving}>{isSaving ? "Saving…" : "Save enquiry"}</button></div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
