"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { store, Building, DEFAULT_BUILDING_PHOTOS } from "@/lib/store";
import SafeImg from "@/components/SafeImg";

const F = "w-full px-4 py-2.5 rounded-xl bg-[var(--color-surface)] border border-[var(--color-line)] text-[14px] outline-none focus:border-[var(--color-ink-4)]";
const L = "text-[11px] font-medium tracking-[0.06em] uppercase text-[var(--color-ink-4)] mb-1.5 block";

export default function EditBuildingPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [building, setBuilding] = useState<Building | null>(null);
  const [form, setForm] = useState({ name: "", address: "", city: "", photo: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    store.getBuilding(id).then((b) => {
      if (!b) return;
      setBuilding(b);
      setForm({ name: b.name, address: b.address, city: b.city, photo: b.photo });
    });
  }, [id]);

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Name is required.");
    setSaving(true);
    await store.updateBuilding(id, { name: form.name.trim(), address: form.address.trim(), city: form.city.trim(), photo: form.photo });
    router.push(`/buildings/${id}`);
  };

  if (!building) return <div className="pt-10 text-center text-[var(--color-ink-3)]">Loading…</div>;

  return (
    <div className="pt-6 pb-2">
      <Link href={`/buildings/${id}`} className="text-[13px] font-medium text-[var(--color-ink-3)] tap">← {building.name}</Link>
      <h1 className="text-[28px] font-semibold tracking-tight text-[var(--color-ink)] mt-3 mb-6">Edit building</h1>

      <form onSubmit={submit} className="flex flex-col gap-4">
        <div>
          <label className={L}>Building name</label>
          <input className={F} value={form.name} onChange={(e) => set("name", e.target.value)} />
        </div>
        <div>
          <label className={L}>Address</label>
          <input className={F} value={form.address} onChange={(e) => set("address", e.target.value)} />
        </div>
        <div>
          <label className={L}>City</label>
          <input className={F} value={form.city} onChange={(e) => set("city", e.target.value)} />
        </div>

        <div>
          <label className={L}>Cover photo</label>
          <div className="grid grid-cols-2 gap-2">
            {DEFAULT_BUILDING_PHOTOS.map((url, i) => (
              <button key={i} type="button" onClick={() => set("photo", url)}
                className={`relative rounded-xl overflow-hidden h-24 tap border-2 transition-all ${form.photo === url ? "border-[var(--color-ink)]" : "border-transparent"}`}>
                <SafeImg src={url} alt={`Photo ${i + 1}`} className="w-full h-full" />
                {form.photo === url && (
                  <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                    <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><polyline points="20 6 9 17 4 12" /></svg>
                    </div>
                  </div>
                )}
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
