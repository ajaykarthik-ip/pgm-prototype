"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import SafeImg from "@/components/SafeImg";
import { byProperty, useProperty } from "@/components/PropertyContext";
import {
  Button, EmptyState, LinkButton, PageHeader, ProgressBar, RoomBadge,
  SearchInput, Segmented, SkeletonGrid, SkeletonRows, Table, Td, Th,
} from "@/components/ui";
import { DoorIcon, GridIcon, ListIcon, PlusIcon } from "@/components/icons";
import { inr, occupiedBeds, Room, roomStatus, sharingLabel, store, Tenant } from "@/lib/store";

type StatusFilter = "all" | "full" | "partial" | "vacant";
type View = "grid" | "table";

const SHARING_OPTIONS = ["1", "2", "3", "4", "5"];

function RoomsInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const { propertyId, buildings } = useProperty();

  const [rooms, setRooms] = useState<Room[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<View>("grid");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<StatusFilter>(() => {
    const s = sp.get("status");
    return s === "vacant" || s === "partial" || s === "full" ? s : "all";
  });
  const [sharing, setSharing] = useState("all");
  const [floor, setFloor] = useState(() => sp.get("floor") ?? "all");
  const [buildingFilter, setBuildingFilter] = useState(() => sp.get("building") ?? "all");

  useEffect(() => {
    Promise.all([store.getRooms(), store.getTenants()])
      .then(([r, t]) => { setRooms(r); setTenants(t); })
      .finally(() => setLoading(false));
  }, []);

  const bldName = useMemo(() => new Map(buildings.map((b) => [b.id, b.name])), [buildings]);
  const fRooms = useMemo(() => byProperty(rooms, propertyId), [rooms, propertyId]);
  const fTenants = useMemo(() => byProperty(tenants, propertyId), [tenants, propertyId]);

  const floors = useMemo(
    () => Array.from(new Set(fRooms.map((r) => r.floor))).sort((a, b) => a - b),
    [fRooms]
  );

  const totalBeds = useMemo(() => fRooms.reduce((s, r) => s + r.capacity, 0), [fRooms]);
  const vacantBeds = Math.max(0, totalBeds - fTenants.length);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return fRooms
      .filter((r) => {
        if (buildingFilter !== "all" && r.buildingId !== buildingFilter) return false;
        if (status !== "all" && roomStatus(r, tenants) !== status) return false;
        if (sharing !== "all" && r.capacity !== Number(sharing)) return false;
        if (floor !== "all" && r.floor !== Number(floor)) return false;
        if (
          needle &&
          !r.number.toLowerCase().includes(needle) &&
          !r.amenities.some((a) => a.toLowerCase().includes(needle))
        ) return false;
        return true;
      })
      .sort((a, b) =>
        a.buildingId !== b.buildingId
          ? a.buildingId.localeCompare(b.buildingId)
          : a.floor !== b.floor
            ? a.floor - b.floor
            : a.number.localeCompare(b.number, undefined, { numeric: true })
      );
  }, [fRooms, tenants, q, status, sharing, floor, buildingFilter]);

  const hasFilters =
    q.trim() !== "" || status !== "all" || sharing !== "all" || floor !== "all" || buildingFilter !== "all";

  const clearFilters = () => {
    setQ(""); setStatus("all"); setSharing("all"); setFloor("all"); setBuildingFilter("all");
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        className="rise"
        title="Rooms"
        subtitle={
          loading
            ? "—"
            : `${fRooms.length} ${fRooms.length === 1 ? "room" : "rooms"} · ${totalBeds} ${totalBeds === 1 ? "bed" : "beds"} · ${vacantBeds} vacant`
        }
        action={<LinkButton href="/rooms/new"><PlusIcon size={15} /> Add room</LinkButton>}
      />

      {/* Controls */}
      <div className="rise rise-1 flex flex-wrap items-center gap-2">
        <SearchInput
          value={q}
          onChange={setQ}
          placeholder="Search room number or amenity…"
          className="w-full sm:w-64"
        />
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value as StatusFilter)}
          className="input h-9.5 w-auto"
        >
          <option value="all">All statuses</option>
          <option value="full">Fully occupied</option>
          <option value="partial">Partially occupied</option>
          <option value="vacant">Vacant</option>
        </select>
        <select
          aria-label="Filter by sharing"
          value={sharing}
          onChange={(e) => setSharing(e.target.value)}
          className="input h-9.5 w-auto"
        >
          <option value="all">All sharing</option>
          {SHARING_OPTIONS.map((s) => (
            <option key={s} value={s}>{s === "1" ? "1 Sharing (Private)" : `${s} Sharing`}</option>
          ))}
        </select>
        <select
          aria-label="Filter by floor"
          value={floor}
          onChange={(e) => setFloor(e.target.value)}
          className="input h-9.5 w-auto"
        >
          <option value="all">All floors</option>
          {floors.map((f) => <option key={f} value={f}>Floor {f}</option>)}
        </select>
        <Segmented<View>
          className="ml-auto"
          value={view}
          onChange={setView}
          options={[
            { value: "grid", label: <GridIcon size={15} /> },
            { value: "table", label: <ListIcon size={15} /> },
          ]}
        />
      </div>

      {/* Content */}
      <div className="rise rise-2">
        {loading ? (
          view === "grid" ? <SkeletonGrid count={6} height="h-64" /> : <SkeletonRows count={6} height="h-14" />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<DoorIcon size={22} />}
            title="No rooms found"
            message={
              hasFilters
                ? "No rooms match your current search and filters. Try clearing them to see every room."
                : "There are no rooms in this property yet. Add your first room to start tracking beds and rent."
            }
            action={
              hasFilters
                ? <Button variant="secondary" onClick={clearFilters}>Clear filters</Button>
                : <LinkButton href="/rooms/new"><PlusIcon size={15} /> Add room</LinkButton>
            }
          />
        ) : view === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((r) => {
              const occ = occupiedBeds(r.id, tenants);
              return (
                <Link key={r.id} href={`/rooms/${r.id}`} className="card card-hover tap overflow-hidden flex flex-col">
                  <div className="relative h-36 flex-shrink-0">
                    <SafeImg src={r.photo} alt={`Room ${r.number}`} className="w-full h-full" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                    <div className="absolute top-3 right-3"><RoomBadge status={roomStatus(r, tenants)} /></div>
                    <div className="absolute bottom-3 left-4 right-4">
                      <div className="text-white text-[16px] font-semibold leading-tight">Room {r.number}</div>
                      <div className="text-white/70 text-[11.5px] mt-0.5">{sharingLabel(r)}</div>
                    </div>
                  </div>
                  <div className="p-4 flex flex-col gap-2.5">
                    <div className="text-[12px] text-[var(--color-ink-3)] truncate">
                      {propertyId === "all" && <>{bldName.get(r.buildingId) ?? "—"} · </>}Floor {r.floor}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {Array.from({ length: r.capacity }).map((_, i) => (
                        <span
                          key={i}
                          className={`w-2.5 h-2.5 rounded-full ${
                            i < occ
                              ? "bg-[var(--color-accent)]"
                              : "border-[1.5px] border-[var(--color-ink-4)]"
                          }`}
                        />
                      ))}
                      <span className="text-[11.5px] text-[var(--color-ink-3)] font-medium tabular-nums ml-1">
                        {occ}/{r.capacity} beds
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between border-t border-[var(--color-line-2)] pt-2.5">
                      <span className="text-[14px] font-semibold tabular-nums">
                        {inr(r.rentPerBed)}
                        <span className="text-[11.5px] font-normal text-[var(--color-ink-4)]">/bed</span>
                      </span>
                      <span className="text-[11.5px] text-[var(--color-ink-4)]">per month</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Room</Th>
                <Th>Property</Th>
                <Th>Floor</Th>
                <Th>Sharing</Th>
                <Th>Beds</Th>
                <Th>Rent / bed</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => {
                const occ = occupiedBeds(r.id, tenants);
                return (
                  <tr
                    key={r.id}
                    onClick={() => router.push(`/rooms/${r.id}`)}
                    className="hover:bg-[var(--color-line-2)] cursor-pointer transition-colors"
                  >
                    <Td>
                      <Link href={`/rooms/${r.id}`} className="font-semibold text-[var(--color-ink)] hover:underline">
                        Room {r.number}
                      </Link>
                    </Td>
                    <Td className="text-[var(--color-ink-3)]">{bldName.get(r.buildingId) ?? "—"}</Td>
                    <Td className="text-[var(--color-ink-3)] tabular-nums">Floor {r.floor}</Td>
                    <Td className="text-[var(--color-ink-3)]">{sharingLabel(r)}</Td>
                    <Td>
                      <span className="inline-flex items-center gap-2">
                        <span className="font-semibold tabular-nums">{occ}/{r.capacity}</span>
                        <ProgressBar pct={r.capacity ? (occ / r.capacity) * 100 : 0} className="w-16" />
                      </span>
                    </Td>
                    <Td className="font-semibold tabular-nums">{inr(r.rentPerBed)}</Td>
                    <Td><RoomBadge status={roomStatus(r, tenants)} /></Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </div>
    </div>
  );
}

export default function RoomsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-6">
          <div className="skeleton h-16 w-64" />
          <SkeletonGrid count={6} height="h-64" />
        </div>
      }
    >
      <RoomsInner />
    </Suspense>
  );
}
