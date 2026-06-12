"use client";
// Hand-rolled SVG charts — no library, demo-light, animated on mount.
import { useState } from "react";
import { MonthPoint } from "@/lib/store";

/* ── Vertical bar chart (e.g. monthly collections) ───────────────────── */

export function BarChart({ data, format = (v) => String(v), height = 168, className = "" }: {
  data: MonthPoint[];
  format?: (v: number) => string;
  height?: number;
  className?: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className={className}>
      <div className="flex items-end gap-2 sm:gap-3" style={{ height }}>
        {data.map((d, i) => {
          const h = Math.max(4, (d.value / max) * (height - 28));
          const active = hover === i || (hover === null && i === data.length - 1);
          return (
            <div
              key={d.month}
              className="flex-1 flex flex-col items-center justify-end gap-1.5 min-w-0 h-full"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              <span className={`text-[10.5px] font-semibold tabular-nums transition-opacity ${active ? "text-[var(--color-ink)] opacity-100" : "opacity-0"}`}>
                {format(d.value)}
              </span>
              <div
                className={`bar-grow w-full max-w-[44px] rounded-t-[6px] transition-colors ${active ? "bg-[var(--color-accent)]" : "bg-[var(--color-accent-line)]"}`}
                style={{ height: h, animationDelay: `${i * 60}ms` }}
              />
            </div>
          );
        })}
      </div>
      <div className="flex gap-2 sm:gap-3 mt-2 border-t border-[var(--color-line-2)] pt-2">
        {data.map((d) => (
          <span key={d.month} className="flex-1 text-center text-[11px] font-medium text-[var(--color-ink-4)]">{d.label}</span>
        ))}
      </div>
    </div>
  );
}

/* ── Donut (occupancy %) ─────────────────────────────────────────────── */

export function Donut({ pct, size = 132, stroke = 13, children, tone = "var(--color-accent)" }: {
  pct: number; size?: number; stroke?: number; children?: React.ReactNode; tone?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const filled = (Math.min(100, Math.max(0, pct)) / 100) * c;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-line-2)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={tone} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={`${filled} ${c - filled}`}
          className="donut-sweep"
          style={{ ["--donut-circ" as string]: `${c}` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}

/* ── Area / line trend ───────────────────────────────────────────────── */

export function AreaChart({ data, height = 150, format = (v) => String(v), suffix = "", className = "" }: {
  data: MonthPoint[];
  height?: number;
  format?: (v: number) => string;
  suffix?: string;
  className?: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 600, H = 200, PAD = 10;
  const max = Math.max(1, ...data.map((d) => d.value));
  const min = Math.min(...data.map((d) => d.value), max * 0.5);
  const range = Math.max(1, max - min);
  const x = (i: number) => PAD + (i / Math.max(1, data.length - 1)) * (W - PAD * 2);
  const y = (v: number) => H - PAD - ((v - min) / range) * (H - PAD * 2 - 20);
  const pts = data.map((d, i) => `${x(i)},${y(d.value)}`).join(" ");
  const area = `${PAD},${H - PAD} ${pts} ${W - PAD},${H - PAD}`;

  return (
    <div className={className}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ height }} className="w-full" preserveAspectRatio="none">
        <defs>
          <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <polygon points={area} fill="url(#areaFill)" />
        <polyline points={pts} fill="none" stroke="var(--color-accent)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {data.map((d, i) => (
          <g key={d.month}>
            <rect
              x={x(i) - W / data.length / 2} y={0} width={W / data.length} height={H} fill="transparent"
              onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
            />
            <circle
              cx={x(i)} cy={y(d.value)} r={hover === i ? 5 : 3.5}
              fill="var(--color-surface)" stroke="var(--color-accent)" strokeWidth="2.5"
            />
            {hover === i && (
              <text x={x(i)} y={y(d.value) - 12} textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--color-ink)">
                {format(d.value)}{suffix}
              </text>
            )}
          </g>
        ))}
      </svg>
      <div className="flex justify-between mt-1.5 px-1">
        {data.map((d) => (
          <span key={d.month} className="text-[11px] font-medium text-[var(--color-ink-4)]">{d.label}</span>
        ))}
      </div>
    </div>
  );
}

/* ── Horizontal comparison bars (e.g. floor-wise) ────────────────────── */

export function HBars({ rows, format = (v) => String(v), className = "" }: {
  rows: Array<{ label: string; value: number; sub?: string }>;
  format?: (v: number) => string;
  className?: string;
}) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className={`flex flex-col gap-3.5 ${className}`}>
      {rows.map((r) => (
        <div key={r.label}>
          <div className="flex items-baseline justify-between mb-1.5">
            <span className="text-[12.5px] font-semibold text-[var(--color-ink-2)]">{r.label}</span>
            <span className="text-[12.5px] font-semibold tabular-nums text-[var(--color-ink)]">
              {format(r.value)}
              {r.sub && <span className="text-[var(--color-ink-4)] font-medium ml-1">{r.sub}</span>}
            </span>
          </div>
          <div className="h-2 rounded-full bg-[var(--color-line-2)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--color-accent)] transition-[width] duration-700 ease-out"
              style={{ width: `${(r.value / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
