"use client";
import { useState } from "react";
import { useProperty, ALL_PROPERTIES } from "@/components/PropertyContext";
import { useToast } from "@/components/Toast";
import { Button, Field, PageHeader, SectionHeader } from "@/components/ui";

/* ── Toggle switch ───────────────────────────────────────────────────── */

function Toggle({ on, onChange, label, desc }: {
  on: boolean; onChange: (v: boolean) => void; label: string; desc: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5 border-b border-[var(--color-line-2)] last:border-0 last:pb-0 first:pt-0">
      <div className="min-w-0">
        <div className="text-[13.5px] font-semibold text-[var(--color-ink)]">{label}</div>
        <div className="text-[12px] text-[var(--color-ink-3)] mt-0.5">{desc}</div>
      </div>
      <button
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => onChange(!on)}
        className={`relative w-10 h-6 rounded-full transition-colors tap focus-ring flex-shrink-0 ${
          on ? "bg-[var(--color-accent)]" : "bg-[var(--color-line)]"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-[var(--shadow-card)] transition-transform duration-200 ${
            on ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

/* ── Page ────────────────────────────────────────────────────────────── */

export default function SettingsPage() {
  const { propertyId, setPropertyId, buildings } = useProperty();
  const { toast } = useToast();

  const [name, setName] = useState("Anil Kumar");
  const [phone, setPhone] = useState("98450 67890");
  const [email, setEmail] = useState("anil@stayledger.in");
  const [reminder, setReminder] = useState("3");
  const [waReminders, setWaReminders] = useState(true);
  const [dailySummary, setDailySummary] = useState(true);
  const [checkinAlerts, setCheckinAlerts] = useState(false);

  const setPref = (set: (v: boolean) => void) => (v: boolean) => {
    set(v);
    toast("Preferences saved");
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Settings" subtitle="Workspace preferences" className="rise" />

      <div className="rise rise-1 grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Owner profile */}
        <div className="card p-5">
          <SectionHeader title="Owner profile" hint="· shown on receipts & reminders" className="mb-4" />
          <div className="flex flex-col gap-4">
            <Field label="Name">
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label="Phone">
              <input className="input" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </Field>
            <Field label="Email">
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <div>
              <Button onClick={() => toast("Profile updated")}>Save changes</Button>
            </div>
          </div>
        </div>

        {/* Workspace */}
        <div className="card p-5">
          <SectionHeader title="Workspace" hint="· defaults & preferences" className="mb-4" />
          <div className="flex flex-col gap-4">
            <Field label="Default property" hint="Changes the property switcher across the app.">
              <select
                className="input"
                value={propertyId}
                onChange={(e) => setPropertyId(e.target.value)}
              >
                <option value={ALL_PROPERTIES}>All properties</option>
                {buildings.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Currency">
              <select className="input" disabled defaultValue="inr">
                <option value="inr">INR ₹ — Indian Rupee</option>
              </select>
            </Field>
            <Field label="Rent due reminder">
              <select
                className="input"
                value={reminder}
                onChange={(e) => {
                  setReminder(e.target.value);
                  toast("Reminder preference saved");
                }}
              >
                <option value="1">1 day before due date</option>
                <option value="3">3 days before due date</option>
                <option value="5">5 days before due date</option>
                <option value="0">On due date</option>
              </select>
            </Field>
          </div>
        </div>
      </div>

      <div className="rise rise-2 grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Notifications */}
        <div className="card p-5">
          <SectionHeader title="Notifications" hint="· how you stay updated" className="mb-2" />
          <Toggle
            on={waReminders}
            onChange={setPref(setWaReminders)}
            label="WhatsApp payment reminders"
            desc="Nudge tenants on WhatsApp when rent is due."
          />
          <Toggle
            on={dailySummary}
            onChange={setPref(setDailySummary)}
            label="Daily collection summary"
            desc="A morning digest of collections and pending dues."
          />
          <Toggle
            on={checkinAlerts}
            onChange={setPref(setCheckinAlerts)}
            label="New check-in alerts"
            desc="Get notified when a tenant checks into a room."
          />
        </div>

        {/* Demo data */}
        <div className="card p-5 !border-[var(--color-accent-line)] bg-[var(--color-accent-soft)]/40">
          <SectionHeader title="Demo data" />
          <p className="text-[13px] text-[var(--color-ink-3)] leading-relaxed mt-3">
            This is a demonstration workspace with sample data. All changes are kept in memory
            and reset when you refresh the page.
          </p>
          <Button
            variant="secondary"
            className="mt-4"
            onClick={() => window.location.reload()}
          >
            Reset demo data
          </Button>
        </div>
      </div>

      <p className="rise rise-3 text-center text-[11.5px] text-[var(--color-ink-4)] pb-2">
        Stayledger Demo · v1.0 · Made for PG &amp; hostel owners
      </p>
    </div>
  );
}
