"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Avatar from "@/components/Avatar";
import {
  store, Room, Tenant, Building, Payment,
  rentStatus, daysUntil, inr, rentReminderWaUrl,
} from "@/lib/store";

function fmtDate(d: string) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
function fmtMonth(m: string) {
  return new Date(m + "-01").toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

export default function TenantDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [room, setRoom] = useState<Room | null>(null);
  const [building, setBuilding] = useState<Building | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [collecting, setCollecting] = useState(false);
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([store.getTenant(id), store.getPayments()])
      .then(async ([t, p]: [Tenant | null, Payment[]]) => {
        setTenant(t);
        setPayments(p.filter((x) => x.tenantId === id).sort((a, b) => b.paidDate.localeCompare(a.paidDate)));
        if (t) {
          const [r, b] = await Promise.all([store.getRoom(t.roomId), store.getBuilding(t.buildingId)]);
          setRoom(r); setBuilding(b);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const collect = async () => {
    if (!tenant) return;
    const amt = Number(amount);
    if (!amt || amt <= 0) return;
    setBusy(true);
    await store.collectRent(tenant.id, amt);
    setBusy(false);
    setCollecting(false);
    setAmount("");
    load();
  };

  const deleteTenant = async () => {
    await store.deleteTenant(id);
    router.push("/tenants");
  };

  if (loading) {
    return (
      <div className="pt-6">
        <div className="skeleton h-20 w-full rounded-2xl" />
        <div className="skeleton h-40 w-full rounded-2xl mt-3" />
      </div>
    );
  }
  if (!tenant) {
    return (
      <div className="pt-20 text-center">
        <p className="text-[var(--color-ink-3)]">Tenant not found.</p>
        <Link href="/tenants" className="text-[var(--color-ink)] font-medium text-sm mt-2 inline-block">← Tenants</Link>
      </div>
    );
  }

  const status = rentStatus(tenant);
  const overdue = status === "overdue";
  const paid = tenant.pendingRent <= 0;

  return (
    <div className="pt-6 pb-2">
      <Link href="/tenants" className="text-[13px] font-medium text-[var(--color-ink-3)] tap">← Tenants</Link>

      {/* Profile header */}
      <div className="flex items-center justify-between mt-4">
        <div className="flex items-center gap-4 min-w-0">
          <Avatar name={tenant.name} src={tenant.photo} className="w-16 h-16 rounded-full flex-shrink-0" textClassName="text-lg" />
          <div className="min-w-0">
            <h1 className="text-[22px] font-semibold tracking-tight text-[var(--color-ink)] truncate leading-tight">{tenant.name}</h1>
            <div className="text-[13px] text-[var(--color-ink-3)] mt-0.5 truncate">{building?.name} · Rm {room?.number} · Bed {tenant.bed}</div>
            <div className="text-[12px] text-[var(--color-ink-4)] mt-0.5">Since {fmtDate(tenant.joinDate)}</div>
          </div>
        </div>
        <Link href={`/tenants/${id}/edit`}
          className="w-9 h-9 rounded-full bg-[var(--color-line-2)] flex items-center justify-center tap flex-shrink-0 ml-2">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
        </Link>
      </div>

      {/* Contact actions */}
      <div className="grid grid-cols-2 gap-2.5 mt-5">
        <a href={`tel:${tenant.phone}`}
          className="rounded-xl bg-[var(--color-surface)] border border-[var(--color-line)] py-3 flex items-center justify-center gap-2 text-[13px] font-semibold text-[var(--color-ink)] tap">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.25 11.9 19.79 19.79 0 0 1 1.18 3.23 2 2 0 0 1 3.16 1h3a2 2 0 0 1 2 1.72 12.05 12.05 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.05 12.05 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
          Call
        </a>
        <a href={rentReminderWaUrl(tenant, room?.number ?? "", building?.name ?? "")}
          target="_blank" rel="noopener noreferrer"
          className="rounded-xl bg-[var(--color-success-soft)] py-3 flex items-center justify-center gap-2 text-[13px] font-semibold text-[var(--color-success)] tap">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413z" /></svg>
          Remind
        </a>
      </div>

      {/* Rent status */}
      <div className={`mt-3 rounded-2xl p-5 border ${paid ? "bg-[var(--color-success-soft)] border-[var(--color-success-soft)]" : overdue ? "bg-[var(--color-danger-soft)] border-[var(--color-danger-soft)]" : "bg-[var(--color-warn-soft)] border-[var(--color-warn-soft)]"}`}>
        <div className="flex items-start justify-between">
          <div>
            <div className="text-[10px] font-medium tracking-[0.08em] uppercase text-[var(--color-ink-4)]">{paid ? "Rent status" : "Pending rent"}</div>
            <div className={`text-3xl font-semibold tracking-tight mt-1 tabular-nums ${paid ? "text-[var(--color-success)]" : overdue ? "text-[var(--color-danger)]" : "text-[var(--color-warn)]"}`}>
              {paid ? "Paid up ✓" : inr(tenant.pendingRent)}
            </div>
          </div>
          {!paid && (
            <div className="text-right">
              <div className="text-[11px] text-[var(--color-ink-4)]">Due {fmtDate(tenant.dueDate)}</div>
              <div className={`text-[12px] font-semibold mt-0.5 ${overdue ? "text-[var(--color-danger)]" : "text-[var(--color-warn)]"}`}>
                {overdue ? `${Math.abs(daysUntil(tenant.dueDate))}d overdue` : `in ${daysUntil(tenant.dueDate)}d`}
              </div>
            </div>
          )}
        </div>
        {!paid && !collecting && (
          <button onClick={() => { setCollecting(true); setAmount(String(tenant.pendingRent)); }}
            className="w-full mt-4 bg-[var(--color-ink)] text-white text-[14px] font-semibold py-2.5 rounded-xl tap">
            Collect rent
          </button>
        )}
        {collecting && (
          <div className="mt-4 flex gap-2 items-center">
            <span className="text-[var(--color-ink-3)] text-sm ml-1">₹</span>
            <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)}
              className="flex-1 px-3 py-2.5 rounded-xl border border-[var(--color-line)] bg-white text-[14px] outline-none tabular-nums" placeholder="Amount" />
            <button onClick={collect} disabled={busy}
              className="bg-[var(--color-ink)] text-white text-[13px] font-semibold px-4 py-2.5 rounded-xl tap disabled:opacity-50">
              {busy ? "…" : "Confirm"}
            </button>
            <button onClick={() => setCollecting(false)} className="text-[var(--color-ink-3)] px-2 tap">✕</button>
          </div>
        )}
      </div>

      {/* Details grid */}
      <div className="grid grid-cols-3 gap-2.5 mt-2.5">
        {[
          { l: "Monthly",   v: inr(tenant.monthlyRent) },
          { l: "Advance",   v: inr(tenant.advance) },
          { l: "Last paid", v: fmtDate(tenant.lastPaidDate) },
        ].map((c) => (
          <div key={c.l} className="rounded-2xl bg-[var(--color-surface)] border border-[var(--color-line)] p-3.5">
            <div className="text-[10px] font-medium tracking-[0.08em] uppercase text-[var(--color-ink-4)]">{c.l}</div>
            <div className="text-[13px] font-semibold text-[var(--color-ink)] mt-1 tabular-nums leading-tight">{c.v}</div>
          </div>
        ))}
      </div>

      {room && (
        <Link href={`/rooms/${room.id}`}
          className="mt-2.5 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-line)] px-4 py-3.5 flex items-center justify-between hover:bg-[var(--color-line-2)] tap">
          <div>
            <div className="text-[11px] text-[var(--color-ink-4)] uppercase tracking-[0.07em] font-medium">Room</div>
            <div className="text-[14px] font-semibold text-[var(--color-ink)] mt-0.5">{building?.name} · Room {room.number} · Bed {tenant.bed}</div>
          </div>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="9 18 15 12 9 6" /></svg>
        </Link>
      )}

      {/* Payment history */}
      <h2 className="text-[15px] font-semibold tracking-tight text-[var(--color-ink)] mt-7 mb-3">Payment history</h2>
      {payments.length === 0 ? (
        <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-line)] py-10 text-center">
          <div className="text-[var(--color-ink-3)] text-sm">No payments yet.</div>
        </div>
      ) : (
        <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-line)] divide-y divide-[var(--color-line)] overflow-hidden">
          {payments.map((p) => (
            <div key={p.id} className="flex items-center justify-between px-4 py-3.5">
              <div>
                <div className="text-[14px] font-medium text-[var(--color-ink)]">{fmtMonth(p.month)}</div>
                <div className="text-[12px] text-[var(--color-ink-4)] mt-0.5">Paid {fmtDate(p.paidDate)}</div>
              </div>
              <div className="text-[14px] font-semibold tabular-nums text-[var(--color-success)]">{inr(p.amount)}</div>
            </div>
          ))}
        </div>
      )}

      {/* Danger zone */}
      <div className="mt-8 rounded-2xl border border-[var(--color-danger-soft)] overflow-hidden">
        <div className="px-4 py-3 bg-[var(--color-danger-soft)]">
          <div className="text-[12px] font-semibold text-[var(--color-danger)]">Danger zone</div>
        </div>
        <div className="px-4 py-3.5 flex items-center justify-between bg-[var(--color-surface)]">
          <div className="mr-3">
            <div className="text-[14px] font-medium text-[var(--color-ink)]">Remove tenant</div>
            <div className="text-[12px] text-[var(--color-ink-4)] mt-0.5">Permanently remove this tenant and their payment history.</div>
          </div>
          {deleting ? (
            <div className="flex gap-2 flex-shrink-0">
              <button onClick={() => setDeleting(false)} className="text-[12px] font-semibold px-3 py-1.5 rounded-lg bg-[var(--color-line-2)] tap">Cancel</button>
              <button onClick={deleteTenant} className="text-[12px] font-semibold px-3 py-1.5 rounded-lg bg-[var(--color-danger)] text-white tap">Delete</button>
            </div>
          ) : (
            <button onClick={() => setDeleting(true)} className="text-[13px] font-semibold text-[var(--color-danger)] px-3 py-1.5 rounded-lg bg-[var(--color-danger-soft)] tap flex-shrink-0">
              Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
