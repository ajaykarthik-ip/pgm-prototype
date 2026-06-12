"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Avatar from "@/components/Avatar";
import { useProperty, byProperty } from "@/components/PropertyContext";
import { BarChart, Donut } from "@/components/charts";
import {
  Badge, LinkButton, ProgressBar, RentBadge, SectionHeader, StatCard, EmptyState,
} from "@/components/ui";
import {
  ArrowUpRightIcon, BedIcon, ChevronRightIcon, DoorIcon, PlusIcon, RupeeIcon,
  UsersIcon, WalletIcon, WhatsAppIcon, ChartIcon,
} from "@/components/icons";
import {
  store, Room, Tenant, Payment, Activity,
  overallStats, collectionTrend, recentActivities, rentStatus, daysUntil,
  inr, inrCompact, rentReminderWaUrl, formatDate,
} from "@/lib/store";

/* ── Quick actions ───────────────────────────────────────────────────── */

const QUICK_ACTIONS = [
  { href: "/tenants/new", label: "Add tenant", desc: "New check-in", Icon: UsersIcon },
  { href: "/rooms/new", label: "Add room", desc: "Expand capacity", Icon: DoorIcon },
  { href: "/rent", label: "Record payment", desc: "Collect rent", Icon: WalletIcon },
  { href: "/reports", label: "View reports", desc: "Trends & insights", Icon: ChartIcon },
];

/* ── Page ────────────────────────────────────────────────────────────── */

export default function DashboardPage() {
  const { propertyId, building, buildings } = useProperty();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [today, setToday] = useState("");

  useEffect(() => {
    Promise.all([store.getRooms(), store.getTenants(), store.getPayments()])
      .then(([r, t, p]) => { setRooms(r); setTenants(t); setPayments(p); })
      .finally(() => setLoading(false));
    setToday(new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }));
  }, []);

  const fRooms = useMemo(() => byProperty(rooms, propertyId), [rooms, propertyId]);
  const fTenants = useMemo(() => byProperty(tenants, propertyId), [tenants, propertyId]);

  const stats = useMemo(
    () => overallStats(buildings, fRooms, fTenants, payments),
    [buildings, fRooms, fTenants, payments]
  );
  const trend = useMemo(() => collectionTrend(payments, fTenants, 6), [payments, fTenants]);
  const activities = useMemo(
    () => recentActivities(fTenants, payments, rooms, buildings, 7),
    [fTenants, payments, rooms, buildings]
  );

  const dueTenants = useMemo(
    () =>
      fTenants
        .filter((t) => t.pendingRent > 0)
        .sort((a, b) => daysUntil(a.dueDate) - daysUntil(b.dueDate))
        .slice(0, 5),
    [fTenants]
  );

  const roomById = useMemo(() => new Map(rooms.map((r) => [r.id, r])), [rooms]);
  const bldById = useMemo(() => new Map(buildings.map((b) => [b.id, b])), [buildings]);

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="rise flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[26px] lg:text-[30px] leading-tight">Welcome back, Anil</h1>
          <p className="text-[13px] text-[var(--color-ink-3)] mt-1">
            {today || "—"} · {building ? building.name : `Portfolio of ${buildings.length} properties`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <LinkButton href="/rooms/new" variant="secondary"><PlusIcon size={15} /> Room</LinkButton>
          <LinkButton href="/tenants/new"><PlusIcon size={15} /> Add tenant</LinkButton>
        </div>
      </div>

      {/* Stat cards */}
      <div className="rise rise-1 grid grid-cols-2 xl:grid-cols-4 gap-3 lg:gap-4">
        <StatCard
          label="Occupancy"
          value={`${stats.occupancyPct}%`}
          sub={`${stats.occupiedBeds} of ${stats.totalBeds} beds filled`}
          icon={<BedIcon size={15} />}
          tone="accent"
          loading={loading}
        />
        <StatCard
          label="Collected this month"
          value={inrCompact(stats.collectedThisMonth)}
          sub={
            <span className="flex items-center gap-1 text-[var(--color-success)] font-semibold">
              <ArrowUpRightIcon size={13} /> {stats.collectionRate}% of {inrCompact(stats.expectedThisMonth)} expected
            </span>
          }
          icon={<RupeeIcon size={15} />}
          tone="success"
          loading={loading}
        />
        <StatCard
          label="Pending rent"
          value={inrCompact(stats.pendingRent)}
          sub={`${fTenants.filter((t) => t.pendingRent > 0).length} tenants with dues`}
          icon={<WalletIcon size={15} />}
          tone="danger"
          loading={loading}
        />
        <StatCard
          label="Vacant beds"
          value={stats.vacantBeds}
          sub={`${stats.vacantRooms} vacant ${stats.vacantRooms === 1 ? "room" : "rooms"} · ${stats.newCheckins30d} new check-ins`}
          icon={<DoorIcon size={15} />}
          loading={loading}
        />
      </div>

      {/* Quick actions */}
      <div className="rise rise-2 grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        {QUICK_ACTIONS.map(({ href, label, desc, Icon }) => (
          <Link key={href} href={href} className="card card-hover tap p-3.5 lg:p-4 flex items-center gap-3">
            <span className="w-9 h-9 rounded-[10px] bg-[var(--color-accent-soft)] text-[var(--color-accent)] flex items-center justify-center flex-shrink-0">
              <Icon size={17} />
            </span>
            <span className="min-w-0">
              <span className="block text-[13.5px] font-semibold text-[var(--color-ink)] truncate">{label}</span>
              <span className="block text-[11.5px] text-[var(--color-ink-3)] truncate">{desc}</span>
            </span>
          </Link>
        ))}
      </div>

      {/* Charts row */}
      <div className="rise rise-3 grid grid-cols-1 xl:grid-cols-5 gap-4">
        {/* Collections trend */}
        <div className="card p-5 xl:col-span-3">
          <SectionHeader
            title="Rent collections"
            hint="· last 6 months"
            action={<Link href="/reports" className="text-[12.5px] font-semibold text-[var(--color-accent)] hover:underline">View reports</Link>}
          />
          {loading ? (
            <div className="skeleton h-44 w-full mt-4" />
          ) : (
            <BarChart data={trend} format={inrCompact} className="mt-4" />
          )}
        </div>

        {/* Occupancy breakdown */}
        <div className="card p-5 xl:col-span-2">
          <SectionHeader title="Occupancy" hint={building ? `· ${building.name}` : "· all properties"} />
          {loading ? (
            <div className="skeleton h-44 w-full mt-4" />
          ) : (
            <div className="flex items-center gap-5 mt-4">
              <Donut pct={stats.occupancyPct}>
                <span className="font-display text-[24px] leading-none">{stats.occupancyPct}%</span>
                <span className="text-[10.5px] text-[var(--color-ink-4)] font-medium mt-1">occupied</span>
              </Donut>
              <div className="flex-1 flex flex-col gap-2.5 text-[12.5px]">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[var(--color-ink-3)]"><span className="w-2.5 h-2.5 rounded-full bg-[var(--color-accent)]" /> Occupied beds</span>
                  <span className="font-semibold tabular-nums">{stats.occupiedBeds}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[var(--color-ink-3)]"><span className="w-2.5 h-2.5 rounded-full bg-[var(--color-line)]" /> Vacant beds</span>
                  <span className="font-semibold tabular-nums">{stats.vacantBeds}</span>
                </div>
                <div className="border-t border-[var(--color-line-2)] pt-2.5 flex items-center justify-between">
                  <span className="text-[var(--color-ink-3)]">Rooms</span>
                  <span className="font-semibold tabular-nums">{stats.occupiedRooms} occupied · {stats.vacantRooms} vacant</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--color-ink-3)]">Floors</span>
                  <span className="font-semibold tabular-nums">{stats.totalFloors}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Properties strip (portfolio view only) */}
      {propertyId === "all" && (
        <div className="rise rise-3">
          <SectionHeader title="Properties" hint={`· ${buildings.length}`} action={
            <Link href="/buildings" className="text-[12.5px] font-semibold text-[var(--color-accent)] hover:underline">Manage</Link>
          } className="mb-3" />
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {buildings.map((b) => {
              const bRooms = rooms.filter((r) => r.buildingId === b.id);
              const bTenants = tenants.filter((t) => t.buildingId === b.id);
              const beds = bRooms.reduce((s, r) => s + r.capacity, 0);
              const pct = beds ? Math.round((bTenants.length / beds) * 100) : 0;
              const pending = bTenants.reduce((s, t) => s + t.pendingRent, 0);
              return (
                <Link key={b.id} href={`/buildings/${b.id}`} className="card card-hover tap p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[14.5px] font-semibold truncate">{b.name}</div>
                      <div className="text-[12px] text-[var(--color-ink-3)] truncate">{b.address}</div>
                    </div>
                    <ChevronRightIcon size={15} className="text-[var(--color-ink-4)] flex-shrink-0" />
                  </div>
                  <ProgressBar pct={pct} />
                  <div className="flex items-center justify-between text-[12px] text-[var(--color-ink-3)]">
                    <span><span className="font-semibold text-[var(--color-ink)]">{pct}%</span> occupied · {bTenants.length}/{beds} beds</span>
                    {pending > 0
                      ? <span className="font-semibold text-[var(--color-danger)]">{inrCompact(pending)} due</span>
                      : <Badge tone="success">All collected</Badge>}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom row: reminders + activity */}
      <div className="rise rise-4 grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Rent reminders */}
        <div className="card p-5">
          <SectionHeader
            title="Rent reminders"
            hint={dueTenants.length ? `· ${fTenants.filter((t) => t.pendingRent > 0).length} pending` : undefined}
            action={<Link href="/rent" className="text-[12.5px] font-semibold text-[var(--color-accent)] hover:underline">View all</Link>}
          />
          <div className="mt-3 flex flex-col">
            {loading ? (
              <div className="flex flex-col gap-2.5">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-14 w-full" />)}</div>
            ) : dueTenants.length === 0 ? (
              <EmptyState
                title="No pending rent"
                message="Every tenant is fully paid up. Great collection discipline!"
                className="!border-0 !shadow-none !py-10"
              />
            ) : (
              dueTenants.map((t) => {
                const r = roomById.get(t.roomId);
                const days = daysUntil(t.dueDate);
                return (
                  <div key={t.id} className="flex items-center gap-3 py-2.5 border-b border-[var(--color-line-2)] last:border-0">
                    <Avatar name={t.name} src={t.photo} className="w-9 h-9 rounded-full" textClassName="text-[11px]" />
                    <div className="flex-1 min-w-0">
                      <Link href={`/tenants/${t.id}`} className="block text-[13.5px] font-semibold truncate hover:underline">{t.name}</Link>
                      <div className="text-[11.5px] text-[var(--color-ink-3)] truncate">
                        Room {r?.number} · {inr(t.pendingRent)} · {days < 0 ? `${-days}d overdue` : days === 0 ? "due today" : `due in ${days}d`}
                      </div>
                    </div>
                    <RentBadge status={rentStatus(t)} />
                    <a
                      href={rentReminderWaUrl(t, r?.number ?? "—", bldById.get(t.buildingId)?.name ?? "")}
                      target="_blank" rel="noopener noreferrer"
                      title="Send WhatsApp reminder"
                      className="w-8 h-8 rounded-[9px] bg-[var(--color-success-soft)] text-[var(--color-success)] flex items-center justify-center tap flex-shrink-0 hover:bg-[#d4ecdd]"
                    >
                      <WhatsAppIcon size={15} />
                    </a>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Recent activity */}
        <div className="card p-5">
          <SectionHeader title="Recent activity" action={<Link href="/rent" className="text-[12.5px] font-semibold text-[var(--color-accent)] hover:underline">Payments</Link>} />
          <div className="mt-3 flex flex-col">
            {loading ? (
              <div className="flex flex-col gap-2.5">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-12 w-full" />)}</div>
            ) : activities.length === 0 ? (
              <EmptyState title="No recent activity" message="Payments and check-ins will appear here." className="!border-0 !shadow-none !py-10" />
            ) : (
              activities.map((a: Activity) => (
                <Link key={a.id} href={`/tenants/${a.tenantId}`} className="flex items-center gap-3 py-2.5 border-b border-[var(--color-line-2)] last:border-0 group">
                  <span className={`w-8 h-8 rounded-[9px] flex items-center justify-center flex-shrink-0 ${
                    a.type === "payment"
                      ? "bg-[var(--color-success-soft)] text-[var(--color-success)]"
                      : "bg-[var(--color-info-soft)] text-[var(--color-info)]"
                  }`}>
                    {a.type === "payment" ? <RupeeIcon size={14} /> : <UsersIcon size={14} />}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-[13px] font-medium truncate group-hover:underline">{a.title}</span>
                    <span className="block text-[11.5px] text-[var(--color-ink-3)] truncate">{a.subtitle}</span>
                  </span>
                  <span className="text-[11.5px] text-[var(--color-ink-4)] font-medium flex-shrink-0">{formatDate(a.date)}</span>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
