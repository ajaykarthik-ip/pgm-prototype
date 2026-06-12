"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useProperty, byProperty } from "@/components/PropertyContext";
import {
  Badge, EmptyState, PageHeader, ProgressBar, SectionHeader, SkeletonGrid, Tone,
} from "@/components/ui";
import { LayersIcon } from "@/components/icons";
import { store, Room, Tenant, FloorStats, floorStats, inrCompact } from "@/lib/store";

const occupancyTone = (pct: number): Tone =>
  pct >= 85 ? "success" : pct >= 50 ? "warn" : "neutral";

function FloorStat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-[10px] bg-[var(--color-surface-2)] border border-[var(--color-line-2)] px-3 py-2.5 min-w-0">
      <div className="text-[10.5px] font-semibold tracking-[0.06em] uppercase text-[var(--color-ink-4)]">{label}</div>
      <div className="text-[14px] font-semibold text-[var(--color-ink)] tabular-nums mt-0.5 truncate">{value}</div>
    </div>
  );
}

function FloorCard({ f }: { f: FloorStats }) {
  return (
    <Link href={`/floors/${f.buildingId}-${f.floor}`} className="card card-hover tap p-4 lg:p-5 flex flex-col gap-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-display text-xl text-[var(--color-ink)]">Floor {f.floor}</span>
        <Badge tone={occupancyTone(f.occupancyPct)}>{f.occupancyPct}% occupied</Badge>
      </div>
      <ProgressBar pct={f.occupancyPct} tone={occupancyTone(f.occupancyPct) === "neutral" ? "accent" : occupancyTone(f.occupancyPct)} />
      <div className="grid grid-cols-2 gap-2">
        <FloorStat
          label="Rooms"
          value={<>{f.occupiedRooms}<span className="text-[var(--color-ink-4)] font-normal">/{f.totalRooms}</span></>}
        />
        <FloorStat
          label="Beds"
          value={<>{f.occupiedBeds}<span className="text-[var(--color-ink-4)] font-normal">/{f.totalBeds}</span></>}
        />
        <FloorStat label="Vacant beds" value={f.vacantBeds} />
        <FloorStat
          label="Expected rent"
          value={<>{inrCompact(f.monthlyRevenue)}<span className="text-[var(--color-ink-4)] font-normal">/mo</span></>}
        />
      </div>
    </Link>
  );
}

export default function FloorsPage() {
  const { propertyId, building, buildings } = useProperty();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([store.getRooms(), store.getTenants()])
      .then(([r, t]) => { setRooms(r); setTenants(t); })
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(
    () => floorStats(byProperty(rooms, propertyId), byProperty(tenants, propertyId)),
    [rooms, tenants, propertyId]
  );

  const groups = useMemo(() => {
    const m = new Map<string, FloorStats[]>();
    for (const f of stats) {
      if (!m.has(f.buildingId)) m.set(f.buildingId, []);
      m.get(f.buildingId)!.push(f);
    }
    return [...m.entries()];
  }, [stats]);

  const bldName = useMemo(() => new Map(buildings.map((b) => [b.id, b.name])), [buildings]);

  const floorWord = stats.length === 1 ? "floor" : "floors";
  const subtitle = loading
    ? "Loading floors…"
    : building
      ? `${stats.length} ${floorWord} at ${building.name}`
      : `${stats.length} ${floorWord} across ${groups.length} ${groups.length === 1 ? "property" : "properties"}`;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader className="rise" title="Floors" subtitle={subtitle} />

      {loading ? (
        <SkeletonGrid count={6} height="h-48" className="rise rise-1" />
      ) : stats.length === 0 ? (
        <EmptyState
          className="rise rise-1"
          icon={<LayersIcon size={22} />}
          title="No floors found"
          message="Add rooms to a property and its floors will show up here automatically."
        />
      ) : propertyId === "all" ? (
        <div className="rise rise-1 flex flex-col gap-6">
          {groups.map(([bId, floors]) => (
            <section key={bId} className="flex flex-col gap-3">
              <SectionHeader
                title={bldName.get(bId) ?? "Property"}
                hint={`· ${floors.length} ${floors.length === 1 ? "floor" : "floors"}`}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {floors.map((f) => <FloorCard key={`${f.buildingId}-${f.floor}`} f={f} />)}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="rise rise-1 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {stats.map((f) => <FloorCard key={`${f.buildingId}-${f.floor}`} f={f} />)}
        </div>
      )}
    </div>
  );
}
