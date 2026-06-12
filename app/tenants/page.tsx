"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Avatar from "@/components/Avatar";
import { useProperty, byProperty } from "@/components/PropertyContext";
import {
  Button, EmptyState, LinkButton, PageHeader, RentBadge, SearchInput, Segmented,
  SkeletonRows, Table, Td, Th,
} from "@/components/ui";
import { PlusIcon, UsersIcon } from "@/components/icons";
import {
  store, Room, Tenant, RentStatus, RENT_STATUS_LABEL,
  rentStatus, inr, formatDate,
} from "@/lib/store";

type StatusFilter = "all" | RentStatus;

const FILTERS: StatusFilter[] = ["all", "paid", "pending", "partial", "overdue"];

export default function TenantsPage() {
  const router = useRouter();
  const { propertyId, buildings } = useProperty();
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");

  useEffect(() => {
    Promise.all([store.getTenants(), store.getRooms()])
      .then(([t, r]) => { setTenants(t); setRooms(r); })
      .finally(() => setLoading(false));
  }, []);

  const roomById = useMemo(() => new Map(rooms.map((r) => [r.id, r])), [rooms]);
  const bldById = useMemo(() => new Map(buildings.map((b) => [b.id, b])), [buildings]);

  const fTenants = useMemo(() => byProperty(tenants, propertyId), [tenants, propertyId]);

  const searched = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = q
      ? fTenants.filter((t) => {
          const room = roomById.get(t.roomId);
          return (
            t.name.toLowerCase().includes(q) ||
            t.phone.includes(q) ||
            (room?.number ?? "").toLowerCase().includes(q)
          );
        })
      : fTenants;
    return [...base].sort((a, b) => a.name.localeCompare(b.name));
  }, [fTenants, query, roomById]);

  const counts = useMemo(() => {
    const c: Record<StatusFilter, number> = { all: searched.length, paid: 0, partial: 0, pending: 0, overdue: 0 };
    for (const t of searched) c[rentStatus(t)] += 1;
    return c;
  }, [searched]);

  const visible = useMemo(
    () => (status === "all" ? searched : searched.filter((t) => rentStatus(t) === status)),
    [searched, status]
  );

  const dueCount = useMemo(() => fTenants.filter((t) => t.pendingRent > 0).length, [fTenants]);
  const showBuilding = propertyId === "all";

  const clearFilters = () => { setQuery(""); setStatus("all"); };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        className="rise"
        title="Tenants"
        subtitle={loading
          ? "Loading tenants…"
          : `${fTenants.length} ${fTenants.length === 1 ? "tenant" : "tenants"} · ${dueCount} with pending dues`}
        action={<LinkButton href="/tenants/new"><PlusIcon size={15} /> Add tenant</LinkButton>}
      />

      {/* Controls */}
      <div className="rise rise-1 flex flex-col sm:flex-row sm:items-center gap-3">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search by name, phone, or room number…"
          className="flex-1 sm:max-w-xs"
        />
        <div className="overflow-x-auto pb-0.5">
          <Segmented<StatusFilter>
            value={status}
            onChange={setStatus}
            options={FILTERS.map((f) => ({
              value: f,
              label: (
                <>
                  {f === "all" ? "All" : RENT_STATUS_LABEL[f]}
                  <span className="text-[var(--color-ink-4)] font-medium tabular-nums">{counts[f]}</span>
                </>
              ),
            }))}
          />
        </div>
      </div>

      {/* List */}
      <div className="rise rise-2">
        {loading ? (
          <SkeletonRows count={8} height="h-16" />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={<UsersIcon size={22} />}
            title="No tenants found"
            message={query || status !== "all"
              ? "No tenant matches your current search and status filter."
              : "Add your first tenant to start tracking stays and rent."}
            action={query || status !== "all"
              ? <Button variant="secondary" onClick={clearFilters}>Clear filters</Button>
              : <LinkButton href="/tenants/new"><PlusIcon size={15} /> Add tenant</LinkButton>}
          />
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden lg:block">
              <Table>
                <thead>
                  <tr>
                    <Th>Tenant</Th>
                    <Th>Room</Th>
                    <Th>Joined</Th>
                    <Th className="text-right">Monthly rent</Th>
                    <Th className="text-right">Pending</Th>
                    <Th>Status</Th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((t) => {
                    const room = roomById.get(t.roomId);
                    return (
                      <tr
                        key={t.id}
                        onClick={() => router.push(`/tenants/${t.id}`)}
                        className="cursor-pointer transition-colors hover:bg-[var(--color-surface-2)]"
                      >
                        <Td>
                          <div className="flex items-center gap-3">
                            <Avatar name={t.name} src={t.photo} className="w-9 h-9 rounded-full" textClassName="text-[11px]" />
                            <div className="min-w-0">
                              <Link
                                href={`/tenants/${t.id}`}
                                onClick={(e) => e.stopPropagation()}
                                className="block text-[13.5px] font-semibold truncate hover:underline"
                              >
                                {t.name}
                              </Link>
                              <div className="text-[11.5px] text-[var(--color-ink-3)] tabular-nums">{t.phone}</div>
                            </div>
                          </div>
                        </Td>
                        <Td>
                          <div className="text-[13px] font-medium whitespace-nowrap">
                            Room {room?.number ?? "—"} · Bed {t.bed}
                          </div>
                          {showBuilding && (
                            <div className="text-[11.5px] text-[var(--color-ink-3)] truncate">
                              {bldById.get(t.buildingId)?.name ?? "—"}
                            </div>
                          )}
                        </Td>
                        <Td className="whitespace-nowrap text-[var(--color-ink-2)]">{formatDate(t.joinDate)}</Td>
                        <Td className="text-right font-semibold tabular-nums whitespace-nowrap">{inr(t.monthlyRent)}</Td>
                        <Td className={`text-right tabular-nums whitespace-nowrap ${
                          t.pendingRent > 0 ? "font-semibold text-[var(--color-danger)]" : "text-[var(--color-ink-4)]"
                        }`}>
                          {t.pendingRent > 0 ? inr(t.pendingRent) : "—"}
                        </Td>
                        <Td><RentBadge status={rentStatus(t)} /></Td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </div>

            {/* Mobile row-cards */}
            <div className="lg:hidden card divide-y divide-[var(--color-line-2)]">
              {visible.map((t) => {
                const room = roomById.get(t.roomId);
                return (
                  <Link key={t.id} href={`/tenants/${t.id}`} className="flex items-center gap-3 p-3.5 tap">
                    <Avatar name={t.name} src={t.photo} className="w-10 h-10 rounded-full" textClassName="text-[12px]" />
                    <div className="flex-1 min-w-0">
                      <div className="text-[13.5px] font-semibold truncate">{t.name}</div>
                      <div className="text-[11.5px] text-[var(--color-ink-3)] truncate">
                        Room {room?.number ?? "—"} · Bed {t.bed}
                        {showBuilding && ` · ${bldById.get(t.buildingId)?.name ?? "—"}`}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      <span className={`text-[13px] font-semibold tabular-nums ${
                        t.pendingRent > 0 ? "text-[var(--color-danger)]" : "text-[var(--color-ink)]"
                      }`}>
                        {t.pendingRent > 0 ? inr(t.pendingRent) : inr(t.monthlyRent)}
                      </span>
                      <RentBadge status={rentStatus(t)} />
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
