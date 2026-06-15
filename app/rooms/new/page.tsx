"use client";
import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { store, Building, RoomType, ROOM_PHOTO } from "@/lib/store";
import SafeImg from "@/components/SafeImg";

const ROOM_TYPES: { value: RoomType; label: string; desc: string }[] = [
  { value: "single",  label: "Single",  desc: "1 bed, private room" },
  { value: "double",  label: "Double",  desc: "2 beds shared" },
  { value: "triple",  label: "Triple",  desc: "3 beds shared" },
  { value: "sharing", label: "Sharing", desc: "4–5 beds, dorm style" },
];

const AMENITY_OPTIONS = ["AC", "Non-AC", "Attached bath", "Common bath", "Balcony", "Wi-Fi", "TV", "Geyser", "Fridge"];

const F = "w-full px-4 py-2.5 rounded-xl bg-[var(--color-surface)] border border-[var(--color-line)] text-[14px] outline-none focus:border-[var(--color-ink-4)]";
const L = "text-[11px] font-medium tracking-[0.06em] uppercase text-[var(--color-ink-4)] mb-1.5 block";

function NewRoomForm() {
  const router = useRouter();
  const params = useSearchParams();
  const defaultBuildingId = params.get("buildingId") ?? "";

  const [buildings, setBuildings] = useState<Building[]>([]);
  const [form, setForm] = useState({
    buildingId: defaultBuildingId,
    number: "", floor: "1", type: "double" as RoomType,
    capacity: "2", rentPerBed: "", amenities: ["Wi-Fi"] as string[],
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    store.getBuildings().then(setBuildings);
  }, []);

  const set = (k: keyof typeof form, v: string | string[]) => setForm((f) => ({ ...f, [k]: v }));

  const toggleAmenity = (a: string) => {
    setForm((f) => ({
      ...f,
      amenities: f.amenities.includes(a) ? f.amenities.filter((x) => x !== a) : [...f.amenities, a],
    }));
  };

  const setType = (t: RoomType) => {
    const defaultCap = { single: "1", double: "2", triple: "3", sharing: "4" }[t];
    setForm((f) => ({ ...f, type: t, capacity: defaultCap }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.buildingId) return setError("Select a building.");
    if (!form.number.trim()) return setError("Room number is required.");
    if (!form.rentPerBed) return setError("Rent per bed is required.");
    setSaving(true);
    const room = await store.addRoom({
      buildingId: form.buildingId,
      number: form.number.trim(),
      floor: Number(form.floor) || 1,
      type: form.type,
      capacity: Number(form.capacity) || 1,
      rentPerBed: Number(form.rentPerBed),
      amenities: form.amenities,
      photo: ROOM_PHOTO[form.type],
    });
    router.push(`/buildings/${room.buildingId}`);
  };

  const backHref = defaultBuildingId ? `/buildings/${defaultBuildingId}` : "/buildings";

  return (
    <div className="pt-6 pb-2">
      <Link href={backHref} className="text-[13px] font-medium text-[var(--color-ink-3)] tap">← Back</Link>
      <h1 className="text-[28px] font-semibold tracking-tight text-[var(--color-ink)] mt-3 mb-6">Add room</h1>

      <form onSubmit={submit} className="flex flex-col gap-4">
        {!defaultBuildingId && (
          <div>
            <label className={L}>Building</label>
            <select className={F} value={form.buildingId} onChange={(e) => set("buildingId", e.target.value)}>
              <option value="">Select a building…</option>
              {buildings.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={L}>Room number</label>
            <input className={F} value={form.number} onChange={(e) => set("number", e.target.value)} placeholder="e.g. 101" />
          </div>
          <div>
            <label className={L}>Floor</label>
            <input className={F} inputMode="numeric" value={form.floor} onChange={(e) => set("floor", e.target.value)} placeholder="1" />
          </div>
        </div>

        <div>
          <label className={L}>Room type</label>
          <div className="grid grid-cols-2 gap-2">
            {ROOM_TYPES.map((rt) => (
              <button key={rt.value} type="button" onClick={() => setType(rt.value)}
                className={`rounded-xl border-2 overflow-hidden tap ${form.type === rt.value ? "border-[var(--color-ink)]" : "border-[var(--color-line)]"}`}>
                <SafeImg src={ROOM_PHOTO[rt.value]} alt={rt.label} className="w-full h-20" />
                <div className="p-2.5 text-left">
                  <div className="text-[13px] font-semibold text-[var(--color-ink)]">{rt.label}</div>
                  <div className="text-[11px] text-[var(--color-ink-3)]">{rt.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={L}>Beds / capacity</label>
            <input className={F} inputMode="numeric" value={form.capacity} onChange={(e) => set("capacity", e.target.value)} placeholder="e.g. 4" />
          </div>
          <div>
            <label className={L}>Rent per bed (₹)</label>
            <input className={F} inputMode="numeric" value={form.rentPerBed} onChange={(e) => set("rentPerBed", e.target.value)} placeholder="5000" />
          </div>
        </div>

        <div>
          <label className={L}>Amenities</label>
          <div className="flex flex-wrap gap-2">
            {AMENITY_OPTIONS.map((a) => (
              <button key={a} type="button" onClick={() => toggleAmenity(a)}
                className={`text-[12px] font-semibold px-3 py-1.5 rounded-full tap ${form.amenities.includes(a) ? "bg-[var(--color-ink)] text-white" : "bg-[var(--color-line-2)] text-[var(--color-ink-3)]"}`}>
                {a}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="text-[13px] text-[var(--color-danger)] font-medium">{error}</p>}
        <button type="submit" disabled={saving}
          className="bg-[var(--color-ink)] text-white text-[15px] font-semibold py-3 rounded-xl tap disabled:opacity-50 mt-1">
          {saving ? "Adding…" : "Add room"}
        </button>
      </form>
    </div>
  );
}

export default function NewRoomPage() {
  return (
    <Suspense>
      <NewRoomForm />
    </Suspense>
  );
}
