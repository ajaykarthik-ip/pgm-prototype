"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Avatar from "@/components/Avatar";
import { useProperty, byProperty } from "@/components/PropertyContext";
import { useToast } from "@/components/Toast";
import {
  PageHeader, SectionHeader, StatCard, ProgressBar, Segmented, RentBadge,
  EmptyState, Button, Table, Th, Td, Badge, SkeletonRows,
} from "@/components/ui";
import {
  ArrowUpRightIcon, BellIcon, CalendarIcon, RupeeIcon, WalletIcon, WhatsAppIcon,
} from "@/components/icons";
import {
  store, Tenant, Room, Payment, RentStatus,
  rentStatus, daysUntil, inr, inrCompact, formatDate, monthLabel, rentReminderWaUrl,
} from "@/lib/store";

type Tab = "all" | RentStatus;

const TAB_EMPTY: Record<Tab, string> = {
  all: "Add tenants to start tracking this month's collections.",
  paid: "No tenant has fully settled this cycle yet.",
  pending: "Nothing is coming up — no rent falls due soon.",
  partial: "No partially paid tenants right now.",
  overdue: "No overdue rent. Excellent!",
};

export default function RentPage() {
  const { propertyId, buildings } = useProperty();
  const { toast } = useToast();
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("all");
  const [cycle, setCycle] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [amount, setAmount] = useState("");

  useEffect(() => {
    Promise.all([store.getTenants(), store.getRooms(), store.getPayments()])
      .then(([t, r, p]) => { setTenants(t); setRooms(r); setPayments(p); })
      .finally(() => setLoading(false));
    setCycle(new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" }));
  }, []);

  const thisMonth = new Date().toISOString().slice(0, 7);
  const fTenants = useMemo(() => byProperty(tenants, propertyId), [tenants, propertyId]);
  const roomById = useMemo(() => new Map(rooms.map((r) => [r.id, r])), [rooms]);
  const bldById = useMemo(() => new Map(buildings.map((b) => [b.id, b])), [buildings]);

  const summary = useMemo(() => {
    const ids = new Set(fTenants.map((t) => t.id));
    const expected = fTenants.reduce((s, t) => s + t.monthlyRent, 0);
    const collected = payments
      .filter((p) => p.month === thisMonth && ids.has(p.tenantId))
      .reduce((s, p) => s + p.amount, 0);
    const pendingTenants = fTenants.filter((t) => t.pendingRent > 0);
    const overdueTenants = fTenants.filter((t) => rentStatus(t) === "overdue");
    return {
      expected,
      collected,
      rate: expected ? Math.round((collected / expected) * 100) : 0,
      pending: pendingTenants.reduce((s, t) => s + t.pendingRent, 0),
      pendingCount: pendingTenants.length,
      overdueCount: overdueTenants.length,
      overdueAmount: overdueTenants.reduce((s, t) => s + t.pendingRent, 0),
    };
  }, [fTenants, payments, thisMonth]);

  const counts = useMemo(() => {
    const c: Record<Tab, number> = { all: fTenants.length, paid: 0, pending: 0, partial: 0, overdue: 0 };
    for (const t of fTenants) c[rentStatus(t)] += 1;
    return c;
  }, [fTenants]);

  const tabTenants = useMemo(() => {
    const list = tab === "all" ? fTenants : fTenants.filter((t) => rentStatus(t) === tab);
    return [...list].sort((a, b) => {
      const aDue = a.pendingRent > 0 ? 0 : 1;
      const bDue = b.pendingRent > 0 ? 0 : 1;
      if (aDue !== bDue) return aDue - bDue;
      return daysUntil(a.dueDate) - daysUntil(b.dueDate);
    });
  }, [fTenants, tab]);

  const recentPayments = useMemo(() => {
    const ids = new Set(tabTenants.map((t) => t.id));
    return payments
      .filter((p) => ids.has(p.tenantId))
      .sort((a, b) => b.paidDate.localeCompare(a.paidDate))
      .slice(0, 10);
  }, [payments, tabTenants]);

  const tenantById = useMemo(() => new Map(tenants.map((t) => [t.id, t])), [tenants]);

  const openRecord = (t: Tenant) => {
    setExpandedId(t.id);
    setAmount(String(t.pendingRent));
  };

  const confirmRecord = async (t: Tenant) => {
    const amt = Math.round(Number(amount));
    if (!Number.isFinite(amt) || amt <= 0) {
      toast("Enter a valid amount", "error");
      return;
    }
    await store.collectRent(t.id, amt);
    const [nt, np] = await Promise.all([store.getTenants(), store.getPayments()]);
    setTenants(nt);
    setPayments(np);
    setExpandedId(null);
    toast(`Recorded ${inr(amt)} from ${t.name}`);
  };

  const tabOptions: Array<{ value: Tab; label: React.ReactNode }> = (
    [["all", "All"], ["paid", "Paid"], ["pending", "Due soon"], ["partial", "Partial"], ["overdue", "Overdue"]] as Array<[Tab, string]>
  ).map(([value, label]) => ({
    value,
    label: (
      <>
        {label}
        <span className="text-[11px] font-bold tabular-nums text-[var(--color-ink-4)]">{counts[value]}</span>
      </>
    ),
  }));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Rent Management"
        subtitle={cycle ? `${cycle} collection cycle` : "—"}
        className="rise"
      />

      {/* Summary */}
      <div className="rise rise-1 grid grid-cols-2 xl:grid-cols-4 gap-3 lg:gap-4">
        <StatCard
          label="Expected this month"
          value={inrCompact(summary.expected)}
          sub={`${fTenants.length} active tenants`}
          icon={<CalendarIcon size={15} />}
          tone="accent"
          loading={loading}
        />
        <StatCard
          label="Collected"
          value={inrCompact(summary.collected)}
          sub={
            <span className="flex items-center gap-1 text-[var(--color-success)] font-semibold">
              <ArrowUpRightIcon size={13} /> {summary.rate}% collection rate
            </span>
          }
          icon={<RupeeIcon size={15} />}
          tone="success"
          loading={loading}
        />
        <StatCard
          label="Pending"
          value={inrCompact(summary.pending)}
          sub={`${summary.pendingCount} ${summary.pendingCount === 1 ? "tenant" : "tenants"}`}
          icon={<WalletIcon size={15} />}
          tone="danger"
          loading={loading}
        />
        <StatCard
          label="Overdue"
          value={summary.overdueCount}
          sub={`${inrCompact(summary.overdueAmount)} past due date`}
          icon={<BellIcon size={15} />}
          tone="danger"
          loading={loading}
        />
      </div>

      {/* Collection progress */}
      <div className="rise rise-2 card p-5">
        <SectionHeader title="Collection progress" hint={`· ${cycle || "this month"}`} />
        {loading ? (
          <div className="skeleton h-10 w-full mt-4" />
        ) : (
          <>
            <ProgressBar pct={summary.rate} tone="success" className="mt-4 !h-2.5" />
            <p className="text-[12.5px] text-[var(--color-ink-3)] mt-2.5">
              <span className="font-semibold text-[var(--color-ink)]">{inr(summary.collected)}</span> of {inr(summary.expected)} collected · {summary.rate}%
            </p>
            {propertyId === "all" && (
              <div className="mt-4 pt-4 border-t border-[var(--color-line-2)] flex flex-col gap-3.5">
                {buildings.map((b) => {
                  const bTenants = tenants.filter((t) => t.buildingId === b.id);
                  const ids = new Set(bTenants.map((t) => t.id));
                  const expected = bTenants.reduce((s, t) => s + t.monthlyRent, 0);
                  const collected = payments
                    .filter((p) => p.month === thisMonth && ids.has(p.tenantId))
                    .reduce((s, p) => s + p.amount, 0);
                  const pct = expected ? Math.round((collected / expected) * 100) : 0;
                  const pending = bTenants.reduce((s, t) => s + t.pendingRent, 0);
                  return (
                    <div key={b.id} className="flex items-center gap-3">
                      <span className="w-32 sm:w-40 text-[12.5px] font-semibold text-[var(--color-ink-2)] truncate flex-shrink-0">{b.name}</span>
                      <ProgressBar pct={pct} className="flex-1" />
                      <span className="text-[12px] tabular-nums flex-shrink-0">
                        <span className="font-semibold text-[var(--color-ink)]">{pct}%</span>
                        {pending > 0
                          ? <span className="text-[var(--color-danger)] font-medium ml-1.5">{inrCompact(pending)} pending</span>
                          : <span className="text-[var(--color-success)] font-medium ml-1.5">all clear</span>}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* Tabs */}
      <div className="rise rise-3 overflow-x-auto pb-0.5">
        <Segmented options={tabOptions} value={tab} onChange={setTab} />
      </div>

      {/* Tenant dues list */}
      <div className="rise rise-3">
        {loading ? (
          <SkeletonRows count={5} />
        ) : tabTenants.length === 0 ? (
          <EmptyState
            icon={<WalletIcon size={20} />}
            title="No tenants in this bucket"
            message={TAB_EMPTY[tab]}
          />
        ) : (
          <div className="card divide-y divide-[var(--color-line-2)]">
            {tabTenants.map((t) => {
              const room = roomById.get(t.roomId);
              const bld = bldById.get(t.buildingId);
              const status = rentStatus(t);
              const days = daysUntil(t.dueDate);
              const expanded = expandedId === t.id;
              return (
                <div key={t.id}>
                  <div className="flex items-center gap-3 px-4 py-3.5">
                    <Avatar name={t.name} src={t.photo} className="w-10 h-10 rounded-full" textClassName="text-[12px]" />
                    <div className="flex-1 min-w-0">
                      <Link href={`/tenants/${t.id}`} className="block text-[13.5px] font-semibold truncate hover:underline">
                        {t.name}
                      </Link>
                      <div className="text-[11.5px] text-[var(--color-ink-3)] truncate">
                        Room {room?.number ?? "—"}{propertyId === "all" && bld ? ` · ${bld.name}` : ""}
                      </div>
                    </div>
                    <div className="hidden md:block w-36 flex-shrink-0">
                      <div className="text-[12.5px] font-medium tabular-nums">{formatDate(t.dueDate)}</div>
                      <div className={`text-[11.5px] ${t.pendingRent > 0 && days < 0 ? "text-[var(--color-danger)] font-semibold" : "text-[var(--color-ink-3)]"}`}>
                        {t.pendingRent > 0
                          ? days < 0 ? `${-days}d overdue` : days === 0 ? "due today" : `due in ${days}d`
                          : "no dues"}
                      </div>
                    </div>
                    <div className="text-right w-24 sm:w-28 flex-shrink-0">
                      {t.pendingRent > 0 ? (
                        <>
                          <div className="text-[13.5px] font-bold tabular-nums text-[var(--color-danger)]">{inr(t.pendingRent)}</div>
                          <div className="text-[11px] text-[var(--color-ink-4)]">pending</div>
                        </>
                      ) : (
                        <>
                          <div className="text-[13.5px] font-bold tabular-nums">{inr(t.monthlyRent)}</div>
                          <div className="text-[11px] text-[var(--color-ink-4)] truncate">paid {formatDate(t.lastPaidDate)}</div>
                        </>
                      )}
                    </div>
                    <span className="hidden sm:inline-flex"><RentBadge status={status} /></span>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {t.pendingRent > 0 && (
                        <a
                          href={rentReminderWaUrl(t, room?.number ?? "—", bld?.name ?? "")}
                          target="_blank" rel="noopener noreferrer"
                          title="Send WhatsApp reminder"
                          className="w-8 h-8 rounded-[9px] bg-[var(--color-success-soft)] text-[var(--color-success)] flex items-center justify-center tap hover:bg-[#d4ecdd]"
                        >
                          <WhatsAppIcon size={15} />
                        </a>
                      )}
                      {t.pendingRent > 0 && (
                        <Button size="sm" onClick={() => (expanded ? setExpandedId(null) : openRecord(t))}>
                          Record
                        </Button>
                      )}
                    </div>
                  </div>
                  {expanded && (
                    <div className="px-4 pb-4">
                      <div className="flex flex-wrap items-end gap-2.5 rounded-[10px] bg-[var(--color-surface-2)] border border-[var(--color-line-2)] p-3">
                        <label className="flex-1 min-w-[150px]">
                          <span className="block text-[11.5px] font-semibold text-[var(--color-ink-3)] mb-1">Amount (₹)</span>
                          <input
                            type="number"
                            min={1}
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            className="input h-9 !py-0 text-[13px]"
                            autoFocus
                          />
                        </label>
                        <Button size="sm" onClick={() => confirmRecord(t)}>Confirm</Button>
                        <Button size="sm" variant="ghost" onClick={() => setExpandedId(null)}>Cancel</Button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent payments */}
      <div className="rise rise-4">
        <SectionHeader title="Recent payments" hint="· latest 10" className="mb-3" />
        {loading ? (
          <SkeletonRows count={4} height="h-12" />
        ) : recentPayments.length === 0 ? (
          <EmptyState
            icon={<RupeeIcon size={20} />}
            title="No rent records"
            message="Payments recorded for these tenants will show up here."
          />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Tenant</Th>
                <Th>Room</Th>
                <Th>Month</Th>
                <Th>Paid on</Th>
                <Th className="text-right">Amount</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {recentPayments.map((p) => {
                const t = tenantById.get(p.tenantId);
                if (!t) return null;
                const room = roomById.get(t.roomId);
                return (
                  <tr key={p.id} className="last:[&>td]:border-b-0">
                    <Td>
                      <Link href={`/tenants/${t.id}`} className="flex items-center gap-2.5 group">
                        <Avatar name={t.name} src={t.photo} className="w-7 h-7 rounded-full" textClassName="text-[10px]" />
                        <span className="font-semibold group-hover:underline">{t.name}</span>
                      </Link>
                    </Td>
                    <Td className="text-[var(--color-ink-3)]">
                      {room?.number ?? "—"}{propertyId === "all" ? ` · ${bldById.get(t.buildingId)?.name ?? ""}` : ""}
                    </Td>
                    <Td className="tabular-nums">{monthLabel(p.month)} {p.month.slice(0, 4)}</Td>
                    <Td className="tabular-nums text-[var(--color-ink-3)]">{formatDate(p.paidDate)}</Td>
                    <Td className="text-right font-semibold tabular-nums">{inr(p.amount)}</Td>
                    <Td><Badge tone="success" dot>Received</Badge></Td>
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
