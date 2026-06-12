"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  store, Building, Room, Tenant, Payment, BuildingStats, buildingStats,
  occupiedBeds, roomLabel, inrCompact, inr, rentStatus,
} from "@/lib/store";
import Avatar from "@/components/Avatar";
import SafeImg from "@/components/SafeImg";

function statusChip(t: Tenant) {
  const s = rentStatus(t);
  if (s === "paid")    return { text: "Paid",    cls: "bg-[var(--color-success-soft)] text-[var(--color-success)]" };
  if (s === "partial") return { text: "Partial", cls: "bg-[var(--color-warn-soft)] text-[var(--color-warn)]" };
  if (s === "overdue") return { text: "Overdue", cls: "bg-[var(--color-danger-soft)] text-[var(--color-danger)]" };
  return { text: "Pending", cls: "bg-[var(--color-warn-soft)] text-[var(--color-warn)]" };
}

export default function BuildingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [building, setBuilding] = useState<Building | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [stats, setStats] = useState<BuildingStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [floorFilter, setFloorFilter] = useState<number | "all">("all");
  const [deletingRoom, setDeletingRoom] = useState<string | null>(null);
  const [deletingBuilding, setDeletingBuilding] = useState(false);

  const load = () => {
    Promise.all([store.getBuilding(id), store.getRooms(), store.getTenants(), store.getPayments()])
      .then(([b, r, t, p]: [Building | null, Room[], Tenant[], Payment[]]) => {
        setBuilding(b);
        setRooms(r.filter((room) => room.buildingId === id));
        setTenants(t.filter((ten) => ten.buildingId === id));
        if (b) setStats(buildingStats(id, r, t, p));
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const deleteBuilding = async () => {
    await store.deleteBuilding(id);
    router.push("/buildings");
  };

  const deleteRoom = async (rid: string) => {
    await store.deleteRoom(rid);
    setDeletingRoom(null);
    load();
  };

  if (loading) {
    return <div className="pt-0"><div className="skeleton h-52 w-full" style={{ marginLeft: "-1.25rem", width: "calc(100% + 2.5rem)" }} /></div>;
  }
  if (!building) {
    return (
      <div className="pt-20 text-center px-5">
        <p className="text-[var(--color-ink-3)]">Building not found.</p>
        <Link href="/buildings" className="text-[var(--color-ink)] font-medium text-sm mt-2 inline-block">← Buildings</Link>
      </div>
    );
  }

  const floors = Array.from(new Set(rooms.map((r) => r.floor))).sort();
  const filteredRooms = floorFilter === "all" ? rooms : rooms.filter((r) => r.floor === floorFilter);

  return (
    <div className="pt-0 pb-2 -mx-5">
      {/* Hero */}
      <div className="relative h-52">
        <SafeImg src={building.photo} alt={building.name} className="w-full h-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
        <Link href="/buildings" className="absolute top-4 left-5 w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center text-white tap">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="15 18 9 12 15 6" /></svg>
        </Link>
        {/* Edit button */}
        <Link href={`/buildings/${id}/edit`} className="absolute top-4 right-5 px-3 h-8 rounded-full bg-black/40 backdrop-blur-sm flex items-center text-white text-[12px] font-semibold gap-1.5 tap">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
          Edit
        </Link>
        <div className="absolute bottom-0 left-0 right-0 px-5 pb-5">
          <h1 className="text-white text-[26px] font-semibold tracking-tight leading-tight">{building.name}</h1>
          <p className="text-white/65 text-[13px] mt-0.5">{building.address}, {building.city}</p>
        </div>
      </div>

      <div className="px-5">
        {/* Stats row */}
        {stats && (
          <>
            <div className="grid grid-cols-4 gap-2 mt-5">
              {[
                { l: "Rooms",   v: String(stats.totalRooms),      c: "text-[var(--color-ink)]" },
                { l: "Tenants", v: String(stats.totalTenants),    c: "text-[var(--color-ink)]" },
                { l: "Vacant",  v: String(stats.vacantBeds),      c: stats.vacantBeds > 0 ? "text-[var(--color-success)]" : "text-[var(--color-ink-3)]" },
                { l: "Pending", v: inrCompact(stats.pendingRent), c: stats.pendingRent > 0 ? "text-[var(--color-danger)]" : "text-[var(--color-success)]" },
              ].map((item) => (
                <div key={item.l} className="rounded-2xl bg-[var(--color-surface)] border border-[var(--color-line)] p-3 text-center">
                  <div className="text-[9px] font-medium uppercase tracking-[0.07em] text-[var(--color-ink-4)]">{item.l}</div>
                  <div className={`text-[15px] font-semibold tabular-nums mt-0.5 ${item.c}`}>{item.v}</div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <div className="rounded-2xl bg-[var(--color-surface)] border border-[var(--color-line)] p-3.5">
                <div className="text-[10px] font-medium uppercase tracking-[0.07em] text-[var(--color-ink-4)]">Collected this month</div>
                <div className="text-[18px] font-semibold tabular-nums text-[var(--color-success)] mt-0.5">{inr(stats.collectedThisMonth)}</div>
              </div>
              <div className="rounded-2xl bg-[var(--color-surface)] border border-[var(--color-line)] p-3.5">
                <div className="text-[10px] font-medium uppercase tracking-[0.07em] text-[var(--color-ink-4)]">Advance held</div>
                <div className="text-[18px] font-semibold tabular-nums text-[var(--color-ink)] mt-0.5">{inr(stats.advanceHeld)}</div>
              </div>
            </div>
          </>
        )}

        {/* Rooms header */}
        <div className="flex items-center justify-between mt-7 mb-3">
          <h2 className="text-[15px] font-semibold tracking-tight text-[var(--color-ink)]">Rooms</h2>
          <Link href={`/rooms/new?buildingId=${id}`}
            className="flex items-center gap-1.5 text-[12px] font-semibold text-white bg-[var(--color-ink)] px-3 py-1.5 rounded-full tap">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
            Add room
          </Link>
        </div>

        {floors.length > 1 && (
          <div className="flex gap-2 mb-4 overflow-x-auto pb-1 scrollbar-none">
            {(["all" as const, ...floors]).map((f) => (
              <button key={String(f)} onClick={() => setFloorFilter(f)}
                className={`text-[12px] font-semibold px-3.5 py-1.5 rounded-full tap flex-shrink-0 ${floorFilter === f ? "bg-[var(--color-ink)] text-white" : "bg-[var(--color-line-2)] text-[var(--color-ink-3)]"}`}>
                {f === "all" ? "All floors" : `Floor ${f}`}
              </button>
            ))}
          </div>
        )}

        {/* 2-col room grid */}
        <div className="grid grid-cols-2 gap-3">
          {filteredRooms.map((r) => {
            const occ = occupiedBeds(r.id, tenants);
            const vacancy = r.capacity - occ;
            const roomTenants = tenants.filter((t) => t.roomId === r.id).sort((a, b) => a.bed - b.bed);
            const hasTenants = occ > 0;
            return (
              <div key={r.id} className="rounded-2xl overflow-hidden border border-[var(--color-line)] bg-[var(--color-surface)]">
                <Link href={`/rooms/${r.id}`} className="tap block">
                  <div className="relative h-28">
                    <SafeImg src={r.photo} alt={`Room ${r.number}`} className="w-full h-full" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <span className={`absolute top-2 right-2 text-[9px] font-semibold px-1.5 py-0.5 rounded-md ${vacancy > 0 ? "bg-[var(--color-success)] text-white" : "bg-black/50 text-white/70"}`}>
                      {vacancy > 0 ? `${vacancy} free` : "Full"}
                    </span>
                    <div className="absolute bottom-2 left-2.5 text-white font-semibold text-[15px]">Rm {r.number}</div>
                  </div>
                  <div className="px-2.5 pt-2.5 pb-1">
                    <div className="text-[11px] text-[var(--color-ink-3)]">{roomLabel(r)}</div>
                    <div className="flex gap-1 mt-1.5">
                      {Array.from({ length: r.capacity }).map((_, i) => {
                        const t = roomTenants[i];
                        const s = t ? rentStatus(t) : null;
                        return (
                          <span key={i} className={`flex-1 h-1.5 rounded-full ${!t ? "bg-[var(--color-line)]" : s === "paid" ? "bg-[var(--color-success)]" : s === "overdue" ? "bg-[var(--color-danger)]" : "bg-[var(--color-warn)]"}`} />
                        );
                      })}
                    </div>
                    <div className="text-[11px] font-semibold text-[var(--color-ink)] mt-1 tabular-nums">₹{(r.rentPerBed / 1000).toFixed(1)}K/bed</div>
                  </div>
                </Link>
                {/* Room actions */}
                <div className="flex gap-1.5 px-2.5 pb-2.5">
                  <Link href={`/rooms/${r.id}/edit`} className="flex-1 text-center text-[11px] font-semibold text-[var(--color-ink)] py-1.5 rounded-lg bg-[var(--color-line-2)] tap">Edit</Link>
                  {deletingRoom === r.id ? (
                    <div className="flex-1 flex gap-1">
                      <button onClick={() => setDeletingRoom(null)} className="flex-1 text-[10px] font-semibold text-[var(--color-ink-3)] py-1.5 rounded-lg bg-[var(--color-line-2)] tap">✕</button>
                      <button onClick={() => deleteRoom(r.id)} disabled={hasTenants}
                        className="flex-1 text-[10px] font-semibold text-white py-1.5 rounded-lg bg-[var(--color-danger)] tap disabled:opacity-40">
                        {hasTenants ? "Has tenants" : "Del"}
                      </button>
                    </div>
                  ) : (
                    <button onClick={() => setDeletingRoom(r.id)} className="flex-1 text-[11px] font-semibold text-[var(--color-danger)] py-1.5 rounded-lg bg-[var(--color-danger-soft)] tap">Del</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Pending tenants */}
        {tenants.filter((t) => t.pendingRent > 0).length > 0 && (
          <>
            <h2 className="text-[15px] font-semibold tracking-tight text-[var(--color-ink)] mt-7 mb-3">Rent pending</h2>
            <div className="flex flex-col gap-2">
              {tenants.filter((t) => t.pendingRent > 0).sort((a, b) => b.pendingRent - a.pendingRent).slice(0, 4).map((t) => {
                const chip = statusChip(t);
                const room = rooms.find((r) => r.id === t.roomId);
                return (
                  <Link key={t.id} href={`/tenants/${t.id}`} className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-line)] p-3.5 flex items-center gap-3 hover:bg-[var(--color-line-2)] tap">
                    <Avatar name={t.name} src={t.photo} className="w-10 h-10 rounded-full" />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-[14px] text-[var(--color-ink)] truncate">{t.name}</div>
                      <div className="text-[12px] text-[var(--color-ink-3)] mt-0.5">Rm {room?.number} · Bed {t.bed}</div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${chip.cls}`}>{chip.text}</span>
                      <span className="text-[12px] font-semibold tabular-nums text-[var(--color-danger)]">{inr(t.pendingRent)}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        )}

        {/* Danger zone */}
        <div className="mt-8 rounded-2xl border border-[var(--color-danger-soft)] overflow-hidden">
          <div className="px-4 py-3 bg-[var(--color-danger-soft)]">
            <div className="text-[12px] font-semibold text-[var(--color-danger)]">Danger zone</div>
          </div>
          <div className="px-4 py-3.5 flex items-center justify-between bg-[var(--color-surface)]">
            <div>
              <div className="text-[14px] font-medium text-[var(--color-ink)]">Delete building</div>
              <div className="text-[12px] text-[var(--color-ink-4)] mt-0.5">Remove this building permanently. Only allowed if no tenants.</div>
            </div>
            {deletingBuilding ? (
              <div className="flex gap-2 ml-3">
                <button onClick={() => setDeletingBuilding(false)} className="text-[12px] font-semibold px-3 py-1.5 rounded-lg bg-[var(--color-line-2)] tap">Cancel</button>
                <button onClick={deleteBuilding} disabled={(stats?.totalTenants ?? 0) > 0}
                  className="text-[12px] font-semibold px-3 py-1.5 rounded-lg bg-[var(--color-danger)] text-white tap disabled:opacity-40">
                  {(stats?.totalTenants ?? 0) > 0 ? "Has tenants" : "Delete"}
                </button>
              </div>
            ) : (
              <button onClick={() => setDeletingBuilding(true)} className="text-[13px] font-semibold text-[var(--color-danger)] px-3 py-1.5 rounded-lg bg-[var(--color-danger-soft)] tap ml-3 flex-shrink-0">
                Delete
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
