"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import SafeImg from "@/components/SafeImg";
import {
  Badge, EmptyState, LinkButton, PageHeader, ProgressBar, SkeletonGrid,
} from "@/components/ui";
import { BuildingIcon, PlusIcon } from "@/components/icons";
import {
  store, Building, Room, Tenant, Payment, BuildingStats, buildingStats, inrCompact,
} from "@/lib/store";

const CELL_LABEL = "text-[10.5px] font-semibold tracking-[0.06em] uppercase text-[var(--color-ink-4)]";
const CELL_VALUE = "text-[14px] font-semibold tabular-nums leading-none";

export default function BuildingsPage() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([store.getBuildings(), store.getRooms(), store.getTenants(), store.getPayments()])
      .then(([b, r, t, p]) => { setBuildings(b); setRooms(r); setTenants(t); setPayments(p); })
      .finally(() => setLoading(false));
  }, []);

  const statsById = useMemo(() => {
    const map = new Map<string, BuildingStats>();
    for (const b of buildings) map.set(b.id, buildingStats(b.id, rooms, tenants, payments));
    return map;
  }, [buildings, rooms, tenants, payments]);

  const totalBeds = useMemo(() => rooms.reduce((s, r) => s + r.capacity, 0), [rooms]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        className="rise"
        title="Properties"
        subtitle={
          loading
            ? "Loading your portfolio…"
            : `${buildings.length} ${buildings.length === 1 ? "property" : "properties"} · ${totalBeds} total beds`
        }
        action={<LinkButton href="/buildings/new"><PlusIcon size={15} /> Add property</LinkButton>}
      />

      {loading ? (
        <SkeletonGrid count={6} height="h-72" className="rise rise-1" />
      ) : buildings.length === 0 ? (
        <EmptyState
          className="rise rise-1"
          icon={<BuildingIcon size={22} />}
          title="No properties yet"
          message="Add your first PG or hostel to start tracking rooms, beds and rent collections in one place."
          action={<LinkButton href="/buildings/new"><PlusIcon size={15} /> Add property</LinkButton>}
        />
      ) : (
        <div className="rise rise-1 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {buildings.map((b) => {
            const s = statsById.get(b.id);
            if (!s) return null;
            return (
              <Link key={b.id} href={`/buildings/${b.id}`} className="card card-hover tap overflow-hidden flex flex-col">
                {/* Photo header */}
                <div className="relative h-40 flex-shrink-0">
                  <SafeImg src={b.photo} alt={b.name} className="absolute inset-0 w-full h-full" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4">
                    <div className="text-[15.5px] font-semibold text-white truncate">{b.name}</div>
                    <div className="text-[12px] text-white/75 truncate">{b.address}, {b.city}</div>
                  </div>
                </div>

                {/* Body */}
                <div className="p-4 flex flex-col gap-3 flex-1">
                  <div>
                    <ProgressBar pct={s.occupancyPct} />
                    <div className="text-[12px] text-[var(--color-ink-3)] mt-2">
                      <span className="font-semibold text-[var(--color-ink)] tabular-nums">{s.occupancyPct}%</span>
                      {" "}occupied · <span className="tabular-nums">{s.occupiedBeds}/{s.totalBeds}</span> beds
                    </div>
                  </div>
                  <div className="mt-auto grid grid-cols-3 divide-x divide-[var(--color-line-2)] border-t border-[var(--color-line-2)] pt-3">
                    <div className="flex flex-col items-center gap-1.5 px-2">
                      <span className={CELL_LABEL}>Rooms</span>
                      <span className={CELL_VALUE}>{s.totalRooms}</span>
                    </div>
                    <div className="flex flex-col items-center gap-1.5 px-2">
                      <span className={CELL_LABEL}>Floors</span>
                      <span className={CELL_VALUE}>{s.totalFloors}</span>
                    </div>
                    <div className="flex flex-col items-center gap-1.5 px-2">
                      <span className={CELL_LABEL}>Pending</span>
                      {s.pendingRent > 0 ? (
                        <span className={`${CELL_VALUE} !text-[var(--color-danger)]`}>{inrCompact(s.pendingRent)}</span>
                      ) : (
                        <Badge tone="success">Clear</Badge>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
