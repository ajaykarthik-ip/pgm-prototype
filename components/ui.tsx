"use client";
// Shared UI primitives — keep every page visually consistent.
import Link from "next/link";
import { RentStatus, RoomStatus, RENT_STATUS_LABEL, ROOM_STATUS_LABEL } from "@/lib/store";
import { SearchIcon } from "@/components/icons";

/* ── Badges ──────────────────────────────────────────────────────────── */

const TONE_CLS = {
  success: "bg-[var(--color-success-soft)] text-[var(--color-success)]",
  warn:    "bg-[var(--color-warn-soft)] text-[var(--color-warn)]",
  danger:  "bg-[var(--color-danger-soft)] text-[var(--color-danger)]",
  info:    "bg-[var(--color-info-soft)] text-[var(--color-info)]",
  neutral: "bg-[var(--color-line-2)] text-[var(--color-ink-3)]",
  accent:  "bg-[var(--color-accent-soft)] text-[var(--color-accent)]",
} as const;

export type Tone = keyof typeof TONE_CLS;

export function Badge({ tone = "neutral", children, dot = false, className = "" }: {
  tone?: Tone; children: React.ReactNode; dot?: boolean; className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${TONE_CLS[tone]} ${className}`}>
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

export const RENT_TONE: Record<RentStatus, Tone> = {
  paid: "success", partial: "warn", pending: "info", overdue: "danger",
};

export function RentBadge({ status }: { status: RentStatus }) {
  return <Badge tone={RENT_TONE[status]} dot>{RENT_STATUS_LABEL[status]}</Badge>;
}

export const ROOM_TONE: Record<RoomStatus, Tone> = {
  full: "success", partial: "warn", vacant: "neutral",
};

export function RoomBadge({ status }: { status: RoomStatus }) {
  return <Badge tone={ROOM_TONE[status]} dot>{ROOM_STATUS_LABEL[status]}</Badge>;
}

/* ── Page & section headers ──────────────────────────────────────────── */

export function PageHeader({ title, subtitle, action, className = "" }: {
  title: React.ReactNode; subtitle?: React.ReactNode; action?: React.ReactNode; className?: string;
}) {
  return (
    <div className={`flex flex-wrap items-end justify-between gap-3 ${className}`}>
      <div>
        <h1 className="font-display text-[26px] lg:text-[30px] leading-tight text-[var(--color-ink)]">{title}</h1>
        {subtitle && <p className="text-[13px] text-[var(--color-ink-3)] mt-1">{subtitle}</p>}
      </div>
      {action && <div className="flex items-center gap-2">{action}</div>}
    </div>
  );
}

export function SectionHeader({ title, hint, action, className = "" }: {
  title: React.ReactNode; hint?: React.ReactNode; action?: React.ReactNode; className?: string;
}) {
  return (
    <div className={`flex items-center justify-between gap-3 ${className}`}>
      <h2 className="text-[14px] font-semibold tracking-tight text-[var(--color-ink)]">
        {title}
        {hint && <span className="text-[var(--color-ink-4)] font-normal ml-1.5">{hint}</span>}
      </h2>
      {action}
    </div>
  );
}

/* ── Buttons ─────────────────────────────────────────────────────────── */

const BTN = {
  primary: "bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-deep)]",
  dark: "bg-[var(--color-ink)] text-white hover:opacity-90",
  secondary: "bg-[var(--color-surface)] border border-[var(--color-line)] text-[var(--color-ink)] hover:bg-[var(--color-line-2)]",
  ghost: "text-[var(--color-ink-2)] hover:bg-[var(--color-line-2)]",
  danger: "bg-[var(--color-danger-soft)] text-[var(--color-danger)] hover:bg-[#f5ded9]",
} as const;

export function Button({ variant = "primary", size = "md", className = "", ...rest }:
  React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof BTN; size?: "sm" | "md" }) {
  const sz = size === "sm" ? "h-8 px-3 text-[12.5px]" : "h-9.5 px-4 text-[13.5px]";
  return (
    <button
      className={`inline-flex items-center justify-center gap-1.5 rounded-[10px] font-semibold tap focus-ring disabled:opacity-45 disabled:pointer-events-none ${sz} ${BTN[variant]} ${className}`}
      {...rest}
    />
  );
}

export function LinkButton({ variant = "primary", size = "md", className = "", href, children }: {
  variant?: keyof typeof BTN; size?: "sm" | "md"; className?: string; href: string; children: React.ReactNode;
}) {
  const sz = size === "sm" ? "h-8 px-3 text-[12.5px]" : "h-9.5 px-4 text-[13.5px]";
  return (
    <Link href={href} className={`inline-flex items-center justify-center gap-1.5 rounded-[10px] font-semibold tap focus-ring ${sz} ${BTN[variant]} ${className}`}>
      {children}
    </Link>
  );
}

/* ── Stat card ───────────────────────────────────────────────────────── */

export function StatCard({ label, value, sub, icon, tone, loading = false, className = "" }: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: Tone;
  loading?: boolean;
  className?: string;
}) {
  return (
    <div className={`card p-4 lg:p-5 flex flex-col gap-2.5 min-w-0 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold tracking-[0.07em] uppercase text-[var(--color-ink-4)]">{label}</span>
        {icon && (
          <span className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${tone ? TONE_CLS[tone] : "bg-[var(--color-line-2)] text-[var(--color-ink-3)]"}`}>
            {icon}
          </span>
        )}
      </div>
      {loading ? (
        <div className="skeleton h-8 w-20" />
      ) : (
        <div className="font-display text-[26px] lg:text-[28px] leading-none text-[var(--color-ink)] tabular-nums truncate">{value}</div>
      )}
      {sub && !loading && <div className="text-[12px] text-[var(--color-ink-3)] leading-snug">{sub}</div>}
      {loading && sub !== undefined && <div className="skeleton h-3.5 w-24" />}
    </div>
  );
}

/* ── Progress bar ────────────────────────────────────────────────────── */

export function ProgressBar({ pct, tone = "accent", className = "", track = "bg-[var(--color-line-2)]" }: {
  pct: number; tone?: Tone | "ink"; className?: string; track?: string;
}) {
  const fill =
    tone === "ink" ? "bg-[var(--color-ink)]"
    : tone === "success" ? "bg-[var(--color-success)]"
    : tone === "warn" ? "bg-[var(--color-warn)]"
    : tone === "danger" ? "bg-[var(--color-danger)]"
    : tone === "info" ? "bg-[var(--color-info)]"
    : "bg-[var(--color-accent)]";
  return (
    <div className={`h-1.5 rounded-full overflow-hidden ${track} ${className}`}>
      <div className={`h-full rounded-full ${fill} transition-[width] duration-700 ease-out`} style={{ width: `${Math.min(100, Math.max(0, pct))}%` }} />
    </div>
  );
}

/* ── Segmented control ───────────────────────────────────────────────── */

export function Segmented<T extends string>({ options, value, onChange, className = "" }: {
  options: Array<{ value: T; label: React.ReactNode }>;
  value: T;
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <div className={`inline-flex items-center bg-[var(--color-line-2)] rounded-[10px] p-0.5 gap-0.5 ${className}`}>
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`h-8 px-3 rounded-[8px] text-[12.5px] font-semibold tap whitespace-nowrap inline-flex items-center gap-1.5 ${
            value === o.value
              ? "bg-[var(--color-surface)] text-[var(--color-ink)] shadow-[var(--shadow-card)]"
              : "text-[var(--color-ink-3)] hover:text-[var(--color-ink)]"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ── Search input ────────────────────────────────────────────────────── */

export function SearchInput({ value, onChange, placeholder = "Search…", className = "" }: {
  value: string; onChange: (v: string) => void; placeholder?: string; className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <SearchIcon size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-ink-4)] pointer-events-none" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="input pl-9 h-9.5"
      />
    </div>
  );
}

/* ── Form field ──────────────────────────────────────────────────────── */

export function Field({ label, error, required, hint, children, className = "" }: {
  label: string; error?: string; required?: boolean; hint?: string; children: React.ReactNode; className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-[12.5px] font-semibold text-[var(--color-ink-2)] mb-1.5">
        {label}{required && <span className="text-[var(--color-danger)] ml-0.5">*</span>}
      </span>
      {children}
      {error ? (
        <span className="block text-[12px] text-[var(--color-danger)] mt-1.5 font-medium">{error}</span>
      ) : hint ? (
        <span className="block text-[12px] text-[var(--color-ink-4)] mt-1.5">{hint}</span>
      ) : null}
    </label>
  );
}

/* ── Empty state ─────────────────────────────────────────────────────── */

export function EmptyState({ icon, title, message, action, className = "" }: {
  icon?: React.ReactNode; title: string; message?: string; action?: React.ReactNode; className?: string;
}) {
  return (
    <div className={`card flex flex-col items-center justify-center text-center px-6 py-14 ${className}`}>
      {icon && (
        <div className="w-12 h-12 rounded-2xl bg-[var(--color-line-2)] text-[var(--color-ink-4)] flex items-center justify-center mb-4">
          {icon}
        </div>
      )}
      <div className="text-[15px] font-semibold text-[var(--color-ink)]">{title}</div>
      {message && <p className="text-[13px] text-[var(--color-ink-3)] mt-1.5 max-w-sm leading-relaxed">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ── Skeleton helpers ────────────────────────────────────────────────── */

export function SkeletonRows({ count = 4, height = "h-16", className = "" }: { count?: number; height?: string; className?: string }) {
  return (
    <div className={`flex flex-col gap-2.5 ${className}`}>
      {Array.from({ length: count }).map((_, i) => <div key={i} className={`skeleton w-full ${height}`} />)}
    </div>
  );
}

export function SkeletonGrid({ count = 6, height = "h-44", className = "" }: { count?: number; height?: string; className?: string }) {
  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 ${className}`}>
      {Array.from({ length: count }).map((_, i) => <div key={i} className={`skeleton w-full ${height}`} />)}
    </div>
  );
}

/* ── Table primitives ────────────────────────────────────────────────── */

export function Table({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`card overflow-x-auto ${className}`}>
      <table className="w-full text-[13px] min-w-[640px]">{children}</table>
    </div>
  );
}

export function Th({ children, className = "" }: { children?: React.ReactNode; className?: string }) {
  return (
    <th className={`text-left text-[11px] font-semibold tracking-[0.06em] uppercase text-[var(--color-ink-4)] px-4 py-3 border-b border-[var(--color-line)] whitespace-nowrap ${className}`}>
      {children}
    </th>
  );
}

export function Td({ children, className = "" }: { children?: React.ReactNode; className?: string }) {
  return <td className={`px-4 py-3 border-b border-[var(--color-line-2)] align-middle ${className}`}>{children}</td>;
}
