"use client";

import { useId, useState } from "react";
import Link from "next/link";
import {
  Activity,
  BarChart3,
  Bot,
  Building2,
  Calendar,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  Database,
  Flame,
  Globe,
  LayoutDashboard,
  MapPin,
  Phone,
  Sparkles,
  TrendingUp,
  UserCircle2,
  X,
  Zap,
} from "lucide-react";
import { APP_SIGNUP_HREF, BOOK_DEMO_HREF } from "@/lib/site";

type TabId = "dashboard" | "analytics" | "profile";
type Range = "7D" | "30D" | "90D";

interface SampleMeeting {
  id: string;
  name: string;
  type: string;
  time: string;
  status: "Completed" | "Confirmed" | "Scheduled" | "Escalated";
  bookedAt?: string;
  transcriptPreview: string;
}

const RECENT_CALLS: SampleMeeting[] = [
  {
    id: "rc-1",
    name: "Rachel Meyer",
    type: "GLP-1 Metabolic Consultation",
    time: "Today, 2:14 PM",
    status: "Confirmed",
    bookedAt: "recently",
    transcriptPreview:
      "Caller asked about weekly Semaglutide program eligibility and initial lab panels. Aria verified medical intake readiness and booked Thursday at 10:30 AM directly in Jane App.",
  },
  {
    id: "rc-2",
    name: "Marcus Vance",
    type: "New Patient Dental Exam (PPO)",
    time: "Today, 1:42 PM",
    status: "Confirmed",
    bookedAt: "recently",
    transcriptPreview:
      "Caller asked whether the clinic accepts Delta Dental PPO. Aria explained out-of-network electronic claim submission and scheduled a D0150 comprehensive exam in Open Dental.",
  },
  {
    id: "rc-3",
    name: "Claire Benton",
    type: "Botox & Lip Filler Reschedule",
    time: "Today, 11:18 AM",
    status: "Completed",
    transcriptPreview:
      "Returning patient requested moving her 3:00 PM follow-up to Friday at 1:00 PM. Aria checked Dr. Jenkins' Boulevard schedule and confirmed the new slot via SMS.",
  },
];

const UPCOMING: SampleMeeting[] = [
  {
    id: "up-1",
    name: "Rachel Meyer",
    type: "GLP-1 Initial Lab & Consult",
    time: "Thu, 10:30 AM",
    status: "Scheduled",
    transcriptPreview: "Booked via Overflow AI Receptionist and synced to Jane App.",
  },
  {
    id: "up-2",
    name: "Marcus Vance",
    type: "Comprehensive Oral Eval",
    time: "Fri, 9:00 AM",
    status: "Scheduled",
    transcriptPreview: "Booked via Full-Time AI Receptionist and synced to Open Dental.",
  },
  {
    id: "up-3",
    name: "Elena Rostova",
    type: "Invisalign Teen Scan",
    time: "Mon, 4:15 PM",
    status: "Scheduled",
    transcriptPreview: "Captured at 6:40 PM after-hours and placed in Monday consult block.",
  },
];

const ANALYTICS_BY_RANGE: Record<
  Range,
  {
    totalCalls: string;
    bookings: string;
    conversion: string;
    handleTime: string;
    pickupPct: number;
    conversionPct: number;
    intents: { label: string; pct: number; color: string }[];
    outcomes: { label: string; count: number; color: string }[];
    services: { name: string; calls: number; bookings: number; rate: number }[];
  }
> = {
  "7D": {
    totalCalls: "142",
    bookings: "51",
    conversion: "35.9%",
    handleTime: "1m 48s",
    pickupPct: 98.6,
    conversionPct: 35.9,
    intents: [
      { label: "New Consult Booking", pct: 44, color: "var(--brand)" },
      { label: "Pricing & Insurance FAQs", pct: 29, color: "var(--violet)" },
      { label: "Reschedule / Cancel", pct: 18, color: "var(--green-ink)" },
      { label: "1-Tap Staff Escalation", pct: 9, color: "var(--amber-ink)" },
    ],
    outcomes: [
      { label: "Appointment Booked", count: 51, color: "var(--green-ink)" },
      { label: "Callback Requested", count: 19, color: "var(--amber-ink)" },
      { label: "Escalated to Staff", count: 12, color: "var(--brand-ink)" },
    ],
    services: [
      { name: "New Patient Consults", calls: 62, bookings: 31, rate: 50 },
      { name: "Follow-Ups & Reschedules", calls: 41, bookings: 15, rate: 37 },
      { name: "Insurance / Pricing Inquiries", calls: 29, bookings: 5, rate: 17 },
    ],
  },
  "30D": {
    totalCalls: "584",
    bookings: "204",
    conversion: "34.9%",
    handleTime: "1m 52s",
    pickupPct: 99.1,
    conversionPct: 34.9,
    intents: [
      { label: "New Consult Booking", pct: 46, color: "var(--brand)" },
      { label: "Pricing & Insurance FAQs", pct: 27, color: "var(--violet)" },
      { label: "Reschedule / Cancel", pct: 19, color: "var(--green-ink)" },
      { label: "1-Tap Staff Escalation", pct: 8, color: "var(--amber-ink)" },
    ],
    outcomes: [
      { label: "Appointment Booked", count: 204, color: "var(--green-ink)" },
      { label: "Callback Requested", count: 68, color: "var(--amber-ink)" },
      { label: "Escalated to Staff", count: 44, color: "var(--brand-ink)" },
    ],
    services: [
      { name: "New Patient Consults", calls: 256, bookings: 126, rate: 49 },
      { name: "Follow-Ups & Reschedules", calls: 174, bookings: 59, rate: 34 },
      { name: "Insurance / Pricing Inquiries", calls: 154, bookings: 19, rate: 12 },
    ],
  },
  "90D": {
    totalCalls: "1,712",
    bookings: "618",
    conversion: "36.1%",
    handleTime: "1m 46s",
    pickupPct: 99.3,
    conversionPct: 36.1,
    intents: [
      { label: "New Consult Booking", pct: 48, color: "var(--brand)" },
      { label: "Pricing & Insurance FAQs", pct: 25, color: "var(--violet)" },
      { label: "Reschedule / Cancel", pct: 20, color: "var(--green-ink)" },
      { label: "1-Tap Staff Escalation", pct: 7, color: "var(--amber-ink)" },
    ],
    outcomes: [
      { label: "Appointment Booked", count: 618, color: "var(--green-ink)" },
      { label: "Callback Requested", count: 185, color: "var(--amber-ink)" },
      { label: "Escalated to Staff", count: 112, color: "var(--brand-ink)" },
    ],
    services: [
      { name: "New Patient Consults", calls: 788, bookings: 394, rate: 50 },
      { name: "Follow-Ups & Reschedules", calls: 520, bookings: 172, rate: 33 },
      { name: "Insurance / Pricing Inquiries", calls: 404, bookings: 52, rate: 13 },
    ],
  },
};

function SvgDonut({
  title,
  value,
  subtitle,
  percentage,
}: {
  title: string;
  value: string;
  subtitle: string;
  percentage: number;
}) {
  const rawId = useId();
  const gradId = `pxGrad-${rawId.replace(/:/g, "")}`;
  const r = 34;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(100, Math.max(0, percentage));
  const offset = circ - (pct / 100) * circ;

  return (
    <div className="card" style={{ display: "grid", justifyItems: "center", gap: 10, textAlign: "center" }}>
      <span style={{ fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--muted)" }}>
        {title}
      </span>
      <div style={{ position: "relative", width: 88, height: 88, display: "grid", placeItems: "center" }}>
        <svg width="88" height="88" viewBox="0 0 88 88" style={{ transform: "rotate(-90deg)" }} aria-hidden="true">
          <circle cx="44" cy="44" r={r} fill="none" stroke="var(--line)" strokeWidth="8" />
          <circle
            cx="44"
            cy="44"
            r={r}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
          />
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--brand)" />
              <stop offset="100%" stopColor="var(--violet)" />
            </linearGradient>
          </defs>
        </svg>
        <b style={{ position: "absolute", fontSize: 16, fontWeight: 800, color: "var(--ink)" }}>{value}</b>
      </div>
      <span className="tag">{subtitle}</span>
    </div>
  );
}

export default function DashboardClient() {
  const [tab, setTab] = useState<TabId>("dashboard");
  const [range, setRange] = useState<Range>("7D");
  const [selected, setSelected] = useState<SampleMeeting | null>(null);
  const [prefs, setPrefs] = useState({ dailyDigest: true, missedCallSms: true, newBookingPush: true });

  const data = ANALYTICS_BY_RANGE[range];

  return (
    <>
      <div className="demo-banner" style={{ marginBottom: 16 }}>
        <p style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <Flame className="icon" style={{ color: "var(--violet)" }} aria-hidden="true" />
          <span>
            <b>Live Call &amp; Customer Intent Analytics (Sample Clinic Workspace)</b>
            <span>
              Deploy this exact telemetry&mdash;pickup rate, caller intent breakdowns, EMR booking sync, and HIPAA BAA coverage&mdash;in 14 business days.
            </span>
          </span>
        </p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <Link href={BOOK_DEMO_HREF} className="btn btn--ghost">
            Book Discovery Demo
          </Link>
          <a href={APP_SIGNUP_HREF} className="btn btn--primary">
            Deploy For My Clinic &rarr;
          </a>
        </div>
      </div>

      {/* Portal Top Bar Mirroring app.pyrexxai.com */}
      <div className="card" style={{ padding: "12px 18px", marginBottom: 16, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span className="tag tag--ok">
            <i className="live-dot" style={{ width: 8, height: 8 }} aria-hidden="true" /> Radiance MedSpa &amp; Wellness &middot; Sample Workspace
          </span>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }} role="tablist" aria-label="Client dashboard preview tabs">
          {(
            [
              { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
              { id: "analytics", label: "Intent Analytics", icon: BarChart3 },
              { id: "profile", label: "Profile & Settings", icon: UserCircle2 },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={tab === id ? "btn btn--primary" : "btn btn--ghost"}
              style={{ height: 36, fontSize: 13 }}
            >
              <Icon className="icon" style={{ width: 15, height: 15 }} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: DASHBOARD */}
      {tab === "dashboard" && (
        <div className="split" style={{ gridTemplateColumns: "minmax(0, 1.55fr) minmax(0, 1fr)" }}>
          <div className="stack">
            <div className="grid grid--3">
              <SvgDonut title="Pickup Rate" value={`${data.pickupPct}%`} percentage={data.pickupPct} subtitle={`+1.4% (${range})`} />
              <SvgDonut title="Conversion" value={data.conversion} percentage={data.conversionPct} subtitle={`+3.1% (${range})`} />
              <SvgDonut title="Total Calls" value={data.totalCalls} percentage={100} subtitle={`${data.totalCalls} in ${range}`} />
            </div>

            <div className="grid grid--2">
              <div className="card">
                <div className="panel-head">
                  <h3 style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <CalendarCheck className="icon" style={{ color: "var(--brand-ink)" }} aria-hidden="true" /> Recent Calls
                  </h3>
                  <span className="tag tag--muted">Tap to inspect</span>
                </div>
                {RECENT_CALLS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelected(m)}
                    className="row-line"
                    style={{ width: "100%", textAlign: "left" }}
                  >
                    <div>
                      <b style={{ display: "block", fontSize: 13.5 }}>{m.name}</b>
                      <span style={{ fontSize: 12 }}>{m.type} &middot; {m.time}</span>
                    </div>
                    <ChevronRight className="icon" style={{ width: 15, height: 15, color: "var(--muted)" }} aria-hidden="true" />
                  </button>
                ))}
              </div>

              <div className="card">
                <div className="panel-head">
                  <h3 style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <Sparkles className="icon" style={{ color: "var(--violet)" }} aria-hidden="true" /> Recently Booked
                  </h3>
                  <span className="tag tag--ok">EMR Synced</span>
                </div>
                {RECENT_CALLS.filter((c) => c.status === "Confirmed").map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelected(m)}
                    className="row-line"
                    style={{ width: "100%", textAlign: "left" }}
                  >
                    <div>
                      <b style={{ display: "block", fontSize: 13.5 }}>{m.name}</b>
                      <span style={{ fontSize: 12 }}>{m.type} &middot; {m.bookedAt}</span>
                    </div>
                    <ChevronRight className="icon" style={{ width: 15, height: 15, color: "var(--muted)" }} aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>

            <div className="card">
              <div className="panel-head">
                <h3 style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <Zap className="icon" style={{ color: "var(--brand-ink)" }} aria-hidden="true" /> Customer Call Intents
                </h3>
              </div>
              <div style={{ display: "flex", height: 10, borderRadius: 99, overflow: "hidden", gap: 3, marginBottom: 14 }}>
                {data.intents.map((i) => (
                  <div key={i.label} style={{ width: `${i.pct}%`, background: i.color, borderRadius: 99 }} />
                ))}
              </div>
              {data.intents.map((i) => (
                <div key={i.label} className="row-line" style={{ padding: "8px 0" }}>
                  <span style={{ color: "var(--ink)", fontWeight: 500 }}>{i.label}</span>
                  <b style={{ color: i.color }}>{i.pct}%</b>
                </div>
              ))}
            </div>
          </div>

          <div className="stack">
            <div className="card">
              <div className="panel-head">
                <h3 style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <CalendarClock className="icon" style={{ color: "var(--brand-ink)" }} aria-hidden="true" /> Upcoming
                </h3>
                <span className="tag">Next 7 days</span>
              </div>
              {UPCOMING.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelected(m)}
                  className="row-line"
                  style={{ width: "100%", textAlign: "left" }}
                >
                  <div>
                    <b style={{ display: "block", fontSize: 13.5 }}>{m.name}</b>
                    <span style={{ fontSize: 12 }}>{m.type} &middot; {m.time}</span>
                  </div>
                  <ChevronRight className="icon" style={{ width: 15, height: 15, color: "var(--muted)" }} aria-hidden="true" />
                </button>
              ))}
            </div>

            <div className="card">
              <div className="panel-head">
                <h3 style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <TrendingUp className="icon" style={{ color: "var(--violet)" }} aria-hidden="true" /> Call Outcomes
                </h3>
              </div>
              {data.outcomes.map((o) => (
                <div key={o.label} style={{ marginBottom: 12 }}>
                  <div className="row-line" style={{ border: 0, padding: "2px 0" }}>
                    <span style={{ color: "var(--ink)", fontWeight: 500 }}>{o.label}</span>
                    <b style={{ color: o.color }}>{o.count}</b>
                  </div>
                  <div className="progress"><i style={{ width: `${Math.min(100, o.count)}%`, background: o.color }} /></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ANALYTICS */}
      {tab === "analytics" && (
        <div className="stack">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <h3 style={{ margin: 0, fontSize: 18 }}>Call &amp; Intent Analytics</h3>
            <div style={{ display: "flex", gap: 6 }}>
              {(["7D", "30D", "90D"] as Range[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={range === r ? "btn btn--primary" : "btn btn--ghost"}
                  style={{ height: 32, padding: "0 14px", fontSize: 12 }}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="kpis">
            {[
              ["Total Calls", data.totalCalls, "Live via Retell HIPAA"],
              ["Bookings Made", data.bookings, "Synced to clinic EMR"],
              ["Conversion Rate", data.conversion, "Calls -> Booked"],
              ["Avg Handle Time", data.handleTime, "Zero hold queue"],
            ].map(([k, v, sub]) => (
              <div key={k} className="card kpi">
                <small>{k}</small>
                <b className="text-gradient">{v}</b>
                <span>{sub}</span>
              </div>
            ))}
          </div>

          <div className="card">
            <div className="panel-head">
              <h3 style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Activity className="icon" style={{ color: "var(--brand-ink)" }} aria-hidden="true" /> Conversion by Caller Intent
              </h3>
            </div>
            {data.services.map((s) => (
              <div key={s.name} style={{ marginBottom: 14 }}>
                <div className="row-line" style={{ border: 0, padding: "2px 0" }}>
                  <b>{s.name}</b>
                  <span>{s.bookings}/{s.calls} booked ({s.rate}%)</span>
                </div>
                <div className="progress"><i style={{ width: `${s.rate}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: PROFILE & SETTINGS */}
      {tab === "profile" && (
        <div className="grid grid--2">
          <div className="stack">
            <div className="card">
              <div className="panel-head">
                <h3 style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <Building2 className="icon" style={{ color: "var(--brand-ink)" }} aria-hidden="true" /> Clinic Profile
                </h3>
                <span className="tag tag--ok">Verified Clinic</span>
              </div>
              <div className="row-line"><span><MapPin className="icon" style={{ width: 14, display: "inline", marginRight: 6 }} />Practice</span><b>Radiance MedSpa &amp; Wellness</b></div>
              <div className="row-line"><span><Phone className="icon" style={{ width: 14, display: "inline", marginRight: 6 }} />Main Line</span><b>+1 (305) 555-0182</b></div>
              <div className="row-line"><span><Globe className="icon" style={{ width: 14, display: "inline", marginRight: 6 }} />Website</span><b>radiancemedspa.com</b></div>
              <div className="row-line"><span><Clock className="icon" style={{ width: 14, display: "inline", marginRight: 6 }} />Timezone</span><b>Eastern Time (ET)</b></div>
            </div>

            <div className="card">
              <div className="panel-head">
                <h3 style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <Bot className="icon" style={{ color: "var(--violet)" }} aria-hidden="true" /> AI Receptionist Configuration
                </h3>
              </div>
              <div className="row-line"><span>Agent Name</span><b>Aria</b></div>
              <div className="row-line"><span>Voice Persona</span><b>Empathetic, Human-Like Clinical Voice</b></div>
              <p style={{ marginTop: 12, padding: 12, borderRadius: 12, background: "var(--bg-alt)", fontSize: 13, fontStyle: "italic" }}>
                &ldquo;Thank you for calling Radiance MedSpa &amp; Wellness, this is Aria, your AI receptionist. How can I help you today?&rdquo;
              </p>
            </div>
          </div>

          <div className="stack">
            <div className="card">
              <div className="panel-head">
                <h3 style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <CreditCard className="icon" style={{ color: "var(--green-ink)" }} aria-hidden="true" /> Subscription
                </h3>
                <span className="tag tag--ok"><CheckCircle2 style={{ width: 12, height: 12 }} /> Active</span>
              </div>
              <div className="row-line"><span>Plan</span><b>Full-Time AI Receptionist ($1,500/mo)</b></div>
              <div className="row-line"><span>Initial EMR Setup</span><b>$1,000 Paid &middot; Live in 14 Business Days</b></div>
              <div className="row-line"><span>Included Add-On</span><b style={{ color: "var(--green-ink)" }}>Free Database Reactivation</b></div>
            </div>

            <div className="card">
              <div className="panel-head">
                <h3 style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <Database className="icon" style={{ color: "var(--brand-ink)" }} aria-hidden="true" /> Integrations &amp; Alerts
                </h3>
              </div>
              <div className="row-line"><span><Bot style={{ width: 14, display: "inline", marginRight: 6 }} />Retell HIPAA Voice</span><span className="tag tag--ok">Connected</span></div>
              <div className="row-line"><span><Calendar style={{ width: 14, display: "inline", marginRight: 6 }} />Jane App / Open Dental</span><span className="tag tag--ok">Connected</span></div>
              {(
                [
                  ["dailyDigest", "Daily morning digest email"],
                  ["missedCallSms", "Escalation SMS alert"],
                  ["newBookingPush", "New booking alert"],
                ] as const
              ).map(([k, label]) => (
                <label key={k} className="row-line" style={{ cursor: "pointer" }}>
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={prefs[k]}
                    onChange={() => setPrefs((p) => ({ ...p, [k]: !p[k] }))}
                    style={{ width: 18, height: 18, accentColor: "var(--brand)" }}
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Persistent Conversion Ramp */}
      <div className="callout" style={{ marginTop: 22 }}>
        <div>
          <span className="eyebrow">Ready For Real Clinic Telemetry?</span>
          <h3>Get Call &amp; Intent Analytics + 24/7 EMR Booking In 14 Business Days</h3>
          <p>
            Overflow ($1,000/mo) or Full-Time ($1,500/mo) + $1,000 setup. Signed HIPAA BAA before launch and free Patient Database Reactivation included.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link href={BOOK_DEMO_HREF} className="btn btn--primary">
            Book 15-Min Discovery Call &rarr;
          </Link>
          <a href={APP_SIGNUP_HREF} className="btn btn--inverse">
            Start Self-Serve Setup
          </a>
        </div>
      </div>

      {/* Call Detail Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Call details for ${selected.name}`}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            display: "grid",
            placeItems: "center",
            padding: 16,
            background: "rgba(11, 18, 32, 0.55)",
            backdropFilter: "blur(6px)",
          }}
          onClick={() => setSelected(null)}
        >
          <div className="card" style={{ width: "100%", maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div className="panel-head">
              <div>
                <h3 style={{ margin: 0 }}>{selected.name}</h3>
                <span className="tag tag--ok" style={{ marginTop: 6 }}>{selected.status}</span>
              </div>
              <button type="button" className="icon-btn" onClick={() => setSelected(null)} aria-label="Close call details">
                <X className="icon" />
              </button>
            </div>
            <div className="row-line"><span>Service</span><b>{selected.type}</b></div>
            <div className="row-line"><span>Time</span><b>{selected.time}</b></div>
            <div style={{ marginTop: 12, padding: 14, borderRadius: 12, background: "var(--bg-alt)" }}>
              <span className="eyebrow" style={{ marginBottom: 6 }}>AI Call Summary (Retell HIPAA API)</span>
              <p style={{ margin: 0, fontSize: 13.5, fontStyle: "italic" }}>&ldquo;{selected.transcriptPreview}&rdquo;</p>
            </div>
            <button type="button" className="btn btn--primary btn--block" style={{ marginTop: 14 }} onClick={() => setSelected(null)}>
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}