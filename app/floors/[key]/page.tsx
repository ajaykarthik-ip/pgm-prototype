"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Avatar from "@/components/Avatar";
import SafeImg from "@/components/SafeImg";
import { useProperty } from "@/components/PropertyContext";
import {
  Badge, EmptyState, LinkButton, RentBadge, RoomBadge, SectionHeader,
  SkeletonGrid, StatCard, Tone,
} from "@/components/ui";
import {
  BedIcon, ChevronLeftIcon, DoorIcon, LayersIcon, RupeeIcon, UsersIcon,
} from "@/components/icons";
import {
  store, Room, Tenant, floorStats, inr, inrCompact, occupiedBeds,
  rentStatus, roomStatus, sharingLabel,
} from "@/lib/store";

const occupancyTone = (pct: number): Tone =>
  pct >= 85 ? "success" : pct >= 50 ? "warn" : "neutral";

export default function FloorDetailPage() {
  const { key } = useParams<{ key: string }>();
  const { buildings, loading: buildingsLoading } = useProperty();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);

  // Key format "{buildingId}-{floor}", e.g. "b1-2" — split on the last "-".
  const sep = key ? key.lastIndexOf("-") : -1;
  const buildingId = sep > 0 ? key.slice(0, sep) : "";
  const floor = sep > 0 ? Number(key.slice(sep + 1)) : NaN;

  useEffect(() => {
    Promise.all([store.getRooms(), store.getTenants()])
      .then(([r, t]) => { setRooms(r); setTenants(t); })
      .finally(() => setLoading(false));
  }, []);

  const building = useMemo(
    () => buildings.find((b) => b.id === buildingId) ?? null,
    [buildings, buildingId]
  );

  const floorRooms = useMemo(
    () =>
      rooms
        .filter((r) => r.buildingId === buildingId && r.floor === floor)
        .sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true })),
    [rooms, buildingId, floor]
  );

  const roomById = useMemo(() => new Map(floorRooms.map((r) => [r.id, r])), [floorRooms]);

  const floorTenants = useMemo(
    () =>
      tenants
        .filter((t) => roomById.has(t.roomId))
        .sort((a, b) => {
          const ra = roomById.get(a.roomId)!.number;
          const rb = roomById.get(b.roomId)!.number;
          return ra === rb ? a.bed - b.bed : ra.localeCompare(rb, undefined, { numeric: true });
        }),
    [tenants, roomById]
  );

  const fs = useMemo(
    () => floorStats(floorRooms, floorTenants).find((f) => f.buildingId === buildingId && f.floor === floor) ?? null,
    [floorRooms, floorTenants, buildingId, floor]
  );

  const ready = !loading && !buildingsLoading;

  if (!ready) {
    return (
      <div className="flex flex-col gap-6">
        <div className="rise flex flex-col gap-3">
          <div className="skeleton h-4 w-20" />
          <div className="skeleton h-9 w-44" />
          <div className="skeleton h-4 w-64" />
        </div>
        <div className="rise rise-1 grid grid-cols-2 xl:grid-cols-4 gap-3 lg:gap-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-28 w-full" />)}
        </div>
        <SkeletonGrid count={3} height="h-56" className="rise rise-2" />
      </div>
    );
  }

  if (!building || !Number.isFinite(floor) || floorRooms.length === 0 || !fs) {
    return (
      <div className="flex flex-col gap-6">
        <Link href="/floors" className="rise inline-flex items-center gap-1 text-[12.5px] font-semibold text-[var(--color-ink-3)] hover:text-[var(--color-ink)] w-fit">
          <ChevronLeftIcon size={14} /> Floors
        </Link>
        <EmptyState
          className="rise rise-1"
          icon={<LayersIcon size={22} />}
          title="Floor not found"
          message="This floor doesn't exist or has no rooms yet. Head back to the floor overview."
          action={<LinkButton href="/floors" variant="secondary">Back to floors</LinkButton>}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Back + header */}
      <div className="rise flex flex-col gap-3">
        <Link href="/floors" className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[var(--color-ink-3)] hover:text-[var(--color-ink)] w-fit">
          <ChevronLeftIcon size={14} /> Floors
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-[26px] lg:text-[30px] leading-tight text-[var(--color-ink)]">Floor {floor}</h1>
            <p className="text-[13px] text-[var(--color-ink-3)] mt-1">{building.name} · {building.address}</p>
          </div>
          <Badge tone={occupancyTone(fs.occupancyPct)} className="!text-[12px] !px-2.5 !py-1">
            {fs.occupancyPct}% occupied
          </Badge>
        </div>
      </div>

      {/* Stat row */}
      <div className="rise rise-1 grid grid-cols-2 xl:grid-cols-4 gap-3 lg:gap-4">
        <StatCard
          label="Rooms"
          value={<>{fs.occupiedRooms}<span className="text-[var(--color-ink-4)]">/{fs.totalRooms}</span></>}
          sub="occupied / total"
          icon={<DoorIcon size={15} />}
          tone="accent"
        />
        <StatCard
          label="Beds"
          value={<>{fs.occupiedBeds}<span className="text-[var(--color-ink-4)]">/{fs.totalBeds}</span></>}
          sub="occupied / total"
          icon={<BedIcon size={15} />}
          tone="info"
        />
        <StatCard
          label="Vacant beds"
          value={fs.vacantBeds}
          sub={`${fs.vacantRooms} ${fs.vacantRooms === 1 ? "room" : "rooms"} fully vacant`}
          icon={<UsersIcon size={15} />}
        />
        <StatCard
          label="Expected rent"
          value={inrCompact(fs.monthlyRevenue)}
          sub="per month from this floor"
          icon={<RupeeIcon size={15} />}
          tone="success"
        />
      </div>

      {/* Rooms */}
      <section className="rise rise-2 flex flex-col gap-3">
        <SectionHeader title="Rooms on this floor" hint={`· ${floorRooms.length}`} />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {floorRooms.map((r) => {
            const occ = occupiedBeds(r.id, floorTenants);
            return (
              <Link key={r.id} href={`/rooms/${r.id}`} className="card card-hover tap overflow-hidden flex flex-col">
                <div className="relative h-32 overflow-hidden">
                  <SafeImg src={r.photo} alt={`Room ${r.number}`} className="h-32 w-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/25 to-transparent px-3.5 pb-2.5 pt-9">
                    <div className="font-display text-[17px] leading-none text-white">Room {r.number}</div>
                    <div className="text-[11.5px] text-white/75 mt-1">{sharingLabel(r)}</div>
                  </div>
                </div>
                <div className="p-3.5 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <RoomBadge status={roomStatus(r, floorTenants)} />
                    <span className="text-[12.5px] text-[var(--color-ink-3)]">
                      <span className="font-semibold text-[var(--color-ink)] tabular-nums">{inr(r.rentPerBed)}</span>/bed
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: r.capacity }).map((_, i) => (
                      <span key={i} className={`w-2 h-2 rounded-full ${i < occ ? "bg-[var(--color-accent)]" : "bg-[var(--color-line)]"}`} />
                    ))}
                    <span className="text-[11.5px] text-[var(--color-ink-3)] ml-1 tabular-nums">
                      {occ} of {r.capacity} {r.capacity === 1 ? "bed" : "beds"} filled
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Tenants */}
      <section className="rise rise-3 flex flex-col gap-3">
        <SectionHeader title="Tenants on this floor" hint={floorTenants.length ? `· ${floorTenants.length}` : undefined} />
        {floorTenants.length === 0 ? (
          <EmptyState
            icon={<UsersIcon size={22} />}
            title="No tenants on this floor"
            message="Check in a tenant to one of the rooms above and they'll appear here."
          />
        ) : (
          <div className="card divide-y divide-[var(--color-line-2)]">
            {floorTenants.map((t) => {
              const r = roomById.get(t.roomId);
              return (
                <div key={t.id} className="flex items-center gap-3 px-4 py-3">
                  <Avatar name={t.name} src={t.photo} className="w-9 h-9 rounded-full" textClassName="text-[11px]" />
                  <div className="flex-1 min-w-0">
                    <Link href={`/tenants/${t.id}`} className="block text-[13.5px] font-semibold truncate hover:underline">
                      {t.name}
                    </Link>
                    <div className="text-[11.5px] text-[var(--color-ink-3)] truncate">
                      Room {r?.number} · Bed {t.bed}
                    </div>
                  </div>
                  <span className="hidden sm:block text-[13px] font-semibold tabular-nums">
                    {inr(t.monthlyRent)}<span className="text-[var(--color-ink-4)] font-normal">/mo</span>
                  </span>
                  <RentBadge status={rentStatus(t)} />
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
