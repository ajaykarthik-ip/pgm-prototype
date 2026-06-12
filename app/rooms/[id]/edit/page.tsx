"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { store, Room, RoomType, ROOM_PHOTO } from "@/lib/store";
import SafeImg from "@/components/SafeImg";

const AMENITY_OPTIONS = ["AC", "Non-AC", "Attached bath", "Common bath", "Balcony", "Wi-Fi", "TV", "Geyser", "Fridge"];
const TYPES: RoomType[] = ["single", "double", "triple", "sharing"];

const F = "w-full px-4 py-2.5 rounded-xl bg-[var(--color-surface)] border border-[var(--color-line)] text-[14px] outline-none focus:border-[var(--color-ink-4)]";
const L = "text-[11px] font-medium tracking-[0.06em] uppercase text-[var(--color-ink-4)] mb-1.5 block";

export default function EditRoomPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [room, setRoom] = useState<Room | null>(null);
  const [form, setForm] = useState({ number: "", floor: "1", type: "double" as RoomType, capacity: "2", rentPerBed: "", amenities: [] as string[] });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    store.getRoom(id).then((r) => {
      if (!r) return;
      setRoom(r);
      setForm({ number: r.number, floor: String(r.floor), type: r.type, capacity: String(r.capacity), rentPerBed: String(r.rentPerBed), amenities: [...r.amenities] });
    });
  }, [id]);

  const set = (k: keyof typeof form, v: string | string[]) => setForm((f) => ({ ...f, [k]: v }));

  const toggleAmenity = (a: string) =>
    setForm((f) => ({ ...f, amenities: f.amenities.includes(a) ? f.amenities.filter((x) => x !== a) : [...f.amenities, a] }));

  const setType = (t: RoomType) => setForm((f) => ({ ...f, type: t, photo: ROOM_PHOTO[t] }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.number.trim()) return setError("Room number is required.");
    if (!form.rentPerBed) return setError("Rent per bed is required.");
    setSaving(true);
    await store.updateRoom(id, {
      number: form.number.trim(),
      floor: Number(form.floor) || 1,
      type: form.type,
      capacity: Number(form.capacity) || 1,
      rentPerBed: Number(form.rentPerBed),
      amenities: form.amenities,
      photo: ROOM_PHOTO[form.type],
    });
    router.push(`/rooms/${id}`);
  };

  if (!room) return <div className="pt-10 text-center text-[var(--color-ink-3)]">Loading…</div>;

  return (
    <div className="pt-6 pb-2">
      <Link href={`/rooms/${id}`} className="text-[13px] font-medium text-[var(--color-ink-3)] tap">← Room {room.number}</Link>
      <h1 className="text-[28px] font-semibold tracking-tight text-[var(--color-ink)] mt-3 mb-6">Edit room</h1>

      <form onSubmit={submit} className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={L}>Room number</label>
            <input className={F} value={form.number} onChange={(e) => set("number", e.target.value)} />
          </div>
          <div>
            <label className={L}>Floor</label>
            <input className={F} inputMode="numeric" value={form.floor} onChange={(e) => set("floor", e.target.value)} />
          </div>
        </div>

        <div>
          <label className={L}>Room type</label>
          <div className="flex gap-2">
            {TYPES.map((t) => (
              <button key={t} type="button" onClick={() => setType(t)}
                className={`flex-1 py-2 rounded-xl text-[12px] font-semibold tap capitalize border-2 ${form.type === t ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-white" : "border-[var(--color-line)] text-[var(--color-ink-3)]"}`}>
                {t}
              </button>
            ))}
          </div>
          <div className="mt-2 rounded-xl overflow-hidden h-28">
            <SafeImg src={ROOM_PHOTO[form.type]} alt={form.type} className="w-full h-full" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={L}>Beds / capacity</label>
            <input className={F} inputMode="numeric" value={form.capacity} onChange={(e) => set("capacity", e.target.value)} />
          </div>
          <div>
            <label className={L}>Rent per bed (₹)</label>
            <input className={F} inputMode="numeric" value={form.rentPerBed} onChange={(e) => set("rentPerBed", e.target.value)} />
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
          {saving ? "Saving…" : "Save changes"}
        </button>
      </form>
    </div>
  );
}
