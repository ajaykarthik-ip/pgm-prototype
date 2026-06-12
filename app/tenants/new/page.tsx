"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { store, Building, Room, Tenant, occupiedBeds, roomLabel, inr } from "@/lib/store";

export default function NewTenantPage() {
  const router = useRouter();
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "", phone: "", buildingId: "", roomId: "",
    joinDate: new Date().toISOString().split("T")[0],
    monthlyRent: "", advance: "", pendingRent: "0",
  });

  useEffect(() => {
    Promise.all([store.getBuildings(), store.getRooms(), store.getTenants()])
      .then(([b, r, t]: [Building[], Room[], Tenant[]]) => { setBuildings(b); setRooms(r); setTenants(t); });
  }, []);

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const bRooms = form.buildingId ? rooms.filter((r) => r.buildingId === form.buildingId) : [];
  const selectedRoom = rooms.find((r) => r.id === form.roomId);
  const vacancies = (r: Room) => r.capacity - occupiedBeds(r.id, tenants);

  const chooseBuilding = (bid: string) => setForm((f) => ({ ...f, buildingId: bid, roomId: "", monthlyRent: "" }));
  const chooseRoom = (rid: string) => {
    const r = rooms.find((x) => x.id === rid);
    setForm((f) => ({ ...f, roomId: rid, monthlyRent: r ? String(r.rentPerBed) : f.monthlyRent }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.name.trim()) return setError("Name is required.");
    if (!/^\d{10}$/.test(form.phone.trim())) return setError("Enter a valid 10-digit phone number.");
    if (!form.buildingId) return setError("Select a building.");
    if (!form.roomId) return setError("Select a room.");
    if (selectedRoom && vacancies(selectedRoom) <= 0) return setError("Selected room is full.");

    setSaving(true);
    const used = tenants.filter((t) => t.roomId === form.roomId).map((t) => t.bed);
    let bed = 1;
    while (used.includes(bed)) bed++;
    const due = new Date(); due.setDate(due.getDate() + 30);

    await store.addTenant({
      name: form.name.trim(), phone: form.phone.trim(),
      buildingId: form.buildingId, roomId: form.roomId, bed,
      joinDate: form.joinDate,
      monthlyRent: Number(form.monthlyRent) || 0,
      advance: Number(form.advance) || 0,
      pendingRent: Number(form.pendingRent) || 0,
      dueDate: due.toISOString().split("T")[0],
      lastPaidDate: "",
    });
    router.push("/tenants");
  };

  const F = "w-full px-4 py-2.5 rounded-xl bg-[var(--color-surface)] border border-[var(--color-line)] text-[14px] outline-none focus:border-[var(--color-ink-4)]";
  const L = "text-[11px] font-medium tracking-[0.06em] uppercase text-[var(--color-ink-4)] mb-1.5 block";

  return (
    <div className="pt-6 pb-2">
      <Link href="/tenants" className="text-[13px] font-medium text-[var(--color-ink-3)] hover:text-[var(--color-ink)] tap">← Tenants</Link>
      <h1 className="text-[28px] font-semibold tracking-tight text-[var(--color-ink)] mt-3 mb-6">Add tenant</h1>

      <form onSubmit={submit} className="flex flex-col gap-4">
        <div>
          <label className={L}>Full name</label>
          <input className={F} value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Rohan Sharma" />
        </div>
        <div>
          <label className={L}>Phone</label>
          <input className={F} inputMode="numeric" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="10-digit mobile number" />
        </div>

        <div>
          <label className={L}>Building</label>
          <select className={F} value={form.buildingId} onChange={(e) => chooseBuilding(e.target.value)}>
            <option value="">Select a building…</option>
            {buildings.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </div>

        {form.buildingId && (
          <div>
            <label className={L}>Room</label>
            <select className={F} value={form.roomId} onChange={(e) => chooseRoom(e.target.value)}>
              <option value="">Select a room…</option>
              {bRooms.map((r) => {
                const v = vacancies(r);
                return (
                  <option key={r.id} value={r.id} disabled={v <= 0}>
                    Room {r.number} · {roomLabel(r)} · {v > 0 ? `${v} bed${v > 1 ? "s" : ""} free` : "Full"}
                  </option>
                );
              })}
            </select>
            {selectedRoom && (
              <div className="text-[12px] text-[var(--color-ink-3)] mt-1.5">
                Base {inr(selectedRoom.rentPerBed)}/bed · {selectedRoom.amenities.join(", ")}
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={L}>Monthly rent (₹)</label>
            <input className={F} inputMode="numeric" value={form.monthlyRent} onChange={(e) => set("monthlyRent", e.target.value)} placeholder="Amount" />
          </div>
          <div>
            <label className={L}>Advance / deposit (₹)</label>
            <input className={F} inputMode="numeric" value={form.advance} onChange={(e) => set("advance", e.target.value)} placeholder="Amount" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={L}>Join date</label>
            <input type="date" className={F} value={form.joinDate} onChange={(e) => set("joinDate", e.target.value)} />
          </div>
          <div>
            <label className={L}>Opening pending (₹)</label>
            <input className={F} inputMode="numeric" value={form.pendingRent} onChange={(e) => set("pendingRent", e.target.value)} placeholder="0" />
          </div>
        </div>

        {error && <div className="text-[13px] text-[var(--color-danger)] font-medium">{error}</div>}

        <button type="submit" disabled={saving}
          className="bg-[var(--color-ink)] text-white text-[15px] font-semibold py-3 rounded-xl tap disabled:opacity-50 mt-1">
          {saving ? "Adding…" : "Add tenant"}
        </button>
      </form>
    </div>
  );
}
