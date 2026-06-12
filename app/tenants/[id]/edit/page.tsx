"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { store, Tenant, Building, Room } from "@/lib/store";

const F = "w-full px-4 py-2.5 rounded-xl bg-[var(--color-surface)] border border-[var(--color-line)] text-[14px] outline-none focus:border-[var(--color-ink-4)]";
const L = "text-[11px] font-medium tracking-[0.06em] uppercase text-[var(--color-ink-4)] mb-1.5 block";

export default function EditTenantPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [building, setBuilding] = useState<Building | null>(null);
  const [room, setRoom] = useState<Room | null>(null);
  const [form, setForm] = useState({
    name: "", phone: "", monthlyRent: "", advance: "", pendingRent: "", dueDate: "", joinDate: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    store.getTenant(id).then(async (t) => {
      if (!t) return;
      setTenant(t);
      setForm({
        name: t.name, phone: t.phone,
        monthlyRent: String(t.monthlyRent), advance: String(t.advance),
        pendingRent: String(t.pendingRent), dueDate: t.dueDate, joinDate: t.joinDate,
      });
      const [b, r] = await Promise.all([store.getBuilding(t.buildingId), store.getRoom(t.roomId)]);
      setBuilding(b); setRoom(r);
    });
  }, [id]);

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Name is required.");
    if (!/^\d{10}$/.test(form.phone.trim())) return setError("Enter a valid 10-digit phone.");
    setSaving(true);
    await store.updateTenant(id, {
      name: form.name.trim(),
      phone: form.phone.trim(),
      monthlyRent: Number(form.monthlyRent) || 0,
      advance: Number(form.advance) || 0,
      pendingRent: Number(form.pendingRent) || 0,
      dueDate: form.dueDate,
      joinDate: form.joinDate,
    });
    router.push(`/tenants/${id}`);
  };

  if (!tenant) return <div className="pt-10 text-center text-[var(--color-ink-3)]">Loading…</div>;

  return (
    <div className="pt-6 pb-2">
      <Link href={`/tenants/${id}`} className="text-[13px] font-medium text-[var(--color-ink-3)] tap">← {tenant.name}</Link>
      <h1 className="text-[28px] font-semibold tracking-tight text-[var(--color-ink)] mt-3">Edit tenant</h1>
      {building && room && (
        <p className="text-[13px] text-[var(--color-ink-3)] mt-1">{building.name} · Room {room.number} · Bed {tenant.bed}</p>
      )}

      <form onSubmit={submit} className="flex flex-col gap-4 mt-6">
        <div>
          <label className={L}>Full name</label>
          <input className={F} value={form.name} onChange={(e) => set("name", e.target.value)} />
        </div>
        <div>
          <label className={L}>Phone</label>
          <input className={F} inputMode="numeric" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={L}>Monthly rent (₹)</label>
            <input className={F} inputMode="numeric" value={form.monthlyRent} onChange={(e) => set("monthlyRent", e.target.value)} />
          </div>
          <div>
            <label className={L}>Advance / deposit (₹)</label>
            <input className={F} inputMode="numeric" value={form.advance} onChange={(e) => set("advance", e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={L}>Pending rent (₹)</label>
            <input className={F} inputMode="numeric" value={form.pendingRent} onChange={(e) => set("pendingRent", e.target.value)} />
          </div>
          <div>
            <label className={L}>Due date</label>
            <input type="date" className={F} value={form.dueDate} onChange={(e) => set("dueDate", e.target.value)} />
          </div>
        </div>

        <div>
          <label className={L}>Join date</label>
          <input type="date" className={F} value={form.joinDate} onChange={(e) => set("joinDate", e.target.value)} />
        </div>

        {error && <p className="text-[13px] text-[var(--color-danger)] font-medium">{error}</p>}
        <button type="submit" disabled={saving}
          className="bg-[var(--color-ink)] text-white text-[15px] font-semibold py-3 rounded-xl tap disabled:opacity-50 mt-1">
          {saving ? "Saving…" : "Save changes"}
        </button>
      </form>
    </div>
  );
}
