"use client";
import { useEffect, useMemo, useState } from "react";
import { useProperty, byProperty } from "@/components/PropertyContext";
import { AreaChart, BarChart, HBars } from "@/components/charts";
import { SectionHeader, PageHeader, StatCard } from "@/components/ui";
import { ChartIcon, RupeeIcon, UsersIcon, WalletIcon } from "@/components/icons";
import {
  store, Room, Tenant, Payment, DAY_MS,
  collectionTrend, occupancyTrend, floorStats,
  inr, inrCompact,
} from "@/lib/store";

export default function ReportsPage() {
  const { propertyId, building, buildings } = useProperty();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([store.getRooms(), store.getTenants(), store.getPayments()])
      .then(([r, t, p]) => { setRooms(r); setTenants(t); setPayments(p); })
      .finally(() => setLoading(false));
  }, []);

  const fRooms = useMemo(() => byProperty(rooms, propertyId), [rooms, propertyId]);
  const fTenants = useMemo(() => byProperty(tenants, propertyId), [tenants, propertyId]);

  const collections = useMemo(() => collectionTrend(payments, fTenants, 6), [payments, fTenants]);
  const occupancy = useMemo(() => occupancyTrend(fRooms, fTenants, 6), [fRooms, fTenants]);

  const bldById = useMemo(() => new Map(buildings.map((b) => [b.id, b])), [buildings]);

  const floorRows = useMemo(
    () =>
      floorStats(fRooms, fTenants).map((f) => ({
        label: `Floor ${f.floor}${propertyId === "all" ? ` · ${bldById.get(f.buildingId)?.name ?? ""}` : ""}`,
        value: f.occupancyPct,
        sub: `(${f.occupiedBeds}/${f.totalBeds} beds)`,
      })),
    [fRooms, fTenants, propertyId, bldById]
  );

  // Property comparison (portfolio) or sharing-type mix (single property)
  const comparisonRows = useMemo(() => {
    if (propertyId === "all") {
      return buildings.map((b) => {
        const bRooms = rooms.filter((r) => r.buildingId === b.id);
        const bTenants = tenants.filter((t) => t.buildingId === b.id);
        const beds = bRooms.reduce((s, r) => s + r.capacity, 0);
        const pct = beds ? Math.round((bTenants.length / beds) * 100) : 0;
        return {
          label: b.name,
          value: bTenants.reduce((s, t) => s + t.monthlyRent, 0),
          sub: `· ${pct}% occupied`,
        };
      });
    }
    const byCapacity = new Map<number, { beds: number; occupied: number }>();
    for (const r of fRooms) {
      const e = byCapacity.get(r.capacity) ?? { beds: 0, occupied: 0 };
      e.beds += r.capacity;
      e.occupied += fTenants.filter((t) => t.roomId === r.id).length;
      byCapacity.set(r.capacity, e);
    }
    return [...byCapacity.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([cap, e]) => ({
        label: `${cap} Sharing`,
        value: e.beds,
        sub: `· ${e.beds ? Math.round((e.occupied / e.beds) * 100) : 0}% occupied`,
      }));
  }, [propertyId, buildings, rooms, tenants, fRooms, fTenants]);

  const kpis = useMemo(() => {
    const thisMonth = new Date().toISOString().slice(0, 7);
    const ids = new Set(fTenants.map((t) => t.id));
    const expected = fTenants.reduce((s, t) => s + t.monthlyRent, 0);
    const collected = payments
      .filter((p) => p.month === thisMonth && ids.has(p.tenantId))
      .reduce((s, p) => s + p.amount, 0);
    const cutoff = Date.now() - 30 * DAY_MS;
    return {
      avgRent: fRooms.length
        ? Math.round(fRooms.reduce((s, r) => s + r.rentPerBed, 0) / fRooms.length)
        : 0,
      advanceHeld: fTenants.reduce((s, t) => s + t.advance, 0),
      collectionRate: expected ? Math.round((collected / expected) * 100) : 0,
      newCheckins: fTenants.filter((t) => new Date(t.joinDate).getTime() >= cutoff).length,
    };
  }, [fRooms, fTenants, payments]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Reports"
        subtitle="Collections, occupancy and floor performance"
        className="rise"
      />

      {/* Row 1 — trends */}
      <div className="rise rise-1 grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="card p-5">
          <SectionHeader title="Rent collections" hint="· last 6 months" />
          {loading ? (
            <div className="skeleton h-44 w-full mt-4" />
          ) : (
            <BarChart data={collections} format={inrCompact} className="mt-4" />
          )}
        </div>
        <div className="card p-5">
          <SectionHeader title="Occupancy trend" hint="· last 6 months" />
          {loading ? (
            <div className="skeleton h-44 w-full mt-4" />
          ) : (
            <AreaChart data={occupancy} suffix="%" className="mt-4" />
          )}
        </div>
      </div>

      {/* Row 2 — breakdowns */}
      <div className="rise rise-2 grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="card p-5">
          <SectionHeader
            title="Floor-wise occupancy"
            hint={building ? `· ${building.name}` : "· all properties"}
          />
          {loading ? (
            <div className="skeleton h-44 w-full mt-4" />
          ) : (
            <HBars rows={floorRows} format={(v) => v + "%"} className="mt-4" />
          )}
        </div>
        <div className="card p-5">
          <SectionHeader
            title={propertyId === "all" ? "Property comparison" : "Sharing-type mix"}
            hint={propertyId === "all" ? "· expected rent / month" : "· beds by room type"}
          />
          {loading ? (
            <div className="skeleton h-44 w-full mt-4" />
          ) : (
            <HBars
              rows={comparisonRows}
              format={propertyId === "all" ? inrCompact : (v) => `${v} beds`}
              className="mt-4"
            />
          )}
        </div>
      </div>

      {/* Row 3 — KPIs */}
      <div className="rise rise-3 grid grid-cols-2 xl:grid-cols-4 gap-3 lg:gap-4">
        <StatCard
          label="Average rent / bed"
          value={inr(kpis.avgRent)}
          sub={`across ${fRooms.length} rooms`}
          icon={<RupeeIcon size={15} />}
          tone="accent"
          loading={loading}
        />
        <StatCard
          label="Advance held"
          value={inrCompact(kpis.advanceHeld)}
          sub={`from ${fTenants.length} tenants`}
          icon={<WalletIcon size={15} />}
          tone="info"
          loading={loading}
        />
        <StatCard
          label="Collection rate"
          value={`${kpis.collectionRate}%`}
          sub="of expected rent this month"
          icon={<ChartIcon size={15} />}
          tone="success"
          loading={loading}
        />
        <StatCard
          label="New check-ins"
          value={kpis.newCheckins}
          sub="in the last 30 days"
          icon={<UsersIcon size={15} />}
          loading={loading}
        />
      </div>
    </div>
  );
}
